// Full mode uses a derived, bounded health state. Surface observes the very
// same damage events, but mechanical() returns the exact healthy identity.
const HEALTHY=Object.freeze({affected:false,engineTorque:1,frontGrip:1,rearGrip:1,steeringResponse:1,steeringPull:0,rollingResistance:0,punctureMask:0,rimMask:0,engineSmoke:false,immobilized:false});
const replayStates=new WeakMap(),emptyReplayEvents=Object.freeze([]);
const progress=(x,start)=>clamp((x-start)/(1-start));
function deriveHealth(s){
 const h=s.health,front=progress(s.front,.30),rear=progress(s.rear,.30),side=progress(Math.max(s.left,s.right),.30);
 const pFL=progress(s.fl,.70),pFR=progress(s.fr,.70),pRL=progress(s.rl,.70),pRR=progress(s.rr,.70);
 const f=.5*(pFL+pFR),r=.5*(pRL+pRR);
 h.engineTorque=s.wrecked?0:1-.50*front;
 h.frontGrip=Math.max(.60,1-.40*f);
 h.rearGrip=Math.max(.43,(1-.30*rear)*(1-.40*r));
 h.steeringResponse=1-.20*side;
 // Positive steering means right in the existing coordinate system. A
 // loaded damaged tyre pulls toward its own side; rear leverage is smaller.
 h.steeringPull=(5*Math.PI/180)*(.70*(progress(s.fr,.40)-progress(s.fl,.40))+.30*(progress(s.rr,.40)-progress(s.rl,.40)));
 h.rollingResistance=3.0*(f+r)+(s.wrecked?9.5:0);
 h.punctureMask=(s.fl>=.70?1:0)|(s.fr>=.70?2:0)|(s.rl>=.70?4:0)|(s.rr>=.70?8:0);
 h.rimMask=(s.fl>=1?1:0)|(s.fr>=1?2:0)|(s.rl>=1?4:0)|(s.rr>=1?8:0);
 h.engineSmoke=s.front>=.70;
 h.immobilized=s.wrecked;
 h.affected=h.engineTorque!==1||h.frontGrip!==1||h.rearGrip!==1||h.steeringResponse!==1||h.steeringPull!==0||h.rollingResistance!==0;
 return h;
}
function mechanical(car){
 const s=getRun(car)?.s;
 return s?.mode==='full'&&s.profile.id===vehicleId()&&!car.demo&&s.health.affected?s.health:HEALTHY;
}
function eventTimed(car){return !car?.c?.world||Greenvale.active;}
function applyWreck(car){
 const h=mechanical(car);
 if(!h.immobilized||!eventTimed(car)||car.damageDNF)return false;
 // Retain actual impact position, clock, contact count and recorded camera.
 // DNF is explicitly distinct from reaching the finish line.
 car.damageDNF=true;car.done=true;car.running=false;
 car.vel=car.side=car.slip=0;car.gas=car.burnSpeed=0;car.limiting=false;return true;
}
function safeRoadPose(car){
 const c=car.c,w=c.world,here=c.pose,nearest=w.nearestRoad(here.x,here.y,2500);
 if(!nearest||!nearest.edge||typeof WorldRender==='undefined')return null;
 const traffic=RallyWorldTraffic.active(w),e=nearest.edge;
 // The nearest centre-line is the first choice. Search outward along the
 // same road if NPCs, walls, a ford or a junction occupy that spot.
 const dir=Math.cos(nearest.heading-here.heading)>=0?1:-1;
 for(const ds of [0,8,-8,16,-16,24,-24,36,-36,52,-52,72,-72,100,-100]){
  const m=clamp(nearest.distanceAlong+ds,0,e.length);
  const p=RallyWorldTraffic.locate(e,m,dir),x=p.x,z=p.z;
  if(!Number.isFinite(x)||!Number.isFinite(z)||w.junctionAt?.(x,z,2))continue;
  const sample=w.sample(x,z);if(sample.water||sample.roadWeight!=null&&sample.roadWeight<.85)continue;
  const y=RallyWorld.height(c,x,z);
  if(traffic.contacts(x,z,y,7).length)continue;
  const o=WorldRender.colliders(w,x,z,5);
  // Use the live capsule witness plus generous extra separation to ensure
  // even the wider road car has room at its repaired pose.
  if(o.some(a=>worldNear(a,[x,z,y],p.heading)||Math.hypot(a.x-x,a.z-z)<a.r+1.24))continue;
  return {x,z,heading:p.heading};
 }
 return null;
}
function repairWorld(car){
 const run=getRun(car),s=run?.s;
 if(s?.mode!=='full'||!s.wrecked||eventTimed(car)||car.done||car.t-s.wreckTime<3-1e-8||car.t<(run.nextRepair??-Infinity))return false;
 run.nextRepair=car.t+.35;
 const p=safeRoadPose(car);if(!p)return false;
 // This is a repair of one car, not a world reset. Traffic, weather, route,
 // clock, distance and world identity survive the existing recovery path.
 RallyWorld.recover(car,p);reset(car,false);return true;
}
function snapshot(car){
 const s=state(car),o={id:s.id,profile:s.profile,mode:s.mode,total:s.total,glass:s.glass,seed:s.seed,sequence:s.sequence,
  detached:s.detached,detachedMask:s.detachedMask,roofSupported:s.roofSupported,wrecked:s.wrecked,wreckTime:s.wreckTime,
  failure:s.failure,catastrophicZone:s.catastrophicZone,catastrophicSeverity:s.catastrophicSeverity,
  criticalImpact:s.criticalImpact,health:Object.freeze({...s.health}),events:emptyReplayEvents,
  stamps:Object.freeze(s.stamps.map(v=>Object.freeze({...v}))),lastContact:null};
 for(const k of zones)o[k]=s[k];Object.defineProperty(o,'zones',{get(){return o},enumerable:false});return Object.freeze(o);
}
function bindReplay(car,snap){if(car&&snap)replayStates.set(car,snap);return snap;}
// Wheel impacts are available only where the actual contacted geometry is
// low enough to intersect the tyre band, and a real projected face/box
// footprint lies within that specific wheel's contact ellipse. A horizontal
// tall-wall witness alone cannot certify wheel height (nor roof/glass).
function wheelEvidence(o,prop,p,heading,box=false){
 const b=prop?.b||o?.b,model=RallyStage.sedan,r=model.radius??.339,track=model.track??.785,half=model.half??1.275;
 const bottom=box?(o.y+o.bounds[0][2]*o.scale-p[2]):b?.[4]-p[2],
       top=box?(o.y+o.bounds[1][2]*o.scale-p[2]):b?.[5]-p[2];
 if(!Number.isFinite(bottom)||!Number.isFinite(top)||top<.075||top>2*r+.08||bottom>r+.10)return null;
 if(!box&&!o.p)return null;
 const si=Math.sin(heading),co=Math.cos(heading),rx=.285,ry=r+.085;
 const coords=box?null:o.p.map(v=>[(v[0]-p[0])*co-(v[1]-p[1])*si,(v[0]-p[0])*si+(v[1]-p[1])*co]);
 let best=null;
 for(const [zone,x,y] of [['fl',-track,half],['fr',track,half],['rl',-track,-half],['rr',track,-half]]){
  let dist2=Infinity;
  if(box){
   // Actual oriented Open World rectangle, not its broad bounding sphere.
   const wx=p[0]+co*x+si*y,wy=p[1]-si*x+co*y,cs=Math.cos(o.heading),sn=Math.sin(o.heading),dx=wx-o.x,dy=wy-o.z;
   const lx=dx*cs+dy*sn,ly=-dx*sn+dy*cs,qx=clamp(lx,o.bounds[0][0]*o.scale,o.bounds[1][0]*o.scale),qy=clamp(ly,o.bounds[0][1]*o.scale,o.bounds[1][1]*o.scale);
   const ax=(lx-qx)*cs-(ly-qy)*sn,ay=(lx-qx)*sn+(ly-qy)*cs;
   dist2=((ax*co-ay*si)/rx)**2+((ax*si+ay*co)/ry)**2;
  }else for(let i=0;i<coords.length;i++){
   const a=coords[i],b=coords[(i+1)%coords.length],ax=(a[0]-x)/rx,ay=(a[1]-y)/ry,dx=(b[0]-a[0])/rx,dy=(b[1]-a[1])/ry;
   const t=clamp(-(ax*dx+ay*dy)/Math.max(dx*dx+dy*dy,1e-12));
   dist2=Math.min(dist2,(ax+t*dx)**2+(ay+t*dy)**2);
  }
  if(dist2<=1&&(!best||dist2<best.distance2))best={zone,distance2:dist2,bottom,top,hubX:x,hubY:y};
 }
 return best;
}

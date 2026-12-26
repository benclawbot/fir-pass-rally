/* V80 moving-traffic contact. Planar finite-mass rigid-body impulses; original
   static scenery and WRC contact solvers stay separate. SI units throughout. */
globalThis.RallyTrafficContact=(()=>{
'use strict';
const EPS=1e-8,SKIN=.008,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
const dot=(x,y,nx,ny)=>x*nx+y*ny;
const cross=(rx,rz,nx,nz)=>rz*nx-rx*nz;
const massFor=id=>RallyDamagePrototype.profiles[id]?.mass||1500;
function rect(x,z,h,w,f,b=f){
 const s=Math.sin(h),c=Math.cos(h),d=(f-b)*.5;
 return {x,z,h,rx:c,rz:-s,fx:s,fz:c,cx:x+s*d,cz:z+c*d,w,l:(f+b)*.5};
}
function radius(r,nx,nz){return r.w*Math.abs(dot(r.rx,r.rz,nx,nz))+r.l*Math.abs(dot(r.fx,r.fz,nx,nz));}
function playerRect(car,x,z,h){
 const d=RallyDamagePrototype.profiles[RallyStage.sedan.id]?.dims||[.937,2.367,2.382,1.712];
 return rect(x,z,h,d[0],d[1],d[2]);
}
function npcRect(c,x=c.x,z=c.z,h=c.trafficHeading??c.heading){return rect(x,z,h,c.width!=null?c.width*.5:c.r,c.length*.5);}
function sweep(A,B,dx,dz,bx=0,bz=0,pad=SKIN){
 const px=A.cx-B.cx,pz=A.cz-B.cz,vx=dx-bx,vz=dz-bz;
 let enter=-Infinity,exit=Infinity,minDepth=Infinity,ix=1,iz=0,hx=0,hz=0,inside=true;
 for(const ax of [[A.rx,A.rz],[A.fx,A.fz],[B.rx,B.rz],[B.fx,B.fz]]){
  const nx=ax[0],nz=ax[1],r=radius(A,nx,nz)+radius(B,nx,nz)+pad;
  const p=dot(px,pz,nx,nz),v=dot(vx,vz,nx,nz),depth=r-Math.abs(p);
  if(depth<0)inside=false;
  if(depth<minDepth){minDepth=depth;const sign=Math.abs(p)>EPS?Math.sign(p):v>0?-1:1;ix=nx*sign;iz=nz*sign;}
  if(Math.abs(v)<EPS){if(depth<0)return null;continue;}
  let t0=(-r-p)/v,t1=(r-p)/v;if(t0>t1)[t0,t1]=[t1,t0];
  if(t0>enter){enter=t0;hx=v>0?-nx:nx;hz=v>0?-nz:nz;}
  exit=Math.min(exit,t1);if(enter>exit+EPS)return null;
 }
 if(inside)return {t:0,nx:ix,nz:iz,depth:Math.max(0,minDepth)};
 if(enter>1+EPS||exit<0||enter<0)return null;
 return {t:clamp(enter,0,1),nx:hx,nz:hz,depth:0};
}
function nearestSupportInterval(r,nx,nz,tx,tz,sign){
 let lo=dot(r.cx,r.cz,tx,tz),hi=lo;
 for(const [ux,uz,half] of [[r.rx,r.rz,r.w],[r.fx,r.fz,r.l]]){
  const n=dot(ux,uz,nx,nz)*sign,t=dot(ux,uz,tx,tz)*half;
  if(Math.abs(n)<.025){lo-=Math.abs(t);hi+=Math.abs(t);}
  else {lo+=Math.sign(n)*t;hi+=Math.sign(n)*t;}
 }return [lo,hi];
}
function witness(A,B,nx,nz){
 const tx=-nz,tz=nx,ai=nearestSupportInterval(A,nx,nz,tx,tz,-1),bi=nearestSupportInterval(B,nx,nz,tx,tz,1);
 const lo=Math.max(ai[0],bi[0]),hi=Math.min(ai[1],bi[1]);
 const t=lo<=hi?(lo+hi)*.5:ai[1]<bi[0]?(ai[1]+bi[0])*.5:(bi[1]+ai[0])*.5;
 const n=(dot(A.cx,A.cz,nx,nz)-radius(A,nx,nz)+dot(B.cx,B.cz,nx,nz)+radius(B,nx,nz))*.5;
 return {x:nx*n+tx*t,z:nz*n+tz*t};
}
function inertia(m,r){return m*((2*r.w)**2+(2*r.l)**2)/12;}
function body(r,m,vx,vz,omega){return {x:r.x,z:r.z,mass:m,inertia:inertia(m,r),vx,vz,omega};}
function pointVelocity(a,rx,rz){return [a.vx+a.omega*rz,a.vz-a.omega*rx];}
function impulse(A,B,p,nx,nz,mu=.25){
 const ax=p.x-A.x,az=p.z-A.z,bx=p.x-B.x,bz=p.z-B.z;
 const am=1/A.mass,bm=1/B.mass,ai=1/A.inertia,bi=1/B.inertia;
 const preA=[A.vx,A.vz,A.omega],preB=[B.vx,B.vz,B.omega],av=pointVelocity(A,ax,az),bv=pointVelocity(B,bx,bz);
 const vn=dot(av[0]-bv[0],av[1]-bv[1],nx,nz),closing=Math.max(0,-vn);
 if(!(closing>1e-5))return {closing,normalImpulse:0,tangentImpulse:0,preA,preB,postA:preA.slice(),postB:preB.slice(),relativeNormal:vn};
 const an=cross(ax,az,nx,nz),bn=cross(bx,bz,nx,nz);
 const restitution=closing<.8?0:.075-.035*clamp((closing-10)/30,0,1);
 const j=(1+restitution)*closing/(am+bm+an*an*ai+bn*bn*bi);
 const apply=(jx,jz)=>{A.vx+=jx*am;A.vz+=jz*am;A.omega+=cross(ax,az,jx,jz)*ai;B.vx-=jx*bm;B.vz-=jz*bm;B.omega-=cross(bx,bz,jx,jz)*bi;};
 apply(j*nx,j*nz);
 const tx=-nz,tz=nx,at=cross(ax,az,tx,tz),bt=cross(bx,bz,tx,tz);
 const a2=pointVelocity(A,ax,az),b2=pointVelocity(B,bx,bz);
 const jt=clamp(-dot(a2[0]-b2[0],a2[1]-b2[1],tx,tz)/(am+bm+at*at*ai+bt*bt*bi),-mu*j,mu*j);
 apply(jt*tx,jt*tz);
 return {closing,normalImpulse:j,tangentImpulse:jt,preA,preB,postA:[A.vx,A.vz,A.omega],postB:[B.vx,B.vz,B.omega],relativeNormal:vn,restitution};
}
function motion(c){
 const h=c.trafficHeading??c.heading;
 return {vx:Number.isFinite(c.vx)?c.vx:(c.speed||0)*Math.sin(h),vz:Number.isFinite(c.vz)?c.vz:(c.speed||0)*Math.cos(h),omega:Number.isFinite(c.omega)?c.omega:0};
}
function near(car,p,h,o,pad=.25){return !!sweep(playerRect(car,p[0],p[1],h),npcRect(o),0,0,0,0,pad);}
function beginNPC(npc,x,z,h,B,remaining,impact){
 npc.x=x;npc.z=z;npc.heading=wrap(h);npc.vx=B.vx;npc.vz=B.vz;npc.omega=clamp(B.omega,-2.6,2.6);
 npc.speed=Math.hypot(npc.vx,npc.vz);
 if(impact.normalImpulse>0){
  npc.brake=impact.normalImpulse/B.mass>.8;
  const strength=impact.normalImpulse/B.mass;
  npc.impact={age:0,remaining,strength,target:null,cache:null,gentle:strength<5&&Math.abs(npc.omega)<1.6,correctionOnly:false,lane:null};
  npc.lastImpact=impact;
 }else if(npc.impact)npc.impact.remaining=remaining;
 else npc.impact={age:0,remaining,strength:0,target:null,cache:null,gentle:true,correctionOnly:true,lane:null};
}
function solve(car,contacts,traffic,dt){
 if(!contacts.length||!(dt>0)||car.airborne&&car.air>1.8)return false;
 const c=car.c,old=c.pose,sh=Math.sin(old.heading),ch=Math.cos(old.heading);
 let x=old.x,z=old.y,h=old.heading;
 const endX=x+sh*car.d+ch*car.lat,endZ=z+ch*car.d-sh*car.lat,endH=old.heading+car.yaw;
 let dx=endX-x,dz=endZ-z,dh=wrap(endH-h),elapsed=0,remaining=dt;
 let vx=car.vel*Math.sin(endH)+car.side*Math.cos(endH),vz=car.vel*Math.cos(endH)-car.side*Math.sin(endH),omega=car.slip||0;
 let collided=false,anyImpulse=false,processed=[];const ma=massFor(RallyStage.sedan.id);
 for(let iteration=0;iteration<4&&remaining>EPS;iteration++){
  let best=null;
  for(const o of contacts){
   if(processed.includes(o.id))continue;
   const v=motion(o),bh=o.trafficHeading??o.heading,bx=o.x+v.vx*elapsed,bz=o.z+v.vz*elapsed;
   const Ah=h+.5*dh,Bh=bh+v.omega*(elapsed+remaining*.5);
   if(Math.hypot(x-bx,z-bz)>6+Math.hypot(dx,dz)+Math.hypot(v.vx,v.vz)*remaining)continue;
   const A=playerRect(car,x,z,Ah),B=npcRect(o,bx,bz,Bh);
   const skin=SKIN+Math.hypot(A.w,A.l)*Math.abs(dh)*.5+Math.hypot(B.w,B.l)*Math.abs(v.omega*remaining)*.5;
   const q=sweep(A,B,dx,dz,v.vx*remaining,v.vz*remaining,skin);
   if(q&&(!best||q.t<best.q.t-EPS||Math.abs(q.t-best.q.t)<EPS&&q.depth>best.q.depth))best={o,q,v,bh,bx,bz};
  }
  if(!best)break;
  const {o,q,v,bh,bx,bz}=best,nx=q.nx,nz=q.nz,t=q.t,duration=remaining*t;
  const npc=traffic.cars().find(a=>a.id===o.id);if(!npc){processed.push(o.id);continue;}
  x+=dx*t;z+=dz*t;h=wrap(h+dh*t);elapsed+=duration;remaining=Math.max(0,remaining-duration);
  const bxHit=bx+v.vx*duration,bzHit=bz+v.vz*duration,bhHit=wrap(bh+v.omega*elapsed);
  const ar=playerRect(car,x,z,h),br=npcRect(o,bxHit,bzHit,bhHit);
  const p=witness(ar,br,nx,nz),A=body(ar,ma,vx,vz,omega),B=body(br,massFor(o.vehicleKind),v.vx,v.vz,v.omega);
  const result=impulse(A,B,p,nx,nz,c.stage?.worldMaterial?.wet>.2?.18:.25);
  const overlap=sweep(ar,br,0,0,0,0,SKIN),pen=(overlap?.depth??0)+.006;
  const aShare=B.mass/(A.mass+B.mass),bShare=A.mass/(A.mass+B.mass);
  x+=nx*pen*aShare;z+=nz*pen*aShare;
  const newBX=bxHit-nx*pen*bShare,newBZ=bzHit-nz*pen*bShare;
  const diagnostic={npcId:o.id,kind:o.vehicleKind,time:car.t,toi:elapsed,step:dt,point:[p.x,p.z],normal:[nx,nz],
   massA:A.mass,massB:B.mass,closing:result.closing,normalImpulse:result.normalImpulse,tangentImpulse:result.tangentImpulse,
   preA:result.preA,preB:result.preB,postA:result.postA,postB:result.postB,restitution:result.restitution??0,penetration:pen};
  if(result.normalImpulse>0){
   anyImpulse=true;
   const s=Math.sin(h),co=Math.cos(h),ax=p.x-ar.x,az=p.z-ar.z;
   if(RallyDamagePrototype.active(car))RallyDamagePrototype.recordContact(car,{bodyB:'traffic:'+o.id,shape:o,world:true,bound:[bxHit,bzHit,Math.hypot(o.r,o.length*.5)],
    time:car.t,tick:Math.round(car.t*120),type:'traffic',classification:'dynamic-approx',localX:ax*co-az*s,localY:ax*s+az*co,localNX:nx*co-nz*s,localNY:nx*s+nz*co,
    worldPoint:[p.x,p.z,RallyWorld.point(c,car.d,car.lat)[2]+.55],contactHeightEstimated:true,normal:[nx,nz,0],
    velocityA:[result.preA[0],result.preA[1],0],velocityB:[result.preB[0],result.preB[1],0],angular:result.preA[2],angularB:result.preB[2],
    closing:result.closing,massB:B.mass,factor:1,impulseNs:result.normalImpulse,tangentImpulseNs:result.tangentImpulse,impulse:result.normalImpulse/A.mass,physicalTransfer:true});
   // Physics always processes closure, while sound/haptic event spam is
   // bounded across a continuous bumper contact.
   const prior=npc.lastFeedback;
   if(result.closing>.30&&result.normalImpulse/A.mass>.10&&(!prior||car.t-prior.t>.15||result.closing>prior.closing*1.8)){
    al(car,result.closing);car.impactSerial=(car.impactSerial||0)+1;car.lastImpactStrength=clamp(result.normalImpulse/A.mass/16,.04,1);car.lastImpactKind='traffic';npc.lastFeedback={t:car.t,closing:result.closing};
   }
   car.lastTrafficImpact=diagnostic;
  }
  vx=A.vx;vz=A.vz;omega=clamp(A.omega,-2.6,2.6);
  beginNPC(npc,newBX,newBZ,bhHit,B,remaining,diagnostic);
  if(result.normalImpulse>0){dx=vx*remaining;dz=vz*remaining;dh=omega*remaining;}
  else {dx*=1-t;dz*=1-t;dh*=1-t;}
  collided=true;processed.push(o.id);
 }
 if(!collided)return false;
 x+=dx;z+=dz;h=wrap(h+dh);
 car.d=(x-old.x)*sh+(z-old.y)*ch;car.lat=(x-old.x)*ch-(z-old.y)*sh;
 if(anyImpulse){car.yaw=wrap(h-old.heading);car.slip=omega;const s=Math.sin(h),co=Math.cos(h);car.vel=vx*s+vz*co;car.side=vx*co-vz*s;}
 return true;
}
function staticRect(o){if(o.bounds&&Number.isFinite(o.heading)){
 const l=o.bounds[0],u=o.bounds[1],scale=o.scale??1,cs=Math.cos(o.heading),sn=Math.sin(o.heading),lx=(l[0]+u[0])*.5*scale,ly=(l[1]+u[1])*.5*scale;
 return rect(o.x+cs*lx-sn*ly,o.z+sn*lx+cs*ly,-o.heading,(u[0]-l[0])*.5*scale,(u[1]-l[1])*.5*scale);
 }const r=o.r??.3;return rect(o.x,o.z,0,r,r);}
function obstacles(c,world){
 const state=c.impact;if(typeof WorldRender==='undefined')return [];
 if(!state.cache||Math.hypot(c.x-state.cache.x,c.z-state.cache.z)>3)state.cache={x:c.x,z:c.z,list:WorldRender.colliders(world,c.x,c.z,13)};
 return state.cache.list;
}
function freePose(c,world,cars,player,x,z,h){
 if(!Number.isFinite(x)||!Number.isFinite(z))return false;
 const A=npcRect(c,x,z,h);
 if(player&&Math.hypot(x-player.x,z-player.z)<7&&sweep(A,rect(player.x,player.z,player.heading??0,(player.width||1.85)*.5,(player.length||4.7)*.5),0,0,0,0,.22))return false;
 if(cars.some(o=>o!==c&&Math.hypot(x-o.x,z-o.z)<7&&sweep(A,npcRect(o),0,0,0,0,.22)))return false;
 if(typeof WorldRender!=='undefined'){
  const obs=WorldRender.colliders(world,x,z,5);
  if(obs.some(o=>sweep(A,staticRect(o),0,0,0,0,.12)))return false;
 }
 return true;
}
function selectLane(c,world,cars,player,nearest){
 if(!nearest?.edge)return null;const edge=nearest.edge,dir=Math.cos(nearest.heading-c.heading)>=0?1:-1;
 for(const ds of [0,4,-4,8,-8,16,-16,24,-24]){
  const s=clamp(nearest.distanceAlong+ds,0,edge.length),p=RallyWorldTraffic.locate(edge,s,dir);
  if(world.junctionAt?.(p.x,p.z,1)||!freePose(c,world,cars,player,p.x,p.z,p.heading))continue;
  return {edge,dir,s,...p};
 }return null;
}
function approach(v,target,delta){return v+clamp(target-v,-delta,delta);}
function restoreLane(c,q){
 c.x=q.x;c.z=q.z;c.y=q.y;c.heading=q.heading;c.pitch=q.pitch;c.edge=q.edge;c.dir=q.dir;c.s=q.s;
 c.target=Math.min(RallyWorldTraffic.byType[c.kind].speed,q.edge.surface==='snow'||q.edge.surface==='sand'?10:q.edge.major?24:14);
 c.speed=Math.max(0,c.vx*Math.sin(q.heading)+c.vz*Math.cos(q.heading));c.vx=c.speed*Math.sin(q.heading);c.vz=c.speed*Math.cos(q.heading);c.omega=0;c.plan=c.exitTurn=null;c.impact=null;
}
function advanceNPC(c,dt,world,cars,player){
 const state=c.impact;if(!state)return false;
 const pending=Number.isFinite(state.remaining),step=pending?Math.min(dt,Math.max(0,state.remaining)):dt;
 state.remaining=null;if(step<EPS)return true;
 state.age+=step;const speed=Math.hypot(c.vx,c.vz);
 const nearest=state.age>.18&&state.age-(state.lastCheck??-Infinity)>.20?world.nearestRoad(c.x,c.z,65):null;
 if(nearest){state.lastCheck=state.age;const dir=Math.cos(nearest.heading-c.heading)>=0?1:-1,p=RallyWorldTraffic.locate(nearest.edge,nearest.distanceAlong,dir);
  state.lane={edge:nearest.edge,dir,s:nearest.distanceAlong,...p};
  const side=c.vx*Math.cos(c.heading)-c.vz*Math.sin(c.heading),forward=c.vx*Math.sin(c.heading)+c.vz*Math.cos(c.heading);
  if(Math.hypot(p.x-c.x,p.z-c.z)<.08&&Math.abs(wrap(p.heading-c.heading))<.06&&Math.abs(side)<.35&&Math.abs(c.omega)<.15&&forward>=0&&freePose(c,world,cars,player,p.x,p.z,p.heading)){
   restoreLane(c,{edge:nearest.edge,dir,s:nearest.distanceAlong,...p});return true;
  }
  if(!state.gentle&&state.age>.70&&speed<3.4&&(!state.target||!freePose(c,world,cars,player,state.target.x,state.target.z,state.target.heading)))state.target=selectLane(c,world,cars,player,nearest);
 }
 const h=c.heading,cs=Math.cos(h),sn=Math.sin(h);
 let dx=c.vx*step,dz=c.vz*step,dh=c.omega*step;
 if(state.gentle&&state.lane&&state.age>.18){
  const q=state.lane,ls=Math.sin(q.heading),lc=Math.cos(q.heading),traction=clamp(world.sample(c.x,c.z).grip??.8,.28,1);
  const error=(q.x-c.x)*lc-(q.z-c.z)*ls,side=c.vx*lc-c.vz*ls,forward=c.vx*ls+c.vz*lc;
  const nextSide=side+clamp(error*2.4-side*2.7,-3.6*traction,3.6*traction)*step;
  const nextLong=state.correctionOnly?forward:approach(forward,c.target,1.6*traction*step);
  c.vx=nextLong*ls+nextSide*lc;c.vz=nextLong*lc-nextSide*ls;
  c.omega=approach(c.omega,clamp(wrap(q.heading-h)*2.6,-1.25,1.25),4.5*step);
  dx=c.vx*step;dz=c.vz*step;dh=c.omega*step;
  if(Math.abs(error)>3.0&&!state.correctionOnly)state.gentle=false;
 }else if(state.correctionOnly&&!state.lane){
  // Exact coasting until lane is sampled.
 }else if(state.target&&state.age>.70&&speed<5.2){
  const q=state.target,tx=q.x-c.x,tz=q.z-c.z,d=Math.hypot(tx,tz);
  const desiredH=d>1.0?Math.atan2(tx,tz):q.heading,turn=clamp(wrap(desiredH-h)*3,-1.35,1.35);
  const targetSpeed=Math.min(3.8,1.8*d)*(Math.abs(wrap(desiredH-h))>1.2?.25:1);
  const vx=d>.035?targetSpeed*tx/d:0,vz=d>.035?targetSpeed*tz/d:0;
  const dvx=vx-c.vx,dvz=vz-c.vz,scale=Math.min(1,2.8*step/Math.max(.0001,Math.hypot(dvx,dvz)));
  c.vx+=dvx*scale;c.vz+=dvz*scale;c.omega=approach(c.omega,turn,5*step);
  dx=c.vx*step;dz=c.vz*step;dh=c.omega*step;
  if(d<.08&&speed<.35&&Math.abs(wrap(q.heading-h))<.06&&freePose(c,world,cars,player,q.x,q.z,q.heading)){restoreLane(c,q);return true;}
 }else{
  const surface=world.sample(c.x,c.z).grip??.8,traction=clamp(surface,.28,1);
  let u=c.vx*sn+c.vz*cs,v=c.vx*cs-c.vz*sn;
  u=approach(u,0,clamp(.8+.27*state.strength,1.0,5.4)*traction*step);
  v=approach(v,0,(3.5+3.5*traction)*step);
  c.vx=u*sn+v*cs;c.vz=u*cs-v*sn;c.omega*=Math.exp(-step*(2.2+2.6*traction));
 }
 const A=npcRect(c,c.x,c.z,h+dh*.5),sweepPad=SKIN+Math.hypot(A.w,A.l)*Math.abs(dh)*.5;
 let hit=null;
 const test=B=>{const q=sweep(A,B,dx,dz,0,0,sweepPad);if(q&&(!hit||q.t<hit.t||q.t===hit.t&&q.depth>hit.depth))hit=q;};
 for(const o of obstacles(c,world))if(Math.hypot(c.x-o.x,c.z-o.z)<(o.r??1)+3.8+Math.hypot(dx,dz))test(staticRect(o));
 for(const o of cars)if(o!==c&&Math.hypot(c.x-o.x,c.z-o.z)<6+Math.hypot(dx,dz))test(npcRect(o));
 if(player&&state.target&&!pending&&Math.hypot(c.x-player.x,c.z-player.z)<6+Math.hypot(dx,dz))test(rect(player.x,player.z,player.heading,(player.width||1.85)*.5,(player.length||4.7)*.5));
 if(hit){
  const inward=dot(c.vx,c.vz,hit.nx,hit.nz);
  if(hit.t===0&&hit.depth>0){c.x+=hit.nx*(hit.depth+.004);c.z+=hit.nz*(hit.depth+.004);}
  dx*=Math.max(0,hit.t-.005);dz*=Math.max(0,hit.t-.005);
  if(inward<0){c.vx-=hit.nx*inward;c.vz-=hit.nz*inward;}
  c.omega*=.45;dh*=hit.t;state.target=null;
 }
 c.x+=dx;c.z+=dz;c.heading=wrap(h+dh);
 c.speed=Math.hypot(c.vx,c.vz);c.brake=state.correctionOnly?c.brake:state.gentle?c.speed<speed-.02:!state.target||c.speed<speed-.02;c.roll+=c.speed*step/.34;
 const height=typeof WorldRender!=='undefined'&&WorldRender.driveHeight?WorldRender.driveHeight(world,c.x,c.z):world.terrainHeight(c.x,c.z);
 if(Number.isFinite(height))c.y=height;
 c.turn=approach(c.turn,state.target?clamp(c.omega*.24,-.42,.42):0,step*3.5);
 return true;
}
return {rect,sweep,witness,body,impulse,motion,near,solve,advanceNPC};
})();

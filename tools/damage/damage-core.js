/* RW DAMAGE PROTOTYPE: isolated Surface-only telemetry. Never writes chassis state. */
const RallyDamagePrototype=(()=>{
'use strict';
const zones=Object.freeze(['front','rear','left','right','roof','fl','fr','rl','rr']);
const profiles=Object.freeze(Object.fromEntries([
 ['works',1270,20,140,.9,[.937,2.367,2.382,1.712],'STI 22B road reference'],
 ['a3',1400,20,140,.9,[1.001,2.212,2.202,1.465],'Pegasus fictional concept; A3 35TFSI MY25 proxy'],
 ['gr',1260,20,140,.9,[1.007,2.227,1.956,1.590],'Toyota GR Yaris 2022 Rally1 minimum'],
 ['i20',1200,20,140,.9,[.910,2.035,1.958,1.443],'2013-2014 WRC regulatory minimum proxy'],
 ['bmw',1537,20,150,1,[.94,2.335,2.335,1.39],'BMW F82 M-DCT running reference'],
 ['ferrari',1500,20,150,1,[1.1895,2.35,2.35,1.229],'restyled LaFerrari concept running estimate']
].map(([id,mass,vMin,vWreck,toughness,dims,source])=>[id,Object.freeze({id,mass,vMin,vWreck,toughness,dims:Object.freeze(dims),source})])));
const profile=profiles.works;
const trafficMass=Object.freeze({bmw:profiles.bmw.mass,ferrari:profiles.ferrari.mass});
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const valid=p=>p&&Number.isFinite(p.mass)&&p.mass>0&&Number.isFinite(p.toughness)&&p.toughness>0&&Number.isFinite(p.vMin)&&Number.isFinite(p.vWreck)&&p.vWreck>p.vMin&&p.vMin>=0;
function severity(p,v,factor=1,massB=0){
 if(!valid(p)||!Number.isFinite(v)||v<=0||!Number.isFinite(factor)||factor<0||factor>1||!Number.isFinite(massB)||massB<0)return {energy:0,d:0};
 const mu=massB>0?p.mass*massB/(p.mass+massB):p.mass;
 const energy=.5*mu*v*v*(massB>0?.5:1);
 const emin=.5*p.mass*(p.vMin/3.6)**2,emax=.5*p.mass*(p.vWreck/3.6)**2;
 return {energy,d:clamp(clamp((factor*energy-emin)/(emax-emin))/p.toughness)};
}
function closing(vax,vay,vbx,vby,nx,ny,yaw=0,armX=0,armY=0){
 const len=Math.hypot(nx,ny);
 if(!Number.isFinite(len)||len<1e-9)return 0;
 const v=-((vax-vbx+yaw*armY)*nx+(vay-vby-yaw*armX)*ny)/len;
 return Number.isFinite(v)?Math.max(0,v):0;
}
// The game coordinate system uses right +X, forward +Y, up +Z.
// Endpoint contact direction resolves front/side corner ties. No fabricated
// roof or wheel impacts from a 2D horizontal chassis test.
function zone(x,y,nx,ny,kind='body',wheel=null,p=profile){
 if(kind==='wheel'&&['fl','fr','rl','rr'].includes(wheel))return wheel;
 if(kind==='roof')return 'roof';
 const dims=p.dims||profile.dims,a=Math.abs(y)/(y>=0?dims[1]:dims[2]),b=Math.abs(x)/dims[0];
 return a>b+1e-6||Math.abs(a-b)<=1e-6&&Math.abs(ny)>=Math.abs(nx)?(y>=0?'front':'rear'):(x>=0?'right':'left');
}
function blank(id=0,p=profile){
 const s={id,profile:p,total:0,glass:0,seed:0,sequence:0,detached:0,detachedMask:0,stamps:[],events:[],lastContact:null,mode:'off',roofSupported:false};
 for(const k of zones)s[k]=0;
 Object.defineProperty(s,"zones",{get(){return s},enumerable:false}); // direct normalized access without a per-frame copy
 return s;
}
const zero=blank();Object.freeze(zero.stamps);Object.freeze(zero.events);Object.freeze(zero);
let mode='surface',player=null,instance=0;
try{if(new URLSearchParams(location.search).get('damage')==='off')mode='off';}catch{}
const runs=new WeakMap();
function getRun(car){
 if(!car||typeof car!=='object')return null;
 return runs.get(car)||null;
}
function vehicleId(){try{return RallyStage.sedan.id}catch{return 'works'}}
function selectedProfile(){return profiles[vehicleId()]||null;}
function reset(car,preview=false){
 if(preview){if(player===car)player=null;return;}
 const p=selectedProfile();if(!p){if(player===car)player=null;return zero;}const s=blank(++instance,p);s.mode=mode;
 runs.set(car,{s,episodes:[],episodeCount:0,lastLandingTick:-1,lastTime:-Infinity});
 player=car;return s;
}
function state(car){
 if(car==='player'||car==null)car=player;
 const s=getRun(car)?.s;return s&&s.profile.id===vehicleId()?s:zero;
}
function activeMode(car='player'){return state(car).mode;}
function active(car){const s=getRun(car)?.s;return s?.mode==='surface'&&!car.demo&&s.profile.id===vehicleId();}
function setMode(m,applyNow=false){if(m!=='off'&&m!=='surface')throw Error('Cosmetic damage supports Off and Surface only');mode=m;
 if(applyNow&&player?.c?.world&&getRun(player)?.s.mode!==m)reset(player,false);
 return m;
}
// Invoked only after successful resident GPU asset commit. The new car is
// repaired; world pose/weather/traffic/route and chassis values are untouched.
function activateVehicle(id){if(player&&!player.demo&&getRun(player)?.s.profile.id!==id)reset(player,false);}

function setTime(s,e){let h=2166136261;for(const ch of String(e.bodyB))h=Math.imul(h^ch.charCodeAt(0),16777619);s.seed=(h^Math.imul(e.tick+1,1597334677)^Math.imul(s.sequence,3812015801))>>>0;}
function append(s,e,delta,weights){
 if(delta<=0)return;
 const d=Math.min(delta,1-s.total);
 // Keep zone accumulation independent of total saturation; each individual
 // hit is allocated once, across normalized weights when necessary.
 for(const k of Object.keys(weights))s[k]=clamp(s[k]+delta*weights[k]);
 s.total=clamp(s.total+d);s.sequence++;setTime(s,e);
 const stamp={x:e.localX,y:e.localY,z:e.localZ??.55,zone:e.zone,strength:delta,seed:s.seed,tick:e.tick};
 if(e.zone!=='wheels'){
  if(s.stamps.length<4)s.stamps.push(stamp);
  else {let min=0;for(let i=1;i<s.stamps.length;i++)if(s.stamps[i].strength<s.stamps[min].strength)min=i;if(delta>=s.stamps[min].strength)s.stamps[min]=stamp;}
 }
 // Prototype glass severity is unavailable: horizontal SAT cannot certify
 // glass-level or roof contact. Do not fabricate cracks from camera angle.
 if(s.events.length>=512)s.events.shift();
 s.events.push({...e,delta,total:s.total,sequence:s.sequence,seed:s.seed});
}
function touches(a,b){
 if(a===b)return true;
 if(!a||!b||a.kind!==b.kind)return false;
 if(a.kind==='guardrail'&&a.a&&a.b&&b.a&&b.b&&a.a.x!=null&&b.a.x!=null&&a.side===b.side){
  for(const x of [a.a,a.b])for(const y of [b.a,b.b])if(Math.hypot(x.x-y.x,x.z-y.z)<.04)return true;
  return false;
 }
 if(!a.p||!b.p||!a.b||!b.b)return false;
 // Join only faces sharing a true edge. Distinct nearby obstacles retain
 // separate pairs; adjacent faces of a continuous fence/wall remain one.
 let shared=0;for(const v of a.p)if(b.p.some(w=>Math.abs(v[0]-w[0])<.012&&Math.abs(v[1]-w[1])<.012&&Math.abs(v[2]-w[2])<.012))shared++;
 return shared>=2;
}
function findEpisode(run,e){
 for(const q of run.episodes)if(q.key===e.bodyB||q.currentKey===e.bodyB||(!q.separated&&q.shape&&e.shape&&touches(q.shape,e.shape)))return q;
 return null;
}
function episode(run,e){
 let q=findEpisode(run,e);
 if(q&&q.separated&&e.time-q.lastTime>=.2){
  q.key=e.bodyB;q.peak=0;q.separated=false;q.id=++run.episodeCount;
 }
 if(!q){
  if(run.episodes.length===32){
   const old=run.episodes.findIndex(q=>q.separated);
   // Bounded pool: never evict an active scrape just to count it twice.
   if(old<0)return null;run.episodes.splice(old,1);
  }
  run.episodes.push(q={id:++run.episodeCount,key:e.bodyB,shape:null,peak:0,separated:false,lastTime:-Infinity});
 }
 q.separated=false;
 q.currentKey=e.bodyB;q.shape=e.shape||null;q.bound=e.bound||null;q.world=e.world||false;q.lastTime=e.time;
 return q;
}
function observe(car,p,testGap){
 const run=getRun(car);if(!active(car)||!run?.episodes.length)return;
 for(const ep of run.episodes)if(!ep.separated&&ep.lastTime<car.t-1e-9&&testGap(ep,p))ep.separated=true;
}
function recordContact(car,e){
 if(!active(car)||!e||!e.bodyB||!Number.isFinite(e.closing)||!Number.isFinite(e.time))return null;
 const run=getRun(car),s=run.s;
 const {energy,d}=severity(s.profile,e.closing,e.factor??1,e.massB??0);
 const q=episode(run,e);if(!q)return null;
 const delta=Math.max(0,d-q.peak);q.peak=Math.max(q.peak,d);
 const k=e.zone||zone(e.localX,e.localY,e.localNX,e.localNY,'body',null,s.profile);
 // Keep a single bounded diagnostic, including zero-damage relative speed.
 const out={bodyA:s.id,bodyB:q.key,type:e.type,classification:e.massB?'kinematic':'static',
  tick:e.tick,time:e.time,localX:e.localX,localY:e.localY,localZ:e.localZ,worldPoint:e.worldPoint,normal:e.normal,velocityA:e.velocityA,velocityB:e.velocityB,angular:e.angular,closing:e.closing,energy,factor:e.factor??1,impulse:null,solverImpulseDeltaV:e.impulse??null,contactHeightEstimated:!!e.contactHeightEstimated,
  zone:k,episode:q.id,severity:d,delta,preTotal:s.total,estimated:e.massB>0,physicalTransfer:e.physicalTransfer!==false};
 s.lastContact=out;
 out.postTotal=clamp(s.total+delta);if(delta>0)append(s,out,delta,{[k]:1});return out;
}
function landing(car,impact,wheels=['fl','fr','rl','rr']){
 if(!active(car)||!Number.isFinite(impact)||impact<=8||!wheels.length)return;
 const run=getRun(car),tick=Math.round(car.t*120);
 if(run.lastLandingTick===tick)return;
 run.lastLandingTick=tick;
 const d=clamp((impact-8)/10)/run.s.profile.toughness,weights={};for(const w of wheels)weights[w]=1/wheels.length;
 append(run.s,{bodyA:run.s.id,bodyB:'road',type:'landing',classification:'static',time:car.t,tick,zone:'wheels',weights,closing:impact,localX:0,localY:0,localZ:0,energy:null,episode:++run.episodeCount},clamp(d),weights);
}
function stageGap(ep,p){
 const b=ep.shape?.b;if(!b)return false;
 const dims=selectedProfile()?.dims||profile.dims,r=Math.hypot(dims[0],Math.max(dims[1],dims[2]))+.35; // release broad-phase only
 return p[0]<b[0]-r||p[0]>b[1]+r||p[1]<b[2]-r||p[1]>b[3]+r||p[2]>b[5]+.25||p[2]+dims[3]<b[4]-.25;
}
function stageContact(car,o,p,ax,ay,nx,ny,heading,vx,vy,omega,impulse=null,prop=null){
 if(!active(car))return;
 const s=Math.sin(heading),c=Math.cos(heading);
 const localX=ax*c-ay*s,localY=ax*s+ay*c,localNX=nx*c-ny*s,localNY=nx*s+ny*c;
 const shape=prop||o,bodyB='stage:'+String(shape.damageId??(shape.first!=null?'prop:'+shape.first:shape.kind+':'+shape.b.join(',')));
 const factor=prop?(prop.fold?.08:.15):o.kind==='safety-net'?.32:1;
 const vn=closing(vx,vy,0,0,nx,ny,omega,ax,ay);
 recordContact(car,{bodyB,shape,time:car.t,tick:Math.round(car.t*120),type:shape.kind,localX,localY,localNX,localNY,worldPoint:[p[0]+ax,p[1]+ay,(p[2]??0)+.55],contactHeightEstimated:true,normal:[nx,ny,0],velocityA:[vx,vy,0],velocityB:[0,0,0],angular:omega,closing:vn,impulse,factor,physicalTransfer:vn>0});
}
function worldId(o){return o.kind==='traffic'?'traffic:'+o.id:'world:'+o.kind+':'+Math.round(o.x*1000)+':'+Math.round(o.z*1000);}
function worldGap(ep,p){
 if(!ep.world||!ep.bound)return false;
 const b=ep.bound;return Math.hypot(p[0]-b[0],p[1]-b[1])>b[2]+2.83;
}
function worldNear(o,p,heading){
 const s=Math.sin(heading),c=Math.cos(heading),pad=.91+.25;
 if(o.bounds&&['house','traffic','guardrail','prop-solid'].includes(o.kind)){
  const cs=Math.cos(o.heading),sn=Math.sin(o.heading),scale=o.scale;
  for(const t of [-1.30,0,1.30]){
   const wx=p[0]+t*s-o.x,wy=p[1]+t*c-o.z,lx=wx*cs+wy*sn,ly=-wx*sn+wy*cs;
   const dx=lx-clamp(lx,o.bounds[0][0]*scale,o.bounds[1][0]*scale),dy=ly-clamp(ly,o.bounds[0][1]*scale,o.bounds[1][1]*scale);
   if(Math.hypot(dx,dy)<=pad)return true;
  }return false;
 }
 const dx=p[0]-o.x,dy=p[1]-o.z,along=clamp(-(dx*s+dy*c),-1.25,1.25);
 return Math.hypot(dx+along*s,dy+along*c)<=pad+o.r;
}
function worldObserve(car,p,contacts,heading){
 const run=getRun(car);if(!active(car)||!run?.episodes.length)return;
 for(const ep of run.episodes)if(!ep.separated&&ep.world&&ep.lastTime<car.t-1e-9){
  const o=contacts.find(o=>worldId(o)===ep.currentKey);
  if(o){if(!worldNear(o,p,heading))ep.separated=true;}
  else if(ep.currentKey.startsWith('traffic:')||worldGap(ep,p))ep.separated=true;
 }
}
function worldContact(car,o,x,y,z,heading,along,nx,ny,penetration){
 if(!active(car))return;
 const s=Math.sin(heading),c=Math.cos(heading),ax=along*s-.91*nx,ay=along*c-.91*ny;
 const vx=car.vel*s+car.side*c,vy=car.vel*c-car.side*s,moving=o.kind==='traffic',h=o.trafficHeading??0;
 const bx=moving?(o.speed||0)*Math.sin(h):0,by=moving?(o.speed||0)*Math.cos(h):0;
 const vn=closing(vx,vy,bx,by,nx,ny,car.slip||0,ax,ay);
 recordContact(car,{bodyB:worldId(o),shape:o,world:true,bound:[o.x,o.z,moving?Math.hypot(o.r,o.length*.5):o.r],time:car.t,tick:Math.round(car.t*120),
  type:o.kind,localX:ax*c-ay*s,localY:ax*s+ay*c,localNX:nx*c-ny*s,localNY:nx*s+ny*c,
  worldPoint:[x+ax,y+ay,z+.55],contactHeightEstimated:true,normal:[nx,ny,0],velocityA:[vx,vy,0],velocityB:[bx,by,0],angular:car.slip||0,
  closing:vn,massB:moving?trafficMass[o.vehicleKind]||1500:0,factor:1,physicalTransfer:(vx*nx+vy*ny)<0});
}
return Object.freeze({get profile(){return selectedProfile()||profile},profiles,trafficMass,zones,severity,closing,zone,reset,state,active,activeMode,activateVehicle,setMode,getMode:()=>mode,recordContact,observe,stageGap,stageContact,worldContact,worldObserve,landing});
})();
globalThis.RallyDamagePrototype=RallyDamagePrototype;

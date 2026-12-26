'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),zlib=require('node:zlib'),assert=require('node:assert/strict'),{performance}=require('node:perf_hooks'),crypto=require('node:crypto');
const base=process.argv[2]||path.resolve(__dirname,'../../dist/rally.js'),dist=path.resolve(process.argv[3]||path.resolve(__dirname,'../../dist')); 
function boot(file,world=true){
 const source=fs.readFileSync(file,'utf8'),cut=source.indexOf('var Cn=');assert(cut>0);
 const ctx={console,TextDecoder,URLSearchParams,performance,location:{search:'?car=works&damage=off'+(world?'&mode=world&x=-13367&z=-239':'')},matchMedia:()=>({matches:false}),innerWidth:960,innerHeight:540,devicePixelRatio:1,addEventListener(){},atob:b=>Buffer.from(b,'base64').toString('binary')};
 vm.createContext(ctx);vm.runInContext('let rseed=774;Math.random=()=>((rseed=(Math.imul(rseed,1664525)+1013904223)>>>0)/4294967296);',ctx);
 vm.runInContext(source.slice(0,cut)+';globalThis.q={Sn,ie,RallyStage,RallyWorld,RallyWorldTraffic,RallyWorldWeather,RallyWorldAssets,WorldRender};})();',ctx);
 const q={...ctx.q,C:ctx.RallyTrafficContact,D:ctx.RallyDamagePrototype,sha:crypto.createHash('sha256').update(source).digest('hex')};
 const w=q.RallyWorld.get();q.w=w;q.tr=q.RallyWorldTraffic.active(w);
 const meta=JSON.parse(fs.readFileSync(path.join(dist,'assets/openworld/world-assets.json'))),buf=zlib.gunzipSync(fs.readFileSync(path.join(dist,'assets/openworld',meta.pack))),assets=q.RallyWorldAssets.parse(new Uint8Array(buf));
 const gl=new Proxy({createBuffer:()=>({}),createFramebuffer:()=>({}),createTexture:()=>({}),createRenderbuffer:()=>({}),createVertexArray:()=>({})},{get:(o,k)=>k in o?o[k]:(typeof k==='string'&&k===k.toUpperCase()?0:()=>null)});
 q.WorldRender.create(gl,w,{'world.assets':assets},{small:false});return q;
}
const q=boot(base),old=boot(path.join(dist,'rally.js')),C=q.C,D=q.D;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1],f=(v,s,h)=>[v*Math.sin(h)+s*Math.cos(h),v*Math.cos(h)-s*Math.sin(h)],wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const report={sha:q.sha,pure:0,direct:[],integrated:[],recovery:[],sweep:[],barrier:[],wrc:[],bench:[]};
let seed=17;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const E=(a,b)=>.5*(a.mass*(a.vx*a.vx+a.vz*a.vz)+a.inertia*a.omega*a.omega+b.mass*(b.vx*b.vx+b.vz*b.vz)+b.inertia*b.omega*b.omega);
const P=(a,b)=>[a.mass*a.vx+b.mass*b.vx,a.mass*a.vz+b.mass*b.vz];
for(let i=0;i<3000;i++){
 const ra=C.rect(-1,1,rand()*6,1,2),rb=C.rect(2,1,rand()*6,1,2),a=C.body(ra,1100+rand()*1000,(rand()-.5)*100,(rand()-.5)*100,(rand()-.5)*4),b=C.body(rb,1100+rand()*1000,(rand()-.5)*100,(rand()-.5)*100,(rand()-.5)*4);
 const angle=rand()*6,n=[Math.cos(angle),Math.sin(angle)],p={x:(rand()-.5)*2,z:rand()*4},en=E(a,b),mom=P(a,b),j=C.impulse(a,b,p,...n,.25),after=P(a,b);
 assert(E(a,b)<=en+1e-5,'impact manufactured energy');
 assert(Math.hypot(mom[0]-after[0],mom[1]-after[1])<1e-7,'linear momentum not shared');
 assert(j.normalImpulse>=0&&Math.abs(j.tangentImpulse)<=.25*j.normalImpulse+1e-7);if(!j.closing)assert.deepEqual(j.preA,j.postA);report.pure++;
}
const h=C.sweep(C.rect(0,-40,0,1,2),C.rect(0,0,0,1,2),0,70,0,-6,0);
assert(h&&h.t>0&&h.t<1);assert.equal(h.nz,-1);report.sweep.push({test:'70m vs −6m continuous relative displacement',toi:h.t});
function fixture(kit,s,mode='off'){
 const {RallyStage:S,D,tr,w,RallyWorld:W}=kit;S.activateVehicle(S.describeVehicle(s.player||'works'));D.setMode(mode,true);
 const c=W.createCourse(),r=new kit.Sn(c);r.reset(false);r.running=true;tr.cars().length=0;
 const e=w.edges[6],n=tr.add(e,120,s.dir??1,s.npc||'bmw');assert(n);n.speed=s.B;n.target=s.B;n.brake=false;
 const nh=n.heading,heading=wrap(nh+(s.angle??0)),[dx,dz]=f(s.depth??-4.4,s.lat??0,nh);
 c.pose={x:n.x+dx,y:n.z+dz,heading};r.d=r.lat=r.yaw=0;r.vel=s.A;r.side=s.side??0;r.slip=s.slip??0;r.gear=s.A<3?1:s.A>35?5:3;r.rev=s.A>30?6200:3800;
 c.weatherElapsed=s.night?2200:45; c.weather=kit.RallyWorldWeather.sample(c.weatherElapsed,{x:c.pose.x,z:c.pose.y,world:w});
 return {r,n,c};
}
const cases=[
 {id:'rear-end',A:30,B:15},
 {id:'matched',A:18,B:18},
 {id:'separate',A:12,B:18},
 {id:'parked',A:20,B:0},
 {id:'npc-hits-player',A:0,B:15,depth:4.4},
 {id:'head-on',A:20,B:20,depth:4.4,angle:Math.PI},
 {id:'sideswipe',A:22,B:18,depth:.9,lat:-1.72,side:4},
 {id:'glance',A:22,B:14,depth:-3.4,lat:-1.55,angle:.349,side:2},
 {id:'clean-overtake',A:30,B:18,depth:-.8,lat:-2.6},
 {id:'minor',A:15,B:13},
 {id:'ferrari-BMW',A:35,B:18,player:'ferrari',npc:'bmw'},
 {id:'light-i20',A:28,B:12,player:'i20',npc:'ferrari',depth:-4.25},
 {id:'BMW-Ferrari',A:26,B:12,player:'bmw',npc:'ferrari'},
 {id:'severe-head-on',A:58,B:22,depth:4.4,angle:Math.PI}
];
function snapshot(kit,r,n){let h=r.c.pose.heading+r.yaw,p=kit.RallyWorld.point(r.c,r.d,r.lat),v=f(r.vel,r.side,h);return {speed:r.vel,side:r.side,yaw:r.yaw,spin:r.slip,worldV:v,position:[p[0],p[1]],heading:h,npc:{speed:n.speed,x:n.x,z:n.z,h:n.heading,vx:n.vx??n.speed*Math.sin(n.heading),vz:n.vz??n.speed*Math.cos(n.heading),omega:n.omega??0,brake:n.brake,dynamic:!!n.impact,correctionOnly:!!n.impact?.correctionOnly},total:kit.D.state(r).total,wrecked:kit.D.state(r).wrecked,hit:r.lastTrafficImpact??null};}
function overlap(kit,r,n){const p=kit.RallyWorld.point(r.c,r.d,r.lat),h=r.c.pose.heading+r.yaw,d=kit.D.state(r).profile.dims,A=C.rect(p[0],p[1],h,d[0],d[1],d[2]),B=C.rect(n.x,n.z,n.heading,n.width*.5,n.length*.5);return C.sweep(A,B,0,0,0,0,0)?.depth||0;}
for(const s of cases)for(const mode of ['off','surface','full']){
 const {r,n}=fixture(q,s,mode),before=snapshot(q,r,n);q.RallyWorld.contact(r,1/120);const after=snapshot(q,r,n);
 assert([r.vel,r.side,r.slip,n.speed,n.x,n.z].every(Number.isFinite));
 if(['matched','separate','clean-overtake'].includes(s.id)){
  assert.equal(after.speed,before.speed);assert.equal(after.side,before.side);assert.equal(after.yaw,before.yaw);assert.equal(after.spin,before.spin);
  assert.equal(after.npc.speed,before.npc.speed);assert.equal(after.npc.brake,false);assert.equal(after.hit,null);assert.equal(after.total,0);
 }else{
  assert(after.hit&&after.hit.closing>0);const h=after.hit;
  const a=h.preA,b=h.preB,c=h.postA,d=h.postB;
  assert(Math.hypot(h.massA*(a[0]-c[0])+h.massB*(b[0]-d[0]),h.massA*(a[1]-c[1])+h.massB*(b[1]-d[1]))<1e-7);
  assert.equal(after.npc.dynamic,true);
 }
 if(s.id==='rear-end')assert(after.speed>19&&after.speed<24&&after.npc.speed>20&&after.npc.speed<25);
 if(s.id==='parked')assert(after.speed>6&&after.npc.speed>7);
 if(s.id==='npc-hits-player')assert(after.speed>6&&after.npc.speed<10);
 if(s.id==='sideswipe')assert(after.speed>20&&Math.abs(after.spin)>.1&&Math.abs(after.npc.omega)>.1);
 if(s.id==='severe-head-on'&&mode!=='off')assert(after.wrecked);
 q.tr.update(1/120);const remainingOverlap=overlap(q,r,n);
 assert(remainingOverlap<.045,s.id+' post residual overlap '+remainingOverlap);
 report.direct.push({id:s.id,mode,beforeA:before.speed,beforeB:before.npc.speed,afterA:after.speed,afterB:after.npc.speed,yawA:after.spin,yawB:after.npc.omega,closing:after.hit?.closing??0,impulse:after.hit?.normalImpulse??0,damage:after.total,overlap:remainingOverlap});
}
function integrated(kit,s,mode,hz){
 const {r,n}=fixture(kit,s,mode),started=r.t;let contactAt=-1,prior=n.speed,initial=r.vel;
 for(let i=0;i<3*hz;i++){prior=n.speed;r.tick(1/hz,{auto:false,gas:.1});if(r.lastTrafficImpact||r.lastImpactKind==='traffic'){contactAt=r.t;break;}}
 assert(contactAt>=0,s.id+' no integrated contact');
 return {r,n,initial,prior,after:snapshot(kit,r,n),elapsed:contactAt-started};
}
for(const night of [false,true])for(const hz of [30,60,120]){
 const s={id:'integrated rear-end',A:30,B:15,depth:-5.6,night},a=integrated(old,s,'surface',hz),b=integrated(q,s,'surface',hz);
 assert(b.after.speed>14&&b.after.speed<28&&b.after.npc.speed>b.prior&&a.after.speed<1);
 report.integrated.push({night,hz,oldSpeed:a.after.speed,newSpeed:b.after.speed,npc:b.after.npc.speed,closing:b.after.hit.closing,elapsed:b.elapsed});
}
for(const id of ['rear-end','matched','separate','sideswipe','glance','parked']){
 const s=cases.find(a=>a.id===id),{r,n}=fixture(q,s,'surface');q.RallyWorld.contact(r,1/120);
 let maxStep=0,last={x:n.x,z:n.z},initial=n.speed;const start=!!n.impact;let resumed=-1;
 for(let k=0;k<120*12;k++){q.tr.update(1/120);maxStep=Math.max(maxStep,Math.hypot(n.x-last.x,n.z-last.z));last={x:n.x,z:n.z};if(!n.impact&&resumed<0)resumed=(k+1)/120;}
 assert(maxStep<.70,id+' NPC teleported '+maxStep);assert(Number.isFinite(n.speed));assert(!start||resumed>0,id+' route recovery did not complete');
 report.recovery.push({id,initial,final:n.speed,resumed,maxStep});
}
// Actual WRC and static Open World geometry untouched.
const fields=['t','d','lat','yaw','slip','vel','side','gear','rev','hits','clock','air','airborne','done','bump','roll'];
function line(kit,c,hz){kit.D.setMode('surface');const r=new kit.Sn(c);r.reset(false);r.d=970;r.lat=0;r.yaw=Math.PI/2;r.vel=100/3.6;r.gear=3;let arr=[];for(let i=0;i<hz;i++){r.tick(1/hz,{auto:false});arr.push(fields.map(k=>r[k]));}return arr;}
function packed(kit,id){const st=kit.RallyStage.find(id),raw=zlib.gunzipSync(fs.readFileSync(path.join(dist,'assets/stage-tour',st.pack))),a=kit.RallyStage.parse(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),st);kit.RallyStage.prepareBackdrop(a);return a['course.json'];}
q.RallyStage.activateVehicle(q.RallyStage.describeVehicle('works'));old.RallyStage.activateVehicle(old.RallyStage.describeVehicle('works'));
const pc=packed(q,'panzerplatte'),po=packed(old,'panzerplatte');for(const hz of [30,60,120])assert.deepEqual(line(q,pc,hz),line(old,po,hz));report.wrc.push('three exact production chassis traces');
console.log(JSON.stringify(report,null,2));

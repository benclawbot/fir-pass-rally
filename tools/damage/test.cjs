'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),zlib=require('node:zlib'),path=require('node:path'),{performance}=require('node:perf_hooks');
const candidate=process.argv[2]||path.join(__dirname,'../../dist/rally.js'),dist=path.resolve(process.argv[3]||path.join(__dirname,'../../dist')),base=process.argv[4]||path.join(dist,'rally-13c60bd62fadd21a.js');
const report={math:0,stage:[],world:[],landings:[],notes:[]};
function boot(file,world=false){const src=fs.readFileSync(file,'utf8'),split=src.indexOf(world?'var Cn=':';function Es(r,e,t)');assert(split>0);
 const ctx={console,TextDecoder,URLSearchParams,location:{search:'?car=works'+(world?'&mode=world&x=-11246&z=-2602':'')},performance,matchMedia:()=>({matches:false}),innerWidth:1280,innerHeight:720,devicePixelRatio:1,addEventListener(){}};
 vm.runInNewContext(src.slice(0,split)+';globalThis.qa={Sn,ie,RallyStage,RallyBarriers,RallyWorld,RallyWorldTraffic'+(world?',RallyWorldAssets,WorldRender':'')+'};})();',ctx);
 return {...ctx.qa,D:ctx.RallyDamagePrototype};
}
const q=boot(candidate),old=boot(base),D=q.D;
const eq=(x,y)=>{assert(Math.abs(x-y)<1e-8,`${x} != ${y}`);report.math++};
const p={mass:1350,vMin:20,vWreck:150,toughness:1};
eq(D.severity(p,15/3.6).d,0);
eq(D.severity(p,80/3.6).d,6000/22100);
eq(D.severity(p,150/3.6).d,1);
assert(D.severity(p,150/3.6*Math.sin(Math.PI/18)).d<.02);
eq(D.severity(p,160/3.6,1,p.mass).d,6000/22100);
eq(D.severity(p,5/3.6,1,p.mass).d,0);
eq(D.severity(p,80/3.6,.08).d,(.08*6400-400)/22100);
eq(D.severity({...p,mass:-1},25).d,0);
eq(D.closing(0,22,0,20,0,-1),2);
eq(D.closing(0,22,0,-22,0,-1),44);
eq(D.closing(0,0,0,0,1,0,-2,-1,-1),0);
const fake={t:0,demo:false};
D.reset(fake);const s=D.state(fake);assert.strictEqual(s,D.state(fake));
const e=(bodyB,closing,time,extra={})=>({bodyB,closing,time,tick:Math.round(time*120),type:'wall',localX:0,localY:2,localNX:0,localNY:-1, ...extra});
D.setMode('off',true);assert.equal(D.activeMode(fake),'surface');D.setMode('surface');
const f1=D.recordContact(fake,e('one',20,0)),f2=D.recordContact(fake,e('one',20,2.4));eq(f2.delta,0);eq(s.total,f1.delta);
const f3=D.recordContact(fake,e('one',30,2.5));eq(s.total,f3.severity);eq(f3.delta,f3.severity-f1.severity);
const second=D.recordContact(fake,e('two',20,2.5));assert.notEqual(second.episode,f3.episode);
fake.t=2.6;D.observe(fake,[0,0,0],()=>true);let x=D.recordContact(fake,e('one',30,2.6));eq(x.delta,0);
fake.t=3;D.observe(fake,[0,0,0],()=>true);x=D.recordContact(fake,e('one',30,3));assert(x.delta>0&&x.episode!==f3.episode);
D.reset(fake);D.landing(fake,7);eq(D.state(fake).total,0);D.landing(fake,12);eq(D.state(fake).total,.4/.9);eq(D.state(fake).fl,.1/.9);
fake.t+=.03;D.reset(fake);D.landing(fake,18);eq(D.state(fake).total,1);eq(D.state(fake).fl+D.state(fake).fr+D.state(fake).rl+D.state(fake).rr,1);D.landing(fake,20);assert.equal(D.state(fake).events.length,1);
eq(D.state(fake).roof,0);
for(const [x,y,nx,ny,k] of [[0,2,0,-1,'front'],[0,-2,0,1,'rear'],[-.94,0,1,0,'left'],[.94,0,-1,0,'right']])assert.equal(D.zone(x,y,nx,ny),k);
D.setMode('off');D.reset(fake);assert.equal(D.recordContact(fake,e('x',90,0)),null);eq(D.state(fake).total,0);D.setMode('surface');
const raw=f=>{const b=zlib.gunzipSync(fs.readFileSync(path.join(dist,f)));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);};
const targets=[['fir-pass',62,-1,'fir-fence/post',null],['ouninpohja',1199,-1,'bale',-6.12],['fafe',775,-1,'guardrail',null],['monte-lerno',848,1,'wall',null],['turini-entrevaux',95,-1,'guardrail',null],['vargasen',120,1,'trunk',null],['panzerplatte',972.847,1,'block',null],['sweet-lamb',838,-1,'timber',-4.326]];
function course(id){const st=q.RallyStage.find(id);let a=st.id==='fir-pass'?{'course.json':JSON.parse(fs.readFileSync(path.join(dist,'assets/course.json'))),'earth.raw':raw('assets/earth.raw.gz'),'grove.raw':raw('assets/grove.raw.gz'),'grove.json':JSON.parse(fs.readFileSync(path.join(dist,'assets/grove.json')))}:q.RallyStage.parse(raw('assets/stage-tour/'+st.pack),st);q.RallyStage.prepareBackdrop(a);return a['course.json'];}
function world(c,d,l=0){const p=q.ie(c,d);return [p[0]+Math.cos(p[3])*l,p[1]-Math.sin(p[3])*l,p[2]+p[4]*l,p[3]];}
function locate(c,x,y,d){for(let i=0;i<8;i++){let p=q.ie(c,d);d+=Math.max(-3,Math.min(3,(x-p[0])*Math.sin(p[3])+(y-p[1])*Math.cos(p[3])))}const p=q.ie(c,d);return [d,(x-p[0])*Math.cos(p[3])-(y-p[1])*Math.sin(p[3])];}
const fields=['t','clock','d','lat','yaw','slip','vel','side','steer','gear','rev','shift','hits','crash','air','airborne','airV','bump','frontSpin','rearSpin','off','running','done','landingCount','landingShake','lastLanding'];
function drive(kit,c,d,l,yaw,hz,mode='surface'){if(kit.D)kit.D.setMode(mode);const r=new kit.Sn(c);r.reset(false);r.d=d;r.lat=0;r.yaw=yaw;r.vel=100/3.6;r.gear=3;
 const trace=[];for(let i=0;i<Math.round(1.5*hz);i++){r.tick(1/hz,{auto:false,gas:.4,turn:0,back:0,slide:0});trace.push(fields.map(k=>r[k]));}
 return {r,trace,s:kit.D?.state(r)};
}
for(const [id,station,sign,kind,offset] of targets){
 const c=course(id),p=world(c,station,offset??sign*(q.ie(c,station)[5]+1.2));
 let best=null;for(const o of c.roadside.shapes){if(o.kind!==kind)continue;const b=o.b,x=(b[0]+b[1])*.5,y=(b[2]+b[3])*.5,d=Math.hypot(p[0]-x,p[1]-y);if(!best||d<best.d)best={x,y,d};}
 assert(best,id);const [d,l]=locate(c,best.x,best.y,station);let byHz=[];
 for(const model of ['works','a3','gr','i20'])for(const hz of [30,60,120]){
  q.RallyStage.activateVehicle(q.RallyStage.describeVehicle(model));old.RallyStage.activateVehicle(old.RallyStage.describeVehicle(model));
  const a=drive(old,c,d,l,Math.sign(l)*Math.PI/2,hz),off=drive(q,c,d,l,Math.sign(l)*Math.PI/2,hz,'off'),tap=drive(q,c,d,l,Math.sign(l)*Math.PI/2,hz,'surface');
  assert.deepEqual(a.trace,off.trace,id+' old/off difference');assert.deepEqual(a.trace,tap.trace,id+' old/surface difference');assert.equal(off.s.total,0);
  assert(tap.r.hits>0,id+' no real contact');assert(tap.s.lastContact,id+' no damage telemetry');assert(tap.s.total>0,id+' no damage');assert(tap.s.events.every(e=>e.delta>0));assert(tap.s.total<=1);assert.equal(tap.s.roof,0);
  byHz.push({model,hz,hits:tap.r.hits,events:tap.s.events.length,total:tap.s.total,kind:tap.s.events[0]?.type,zone:tap.s.events[0]?.zone,closingKmh:tap.s.events[0]?.closing*3.6});
 }
 report.stage.push({id,byHz});
}
q.RallyStage.activateVehicle(q.RallyStage.describeVehicle('works'));old.RallyStage.activateVehicle(old.RallyStage.describeVehicle('works'));

// Real airborne-to-supported production suspension transition, not an
// externally injected landing event. Flat test course isolates relative speed.
{
 const c={...course('fafe'),stage:null,road:Array.from({length:3500},(_,i)=>[0,i-50,0,0,0,50]),solid:[],length:3200};
 delete c.roadside;delete c.heightAt;
 function drop(Q,m,impact){
  Q.D?.setMode(m);const r=new Q.Sn(c);r.reset(false);r.d=300;r.airWorld=.1;r.air=.1;r.airV=-impact;r.airTime=.12;r.airborne=true;r.lastGroundY=0;r.gear=3;r.vel=10;
  const trace=[];for(let i=0;i<240;i++){r.tick(1/120,{auto:false});trace.push(fields.map(k=>r[k]));}
  return {r,trace,s:Q.D?.state(r)};
 }
 for(const v of [7,12,18]){
  const a=drop(old,'off',v),b=drop(q,'surface',v),off=drop(q,'off',v);
  assert.deepEqual(a.trace,b.trace);assert.deepEqual(a.trace,off.trace);
  assert.equal(b.r.landingCount,1);assert.equal(b.r.hits,0);assert.equal(b.s.roof,0);
  if(v<8){assert.equal(b.s.total,0);assert.equal(b.s.events.length,0);}
  else{assert.equal(b.s.events.length,1);assert.equal(b.s.events[0].type,'landing');eq(b.s.fl+b.s.fr+b.s.rl+b.s.rr,b.s.total);}
  report.landings.push({requestedApproach:v,actualRelative:b.r.lastLanding,total:b.s.total,events:b.s.events.length});
 }
}
console.log('WRC exact baseline/Off/Surface parity: 96 runs on 8 genuine packed stages and 4 rally chassis',JSON.stringify(report.stage));
const wq=boot(candidate,true),wd=wq.D,wo=wq.RallyWorld,worldModel=wo.get();
const meta=JSON.parse(fs.readFileSync(path.join(dist,'assets/openworld/world-assets.json'))),packed=zlib.gunzipSync(fs.readFileSync(path.join(dist,'assets/openworld',meta.pack))),asset=wq.RallyWorldAssets.parse(new Uint8Array(packed.buffer,packed.byteOffset,packed.byteLength));
const identity=()=>Object.create(null),glSink=new Proxy({createBuffer:identity,createFramebuffer:identity,createTexture:identity,createRenderbuffer:identity,createVertexArray:identity},{get:(o,k)=>k in o?o[k]:(typeof k==='string'&&k===k.toUpperCase()?0:()=>null)});
wq.WorldRender.create(glSink,worldModel,{'world.assets':asset},{small:false});
let wall;
for(const e of worldModel.edges){for(const t of [0,.25,.5,.75,1]){const p=e.points[Math.floor(t*(e.points.length-1))];wall=wq.WorldRender.colliders(worldModel,p.x,p.z,36).find(o=>o.kind==='guardrail'&&o.bounds);if(wall)break;}if(wall)break;}
assert(wall,'world guardrail not found');console.log('World guardrail',JSON.stringify(wall));
function staticTrial(m){
 wd.setMode(m);const c=wo.createCourse(),r=new wq.Sn(c);r.reset(false);
 const h=wall.heading,dx=-Math.sin(h),dz=Math.cos(h);c.pose={x:wall.x+dx*2.25,y:wall.z+dz*2.25,heading:Math.atan2(-dx,-dz)};
 r.vel=100/3.6;r.gear=3;
 const trace=[];for(let i=0;i<60;i++){r.tick(1/120,{auto:false,gas:0});trace.push(fields.map(k=>r[k]));}
 return {trace,r,s:wd.state(r)};
}
for(const model of Object.keys(wd.profiles)){
 wq.RallyStage.activateVehicle(wq.RallyStage.describeVehicle(model));const a=staticTrial('off'),b=staticTrial('surface');
 assert.deepEqual(a.trace,b.trace,model+' world Off vs Surface');assert(b.s.total>0&&b.s.events.some(e=>e.type==='guardrail'));assert.equal(b.s.profile.id,model);
 report.world.push({type:'real guardrail',model,total:b.s.total,events:b.s.events});
 const before={world:b.r.c.world,pose:b.r.c.pose,clock:b.r.clock,vel:b.r.vel};
 wd.setMode('off',true);assert.equal(wd.activeMode(),'off');assert.equal(wd.state().total,0);assert.strictEqual(b.r.c.world,before.world);assert.strictEqual(b.r.c.pose,before.pose);assert.equal(b.r.clock,before.clock);assert.equal(b.r.vel,before.vel);
 wd.setMode('surface',true);assert.equal(wd.activeMode(),'surface');assert.equal(wd.state().total,0);
}
const oldRun=staticTrial('surface'),oldState=oldRun.s;assert(oldState.total>0);
const before={world:oldRun.r.c.world,pose:oldRun.r.c.pose,clock:oldRun.r.clock,vel:oldRun.r.vel};
wq.RallyStage.activateVehicle(wq.RallyStage.describeVehicle('works'));assert.notStrictEqual(oldState,wd.state());assert.equal(wd.state().total,0);assert.equal(wd.state().profile.id,'works');assert.strictEqual(before.world,oldRun.r.c.world);assert.strictEqual(before.pose,oldRun.r.c.pose);assert.equal(before.clock,oldRun.r.clock);assert.equal(before.vel,oldRun.r.vel);
report.notes.push('All six live Open World mode transitions and repaired vehicle swap preserve exact world identity and motion.');
const traffic=wq.RallyWorldTraffic.active(worldModel);
const edges=worldModel.edges.filter(e=>e.length>150&&e.surface==='tarmac');let npc=traffic.add(edges[0],70,1,'bmw');if(!npc)npc=traffic.cars().find(c=>c.kind==='bmw');assert(npc);
function trafficTrial(headOn){
 wd.setMode('surface');const c=wo.createCourse(),r=new wq.Sn(c);r.reset(false);
 const h=npc.heading,dx=Math.sin(h),dz=Math.cos(h),y=npc.z;
 // Set identical overlap with actual route-following NPC; call shipped
 // contact resolver directly (normal tick would also move the NPC).
 c.pose={x:npc.x-dx*2.7,y:y-dz*2.7,heading:h};r.vel=headOn?25:npc.speed+1.0;r.t=1;
 if(headOn){c.pose={x:npc.x+dx*2.7,y:y+dz*2.7,heading:h+Math.PI};}
 wo.contact(r,1/120);return {r,s:wd.state(r),npc:npc.id};
}
const low=trafficTrial(false),high=trafficTrial(true);
assert(low.s.lastContact?.bodyB==='traffic:'+npc.id&&high.s.lastContact?.bodyB==='traffic:'+npc.id);
assert(low.s.lastContact.closing<2&&low.s.total===0);
assert(high.s.lastContact.closing>25&&high.s.total>0);
report.world.push({type:'actual route-following BMW',low:low.s.lastContact,headOn:high.s.lastContact});
console.log(JSON.stringify(report,null,2));

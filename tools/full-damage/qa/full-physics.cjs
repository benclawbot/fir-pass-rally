'use strict';
/* Independent production solver QA. No changes to game or source assets.
   WRC collision geometry from actual packed Panzerplatte; Open World contact
   from actual guardrail/index and V76 world packs. UI completion function is
   replayed with real Sn state + instrumented localStorage/DOM sinks. */
const fs=require('fs'),path=require('path'),vm=require('vm'),zlib=require('zlib'),assert=require('assert/strict');
const {performance}=require('perf_hooks');
const srcPath=path.resolve(process.argv[2]),dist=path.resolve(process.argv[3]||'dist'),base=path.resolve(process.argv[4]||'dist/rally.js');
const report={candidateSHA256:require('node:crypto').createHash('sha256').update(fs.readFileSync(srcPath)).digest('hex'),baselineSHA256:require('node:crypto').createHash('sha256').update(fs.readFileSync(base)).digest('hex'),stage:[],dedupe:[],world:[],pb:[],mechanics:[],replay:[]};
const raw=(f)=>{const b=zlib.gunzipSync(fs.readFileSync(path.join(dist,f)));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
function boot(file,world=false){
 const s=fs.readFileSync(file,'utf8'),cut=s.indexOf('var Cn=');assert(cut>0);
 const store=new Map,ctx={console,TextDecoder,URLSearchParams,location:{search:'?car=works&damage=surface'+(world?'&mode=world&x=-11246&z=-2602':'')},matchMedia:()=>({matches:false}),innerWidth:1280,innerHeight:720,devicePixelRatio:1,addEventListener(){},performance,localStorage:{getItem(k){return store.get(k)||null},setItem(k,v){store.set(k,String(v))}}};
 vm.runInNewContext(s.slice(0,cut)+';globalThis.qa={Sn,ie,RallyStage,RallyBarriers,RallyWorld,RallyWorldTraffic,RallyRunTape,RallyReplaySession,RallyWorldWeather,RallyWorldAssets,WorldRender,Greenvale};})();',ctx);
 return {...ctx.qa,D:ctx.RallyDamagePrototype,ctx,store,file,s};
}
const q=boot(srcPath),old=boot(base),D=q.D;
const plain=o=>JSON.parse(JSON.stringify(o));
const finite=r=>['d','lat','vel','side','steer','yaw','roll','pitch','rev','clock'].every(k=>Number.isFinite(r[k]));
const fields=['t','clock','d','lat','yaw','slip','vel','side','steer','gear','rev','shift','hits','crash','air','airborne','airV','bump','frontSpin','rearSpin','off','running','done','landingCount','landingShake','lastLanding','rearLock','rackTrim','roadWheelAngle'];
function course(id){
 const st=q.RallyStage.find(id),a=st.id==='fir-pass'?{'course.json':JSON.parse(fs.readFileSync(path.join(dist,'assets/course.json'))),'earth.raw':raw('assets/earth.raw.gz'),'grove.raw':raw('assets/grove.raw.gz'),'grove.json':JSON.parse(fs.readFileSync(path.join(dist,'assets/grove.json')))}:q.RallyStage.parse(raw('assets/stage-tour/'+st.pack),st);q.RallyStage.prepareBackdrop(a);return a['course.json'];
}
const c=course('panzerplatte');
function locate(c,d=972.847,kind='block',sign=1){
 const p=q.ie(c,d),lat=sign*(p[5]+1.2),px=p[0]+Math.cos(p[3])*lat,pz=p[1]-Math.sin(p[3])*lat;let best=null;
 for(const o of c.roadside.shapes){if(o.kind!==kind)continue;const b=o.b,x=(b[0]+b[1])*.5,z=(b[2]+b[3])*.5,v=Math.hypot(px-x,pz-z);if(!best||v<best.v)best={x,z,v};}
 assert(best);for(let j=0;j<8;j++){const p=q.ie(c,d);d+=Math.max(-2,Math.min(2,Math.sin(p[3])*(best.x-p[0])+Math.cos(p[3])*(best.z-p[1])));}
 const f=q.ie(c,d);return {d,lat:(best.x-f[0])*Math.cos(f[3])-(best.z-f[1])*Math.sin(f[3])};
}
const target=locate(c);
function make(Q,mode){
 Q.D.setMode(mode);const r=new Q.Sn(c);r.reset(false);r.running=true;return r;
}
function hit(Q,mode,speed,hz=120,{near=true,gas=0,ticks=240}={}){
 const r=make(Q,mode);r.d=target.d;r.lat=near?Math.sign(target.lat)*Math.max(0,Math.abs(target.lat)-3.1):0;
 r.yaw=Math.sign(target.lat)*Math.PI/2;r.vel=speed/3.6;r.gear=3;
 const trace=[],impacts=[];let last=0,seq=0,prevHit=false,hitStart=null;for(let i=0;i<Math.round(ticks*hz/120);i++){
  const a=performance.now();r.tick(1/hz,{auto:false,gas,brake:0,slide:0,turn:0});const elapsed=performance.now()-a;
  assert(finite(r),'NaN in '+mode+' '+speed);
  const s=Q.D.state(r),contact=!!s.lastContact;
  if(r.hits>last||s.sequence!==seq){impacts.push({i,elapsed,hit:r.hits,sequence:s.sequence,severity:s.total,zone:s.lastContact?.zone,type:s.lastContact?.type,closing:s.lastContact?.closing});if(hitStart==null)hitStart=i;}
  trace.push(fields.map(k=>r[k]??null));last=r.hits;seq=s.sequence;prevHit=contact;
 }
 return {r,s:Q.D.state(r),trace:plain(trace),impacts,hitStart};
}
const modeState=(r,s)=>({mode:s.mode,total:s.total,front:s.front,rear:s.rear,left:s.left,right:s.right,events:s.events.length,sequence:s.sequence,done:r.done,dnf:r.damageDNF||false,wrecked:!!s.wrecked,health:s.health?plain(s.health):null,lastType:s.lastContact?.type});
for(const model of ['works','gr','i20','a3']){
 q.RallyStage.activateVehicle(q.RallyStage.describeVehicle(model));old.RallyStage.activateVehicle(old.RallyStage.describeVehicle(model));
 for(const hz of [30,60,120]){
  for(const speed of [15,80,110,170]){
   const baseline=hit(old,'surface',speed,hz),off=hit(q,'off',speed,hz),surface=hit(q,'surface',speed,hz),full=hit(q,'full',speed,hz);
   assert.deepEqual(off.trace,baseline.trace,'Off V76 regression '+model+'/'+speed+'/'+hz);
   assert.deepEqual(surface.trace,baseline.trace,'Surface V76 regression '+model+'/'+speed+'/'+hz);
   assert.equal(off.s.total,0);assert(!surface.r.damageDNF&&!surface.r.done,'Surface must not mechanically DNF');
   assert(surface.s.lastContact||speed===15&&surface.r.hits===0,'real fixture missed contact');
   if(speed===15){assert.equal(full.s.total,0);assert(!full.s.wrecked);assert.deepEqual(full.trace,off.trace,'healthy Full not exact');}
   if(speed===170){assert.equal(full.s.total,1);assert.equal(full.s.wrecked,true);assert.equal(full.r.done,true);assert.equal(full.r.damageDNF,true);assert(surface.s.total>=.99&&!surface.r.done);}
   if(speed===80||speed===110){assert(full.s.total>0);assert(!full.s.wrecked);}
   report.stage.push({model,hz,speed,off:modeState(off.r,off.s),surface:modeState(surface.r,surface.s),full:modeState(full.r,full.s),contacts:full.impacts});
  }
 }
}
q.RallyStage.activateVehicle(q.RallyStage.describeVehicle('works'));
/* Compare actual torque under same starting condition after a true medium/high
   front collision. Restore chassis kinematics only, preserve actual damage state.
   Use a flat teaching course to avoid curve/grip/suspension noise. */
const flat={...c,stage:null,road:Array.from({length:3500},(_,i)=>[0,i-50,0,0,0,50]),solid:[],length:3200};
delete flat.roadside;delete flat.heightAt;
function damagedDrive(mode,speed){
 const done=hit(q,mode,speed,120);assert(!done.s.wrecked);const r=done.r;
 const healthy=make(q,mode),copy={...healthy};copy.c=flat;copy.cells=new Map;
 // WeakMap state of original car persists even if a separate run becomes UI player.
 for(const k of Object.keys(copy)){if(!/damage|contact|episode/i.test(k))r[k]=copy[k];}
 Object.assign(r,{d:200,lat:0,yaw:0,vel:32,side:0,gear:5,running:true,done:false,slip:0,steer:0,rev:4500});
 const health=done.s.health?plain(done.s.health):null,v0=r.vel;const vals=[];for(let j=0;j<120;j++){r.tick(1/120,{auto:false,gas:1,brake:0,turn:0,slide:0});assert(finite(r));vals.push(r.vel);}
 return {total:done.s.total,health,delta:r.vel-v0,trace:vals};
}
for(const speed of [80,110]){
 const surface=damagedDrive('surface',speed),full=damagedDrive('full',speed);
 assert(surface.total>.2&&full.total>.2);
 if(full.health?.engineTorque<.999)assert(surface.delta>0&&full.delta>0&&full.delta<surface.delta-.005,'damaged engine torque not reducing positive acceleration');
 report.mechanics.push({speed,surface,full});
}
// Actual lateral contact, followed by matched isolated steering input.
{
 const sideCourse=course('monte-lerno'),sideTarget=locate(sideCourse,848,'wall',1);
 function steeringTrial(mode){
  D.setMode(mode);const r=new q.Sn(sideCourse);r.reset(false);r.running=true;
  r.d=sideTarget.d;r.lat=Math.sign(sideTarget.lat)*Math.max(0,Math.abs(sideTarget.lat)-1.4);r.yaw=0;r.vel=8;r.side=Math.sign(sideTarget.lat)*110/3.6;r.gear=3;
  for(let i=0;i<120;i++)r.tick(1/120,{auto:false,gas:0,turn:0});const s=D.state(r);assert(s.right>.3&&s.front===0&&!s.wrecked);
  const healthy=make(q,mode),clean={...healthy};clean.c=flat;clean.cells=new Map;
  for(const k of Object.keys(clean))if(!/damage|contact|episode/i.test(k))r[k]=clean[k];
  Object.assign(r,{d:200,lat:0,yaw:0,vel:15,side:0,gear:3,running:true,done:false,slip:0,steer:0,rev:4500});
  for(let i=0;i<24;i++)r.tick(1/120,{auto:false,gas:.3,turn:.8});assert(finite(r));
  return {damage:s.total,right:s.right,engine:s.health?.engineTorque,steeringResponse:s.health?.steeringResponse,steer:r.steer,yaw:r.yaw,roadWheelAngle:r.roadWheelAngle};
 }
 const surface=steeringTrial('surface'),full=steeringTrial('full');
 assert(full.steeringResponse<1&&full.engine===1);assert(Math.abs(full.steer)<Math.abs(surface.steer));report.mechanics.push({type:'actual right-side impact / fixed steering',surface,full});
}
// Mode lock and repair/reset. Dedupe uses actual car instance with synthetic
// contact packet to isolate the episode maths (distinct from real fixture).
{
 const r=make(q,'full'),e=(t,v,key='concrete-a')=>({bodyB:key,closing:v,time:t,tick:Math.round(t*120),type:'wall',localX:0,localY:2,localNX:0,localNY:-1});
 const a=D.recordContact(r,e(0,20)),b=D.recordContact(r,e(2.4,20)),g=D.recordContact(r,e(2.5,28));assert(a.delta>0&&b.delta===0&&g.delta>0);assert.equal(D.state(r).events.length,2);
 const count=D.state(r).events.length;D.setMode('off',true);assert.equal(D.activeMode(r),'full');r.reset(false);assert.equal(D.state(r).total,0);assert.equal(D.activeMode(r),'off');assert.equal(D.state(r).events.length,0);
 report.dedupe.push({a:plain(a),b:plain(b),g:plain(g),eventsBeforeReset:count,eventsAfter:D.state(r).events.length});
}
// Completion path: extract and execute actual Vl browser function, using real
// DNF Sn from solver. Read/write local storage and DOM are instrumented sinks.
function completion(Q,trial){
 const r=trial.r,p=Q.s.indexOf('function rallyDamageRecordKey('),end=Q.s.indexOf('/* HANDLING_SETTINGS */',p);assert(p>=0&&end>p);
 const nodes=new Map,writes=[],gets=[],tapes=[],ctx={T:r,RallyDamagePrototype:Q.D,rallyTape:{seal(s){tapes.push(s)}},localStorage:{getItem(k){gets.push(k);return '38.5'},setItem(k,v){writes.push([k,v])}},V(k){if(!nodes.has(k))nodes.set(k,{});return nodes.get(k)},Di(v){return String(v)},Ce(){},ee:{update(){}},Ln(){},console};
 // Include helpers packaged directly alongside the result function when present.
 vm.runInNewContext(Q.s.slice(p,end)+';Vl()',ctx);
 return {writes,gets,tapes:tapes.length,result:nodes.get('result')?.textContent,best:nodes.get('best')?.textContent};
}
{
 const full=hit(q,'full',170),result=completion(q,full);assert.equal(full.r.damageDNF,true);assert.equal(result.writes.length,0);assert(/DNF|wreck/i.test(String(result.result)+' '+String(result.best)));
 report.pb.push({dnf:result});
 const surface=hit(q,'surface',80);surface.r.done=true;surface.r.clock=10;const s=completion(q,surface);
 const healthyFull=make(q,'full');healthyFull.done=true;healthyFull.clock=10;const f=completion(q,{r:healthyFull});
 assert.equal(s.writes.length,1);assert.equal(f.writes.length,1);assert.notEqual(s.writes[0][0],f.writes[0][0],'Full/surface PB keys not isolated');
 report.pb.push({surface:s,full:f});
}
// Actual DNF tape must restore intact state before impact and exact maximum
// damage after impact. Seeking cannot mutate the authoritative live car state.
{
 const r=make(q,'full');r.d=target.d;r.lat=0;r.yaw=Math.sign(target.lat)*Math.PI/2;r.vel=170/3.6;r.gear=3;
 const tape=new q.RallyRunTape(r);tape.capture(r,true);let onset=null;
 for(let i=0;i<240&&!r.done;i++){r.tick(1/120,{auto:false,gas:0});tape.capture(r);if(D.state(r).total>0&&onset===null)onset=r.t;}
 assert(r.done&&r.damageDNF&&D.state(r).wrecked);assert(tape.seal(r));assert(onset>0);
 const before=plain(D.state(r)),replay=new q.RallyReplaySession(tape);replay.setView('chase');
 function replayDamage(t){replay.seek(t);const f=replay.frame(16/9,{},{});return {total:f.vehicle?.damage?.total,wrecked:!!f.vehicle?.damage?.wrecked,frameMode:f.vehicle?.damage?.mode,catastrophicZone:f.vehicle?.damage?.catastrophicZone,catastrophicSeverity:f.vehicle?.damage?.catastrophicSeverity};}
 const first=replayDamage(0),last=replayDamage(tape.duration),again=replayDamage(0),lastAgain=replayDamage(tape.duration);
 assert.equal(first.total,0);assert.equal(last.total,before.total);assert.equal(last.wrecked,true);assert.equal(last.catastrophicZone,before.catastrophicZone);assert.equal(last.catastrophicSeverity,before.catastrophicSeverity);assert.deepEqual(first,again);assert.deepEqual(last,lastAgain);assert.deepEqual(before,plain(D.state(r)),'Replay changed live state');
 report.replay.push({duration:tape.duration,eventAt:onset,first,last,again,lastAgain});
}
// Real world contact and automatic recovery. Actual WorldGeography and
// collider query are production artifacts. No browser reload path in harness.
{
 const wq=boot(srcPath,true),wd=wq.D,wo=wq.RallyWorld,model=wo.get(),meta=JSON.parse(fs.readFileSync(path.join(dist,'assets/openworld/world-assets.json'))),packed=zlib.gunzipSync(fs.readFileSync(path.join(dist,'assets/openworld',meta.pack))),asset=wq.RallyWorldAssets.parse(new Uint8Array(packed.buffer,packed.byteOffset,packed.byteLength));
 const glSink=new Proxy({createBuffer:()=>({}),createFramebuffer:()=>({}),createTexture:()=>({}),createRenderbuffer:()=>({}),createVertexArray:()=>({})},{get:(o,k)=>k in o?o[k]:(typeof k==='string'&&k===k.toUpperCase()?0:()=>null)});
 const renderer=wq.WorldRender.create(glSink,model,{'world.assets':asset},{small:false});
 let wall;
 for(const e of model.edges){for(const t of [0,.25,.5,.75,1]){const p=e.points[Math.floor(t*(e.points.length-1))];wall=wq.WorldRender.colliders(model,p.x,p.z,36).find(o=>o.kind==='guardrail'&&o.bounds);if(wall)break;}if(wall)break;}
 assert(wall);
 const profiles=['works','bmw','ferrari'];
 for(const id of profiles){
  wq.RallyStage.activateVehicle(wq.RallyStage.describeVehicle(id));wd.setMode('full');const course=wo.createCourse(),r=new wq.Sn(course);r.reset(false);
  const h=wall.heading,dx=-Math.sin(h),dz=Math.cos(h),worldIdentity=course.world,trafficIdentity=wq.RallyWorldTraffic.active(model),clock0=r.clock,elapsed0=course.weatherElapsed??0;
  course.pose={x:wall.x+dx*2.25,y:wall.z+dz*2.25,heading:Math.atan2(-dx,-dz)};r.vel=175/3.6;r.gear=3;r.running=true;
  let wreckAt=null,wreckAtLocation=null,repairAt=null,stageDone=false,minSpeed=Infinity;
  for(let j=0;j<120*8;j++){
   wq.RallyWorldWeather.advance(r,1/120);r.tick(1/120,{auto:false,gas:0,brake:0});assert(finite(r));assert.strictEqual(course.world,worldIdentity,'world object reloaded');assert.strictEqual(wq.RallyWorldTraffic.active(model),trafficIdentity);
   const s=wd.state(r);if(s.wrecked&&wreckAt===null){wreckAt=r.t;wreckAtLocation=plain(course.pose);}
   if(wreckAt!==null&&!s.wrecked&&repairAt===null){repairAt=r.t;break;}
   if(wreckAt!==null)minSpeed=Math.min(minSpeed,Math.abs(r.vel));
   stageDone ||= !!r.done;
  }
  assert(wreckAt!==null,id+' actual world contact did not wreck');assert(repairAt!==null,id+' world never repaired');assert(repairAt-wreckAt>=2.9&&repairAt-wreckAt<8);assert(!stageDone);assert.equal(wd.state(r).total,0);assert(r.clock>=clock0);assert((course.weatherElapsed??0)>elapsed0,'world weather reset or stopped after recovery');
  const road=model.nearestRoad(course.pose.x,course.pose.y,10);
  const start=[r.d,r.lat,r.hits,r.vel,r.side];
  wo.contact(r,1/120);assert.deepEqual([r.d,r.lat,r.hits,r.vel,r.side],start,'repaired car overlaps a real object/traffic');
  assert.equal(wd.state(r).total,0);
  assert(road&&road.distance<road.width*.5+.2,id+' respawn not on drivable road');
  report.world.push({id,wreckAt,repairAt,wreckAtLocation,repairedPose:plain(course.pose),distanceToRoad:road.distance,mode:wd.activeMode(r),worldIdentity:true,trafficIdentity:true,repairedCollisionQueryClear:true,clock:r.clock,weatherElapsed:course.weatherElapsed});
 }
}
console.log(JSON.stringify(report,null,2));

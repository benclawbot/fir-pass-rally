'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),zlib=require('node:zlib'),path=require('node:path'),{performance}=require('node:perf_hooks');
const source=process.argv[2]||path.join(__dirname,'../../../dist/rally.js'),dist=path.resolve(process.argv[3]||path.join(__dirname,'../../../dist')),base=process.argv[4]||path.join(dist,'rally-44e7ef341fac09d4.js');
const report={healthy:[],forces:[],stage:[],world:[],replay:[],records:[],notes:[]};
const src=fs.readFileSync(source,'utf8');
function boot(file,world=false,car='works',extra=''){
 const text=fs.readFileSync(file,'utf8'),split=text.indexOf(world?'var Cn=':';function Es(r,e,t)');assert(split>0);
 const storage=new Map(),ctx={console,TextDecoder,URLSearchParams,location:{search:'?car='+car+(world?'&mode=world&x=-11246&z=-2602':'')+extra},performance,matchMedia:()=>({matches:false}),innerWidth:1280,innerHeight:720,devicePixelRatio:1,addEventListener(){},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,String(v))}};
 vm.runInNewContext(text.slice(0,split)+';globalThis.qa={Sn,ie,RallyStage,RallyBarriers,RallyWorld,RallyWorldTraffic,RallyRunTape,RallyReplaySession,Greenvale'+(world?',RallyWorldAssets,WorldRender':'')+'};})();',ctx);
 return {...ctx.qa,D:ctx.RallyDamagePrototype,storage};
}
const q=boot(source,true),old=boot(base,true);const D=q.D;
const raw=f=>{const b=zlib.gunzipSync(fs.readFileSync(path.join(dist,f)));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);};
const st=q.RallyStage.find('panzerplatte'),assets=q.RallyStage.parse(raw('assets/stage-tour/'+st.pack),st);q.RallyStage.prepareBackdrop(assets);
const course=assets['course.json'],flat={...course,stage:{world:true,worldMaterial:{grip:.99,rough:.06}},road:Array.from({length:17000},(_,i)=>[0,i-50,0,0,0,10000]),solid:[],length:16000};delete flat.roadside;delete flat.heightAt;
const fields=['t','clock','d','lat','yaw','slip','vel','side','steer','rackTrim','gear','rev','shift','hits','crash','air','airborne','airV','bump','frontSpin','rearSpin','off','running','done','landingCount','landingShake','lastLanding'];
const ids=Object.keys(D.profiles);
const mode=(kit,model,m)=>{kit.RallyStage.activateVehicle(kit.RallyStage.describeVehicle(model));kit.D.setMode(m)};
function start(kit,model,m,c=flat){mode(kit,model,m);const r=new kit.Sn(c);r.reset(false);r.d=300;return r;}
function input(r,i,dt){const t=i*dt;return t<1?{gas:.6,auto:true}:t<2?{gas:1,auto:true}:t<2.7?{gas:.85,turn:.17,auto:true}:t<3.5?{brake:.27,turn:-.22,auto:true}:t<4?{slide:.6,turn:.4,auto:true}:{gas:.48,turn:-.11,auto:true};}
function trace(kit,model,m,hz=120){const r=start(kit,model,m);let arr=[];for(let t=0;t<6*hz;t++){r.tick(1/hz,input(r,t,1/hz));arr.push(fields.map(k=>r[k]));}assert.equal(r.hits,0);assert.equal(kit.D.state(r).total,0);return arr;}
for(const id of ids)for(const hz of [30,60,120]){
 const a=trace(old,id,'surface',hz),b=trace(q,id,'off',hz),c=trace(q,id,'surface',hz),d=trace(q,id,'full',hz);
 assert.deepEqual(a,b,id+' Off regression');assert.deepEqual(a,c,id+' Surface regression');assert.deepEqual(a,d,id+' Full healthy regression');report.healthy.push({id,hz,frames:a.length});
}
function hit(r,zone,severity,id='injury'){
 // Invert original energy tuning to set isolated zone target exactly at a
 // documented threshold. Actual motion below is the production Sn solver.
 const p=D.state(r).profile,v=Math.sqrt((p.vMin/3.6)**2+severity*p.toughness*((p.vWreck/3.6)**2-(p.vMin/3.6)**2));
 return D.recordContact(r,{bodyB:id,type:'wall',zone,closing:v,time:r.t,tick:Math.round(r.t*120),localX:0,localY:1.9,localNX:0,localNY:-1});
}
for(const id of ids){
 const b=start(q,id,'full'),a=start(q,id,'full');hit(a,'front',.65);const h=D.mechanical(a);assert(Math.abs(h.engineTorque-.75)<1e-8);assert(!D.state(a).wrecked);
 for(let j=0;j<600;j++){b.tick(1/120,{gas:1,auto:true});a.tick(1/120,{gas:1,auto:true});}
 assert(a.vel<b.vel*.90,id+' torque loss not measured');assert(a.vel>0&&a.gear>=1);assert(!a.done);
 const healthy=b.vel,damaged=a.vel;
 // Test actual reverse acceleration with a front-damaged engine.
 a.vel=0;a.side=0;a.skid=null;a.gear=-1;a.shift=0;a.rev=1200;for(let j=0;j<180;j++)a.tick(1/120,{auto:false,gas:.8,back:.8});
 assert(a.vel<-.1&&a.vel>=-9.501,id+' reverse failed');
 const r=start(q,id,'full');hit(r,'rear',.65);assert(Math.abs(D.mechanical(r).rearGrip-.85)<1e-8);
 r.vel=24;r.gear=4;
 const u=start(q,id,'full');u.vel=24;u.gear=4;
 for(let j=0;j<80;j++){r.tick(1/120,{slide:.42,brake:.18,turn:.32,auto:false});u.tick(1/120,{slide:.42,brake:.18,turn:.32,auto:false});}
 assert(r.skid&&u.skid);assert(r.skid.rearCapacity<u.skid.rearCapacity);
 for(const t of [r,u])assert(Number.isFinite(t.vel)&&Number.isFinite(t.side)&&Math.hypot(t.skid.rearForce,t.skid.rearLateral)<=t.skid.rearCapacity*1.001);
 const z=start(q,id,'full');hit(z,'left',.65);assert(Math.abs(D.mechanical(z).steeringResponse-.90)<1e-8);
 const l=start(q,id,'full'),rr=start(q,id,'full');hit(l,'fl',.83);hit(rr,'fr',.83);
 assert(D.mechanical(l).punctureMask===1&&D.mechanical(rr).punctureMask===2);
 assert(D.mechanical(l).steeringPull<0&&D.mechanical(rr).steeringPull>0&&D.mechanical(l).rollingResistance>0);
 l.vel=rr.vel=15;l.gear=rr.gear=3;
 for(let j=0;j<120;j++){l.tick(1/120,{gas:.2,auto:false});rr.tick(1/120,{gas:.2,auto:false});}
 assert(l.yaw<0&&rr.yaw>0,id+' directional pull failed');
 assert(l.roadWheelAngle<0&&rr.roadWheelAngle>0);assert(l.vel>1&&rr.vel>1);
 report.forces.push({id,healthyKmh:healthy*3.6,frontDamageKmh:damaged*3.6,reverseKmh:a.vel*3.6,healthyRearCapacity:u.skid.rearCapacity,damagedRearCapacity:r.skid.rearCapacity,pullDegrees:D.mechanical(l).steeringPull*180/Math.PI,leftYaw:l.yaw,rightYaw:rr.yaw});
}
function locate(c,x,y,d){for(let i=0;i<8;i++){let p=q.ie(c,d);d+=Math.max(-3,Math.min(3,(x-p[0])*Math.sin(p[3])+(y-p[1])*Math.cos(p[3])))}const p=q.ie(c,d);return [d,(x-p[0])*Math.cos(p[3])-(y-p[1])*Math.sin(p[3])];}
const pp=q.ie(course,972.847),x=pp[0]+Math.cos(pp[3])*(pp[5]+1.2),y=pp[1]-Math.sin(pp[3])*(pp[5]+1.2);
let wall=null;for(const o of course.roadside.shapes){if(o.kind!=='block')continue;const b=o.b,xx=(b[0]+b[1])*.5,yy=(b[2]+b[3])*.5,d=Math.hypot(x-xx,y-yy);if(!wall||d<wall.d)wall={xx,yy,d};}assert(wall);
const [station,lat]=locate(course,wall.xx,wall.yy,972.847);
function crash(id,m,hz=120){const r=start(q,id,m,course);r.d=station;r.lat=0;r.yaw=Math.sign(lat)*Math.PI/2;r.vel=185/3.6;r.gear=6;
 const tape=new q.RallyRunTape(r),arr=[];for(let t=0;t<2*hz&&!r.done;t++){r.tick(1/hz,{gas:0,auto:false});tape.capture(r);arr.push(fields.map(k=>r[k]));}
 return {r,tape,arr,s:D.state(r)};}
for(const id of ['works','a3','gr','i20'])for(const hz of [30,60,120]){
 const off=crash(id,'off',hz),surface=crash(id,'surface',hz),full=crash(id,'full',hz);
 assert.deepEqual(off.arr,surface.arr,id+' severe Surface changes physics');
 assert(surface.s.wrecked&&surface.s.criticalImpact&&surface.s.catastrophicZone==='front'&&!surface.r.done);
 assert(D.state(full.r).wrecked&&full.r.done&&full.r.damageDNF&&full.r.d<course.length&&full.r.vel===0);
 assert(!full.r.recover());assert(full.tape.seal(full.r));assert(full.tape.resultDNF&&full.tape.damageMode==='full');
 const replay=new q.RallyReplaySession(full.tape);assert.equal(D.state(replay.state).total,0);
 replay.seek(full.tape.duration);assert(D.state(replay.state).wrecked&&D.state(replay.state).criticalImpact&&replay.state.damageDNF);const d=D.state(replay.state).seed;
 replay.seek(0);assert.equal(D.state(replay.state).total,0);replay.seek(full.tape.duration);assert.equal(D.state(replay.state).seed,d);assert(full.s.wrecked);
 assert(replay.frame(16/9,{}).vehicle.damage.wrecked);
 D.setMode('off',true);assert.equal(D.activeMode(full.r),'full');
 report.stage.push({id,hz,closingKmh:full.s.events[0]?.closing*3.6,zone:full.s.catastrophicZone,DNF:full.r.damageDNF,surfaceDrives:!surface.r.done,damageMode:full.tape.damageMode,tapeFrames:full.tape.length});
}
// Cumulative injury can wreck without claiming a single hard-impact event.
{const g=start(q,'works','full');hit(g,'front',.55,'a');hit(g,'rear',.45,'b');assert(D.state(g).wrecked&&!D.state(g).criticalImpact&&!D.state(g).catastrophicZone);g.tick(1/120,{gas:1,auto:true});assert(g.done&&g.damageDNF);}
// Exercise actual finish result function with DOM/storage adapters: DNF never
// writes, completed Full and Surface use separate keys.
{
 const at=src.indexOf('function rallyDamageRecordKey('),end=src.indexOf('/* HANDLING_SETTINGS */',at);
 const values={},store=new Map(),ctx={V:id=>(values[id]??={}),Ce(){},ee:{update(){}},Ln(){},Di:n=>n.toFixed(2),localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,String(v))},RallyDamagePrototype:D,rallyTape:null,T:null};
 vm.runInNewContext(src.slice(at,end)+';globalThis.finish=Vl;',ctx);
 let r=start(q,'works','full',course);r.clock=50;r.damageDNF=true;ctx.T=r;ctx.finish();assert.equal(store.size,0);assert.equal(values.result.textContent,'DNF');
 r.damageDNF=false;ctx.finish();assert.equal(store.get('firPass.tour.v1.panzerplatte.full'),'50');
 r=start(q,'works','surface',course);r.clock=40;ctx.T=r;ctx.finish();assert.equal(store.get('firPass.tour.v1.panzerplatte'),'40');assert.equal(store.get('firPass.tour.v1.panzerplatte.full'),'50');
 report.records.push({DNF:'no PB',full:store.get('firPass.tour.v1.panzerplatte.full'),surface:store.get('firPass.tour.v1.panzerplatte')});
}
const world=q.RallyWorld.get(),meta=JSON.parse(fs.readFileSync(path.join(dist,'assets/openworld/world-assets.json'))),packed=zlib.gunzipSync(fs.readFileSync(path.join(dist,'assets/openworld',meta.pack))),asset=q.RallyWorldAssets.parse(new Uint8Array(packed.buffer,packed.byteOffset,packed.byteLength));
const identity=()=>Object.create(null),glSink=new Proxy({createBuffer:identity,createFramebuffer:identity,createTexture:identity,createRenderbuffer:identity,createVertexArray:identity},{get:(o,k)=>k in o?o[k]:(typeof k==='string'&&k===k.toUpperCase()?0:()=>null)});
q.WorldRender.create(glSink,world,{'world.assets':asset},{small:false});
let rail;for(const e of world.edges){for(const t of [0,.25,.5,.75,1]){const p=e.points[Math.floor(t*(e.points.length-1))];rail=q.WorldRender.colliders(world,p.x,p.z,36).find(o=>o.kind==='guardrail'&&o.bounds);if(rail)break;}if(rail)break;}assert(rail);
function worldCrash(id){
 mode(q,id,'full');const c=q.RallyWorld.createCourse(),r=new q.Sn(c);r.reset(false);c.weatherElapsed=345.5;
 const h=rail.heading,dx=-Math.sin(h),dz=Math.cos(h);c.pose={x:rail.x+dx*2.25,y:rail.z+dz*2.25,heading:Math.atan2(-dx,-dz)};r.vel=190/3.6;r.gear=Math.min(5,6);
 let impact;for(let i=0;i<120&&!impact;i++){r.tick(1/120,{auto:false});if(D.state(r).wrecked)impact=D.state(r);}
 assert(impact?.criticalImpact,id+' no real world wreck');assert(!r.done&&!r.damageDNF&&D.mechanical(r).immobilized);assert(!r.recover());const time=impact.wreckTime,identity=c.world,weatherElapsed=c.weatherElapsed,weatherHour=c.weather.hour,traffic=q.RallyWorldTraffic.active(world),distance=r.worldDistance;
 assert.equal(D.mechanical(r).engineTorque,0);let repaired=false;
 while(r.t<time+9&&!repaired){r.tick(1/120,{gas:1,auto:true});repaired=D.state(r)!==impact;}
 assert(repaired,id+' safe repair timeout');assert(r.t>=time+3-1e-7);assert.strictEqual(c.world,identity);assert.equal(c.weatherElapsed,weatherElapsed);assert.equal(c.weather.hour,weatherHour);assert.strictEqual(q.RallyWorldTraffic.active(world),traffic);assert(r.worldDistance>=distance);assert.equal(D.state(r).total,0);assert.equal(D.activeMode(r),'full');assert.equal(r.vel,0);assert(r.clock>=time);
 const p=c.pose;assert.equal(traffic.contacts(p.x,p.y,q.RallyWorld.height(c,p.x,p.y),7).length,0);const road=world.nearestRoad(p.x,p.y,25);assert(road&&road.distance<=road.width*.35&&world.sample(p.x,p.y).roadWeight>=.85);
 report.world.push({id,closingKmh:impact.events[0].closing*3.6,delay:r.t-time,worldIdentity:true,weatherClockPreserved:true,damageAfter:D.state(r).total,repairSpeed:r.vel});
}
for(const id of ids)worldCrash(id);
console.log(JSON.stringify(report,null,2));

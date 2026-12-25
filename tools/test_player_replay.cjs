/* Capture and replay every complete shipped route using ordinary actual player physics,
   including true loaded stage geometry. Separate checks cover event discontinuities. */
'use strict';const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib'),crypto=require('node:crypto');
const html=fs.readFileSync('dist/index.html','utf8'),entry=html.match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1],src=fs.readFileSync('dist/'+entry,'utf8');
assert.equal(entry,'rally-'+crypto.createHash('sha256').update(src).digest('hex').slice(0,16)+'.js');
const cut=src.indexOf(';function Es(r,e,t)');assert.ok(cut>0);
const ctx={console,TextDecoder,URLSearchParams};vm.createContext(ctx);vm.runInContext(src.slice(0,cut)+';globalThis.qa={Sn,ie,RallyStage,RallyRunTape,RallyReplaySession,rallyReplayMaxChunks,rallyReplayChunk};})();',ctx);
const {Sn,ie,RallyStage,RallyRunTape,RallyReplaySession,rallyReplayMaxChunks,rallyReplayChunk}=ctx.qa,clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
assert.equal(RallyStage.all.length,8);assert.equal(RallyStage.find('missing').id,'fir-pass');
const results=[],dt=1/120,eps=(a,b,e=1e-5)=>assert.ok(Math.abs(a-b)<=e,a+' != '+b);
const fields=['d','lat','yaw','vel','side','steer','roadWheelAngle','frontSpin','rearSpin','gear','rev','shift','air','airborne','landingCount','landingShake','hits','recoveries','brake','gas','clock','t'];
const compact=g=>Object.fromEntries(fields.map(k=>[k,g[k]]));
const same=(a,b)=>{for(const k of fields){if(a[k]===null||b[k]===null||typeof a[k]==='boolean'||['gear','hits','recoveries','landingCount'].includes(k))assert.equal(a[k],b[k],k);else if(Number.isFinite(a[k])&&Number.isFinite(b[k]))eps(a[k],b[k],k==='rev'?.0015:k==='d'?.0004:k==='t'||k==='clock'?1e-8:.00002);}};
function finiteFrame(frame){assert(frame.world.every(Number.isFinite));assert(frame.chassis.every(Number.isFinite));if(frame.chase){assert(frame.vehicle.tyre.every(m=>m.every(Number.isFinite)));assert(frame.vehicle.model.every(Number.isFinite));}}

for(const st of process.argv.includes("--events")?[]:process.argv.includes("--quick")?RallyStage.all.filter(s=>["fir-pass","fafe"].includes(s.id)):RallyStage.all){
 let course,earth,groups;
 if(st.id==='fir-pass'){const raw=name=>{const b=zlib.gunzipSync(fs.readFileSync('dist/assets/'+name+'.gz'));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};const a={'course.json':JSON.parse(fs.readFileSync('dist/assets/course.json')),'earth.raw':raw('earth.raw'),'grove.raw':raw('grove.raw'),'grove.json':JSON.parse(fs.readFileSync('dist/assets/grove.json'))};RallyStage.prepareBackdrop(a);course=a['course.json']}
 else{
  const zip=fs.readFileSync('dist/assets/stage-tour/'+st.pack);assert.equal(crypto.createHash('sha256').update(zip).digest('hex'),st.sha);const raw=zlib.gunzipSync(zip),buf=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),data=RallyStage.parse(buf,st);course=data['course.json'];earth=new Float32Array(data['earth.raw']);groups=data['grove.json'];
  assert.ok(earth.every(Number.isFinite));assert.ok(course.road.every(r=>r.length===6&&r.every(Number.isFinite)&&r[5]>2));assert.ok(course.lights.every(Number.isFinite));assert.ok(course.solid.every(r=>r.every(Number.isFinite)));assert.throws(()=>RallyStage.parse(buf,RallyStage.find('nope')));
  const rs=data['ranges.json'];assert.equal(rs.reduce((n,row)=>n+row[3],0),earth.length/12);assert.ok(rs.every(r=>r[2]>0&&r[3]>=r[2]));assert.ok(groups.every(q=>Number.isInteger(q)&&q>=0));RallyStage.prepareBackdrop(data);
 }
 assert.ok(course.roadside&&course.roadside.shapes.length>100,'rendered collision index missing');const g=new Sn(course);assert.ok(g.demo);g.tick(.1,{});assert.ok(g.frame(2.0,false).world.every(Number.isFinite));g.reset(false);assert.ok(!g.demo);
 // Test recovery before driving: a stopped car recovers to the same progress and retains stage clock.
 g.lat=8;g.clock=9;let recoverS=g.d;assert.ok(g.recover());assert.equal(g.d,recoverS);assert.equal(g.clock,9);assert.equal(g.lat,0);assert.equal(g.recoveries,1);g.reset(false);const tape=new RallyRunTape(g),checkpoints=[];
 let maxLat=0,maxAir=0,airEvents=0,air=false,maxSp=0,gripMin=1,gripMax=0,lastD=0,stalled=0,ticks=0;
 const kappa=d=>(ie(course,d+2)[3]-ie(course,d-2)[3])/4;
 while(!g.done&&ticks++<240*120){
  // Watch upcoming curvature; slow well before tight turns instead of cutting the road.
  const tyre=RallyStage.surface(course.stage,g.d);let maxCurve=.006;
  for(let off=0;off<=Math.max(20,g.vel*1.45);off+=4)maxCurve=Math.max(maxCurve,Math.abs(kappa(g.d+off)));
  const target=Math.max(5.8,Math.min(18,Math.sqrt(2.5*tyre.grip/maxCurve)));
  const here=ie(course,g.d),ahead=ie(course,g.d+Math.max(3.5,2.5+g.vel*.27)),hd=here[3]+g.yaw;
  const dx=ahead[0]-here[0]-Math.cos(here[3])*g.lat,dy=ahead[1]-here[1]+Math.sin(here[3])*g.lat;
  const demand=2*(dx*Math.cos(hd)-dy*Math.sin(hd))/Math.max(25,dx*dx+dy*dy),limit=.465/(1+Math.abs(g.vel)**2*.0047);
  const turn=clamp(Math.atan(demand*2.45)/limit,-1,1);
  g.tick(1/120,{turn,gas:clamp((target-g.vel)*.45,0,1),brake:clamp((g.vel-target)*.34,0,1),slide:0,back:0,auto:true});tape.capture(g);if(ticks%251===0||g.done)checkpoints.push(compact(g));
  if(!Number.isFinite(g.d)||!Number.isFinite(g.lat))throw Error(st.id+' nonfinite driving state');
  maxAir=Math.max(maxAir,g.air||0);maxSp=Math.max(maxSp,g.vel);maxLat=Math.max(maxLat,Math.abs(g.lat));assert.equal(g.hits,0,st.id+' unintended contact at '+g.d);gripMin=Math.min(gripMin,tyre.grip);gripMax=Math.max(gripMax,tyre.grip);
  if(g.air>.035&&!air)airEvents++;air=g.air>.035;
  if(ticks%120===0){if(g.d-lastD<.30)stalled++;lastD=g.d;assert.ok(g.frame(19.5/9,ticks%240===0).world.every(Number.isFinite))}
 }
 assert.ok(g.done,st.id+' did not finish '+g.d.toFixed(1)+'/'+course.length+'; lat='+g.lat+' hits='+g.hits);
 assert.equal(g.d,course.length);assert.ok(g.clock>30);assert.equal(g.recoveries,0);
 assert(tape.seal(g));assert.equal(tape.resultClock,g.clock);assert.equal(tape.resultHits,g.hits);
 assert.equal(tape.sample(tape.duration).d,course.length);assert.equal(tape.sample(tape.duration).done,true);assert(tape.bytes<48*1024*1024);
 for(const actual of checkpoints)same(tape.sample(actual.t-tape.origin),actual);
 const sealed=JSON.stringify(compact(g)),play=new RallyReplaySession(tape);assert.notEqual(play.state,g);assert.equal(play.state.c,course);
 for(const fraction of [0,.01,.34,.89,.13,1,.52,0]){
  play.seek(tape.duration*fraction);
  const actual=tape.sample(tape.duration*fraction);same(play.state,actual);
  for(const view of ['chase','driver','behind']){play.setView(view);const frame=play.frame(19.5/9,{});finiteFrame(frame);assert.equal(frame.s,actual.d);assert.equal(frame.t,actual.t);assert.equal(frame.gear,actual.gear);assert.equal(frame.rpm,actual.rev);if(view!=='chase')assert.equal(frame.stageClock,Math.min(599999,Math.floor(actual.clock*100)));assert.equal(frame.fp,view==='driver');assert.equal(!!frame.chase,view==='chase');}
  assert.equal(JSON.stringify(compact(g)),sealed,'replay mutated the completed run');
 }
 play.seek(0);play.playing=true;for(let i=0;i<125;i++)assert(play.advance(.017));eps(play.time,2.125,1e-8);
 play.playing=false;const held=play.time;assert.equal(play.advance(.1),false);assert.equal(play.time,held);
 play.seek(tape.duration-.02);play.playing=true;play.advance(.08);assert.equal(play.time,tape.duration);assert.equal(play.playing,false);
 results.push({id:st.id,length:course.length,time:+g.clock.toFixed(2),replayTime:+tape.duration.toFixed(3),frames:tape.length,MB:+(tape.bytes/1048576).toFixed(2),matchedKeyframes:checkpoints.length,replayPoseChecks:24});
}
console.log(JSON.stringify(results,null,2));
console.log('PASS '+results.length+' complete loaded stage replays, '+results.reduce((n,r)=>n+r.length,0)+' m actual live driving; '+results.reduce((n,r)=>n+r.matchedKeyframes,0)+' measured keyframes retained.');

// Real Fafe crest test: complete a shortened TEST route on the production
// road profile at 100km/h. Capture only genuine ticks, including the jump.
const fafe=RallyStage.find('fafe'),fraw=zlib.gunzipSync(fs.readFileSync('dist/assets/stage-tour/'+fafe.pack)),fdata=RallyStage.parse(fraw.buffer.slice(fraw.byteOffset,fraw.byteOffset+fraw.byteLength),fafe);
const crest={...fdata['course.json'],length:1763+72},flight=new Sn(crest);flight.reset(false);flight.d=1763-45;flight.vel=100/3.6;flight.gear=4;
const jumpTape=new RallyRunTape(flight);let airborne=0,landing=0,maxAir=0,jumpTime=0,landTime=0;
for(let i=0;i<21*120&&!flight.done;i++){
 const h=ie(crest,flight.d),ahead=ie(crest,flight.d+6+.72*flight.vel),hd=h[3]+flight.yaw,dx=ahead[0]-h[0]-flight.lat*Math.cos(h[3]),dy=ahead[1]-h[1]+flight.lat*Math.sin(h[3]);
 const steer=clamp(Math.atan(2.45*2*(dx*Math.cos(hd)-dy*Math.sin(hd))/Math.max(1,dx*dx+dy*dy))/(.465/(1+.0047*flight.vel*flight.vel)),-1,1);
 flight.tick(dt,{gas:clamp(.41+(100/3.6-flight.vel)*.55,0,1),brake:clamp((flight.vel-100/3.6)*.32,0,1),turn:steer,auto:true});jumpTape.capture(flight);
 if(flight.airborne){airborne++;if(flight.air>maxAir){maxAir=flight.air;jumpTime=flight.t-jumpTape.origin}}
 if(flight.landingCount>landing){landing=flight.landingCount;landTime=flight.t-jumpTape.origin;}
}
assert(flight.done&&jumpTape.seal(flight)&&airborne>25&&maxAir>.20&&landing>0);
const replayJump=new RallyReplaySession(jumpTape);replayJump.seek(jumpTime);assert(replayJump.state.airborne&&replayJump.state.air>.20);replayJump.setView("chase");const flyingFrame=replayJump.frame(16/9,{});assert.equal(flyingFrame.vehicle.grounded,false);finiteFrame(flyingFrame);
replayJump.seek(landTime);assert(!replayJump.state.airborne&&replayJump.state.landingCount===landing&&replayJump.state.lastLanding>.6&&replayJump.state.landingShake>0);assert(replayJump.frame(16/9,{}).vehicle.grounded);

// Tire phase, brake and steering on a wide flat TEST strip. Record a
// genuine handbrake slide and recovery, not invented state in the tape.
const flat={...crest,stage:null,road:Array.from({length:1000},(_,i)=>[0,i-50,0,0,0,96]),solid:[],length:135},drift=new Sn(flat);drift.reset(false);drift.d=10;drift.vel=55/3.6;drift.gear=3;
const driftTape=new RallyRunTape(drift);let lockTime=null,oldLat=null;
for(let i=0;i<120;i++){
 const sec=i/120;drift.tick(dt,sec<.4?{brake:.42}:sec<.55?{brake:.12,turn:.78}:{slide:1,turn:.78});driftTape.capture(drift);
 if(drift.rearLock>.99&&lockTime===null){lockTime=drift.t-driftTape.origin;oldLat=drift.lat;}
}
assert(lockTime!==null);const recoveredAt=drift.t-driftTape.origin,pre=compact(drift);driftTape.capture(drift,true);assert(drift.recover());driftTape.capture(drift,true);
assert(pre.lat!==drift.lat);for(let i=0;i<20*120&&!drift.done;i++){drift.tick(dt,{gas:1,auto:true});driftTape.capture(drift);}
assert(drift.done&&driftTape.seal(drift));const playback=new RallyReplaySession(driftTape),lock=driftTape.sample(lockTime); assert(lock.rearLock>.99&&Math.abs(lock.steer)>.5&&lock.skid);
playback.setView("chase");playback.seek(lockTime);const slide=playback.frame(16/9,{});assert(slide.vehicle.rearLock>.99&&Math.abs(slide.vehicle.steer)>.03&&slide.vehicle.rearWheelSpeed<slide.vehicle.frontWheelSpeed);
const justBefore=driftTape.sample(recoveredAt-1e-5),justAfter=driftTape.sample(recoveredAt);
assert.equal(justBefore.recoveries,0);assert.equal(justAfter.recoveries,1);assert.equal(justAfter.lat,0);eps(justBefore.lat,pre.lat,.0001);
playback.seek(recoveredAt-dt*.1);playback.playing=true;assert(playback.advance(dt*.2));assert(playback.visualReset&&playback.audioReset);
const resetFrame=playback.frame(16/9,{});assert(resetFrame.replayReset);assert(!playback.frame(16/9,{}).replayReset);
const first=driftTape.row(10),second=driftTape.row(11),mid=driftTape.sample((first.t+second.t)/2-driftTape.origin),a=driftTape.sample(first.t-driftTape.origin),b=driftTape.sample(second.t-driftTape.origin);
eps(mid.d,(a.d+b.d)/2,.0001);const delta=Math.atan2(Math.sin(b.frontSpin-a.frontSpin),Math.cos(b.frontSpin-a.frontSpin));eps(Math.atan2(Math.sin(mid.frontSpin-a.frontSpin),Math.cos(mid.frontSpin-a.frontSpin)),delta/2,.00001);
// Bounded recorder refuses to present an oversized incomplete tape.
const oversized=new Sn(flat);oversized.reset(false);const bound=new RallyRunTape(oversized);oversized.running=true;
for(let i=1;i<=rallyReplayMaxChunks*rallyReplayChunk+1;i++){oversized.t=i*dt;bound.capture(oversized);if(bound.overflow)break}
assert(bound.overflow);assert.equal(bound.bytes,0);assert.equal(bound.playable,false);
console.log(JSON.stringify({jumpHeight:maxAir,airborneSubsteps:airborne,landingCount:landing,recordedLanding:replayJump.state.lastLanding,driftLock:slide.vehicle.rearLock,recoveryBoundary:recoveredAt,maxTapeMinutes:rallyReplayMaxChunks*rallyReplayChunk/120/60}));
console.log('PASS actual jump/landing, wheel phase, handbrake, recovery cut, finite cameras, both-way seek, pause/restart, immutable finished state and bounded memory.');
// Run the actual UI seek-baseline code through the production audio bridge.
// Scrubbing over a landing must not fire its sound; normal sequential
// playback must deliver the same event exactly once.
const {Rn}=new Function('document','RallyStage',src.slice(src.indexOf('function rallyStageTyres('),src.indexOf('var Cn=',src.indexOf('class RallyNativeAudio{')))+';return {Rn};')({hidden:false},RallyStage);
const audio=new Rn(),packets=[];audio.live=true;audio.node={port:{postMessage(d){packets.push(d)}}};
const baseline=new Function('ee',fs.readFileSync('tools/replay/ui.js','utf8')+';return replayAudioBaseline;')(audio);
const soundReplay=new RallyReplaySession(jumpTape);baseline(soundReplay.state);audio.update(soundReplay.state,false);
const startSerial=packets.at(-1).landingSerial;soundReplay.seek(landTime+.1);baseline(soundReplay.state);audio.update(soundReplay.state,false);
assert.equal(packets.at(-1).landingSerial,startSerial,'a scrub replayed a skipped landing');assert.equal(packets.at(-2).active,false);
soundReplay.seek(0);baseline(soundReplay.state);audio.update(soundReplay.state,false);soundReplay.playing=true;
let firstLanding=null;
while(soundReplay.playing){soundReplay.advance(1/60);audio.update(soundReplay.state,!soundReplay.playing);
 const packet=packets.at(-1);if(packet.landingSerial>startSerial&&firstLanding===null){firstLanding=packet;assert(!packet.airborne);assert(packet.landingImpact>.6);}}
assert(firstLanding);assert.equal(packets.at(-1).landingSerial,startSerial+landing);assert.equal(packets.at(-1).active,false,'sound did not stop at replay end');
console.log('PASS replay audio bridge: existing RPM/gear and actual landing telemetry, no skipped-event sounds, exactly one real landing, silence at pause/finish.');

/* V38 regression: compare the release car, not a separate imitation, to the
 * immutable V37 build. Grip comes from the packaged roads. Straight wide lanes
 * isolate the tyres; the last group uses unmodified stage geometry and curves. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {course,car,runHairpin}=require('./test_handbrake_rotation.cjs');
const prior=fs.readFileSync('dist/rally-579311c24dc5bbd4.js','utf8');
const entry=fs.readFileSync('dist/index.html','utf8').match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1];
const now=fs.readFileSync(process.env.RALLY_TEST_SOURCE||'dist/'+entry,'utf8');
const cars=['works','i20','gr','a3'],profiles=[['wet','fir-pass',100],['gravel','ouninpohja',100],['fafe','fafe',1500],['sardinia','monte-lerno',100],['asphalt','turini-entrevaux',217],['snow','vargasen',150],['concrete','panzerplatte',220],['welsh','sweet-lamb',525],['ice','turini-entrevaux',737]];
const trials={
 // speed (km/h), steer, service brake, lever, duration (s).
 service:[65,.65,.55,0,.85],heavy:[75,.85,.8,0,.65],trail:[85,.65,.45,0,.65],
 light:[65,.65,0,.50,.45],lever:[65,.65,0,1,.45],tap:[80,.65,.15,1,.28],
 both:[75,.8,.55,.8,.55],digital:[80,1,0,1,.65]};
const rad=Math.PI/180,r=x=>+x.toFixed(2),mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
function boot(source,id){
 const c={TextDecoder,URLSearchParams,location:{search:'?car='+id}},end=source.indexOf(';function Es(r,e,t)');
 assert(end>0);vm.runInNewContext(source.slice(0,end)+';globalThis.vehicle={Sn,ie,RallyStage,RallyRunTape};})();',c);
 const q=c.vehicle;assert.equal(q.RallyStage.sedan.id,id);q.cache=new Map;return q;
}
function drive(q,stage,station,type,sign=1,hz=120,assist=true,trace=false){
 const [kph,pedalSteer,brake,slide,hold]=trials[type],g=car(q,course(q,stage,true),station,kph),tape=trace?new q.RallyRunTape(g):null;
 let peak=0,held=0,exit=0,holdHeading=0,locked=0,measured=0,rollingFront=0,releaseAt=0,visualFrames=0;
 for(let i=0;i<Math.round((.35+hold+1.35)*hz);i++){
  const t=i/hz,active=t>=.35&&t<.35+hold,cmd=t<.35?{turn:sign*pedalSteer,gas:.24}:active?{turn:sign*pedalSteer,brake,slide}:{gas:.34,turn:0};
  const beforeF=g.frontSpin,beforeR=g.rearSpin;
  g.tick(1/hz,{...cmd,auto:false,brakeAssist:assist});tape?.capture(g);
  const beta=Math.atan2(-g.side,g.vel)/rad;
  if(t>=.35)peak=Math.max(peak,Math.abs(beta));
  if(active){
   held=beta*sign;holdHeading=g.yaw/rad*sign;locked=Math.max(locked,g.rearLock||0);
   if(!brake&&slide&&g.skid){
    assert.equal(g.skid.frontBrakeTorque,0,'lever must not brake the front');
    if(g.rearLock>.999&&beforeR===g.rearSpin&&Math.abs(beforeF-g.frontSpin)>.001)rollingFront++;
   }
  }
  if(g.skid?.frontCapacity){const s=g.skid,k=s.longGripScale;
   assert(Math.hypot(s.frontForce/k,s.frontLateral)<=s.frontCapacity+1e-7);
   assert(Math.hypot(s.rearForce/k,s.rearLateral)<=s.rearCapacity+1e-7);measured++;}
  // Verify the actual recorded cabin rim pose during a genuine rack unwind.
  if(tape&&t>.35+hold&&Math.abs(g.rackTrim||0)>.025&&g.steer*g.roadWheelAngle<0){
   assert((g.steer+g.rackTrim)*g.roadWheelAngle>=-1e-9);
   const snap=tape.sample(g.t-tape.origin),replay=Object.assign(Object.create(Object.getPrototypeOf(g)),g,snap);
   assert(Math.abs(g.rackTrim-snap.rackTrim)<1e-5);
   const a=g.frame(16/9,true).parts,b=replay.frame(16/9,true).parts;
   assert(a[1].every((x,j)=>Math.abs(x-b[1][j])<1e-5));visualFrames++;
  }
  if(t>.35+hold&&Math.abs(beta)<3&&releaseAt===0)releaseAt=t-.35-hold;
  assert(Number.isFinite(beta+g.d+g.vel+g.slip));exit=beta*sign;
 }
 assert.equal(g.hits,0);assert(measured>0);
 return{peak,held,exit,holdHeading,locked,rollingFront,releaseAt,visualFrames};
}
function straightStop(q,id,station,pedal,assist){
 const g=car(q,course(q,id,true),station,100);g.gear=4;
 const trace=[];
 for(let i=0;i<1500&&g.vel>.2;i++){
  g.tick(1/120,{brake:pedal,brakeAssist:assist,auto:false});
  assert.equal(g.side,0);assert.equal(g.yaw,0);assert.equal(g.slip,0);
  trace.push([g.vel,g.d,g.rev,g.gear,g.rearLock,g.skid?.frontWheel,g.skid?.wheel]);
 }assert(g.vel<=.2);return trace;
}
let rows=[],real=[],stops=0,mirrors=0,direct=0,rates=0,visible=0,locks=0;
for(const id of cars){
 const b=boot(prior,id),a=boot(now,id);
 for(const [surface,stage,d] of profiles){
  for(const pedal of [.45,1])for(const assist of [true,false]){
   assert.deepEqual(straightStop(a,stage,d,pedal,assist),straightStop(b,stage,d,pedal,assist));stops++;}
  for(const kind of Object.keys(trials)){
   const left=drive(a,stage,d,kind,-1),v38=drive(a,stage,d,kind),v37=drive(b,stage,d,kind);
   assert(Math.abs(v38.peak-left.peak)<1e-6&&Math.abs(v38.holdHeading-left.holdHeading)<1e-6);mirrors++;
   assert(v38.peak<v37.peak*.96,id+'/'+surface+' '+kind+' before='+v37.peak+' now='+v38.peak);
   assert(v38.holdHeading>2,'must retain a real turning response');assert(v38.holdHeading>v37.holdHeading*.50,'stability should not mean refusing to turn');
   if(kind==='lever'||kind==='digital'){assert(v38.locked>.999&&v38.rollingFront>3);locks++;}
   if(kind==='tap')assert(Math.abs(v38.exit)<4.5,'released short lever tap did not settle: '+id+'/'+surface+' '+v38.exit);
   rows.push({id,surface,kind,old:v37.peak,now:v38.peak,oldExit:v37.exit,newExit:v38.exit});
  }
  for(const kind of ['service','tap','both']){
   const old=drive(b,stage,d,kind,1,120,false),off=drive(a,stage,d,kind,1,120,false),mirror=drive(a,stage,d,kind,-1,120,false);
   assert(off.peak<=old.peak*1.01 && Math.abs(off.peak-mirror.peak)<1e-6);
   direct++;
  }
  for(const kind of ['service','lever']){
   const a120=drive(a,stage,d,kind),a60=drive(a,stage,d,kind,1,60),a30=drive(a,stage,d,kind,1,30);
   for(const x of [a60,a30])assert(Math.abs(x.held-a120.held)<3.5&&Math.abs(x.holdHeading-a120.holdHeading)<4.5);rates+=2;
  }
 }
 for(const stage of ['monte-lerno','turini-entrevaux','panzerplatte','ouninpohja']){
  const nd=runHairpin(a,stage),od=runHairpin(b,stage);assert.equal(nd.hits,0);
  assert(Math.abs(nd.peakBeta)>21&&Math.abs(nd.peakBeta)<50);
  assert(nd.rollingLockedFrames>12&&Math.abs(nd.exit.beta)<3&&nd.maxOffset<3.2&&nd.exit.kmh>30);
  real.push({id,stage,peak:r(Math.abs(nd.peakBeta)),oldPeak:r(Math.abs(od.peakBeta)),offset:r(nd.maxOffset),hits:nd.hits});
 }
 const cab=drive(a,'ouninpohja',100,'tap',1,120,true,true);assert(cab.visualFrames>12);visible+=cab.visualFrames;
}
const summary={carSurfacePairs:cars.length*profiles.length,matchedTrials:rows.length,mirrors,direct,rates,exactStraightStops:stops,lockedCases:locks,matchedRackReplayFrames:visible,
 means:Object.fromEntries(Object.keys(trials).map(k=>{const a=rows.filter(x=>x.kind===k);return[k,{V37:r(mean(a.map(x=>x.old))),V38:r(mean(a.map(x=>x.now)))}]})),
 examples:rows.filter(x=>x.id==='works'&&['gravel','snow'].includes(x.surface)&&['service','tap'].includes(x.kind)).map(x=>({...x,old:r(x.old),now:r(x.now),oldExit:r(x.oldExit),newExit:r(x.newExit)})),realHairpins:real};
console.log(JSON.stringify(summary,null,2));console.log('PASS V38 lower combined-brake and lever sideslip, full rear-only lock, physical turn/release and replay, unchanged straight stops, four cars and unmodified real hairpins.');

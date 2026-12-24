/* Real brake/handbrake force model validation, using production Sn, actual
 * packaged surface profiles, matched V32 input and real stage bends.
 * No measurements here are asserted to be real-car telemetry. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const entry=fs.readFileSync('dist/index.html','utf8').match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1];
const baseline=fs.readFileSync('dist/rally-b7b7b197648497c2.js','utf8'),candidate=fs.readFileSync(process.env.RALLY_TEST_SOURCE||'dist/'+entry,'utf8');
const ids=['works','a3','gr','i20'],surfaces=[['turini-entrevaux',217],['ouninpohja',100],['vargasen',150],['turini-entrevaux',737],['fir-pass',100]];
const rad=Math.PI/180,deg=x=>x/rad,clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function load(src,id){
 const box={TextDecoder,URLSearchParams,console,location:{search:'?car='+id}};
 vm.runInNewContext(src.slice(0,src.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,ie,RallyStage};})();',box);const q=box.qa;
 assert.equal(q.RallyStage.sedan.id,id);q.cache=new Map;return q;
}
function course(q,id,flat=true){
 const key=id+flat;if(q.cache.has(key))return q.cache.get(key);
 const stage=q.RallyStage.find(id);let c;
 if(id==='fir-pass')c=JSON.parse(fs.readFileSync('dist/assets/course.json'));
 else{const b=zlib.gunzipSync(fs.readFileSync('dist/assets/stage-tour/'+stage.pack));c=q.RallyStage.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),stage)['course.json'];}
 if(flat)c={...c,length:2300,road:Array.from({length:2460},(_,i)=>[0,i-50,0,0,0,96]),solid:[]};
 q.cache.set(key,c);return c;
}
function make(q,id,station,kph,flat=true){
 const g=new q.Sn(course(q,id,flat));g.reset(false);g.d=station;g.vel=kph/3.6;g.gear=kph>90?4:3;return g;
}
function snap(g){
 const sk=g.skid,steer=g.roadWheelAngle||0,contact=Math.cos(steer)*g.vel+Math.sin(steer)*(g.side+1.17*g.slip);
 const f=sk?.frontWheel??contact,r=sk?.wheel??g.vel;
 return {speed:Math.hypot(g.vel,g.side)*3.6,front:f,frontContact:contact,rear:r,frontSlip:(contact-f)/Math.max(2,Math.abs(contact)),rearSlip:(g.vel-r)/Math.max(2,Math.abs(g.vel)),rearLock:g.rearLock||0,
  yaw:deg(g.yaw),beta:deg(Math.atan2(-g.side,g.vel)),frontLoad:sk?.frontLoad??1.38/2.55,
  pitch:deg(g.pitch),steer:deg(steer),assist:sk?.absDuty||0};
}
function checkContact(g){
 const s=g.skid;if(!s||!Number.isFinite(s.frontCapacity))return;
 // Convex blend of rolling and sliding contact vectors must stay within
 // each axle's mass-normalized friction budget, including trail braking.
 assert(Math.hypot(s.frontForce/(s.longGripScale||1),s.frontLateral)<=s.frontCapacity+1e-7);
 assert(Math.hypot(s.rearForce/(s.longGripScale||1),s.rearLateral)<=s.rearCapacity+1e-7);
}
function stop(q,id,station,pedal,hz=120,gas=0,assist=true){
 const g=make(q,id,station,100);let i=0,maxDecel=0,maxLoad=0,maxFront=0,maxRear=0,maxPitch=0,lockedFrames=0,rearLockedFrames=0,holder=null,maxAssist=0,brakeTorque=null;
 while(g.vel>.18&&i<12*hz){
  const prev=g.vel,spin=g.frontSpin;g.tick(1/hz,{brake:pedal,gas,auto:false,brakeAssist:assist});i++;
  checkContact(g);const s=snap(g);
  if(g.vel>5){maxDecel=Math.max(maxDecel,(prev-g.vel)*hz/9.81);maxFront=Math.max(maxFront,s.frontSlip);maxRear=Math.max(maxRear,s.rearSlip);maxLoad=Math.max(maxLoad,s.frontLoad);maxPitch=Math.max(maxPitch,s.pitch);maxAssist=Math.max(maxAssist,s.assist);}
  if(g.vel>8&&s.frontSlip>.99&&g.frontSpin===spin)lockedFrames++;
  if(g.vel>8&&s.rearLock>.99)rearLockedFrames++;if(i===hz){holder=s;brakeTorque=[g.skid?.frontBrakeTorque,g.skid?.rearBrakeTorque];}
  assert.equal(g.yaw,0);assert.equal(g.side,0);assert.equal(g.hits,0);
 }
 assert(g.vel<=.18,id+' did not stop');
 return {distance:g.d-station,time:i/hz,maxDecel,maxLoad,maxFront,maxRear,maxPitch,lockedFrames,rearLockedFrames,at1:holder,maxAssist,brakeTorque};
}
function lever(q,id,station,amount,turn=0,hz=120,gas=0,initial=75,secs=.7,assist=true){
 const g=make(q,id,station,initial);let frontMin=1,peakBeta=0,peakLock=0,rearStopped=0,frontBraked=0;
 for(let i=0;i<Math.round(secs*hz);i++){
  const last=g.rearSpin,oldFront=g.frontSpin;g.tick(1/hz,{slide:amount,turn,gas,auto:false,brakeAssist:assist});
  checkContact(g);const s=snap(g);peakBeta=Math.max(peakBeta,Math.abs(s.beta));peakLock=Math.max(peakLock,s.rearLock);
  if(g.vel>5){frontMin=Math.min(frontMin,Math.abs(s.front)/Math.max(2,Math.abs(s.frontContact)));if(s.rearLock>.999&&g.rearSpin===last&&Math.abs(g.frontSpin-oldFront)>.001)rearStopped++;}
  if(g.skid&&Number.isFinite(g.skid.frontBrakeTorque))frontBraked=Math.max(frontBraked,g.skid.frontBrakeTorque);
 }
 const held=snap(g);assert.equal(g.hits,0);
 // Real release must not snap velocity or steering. Countersteering and
 // applied throttle progressively catch the now-rolling rear.
 if(turn){
  const v=g.vel,s=g.side;g.tick(1/hz,{turn:-turn,gas:.45,auto:false,brakeAssist:assist});assert(Math.hypot(g.vel-v,g.side-s)<2.4);
  for(let i=0;i<Math.round(2.6*hz);i++){
   const beta=deg(Math.atan2(-g.side,g.vel)),rate=deg(g.slip);
   g.tick(1/hz,{turn:clamp(-(beta*.04+rate*.009),-.88,.88),gas:.42,auto:false,brakeAssist:assist});checkContact(g);
  }
 }
 return {held,peakBeta,peakLock,frontMin,frontBraked,rearStopped,exit:snap(g)};
}
function steerBrake(q,id,d,pedal,sign=1,hz=120,assist=true){
 const g=make(q,id,d,80);let beta=0,peakLoad=0,frontSlip=0;
 for(let i=0;i<Math.round(.8*hz);i++){
  const t=i/hz,cmd=t<.25?{brake:pedal,turn:0}:{brake:pedal*(1-.55*clamp((t-.25)/.55,0,1)),turn:.55*sign};
  g.tick(1/hz,{...cmd,auto:false,brakeAssist:assist});checkContact(g);
  const x=snap(g);beta=Math.max(beta,Math.abs(x.beta));peakLoad=Math.max(peakLoad,x.frontLoad);frontSlip=Math.max(frontSlip,x.frontSlip);
 }
 const held=snap(g);
 for(let i=0;i<Math.round(1.5*hz);i++){const x=snap(g);g.tick(1/hz,{turn:clamp(-x.beta*.035,-.6,.6),gas:.45,auto:false,brakeAssist:assist});checkContact(g)}
 return{held,beta,peakLoad,frontSlip,exit:snap(g)};
}
function releaseBrake(q,id,station,hz=120,assist=true){
 const g=make(q,id,station,100);
 for(let i=0;i<Math.round(.65*hz);i++)g.tick(1/hz,{brake:1,auto:false,brakeAssist:assist});
 const held=snap(g);for(let i=0;i<Math.round(.40*hz);i++)g.tick(1/hz,{gas:.20,auto:false,brakeAssist:assist});
 const exit=snap(g);assert(exit.speed>held.speed-6.5&&exit.frontSlip<.11&&exit.rearLock<.12);
 return {held,exit};
}
function hardSteer(q,id,d,pedal,assist,sign=1){
 const g=make(q,id,d,85);for(let i=0;i<120;i++){g.tick(1/120,{brake:pedal,turn:i<55?0:.8*sign,brakeAssist:assist,auto:false});checkContact(g)}return snap(g);
}
function leftFoot(q,id,d,pedal,gas,assist){
 const g=make(q,id,d,85);for(let i=0;i<90;i++){g.tick(1/120,{brake:pedal,gas,turn:0,brakeAssist:assist,auto:false});checkContact(g)}
 assert.equal(g.yaw,0);return snap(g);
}
const round=x=>+x.toFixed(3),report=[];
for(const carId of ids){
 const old=load(baseline,carId),q=load(candidate,carId),rows=[];
 for(const [id,d] of surfaces){
  const prior=stop(old,id,d,1),full=stop(q,id,d,1),mod=stop(q,id,d,.55),light=stop(q,id,d,.28);
  assert(full.distance<light.distance*.84);assert(full.maxLoad>1.38/2.55+.07);assert(full.maxPitch>1);
  assert(full.maxFront>.15,'front wheel never slipped under full service brake');
  assert(mod.at1.frontSlip>0&&mod.at1.frontSlip<.36,'moderate brake produced no useful rotating front/slip response');
  assert(full.maxLoad>=mod.maxLoad-.025);
  if(id==='vargasen'||d===737){assert(full.lockedFrames>8&&full.maxFront>.98,'low-grip full brake must be able to lock the front');assert(mod.at1.assist>=0&&full.maxAssist>.10);}
  const rel=releaseBrake(q,id,d);
  const halfLever=lever(q,id,d,.55),hard=lever(q,id,d,1),hardTurn=lever(q,id,d,1,.62),mirror=lever(q,id,d,1,-.62);
  assert.equal(halfLever.held.yaw,0);assert.equal(hard.held.yaw,0);assert(hard.rearStopped>4&&hard.peakLock>.99);
  assert.equal(hard.frontBraked,0);assert.equal(hardTurn.frontBraked,0);assert(hard.frontMin>.88&&hardTurn.frontMin>.75,'lever illegally stopped front tyres');
  assert(hardTurn.peakBeta>8&&Math.abs(hardTurn.exit.beta)<5,'uncatchable rear slide '+carId+' '+id);
  assert(Math.abs(hardTurn.held.beta+mirror.held.beta)<.001);assert(Math.abs(hardTurn.held.yaw+mirror.held.yaw)<.001);
  if(id==='turini-entrevaux'&&d===217)assert(halfLever.held.rearLock<.70,'a half-pull should not instantly lock on firm asphalt');
  if(id==='vargasen'||d===737)assert(halfLever.held.rearLock>.94,'mid-pull should lock on snow/ice');
  const tr=steerBrake(q,id,d,.70);assert(Math.abs(tr.exit.beta)<4&&tr.peakLoad>1.38/2.55);
  const direct=stop(q,id,d,1,120,0,false),directMod=stop(q,id,d,.40,120,0,false);
  assert.equal(direct.maxAssist,0);assert.equal(directMod.maxAssist,0);
  assert(direct.brakeTorque[0]>8.3&&direct.brakeTorque[1]>4.1);
  assert(direct.maxLoad>1.38/2.55&&direct.maxFront>.12);
  if(id==='vargasen'||d===737){assert(direct.lockedFrames>full.lockedFrames*.9&&direct.rearLockedFrames>10,'unassisted hard braking failed to lock both axles');}
  const directRel=releaseBrake(q,id,d,120,false);
  // A measured, earlier release in the unassisted mode models a real
  // progressive driver/threshold pull rather than an indefinite skid.
  const directLever=lever(q,id,d,1,.55,120,0,65,.52,false),directMirror=lever(q,id,d,1,-.55,120,0,65,.52,false);
  assert(directLever.peakLock>.99&&directLever.frontBraked===0&&directLever.frontMin>.75);
  assert(Math.abs(directLever.held.beta+directMirror.held.beta)<.001&&Math.abs(directLever.held.yaw+directMirror.held.yaw)<.001);
  assert(Math.abs(directLever.exit.beta)<5,'unassisted deliberate catch '+carId+' '+id);
  const grip=q.RallyStage.surface(course(q,id).stage,d).grip,driverPedal=Math.min(.65,grip*.60);
  const directTrail=steerBrake(q,id,d,driverPedal,1,120,false),directTrailMirror=steerBrake(q,id,d,driverPedal,-1,120,false);
  assert(Math.abs(directTrail.held.beta+directTrailMirror.held.beta)<.001&&Math.abs(directTrail.held.yaw+directTrailMirror.held.yaw)<.001);
  assert(Math.abs(directTrail.exit.beta)<5);
  for(const assisted of [true,false]){
   const gentle=leftFoot(q,id,d,driverPedal,0,assisted),overlap=leftFoot(q,id,d,driverPedal,.28,assisted);
   assert(overlap.speed>gentle.speed,'throttle/brake fighting did not alter tyre forces');
   if(id==='vargasen'||d===737){
    const locked=hardSteer(q,id,d,1,assisted),modulated=hardSteer(q,id,d,assisted?.55:.30,assisted),mirrored=hardSteer(q,id,d,1,assisted,-1);
    assert(locked.frontSlip>.97&&Math.abs(locked.yaw)<Math.abs(modulated.yaw)*.5,'locked fronts retained impossible steering authority');
    assert(Math.abs(locked.yaw+mirrored.yaw)<.001);
   }
  }
  // Equivalent input at 30,60,120 Hz. Actual stage tick substepping
  // executes the same tyre update path independent of render frame rate.
  for(const hz of [30,60]){
   const alt=stop(q,id,d,1,hz);assert(Math.abs(alt.distance-full.distance)<1.15,'brake distance depends on frame rate');
   const tap=lever(q,id,d,1,.62,hz);assert(Math.abs(tap.held.beta-hardTurn.held.beta)<2.8);
   const offStop=stop(q,id,d,1,hz,0,false);assert(Math.abs(offStop.distance-direct.distance)<1.35);
   const offTap=lever(q,id,d,1,.55,hz,0,65,.52,false);assert(Math.abs(offTap.held.beta-directLever.held.beta)<2.8);
  }
  rows.push({surface:id,station:d,priorStop:round(prior.distance),newStop:round(full.distance),halfStop:round(mod.distance),frontSlip1s:round(full.at1.frontSlip),frontLockFrames:full.lockedFrames,
   frontLoad:round(full.maxLoad),maxDecelG:round(full.maxDecel),partialLeverRearLock:round(halfLever.held.rearLock),fullLeverFrontRatio:round(hard.frontMin),handYaw:round(hardTurn.held.yaw),handCatchBeta:round(hardTurn.exit.beta),releasedFrontSlip:round(rel.exit.frontSlip),trailBeta:round(tr.beta),unassistedStop:round(direct.distance),unassistedRearLockFrames:direct.rearLockedFrames,unassistedFrontLockFrames:direct.lockedFrames,unassistedCatchBeta:round(directLever.exit.beta),unassistedReleaseSlip:round(directRel.exit.frontSlip),unassistedTrailBeta:round(directTrail.beta)});
 }
 assert(rows[0].newStop<rows[1].newStop&&rows[1].newStop<rows[2].newStop&&rows[2].newStop<rows[3].newStop,'surface stopping order');assert(rows[4].newStop>rows[0].newStop+2&&rows[4].unassistedStop>rows[0].unassistedStop+2,'legacy wet Fir must brake longer than dry tarmac');
 // Real road section with the same old V32 hairpin command/line driver,
 // not a flat-road camera turn. Both directions exercised in lane tests.
 const actual=make(q,'monte-lerno',1488,55,false),oldBend=make(old,'monte-lerno',1488,55,false);let maxLat=0,baseLat=0,peak=0,basePeak=0;
 function pilot(q,t){
  const h=q.ie(t.c,t.d),a=q.ie(t.c,t.d+7+.5*Math.abs(t.vel)),hd=h[3]+t.yaw;
  return clamp(Math.atan(4.9*((a[0]-h[0]-t.lat*Math.cos(h[3]))*Math.cos(hd)-(a[1]-h[1]+t.lat*Math.sin(h[3]))*Math.sin(hd))/Math.max(8,(a[0]-h[0]-t.lat*Math.cos(h[3]))**2+(a[1]-h[1]+t.lat*Math.sin(h[3]))**2))/(.465/(1+.0047*t.vel*t.vel)),-1,1);
 }
 function drive(q,t,sec){
  const sign=Math.sign(q.ie(t.c,1516)[3]-q.ie(t.c,1500)[3]),p=pilot(q,t);
  const cmd=sec<.4?{turn:p,brake:.42}:sec<.55?{turn:sign*.78,brake:.12}:sec<1.07?{turn:sign*.78,slide:1}:sec<1.32?{turn:-sign*.63,gas:.40}:{turn:p,gas:clamp(.22+(42/3.6-Math.hypot(t.vel,t.side))*.5,0,1),brake:clamp((t.vel-42/3.6)*.24,0,1)};
  t.tick(1/120,{...cmd,auto:true});
 }
 for(let j=0;j<540;j++){drive(q,actual,j/120);drive(old,oldBend,j/120);checkContact(actual);maxLat=Math.max(maxLat,Math.abs(actual.lat));baseLat=Math.max(baseLat,Math.abs(oldBend.lat));peak=Math.max(peak,Math.abs(snap(actual).beta));basePeak=Math.max(basePeak,Math.abs(snap(oldBend).beta));}
 assert.equal(actual.hits,0);assert(actual.d>1533&&maxLat<2.8&&peak>20&&Math.abs(snap(actual).beta)<3);
 report.push({carId,rows,realBend:{priorPeakBeta:round(basePeak),newPeakBeta:round(peak),priorLateral:round(baseLat),newLateral:round(maxLat),priorExitKmh:round(snap(oldBend).speed),newExitKmh:round(snap(actual).speed)}});
}
console.log(JSON.stringify(report,null,2));console.log('PASS 4 chassis × 5 surfaces, true service wheel slip/lock and friction caps, graded hydraulic rear-only lever, zero yaw without steer, mirrored controlled slide/release, weight transfer, frame rates and real hairpin before/after.');

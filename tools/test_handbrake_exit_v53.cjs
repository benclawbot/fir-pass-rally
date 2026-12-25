/* V53: a handbrake-origin skid must return to ordinary steering after
   the physical states match, even while the player is still turning. */
'use strict';
const fs=require('fs'),vm=require('vm'),zlib=require('zlib'),assert=require('assert/strict');
const old=fs.readFileSync('dist/rally-776500f744e36dfe.js','utf8'),now=fs.readFileSync('dist/rally.js','utf8'),deg=x=>x*180/Math.PI;
function boot(s,id){const c={TextDecoder,URLSearchParams,console,location:{search:'?car='+id}};vm.runInNewContext(s.slice(0,s.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,ie,RallyStage};})();',c);return c.qa}
function load(q,id,flat=true){const c=id==='fir-pass'?JSON.parse(fs.readFileSync('dist/assets/course.json')):(()=>{const st=q.RallyStage.find(id),b=zlib.gunzipSync(fs.readFileSync('dist/assets/stage-tour/'+st.pack));return q.RallyStage.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),st)['course.json']})();return flat?{...c,length:2200,road:Array.from({length:2400},(_,i)=>[0,i-50,0,0,0,90]),solid:[]}:c}
const fields=['d','lat','yaw','vel','side','steer','roadWheelAngle','frontSpin','rearSpin','gear','rev','shift','air','airborne','landingCount','hits','recoveries','brake','gas','clock','t'];
const rows=[],plot=[];
function pose(q,c,speed){let g=new q.Sn(c);g.reset(false);g.d=200;g.vel=speed/3.6;g.gear=3;return g}
function run(q,c,speed,turn,lever,sign=1,dt=1/120){
 let g=pose(q,c,speed),lastDir=0,rows=[],matchedAt=null;
 for(let i=0;i<Math.round(5/dt);i++){
  let t=i*dt,cmd;
  if(t<.25)cmd={turn:0,brake:.18};else if(t<.5)cmd={turn:sign*.75,brake:.08};else if(t<.93)cmd={turn:sign*.85,slide:lever?1:0,gas:0};else if(t<1.17&&lever)cmd={turn:-sign*.62,gas:.30};else cmd={turn:sign*turn,gas:.42};
  const wasSkid=g.skid,priorSpeed=Math.hypot(g.vel,g.side),priorYaw=g.slip;
  g.tick(dt,{...cmd,auto:false});const direction=deg(g.yaw+Math.atan2(g.side,g.vel)),speedNow=Math.hypot(g.vel,g.side);
  if(lever&&wasSkid&&!g.skid&&g.t>1.17&&!matchedAt){
   matchedAt=g.t;assert(Math.abs(speedNow-priorSpeed)<.25,'solver switch changed speed discontinuously');assert(Math.abs(g.slip-priorYaw)<.15,'solver switch changed yaw discontinuously');assert(g.rearLock===0);
  }
  rows.push({t:g.t,path:direction,pathRate:(direction-lastDir)/dt,speed:speedNow*3.6,yaw:deg(g.yaw),yawRate:deg(g.slip),beta:deg(Math.atan2(-g.side,g.vel)),settle:g.skid?.settle||0,active:!!g.skid,lock:g.rearLock,hand:g.handPressure,catch:g.skid?.catch||0,steer:g.steer,lat:g.lat,fields:fields.map(f=>g[f])});lastDir=direction;
 }
 return {rows,matchedAt,car:g};
}
let noLeverChecks=0,matched=0,baselineLinger=0,updatedLinger=0,rateGain=[],curvatureGain=[];
for(const car of ['works','a3','gr','i20']){
 const q=boot(now,car),p=boot(old,car);
 for(const stage of ['fir-pass','monte-lerno','vargasen','panzerplatte']){
  const c=load(q,stage),original=load(p,stage);
  // No handbrake = exactly the same production solver, including brakes and power.
  const x=run(p,original,70,.45,false),y=run(q,c,70,.45,false);
  for(let i=0;i<x.rows.length;i++)for(let j=0;j<fields.length;j++){assert.equal(x.rows[i].fields[j],y.rows[i].fields[j],car+' '+stage+' no-lever '+fields[j]);noLeverChecks++}
  for(const speed of car==='works'?[55,70,85]:[70])for(const turn of car==='works'?[.25,.45,.65]:[.45]){
   const x=run(p,original,speed,turn,true),y=run(q,c,speed,turn,true),row=t=>Math.round(t*120)-1;
   for(let i=0;i<112;i++)assert.deepEqual(y.rows[i].fields,x.rows[i].fields,'lever application changed');
   assert(y.rows.some(r=>r.lock>.98));assert.equal(y.car.hits,0);
   const before=x.rows.filter(r=>r.t>1.17&&r.active&&r.settle>.24).length,after=y.rows.filter(r=>r.t>1.17&&r.active&&r.settle>.24).length;
   const a=x.rows[row(4.17)],b=y.rows[row(4.17)];
   if(before>20&&turn<=.45){assert(y.matchedAt!==null,car+' '+stage+' did not rejoin '+speed+' '+turn);assert(after<before*.30);matched++;}
   baselineLinger+=before;updatedLinger+=after;
   if(speed>=70&&turn===.45){rateGain.push(b.pathRate/a.pathRate);curvatureGain.push((b.pathRate/b.speed)/(a.pathRate/a.speed));}
   rows.push({car,stage,speed,turn,oldStuckFrames:before,newStuckFrames:after,rejoinSeconds:y.matchedAt===null?null:y.matchedAt-0.93,oldPathRate:a.pathRate,newPathRate:b.pathRate,oldSpeed:a.speed,newSpeed:b.speed,oldBeta:a.beta,newBeta:b.beta});
   if(car==='works'&&stage==='monte-lerno'&&speed===70&&turn===.45)for(let i=0;i<x.rows.length;i+=4)plot.push({seconds:x.rows[i].t,oldYawRate:x.rows[i].yawRate,newYawRate:y.rows[i].yawRate,oldPathRate:x.rows[i].pathRate,newPathRate:y.rows[i].pathRate,oldSkid:x.rows[i].active,newSkid:y.rows[i].active});
  }
 }
}
assert(matched>=20&&updatedLinger<baselineLinger*.35);
assert(Math.min(...rateGain)>1.18&&Math.min(...curvatureGain)>1.05,'continued turning rate should recover, normalized by speed');
const q=boot(now,'works'),p=boot(old,'works'),c=load(q,'monte-lerno'),oldCourse=load(p,'monte-lerno');
for(const sign of [-1,1])for(const dt of [1/60,1/120,1/200]){
 const a=run(q,c,70,.45,true,sign,dt),b=run(p,oldCourse,70,.45,true,sign,dt);
 assert(a.matchedAt!==null&&a.rows.filter(r=>r.active&&r.settle>.24).length<b.rows.filter(r=>r.active&&r.settle>.24).length*.25);
}
const hairpins=[];const hr=require('./test_handbrake_rotation.cjs');
for(const id of ['monte-lerno','turini-entrevaux','panzerplatte','ouninpohja']){
 const a=hr.runHairpin(hr.loadQA('dist/rally-776500f744e36dfe.js'),id),b=hr.runHairpin(hr.loadQA('dist/rally.js'),id);
 assert.equal(b.hits,0);assert.equal(b.peakBeta,a.peakBeta);assert(Math.abs(b.exit.beta)<2);assert(b.exit.kmh>39&&b.exit.kmh<45);
 assert(b.maxOffset<=a.maxOffset+.02,'line retention regressed');hairpins.push({id,oldOffset:a.maxOffset,newOffset:b.maxOffset,oldExitLat:a.exit.lat,newExitLat:b.exit.lat,peak:b.peakBeta,contacts:b.hits});
}
const report={noLeverComparisons:noLeverChecks,matched,baselineLinger,updatedLinger,minTurningRateRatio:Math.min(...rateGain),minCurvatureRatio:Math.min(...curvatureGain),rows,hairpins,plot};
console.log(JSON.stringify(report,null,2));console.log('PASS physically matched continuing-steer handoff, 4 cars/surfaces, exact no-lever parity, real hairpins, mirrored and three tick rates.');

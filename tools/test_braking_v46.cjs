/* V44 production simulation test: full-digital threshold brake, friction
 * budgets, rolling front steering, and real stage collisions.  These are
 * game-model results, NOT measurements of physical cars. Run from repo root. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const {course,car,runHairpin}=require('./test_handbrake_rotation.cjs');
const base=fs.readFileSync('dist/rally-f757b5fb6ad3d8ac.js','utf8');
const now=fs.readFileSync(process.env.RALLY_TEST_SOURCE||'dist/rally.js','utf8');
const profiles=[['wet','fir-pass',100],['gravel','ouninpohja',100],['Fafe','fafe',1500],['Sardinia','monte-lerno',100],['asphalt','turini-entrevaux',217],['snow','vargasen',150],['concrete','panzerplatte',220],['Welsh gravel','sweet-lamb',525],['ice','turini-entrevaux',737]];
const ids=['works','i20','gr','a3'],clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),round=x=>+x.toFixed(3),mean=a=>a.reduce((n,x)=>n+x,0)/a.length;
function boot(s,id){const c={TextDecoder,URLSearchParams,location:{search:'?car='+id},console};vm.runInNewContext(s.slice(0,s.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,ie,RallyStage};})();',c);c.qa.cache=new Map;assert.equal(c.qa.RallyStage.sedan.id,id);return c.qa;}
function budgets(g){
 if(g.skid?.frontCapacity){
  const s=g.skid;
  assert(Math.hypot(s.frontForce/s.longGripScale,s.frontLateral)<=s.frontCapacity+1e-7);
  assert(Math.hypot(s.rearForce/s.longGripScale,s.rearLateral)<=s.rearCapacity+1e-7);
 }
}
function stop(q,stage,d,kph,brake,assist,steer=0,hz=120,record=false){
 const g=car(q,course(q,stage,true),d,kph);g.gear=kph>95?4:3;let i=0,frontLock=0,maxSide=0,fastSide=0,maxSlip=0,peakG=0,turn075=0,dist=0,trace=[];
 for(;i<20*hz&&Math.hypot(g.vel,g.side)*3.6>1;i++){
  let sp=Math.hypot(g.vel,g.side);g.tick(1/hz,{brake,turn:steer,brakeAssist:assist,auto:false});
  budgets(g);const end=Math.hypot(g.vel,g.side);dist+=(sp+end)*.5/hz;
  let slip=g.skid?Math.abs(g.skid.frontContact-g.skid.frontWheel)/Math.max(3.8,Math.abs(g.skid.frontContact)):0;
  if(sp>5){frontLock+=slip>.9?1:0;maxSlip=Math.max(maxSlip,slip);peakG=Math.max(peakG,(sp-end)*hz/9.81);maxSide=Math.max(maxSide,Math.abs(Math.atan2(g.side,Math.max(.01,g.vel))*180/Math.PI));}
  if(i===Math.round(.75*hz))turn075=g.yaw*180/Math.PI;
  if(sp>10)fastSide=Math.max(fastSide,Math.abs(Math.atan2(g.side,Math.max(.01,g.vel))*180/Math.PI));
  if(!steer){assert.equal(g.side,0);assert.equal(g.yaw,0);assert(end<=sp+1e-7);}
  if(record)trace.push([g.vel,g.side,g.yaw,g.d,g.rev,g.gear,g.frontSpin,g.rearSpin,g.skid?.frontWheel,g.skid?.wheel]);
 }
 assert(Math.hypot(g.vel,g.side)*3.6<=1,'failed to stop');
 return {dist:round(dist),time:i/hz,peakG:round(peakG),frontLock,maxSlip:round(maxSlip),maxSide:round(maxSide),fastSide:round(fastSide),turn075:round(turn075),trace};
}
const matched=[],hairpins=[];let frameRateCases=0,directTrajectories=0,mirrorCases=0;
for(const id of ids){const a=boot(base,id),b=boot(now,id);
 for(const [name,stage,d] of profiles){
  const old=stop(a,stage,d,100,1,true),cur=stop(b,stage,d,100,1,true),midOld=stop(a,stage,d,100,.55,true),mid=stop(b,stage,d,100,.55,true);
  const oldTurn=stop(a,stage,d,85,1,true,.65),turn=stop(b,stage,d,85,1,true,.65);
  assert.equal(cur.dist,old.dist,name+' straight stop changed');assert.equal(mid.dist,midOld.dist,name+' medium straight stop changed');
  assert(cur.frontLock===0&&turn.frontLock===0&&cur.maxSlip<.35&&turn.maxSlip<.35,'threshold assist locked front');
  assert(turn.turn075>oldTurn.turn075&&turn.maxSide<15&&turn.fastSide<8.5,id+' '+name+' turning authority or yaw stability regressed '+JSON.stringify({oldTurn,turn}));
  const mirror=stop(b,stage,d,85,1,true,-.65);assert(Math.abs(mirror.turn075+turn.turn075)<.002&&Math.abs(mirror.dist-turn.dist)<.002);mirrorCases++;
  for(const pedal of [.55,1]){assert.deepEqual(stop(a,stage,d,100,pedal,false,0,120,true).trace,stop(b,stage,d,100,pedal,false,0,120,true).trace);directTrajectories++;}
  for(const hz of [30,60]){const alt=stop(b,stage,d,100,1,true,0,hz);assert(Math.abs(alt.dist-cur.dist)<1.2);frameRateCases++;}
  matched.push({id,surface:name,old:old.dist,current:cur.dist,midOld:midOld.dist,mid:mid.dist,oldLockFrames:old.frontLock,newLockFrames:cur.frontLock,oldTurn:oldTurn.turn075,newTurn:turn.turn075,movingBeta:turn.maxSide,fastBeta:turn.fastSide});
 }
 for(const stage of ['monte-lerno','turini-entrevaux','panzerplatte','ouninpohja']){let r=runHairpin(b,stage);assert.equal(r.hits,0);assert(Math.abs(r.peakBeta)>21&&Math.abs(r.peakBeta)<50&&r.rollingLockedFrames>12&&Math.abs(r.exit.beta)<3);hairpins.push({id,stage,drift:round(Math.abs(r.peakBeta)),rollingLockedFrames:r.rollingLockedFrames,hits:r.hits});}
}
// Deliberately difficult but identical human-like input schedules, on the
// real stages with their true rendered collision index. No invisible
// obstacles are deleted; a very late brake can still run wide.
const markers={'monte-lerno':1508,'turini-entrevaux':284,'panzerplatte':360,'ouninpohja':1207};
const q=boot(base,'works'),courses={};
for(const id of Object.keys(markers)){const st=q.RallyStage.find(id),z=zlib.gunzipSync(fs.readFileSync('dist/assets/stage-tour/'+st.pack)),a=q.RallyStage.parse(z.buffer.slice(z.byteOffset,z.byteOffset+z.byteLength),st);q.RallyStage.prepareBackdrop(a);courses[id]=a['course.json'];assert(courses[id].roadside.shapes.length>100);}
function pilot(q,t){
 const here=q.ie(t.c,t.d),ahead=q.ie(t.c,t.d+Math.max(3.5,2.5+t.vel*.3)),hd=here[3]+t.yaw,dx=ahead[0]-here[0]-Math.cos(here[3])*t.lat,dy=ahead[1]-here[1]+Math.sin(here[3])*t.lat;
 const demand=2*(dx*Math.cos(hd)-dy*Math.sin(hd))/Math.max(25,dx*dx+dy*dy),limit=.465/(1+Math.abs(t.vel)**2*.0047);
 return clamp(Math.atan(demand*2.45)/limit,-1,1);
}
function bend(q,id,lead,speed){
 const c=courses[id],m=markers[id],g=car(q,c,m-lead,speed);g.gear=4;let maxLat=0,exit=false;
 for(let t=0;t<600;t++){
  const aim=40/3.6,brake=clamp((g.vel-aim)*.9,0,1),gas=clamp((aim-g.vel)*.5,0,.4);
  g.tick(1/120,{turn:pilot(q,g),brake,gas,auto:true,brakeAssist:true});
  maxLat=Math.max(maxLat,Math.abs(g.lat));if(g.d>m+15){exit=true;break;}
 }
 return{hits:g.hits,maxLat:round(maxLat),exit};
}
let late=[];
for(const id of ids){const a=boot(base,id),b=boot(now,id);
 for(const stage of Object.keys(markers))for(const speed of [75,85,95])for(const lead of [18,24,30,36]){
  late.push({id,stage,speed,lead,old:bend(a,stage,lead,speed),current:bend(b,stage,lead,speed)});
 }
}
const summarize=key=>({hits:late.reduce((s,x)=>s+x[key].hits,0),cleanExit:late.filter(x=>x[key].hits===0&&x[key].exit).length,cleanUnder4m:late.filter(x=>x[key].hits===0&&x[key].exit&&x[key].maxLat<4).length,meanMaxLat:round(mean(late.map(x=>x[key].maxLat)))});
const old=summarize('old'),current=summarize('current');
assert(current.hits<=old.hits&&current.cleanExit>=old.cleanExit&&current.meanMaxLat<=old.meanMaxLat*1.03);
const summary={matched:matched.length,oldMeanStop:round(mean(matched.map(r=>r.old))),currentMeanStop:round(mean(matched.map(r=>r.current))),oldMediumStop:round(mean(matched.map(r=>r.midOld))),newMediumStop:round(mean(matched.map(r=>r.mid))),oldMeanTurn075:round(mean(matched.map(r=>r.oldTurn))),newMeanTurn075:round(mean(matched.map(r=>r.newTurn))),largestMovingBeta:Math.max(...matched.map(r=>r.movingBeta)),largestFastBeta:Math.max(...matched.map(r=>r.fastBeta)),directTrajectories,frameRateCases,mirrorCases,hairpins,lateBraking:{trials:late.length,old,current,worsenedHits:late.filter(x=>x.current.hits>x.old.hits).length},matchedResults:matched};
console.log(JSON.stringify(summary,null,2));console.log('PASS V46 combined turn/brake handling, unchanged straight and direct braking, real collision improvement, lever hairpins, mirroring and timestep checks.');

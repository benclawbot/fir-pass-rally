/* Exercise the actual release car, not a replica of the solver or a camera animation.
   node tools/test_handbrake_rotation.cjs
   Optional: --trace=hairpin.json (real poses/controls at 120 Hz, Monte Lerno).
   During release preparation only: RALLY_TEST_SOURCE=dist/rally.js node ... */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const clip=(x,l,h)=>Math.min(h,Math.max(l,x)),deg=x=>x*180/Math.PI;
const rounded=(v,n=2)=>Number(v.toFixed(n));
const entry=fs.readFileSync('dist/index.html','utf8').match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1];
function loadQA(file='dist/'+entry){
 const src=fs.readFileSync(file,'utf8'),box={TextDecoder,URLSearchParams,console};const cut=src.indexOf(';function Es(r,e,t)');
 assert.ok(cut>0,'invalid game entry');if(file==='dist/'+entry)assert.equal(entry,'rally-'+crypto.createHash('sha256').update(src).digest('hex').slice(0,16)+'.js');
 vm.createContext(box);vm.runInContext(src.slice(0,cut)+';globalThis.qa={Sn,ie,RallyStage};})();',box);box.qa.cache=new Map();return box.qa;
}
function course(q,id,flat=false){
 if(q.cache.has(id+flat))return q.cache.get(id+flat);let c;
 if(id==='fir-pass')c=JSON.parse(fs.readFileSync('dist/assets/course.json','utf8'));
 else {const st=q.RallyStage.find(id),zip=fs.readFileSync('dist/assets/stage-tour/'+st.pack),b=zlib.gunzipSync(zip);c=q.RallyStage.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),st)['course.json'];}
 if(flat)c={...c,length:2300,road:Array.from({length:2460},(_,i)=>[0,i-50,0,0,0,96]),solid:[]};
 q.cache.set(id+flat,c);return c;
}
function car(q,c,d,kph){const t=new q.Sn(c);t.reset(false);t.d=d;t.vel=kph/3.6;t.gear=3;return t}
function sample(t){return {yaw:deg(t.yaw),rate:deg(t.slip),beta:deg(Math.atan2(-t.side,t.vel)),kmh:Math.hypot(t.vel,t.side)*3.6,rearLock:t.rearLock||0,lat:t.lat,d:t.d,hits:t.hits,frontSpin:t.frontSpin,rearSpin:t.rearSpin}}
function pilot(q,t){
 const here=q.ie(t.c,t.d),ahead=q.ie(t.c,t.d+7+.5*Math.abs(t.vel)),hd=here[3]+t.yaw;
 const dx=ahead[0]-here[0]-t.lat*Math.cos(here[3]),dy=ahead[1]-here[1]+t.lat*Math.sin(here[3]);
 return clip(Math.atan(4.9*(dx*Math.cos(hd)-dy*Math.sin(hd))/Math.max(8,dx*dx+dy*dy))/(.465/(1+.0047*t.vel*t.vel)),-1,1);
}
const marks={'monte-lerno':1508,'turini-entrevaux':284,'panzerplatte':360,'ouninpohja':1207};
function runHairpin(q,id='monte-lerno',tap=1,onFrame=null,hz=120){
 const c=course(q,id),mark=marks[id],sign=Math.sign(q.ie(c,mark+8)[3]-q.ie(c,mark-8)[3]);
 const t=car(q,c,mark-20,55),result={id,peakBeta:0,lastHeld:null,maxOffset:0,hits:0,largestDisagreement:0,rollingLockedFrames:0};
 let previous=null,oldR=t.rearSpin,oldF=t.frontSpin;
 for(let i=0;i<4.5*hz;i++){
  const sec=i/hz,p=pilot(q,t);let phase,cmd;
  if(sec<.40){phase='brake';cmd={turn:p,brake:.42}}
  else if(sec<.55){phase='turn-in';cmd={turn:sign*.78,brake:.12}}
  else if(sec<1.07){phase='hold';cmd={turn:sign*.78,slide:tap}}
  else if(sec<1.32){phase='catch';cmd={turn:-sign*.63,gas:.40}}
  else{phase='exit';cmd={turn:p,gas:clip(.22+(42/3.6-Math.hypot(t.vel,t.side))*.5,0,1),brake:clip((t.vel-42/3.6)*.24,0,1)}}
  t.tick(1/hz,{...cmd,auto:true});
  const snap=sample(t),road=q.ie(c,t.d),hd=road[3]+t.yaw,x=road[0]+t.lat*Math.cos(road[3]),y=road[1]-t.lat*Math.sin(road[3]);
  // Independent direction of motion from two consecutive world positions.
  // Compare this to the actual chassis heading, not a UI / camera angle.
  if(previous){const dx=x-previous[0],dy=y-previous[1];const pathAngle=Math.atan2(dx,dy),worldSlip=deg(Math.atan2(Math.sin(hd-pathAngle),Math.cos(hd-pathAngle)));
   if(Math.hypot(dx,dy)>.012)result.largestDisagreement=Math.max(result.largestDisagreement,Math.abs(worldSlip-snap.beta));}
  previous=[x,y];if(Math.abs(snap.beta)>Math.abs(result.peakBeta)){result.peakBeta=snap.beta;result.peakTime=(i+1)/hz;result.peakStation=t.d}
  if(phase==='hold'){result.lastHeld={...snap,time:(i+1)/hz};if(snap.rearLock>.999&&oldR===t.rearSpin&&Math.abs(oldF-t.frontSpin)>.015)result.rollingLockedFrames++}
  if(phase==='catch'&&!result.firstRelease)result.firstRelease=snap;
  oldR=t.rearSpin;oldF=t.frontSpin;result.maxOffset=Math.max(result.maxOffset,Math.abs(t.lat));
  onFrame?.(t,(i+1)/hz,phase,cmd);
 }
 return {...result,exit:sample(t),hits:t.hits};
}
function straight(q,{id='ouninpohja',d=110,speed=65,level=1,hold=.6,steer=1,recover='counter',hz=120,total=2.3,prebrake=.45}={}){
 const t=car(q,course(q,id,true),d,speed);let entry,held,caught,release,peakGain=0,peakBeta=0;
 for(let i=0;i<Math.round(hz*total);i++){
  const time=i/hz;
  let cmd=time<.34?{brake:prebrake}:time<.59?{turn:steer,brake:.14}:time<.59+hold?{turn:steer,slide:level}:
     {turn:recover==='counter'&&time<.59+hold+.55?-steer:0,gas:.58};
  if(!entry&&time>=.59)entry=sample(t);
  t.tick(1/hz,{...cmd,auto:true});const s=sample(t);
  if(time>=.59&&time<.59+hold){held=s;peakGain=Math.max(peakGain,s.kmh-entry.kmh);peakBeta=Math.max(peakBeta,Math.abs(s.beta))}
  if(!release&&time>=.59+hold)release=s;
  if(!caught&&time>=.59+hold+.55)caught=s;
 }
 return {entry,held,release,caught,exit:sample(t),peakGain,peakBeta};
}
function check(){
 const q=loadQA(process.env.RALLY_TEST_SOURCE||'dist/rally-c5ab64738457d6f6.js'),prior=loadQA('dist/rally-86cf3683221bef78.js');
 const recorded={samples:[],hairpins:[],analogue:[],surfaces:[]},lim=(v,d)=>Math.abs(v)<d;
 // V21's two unbalanced body-space equations created speed under braking on a
 // level road. Reproduce that defect with exactly the same game inputs.
 const args={speed:85,hold:.8},old=straight(prior,args),now=straight(q,args);
 assert.ok(old.peakGain>5,'the archived V21 energy defect was not reproduced');
 assert.equal(now.peakGain,0,'coasting car gained ground speed during a flat handbrake slide');
 assert.ok(now.held.rearLock>.999);
 // Drift angle must be free to exceed V21's fixed atan(.92) clamp.
 assert.ok(now.peakBeta>45);assert.ok(old.peakBeta<43.1);
 recorded.energy={v21GainKmh:rounded(old.peakGain),v22GainKmh:rounded(now.peakGain),v21PeakBeta:rounded(old.peakBeta),v22PeakBeta:rounded(now.peakBeta)};
 let last=-1;for(const level of [0,.2,.4,.7,1]){const x=straight(q,{level});assert.ok(x.held.beta>last,'graded pull must change rotation');last=x.held.beta;recorded.analogue.push([level,rounded(x.held.beta),rounded(x.held.kmh)]);}
 const durations=[.2,.4,.6].map(hold=>straight(q,{hold}));assert.ok(durations[0].held.beta+4<durations[1].held.beta && durations[1].held.beta+4<durations[2].held.beta);
 // Countersteering and throttle catch a normal entry. Releasing does not
 // erase the sideways velocity in one physics step; leaving the steer alone differs.
 for(const [id,d] of [['turini-entrevaux',217],['ouninpohja',110],['vargasen',150],['turini-entrevaux',737]]){
  const a=straight(q,{id,d,speed:55,hold:.43,total:3}),b=straight(q,{id,d,speed:55,hold:.43,total:3,recover:'none'});
  assert.ok(a.held.rearLock>.999&&Math.abs(a.held.beta)>5);
  assert.ok(Math.abs(a.release.beta-a.held.beta)<2.5,'release teleported the velocity vector');
  assert.ok(Math.abs(a.exit.beta)<3 && a.exit.kmh>28,'failed to recover on '+id);
  assert.ok(Math.abs(a.caught.rate)<Math.abs(b.caught.rate)||a.caught.rate<b.caught.rate-5,'countersteer had no effect');
  recorded.surfaces.push([id,d,rounded(a.held.beta),rounded(a.held.kmh),rounded(a.exit.beta),rounded(a.exit.kmh)]);
 }
 function halfStraight(id,d,level){let t=car(q,course(q,id,true),d,55);for(let i=0;i<60;i++)t.tick(1/120,{slide:level});return t}
 const asphalt=halfStraight('turini-entrevaux',217,.30),ice=halfStraight('turini-entrevaux',737,.30);
 assert.equal(asphalt.slip,0);assert.equal(ice.slip,0);assert.equal(asphalt.yaw,0);assert.equal(ice.yaw,0);
 assert.ok(ice.rearLock>asphalt.rearLock+.15,'rear lock threshold should respond to surface grip');
 const weights=[0,.8].map(b=>{let t=car(q,course(q,'ouninpohja',true),110,65);for(let i=0;i<36;i++)t.tick(1/120,{brake:b});t.tick(1/120,{slide:1});return t.skid.frontLoad});assert.ok(weights[1]>weights[0]+.04,'prior braking must load the front axle');
 for(const id of Object.keys(marks)){
  const a=runHairpin(q,id,1,id==='monte-lerno'?(t,time,phase,controls)=>recorded.samples.push({time,phase,controls,state:Object.fromEntries(['d','vel','side','yaw','slip','lat','t','steer','roadWheelAngle','pitch','roll','grade','crossfall','heave','rough','frontSpin','rearSpin','rearLock','handPressure','brake','gas','gear','rev','air','airTrim','airborne','bump','landingShake','off','crash','shift','dir'].map(k=>[k,t[k]??0]))}):null),base=runHairpin(prior,id);
  assert.equal(a.hits,0,id+' contacted an obstacle');assert.ok(a.exit.d>marks[id]+25);
  assert.ok(a.rollingLockedFrames>12,id+' rear wheels not locked while front rolls');
  assert.ok(Math.abs(a.peakBeta)>22&&Math.abs(a.exit.beta)<2);
  assert.ok(a.largestDisagreement<3.3,id+' orientation not backed by world-space trajectory: '+a.largestDisagreement);
  assert.ok(a.maxOffset<2.5,id+' failed to hold the line');
  recorded.hairpins.push({id,v21Peak:rounded(base.peakBeta),v22Peak:rounded(a.peakBeta),heldAtM:rounded(a.lastHeld.d),heldSlip:rounded(a.lastHeld.beta),peakT:rounded(a.peakTime,3),maxLatM:rounded(a.maxOffset),exitKmh:rounded(a.exit.kmh),hits:a.hits,frontRollingRearStoppedFrames:a.rollingLockedFrames});
 }
 // A full high-speed pull is catchable with continued countersteer, not with an
 // automatic reset at lever release. This driver reacts only to the real slip
 // angle/rate and applies ordinary production inputs; all four surfaces qualify.
 recorded.highSpeedCatches=[];
 for(const [id,d] of [['fir-pass',200],['turini-entrevaux',217],['ouninpohja',100],['vargasen',150],['turini-entrevaux',737]]){
  const t=car(q,course(q,id,true),d,100);let peak=0,caught=null;
  for(let i=0;i<4*120;i++){const sec=i/120,k=sample(t),cmd=sec<.6?{slide:1,turn:1,gas:.12}:{turn:clip(-(k.beta*.041+k.rate*.009),-1,1),gas:.44};
   t.tick(1/120,{...cmd,auto:false});peak=Math.max(peak,k.beta);
   if(caught===null&&sec>.72&&Math.abs(k.beta)<2&&Math.abs(k.rate)<10)caught=sec-.6;}
  assert.ok(caught!==null&&caught<1.65,id+' 100 km/h countersteer could not recover');assert.ok(Math.abs(sample(t).beta)<1);
  assert.equal(t.hits,0);recorded.highSpeedCatches.push({id,d,peakDeg:rounded(peak),catchSeconds:rounded(caught)});
 }
 let hzRows=[];for(const hz of [30,60,120,200]){const x=straight(q,{hz,hold:.6});hzRows.push([hz,x.held.yaw,x.held.beta,x.exit.beta]);}
 for(const x of hzRows){assert.ok(Math.abs(x[1]-hzRows[2][1])<4.5&&Math.abs(x[2]-hzRows[2][2])<3.6,'timestep dependence: '+x)}
 const quiet=halfStraight('ouninpohja',110,1);quiet.recover();assert.equal(quiet.skid,null);assert.equal(quiet.handPressure,0);assert.equal(quiet.rearLock,0);
 const trace=process.argv.find(k=>k.startsWith('--trace='));if(trace)fs.writeFileSync(trace.slice(8),JSON.stringify({stage:'monte-lerno',hz:120,frames:recorded.samples},null,2));
 delete recorded.samples;console.log(JSON.stringify(recorded,null,2));console.log('PASS genuine rear-only lock, energy, analogue pull and duration, surface/load transfer, countersteer, momentum-preserving recovery, four hairpin exits, ground-trace agreement, frame rates and reset.');
}
if(require.main===module)check();
module.exports={loadQA,course,car,runHairpin,straight,sample};

/* V44: real stage geometry, release vehicle ticks/frames and production haptic dispatch.
   Defaults to the content-addressed entry loaded by players. RALLY_TEST_SOURCE is for staged QA.
   The actuator and phone record commands; no physical hardware is implied. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {loadQA,car,course}=require('./test_handbrake_rotation.cjs');
const html=fs.readFileSync('dist/index.html','utf8'),entry='dist/'+html.match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1];
const base='dist/rally-c386468ee3565643.js',candidate=process.env.RALLY_TEST_SOURCE||entry;
const qa=f=>({q:loadQA(f),feel:fs.readFileSync(f,'utf8').split('/* ROAD_FEEDBACK */')[1].split('/* END_ROAD_FEEDBACK */')[0]});
const newer=qa(candidate),older=qa(base),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
// V46 deliberately restores sparse vibration on a smooth road. Keep V44's exact
// historic silence gates for V44/V45 while retaining real bump/road ordering in all releases.
const lightBed=newer.feel.includes('nextPhoneBed');
function rig(code,car,mobile=false,setting='1'){
 let now=0,events=[];
 const ctx={T:car,Se:false,Pn:mobile,Y:clamp,RallyStage:code.q.RallyStage,
  localStorage:{getItem:k=>k==='firPass.feel'?setting:null},document:{hidden:false},performance:{now:()=>now},
  Oe:mobile?null:{vibrationActuator:{playEffect:(type,x)=>events.push([now,x.weakMagnitude,x.strongMagnitude]),reset:()=>{}}},
  navigator:{vibrate:ms=>{if(ms)events.push([now,ms]);return true}}};
 vm.runInNewContext(code.feel,ctx);
 return {ctx,events,update:ms=>{now=ms;ctx.updateRoad(ms)},hit:(s,ms)=>ctx.Ln(s,ms)};
}
function coast(code,id,d,kph=72){
 const t=car(code.q,course(code.q,id),d,kph),pad=rig(code,t),phone=rig(code,t,true);
 let h=[],b=[],lift=[],vis=[],local=[];
 for(let i=0;i<60;i++){
  t.tick(1/120,{gas:.08,brake:0,turn:0,auto:false});
  const now=i*1000/120,profile=code.q.RallyStage.roadFeelProfile?.(t,Math.hypot(t.vel,t.side));
  // Read the actual behind-the-wheel camera's local Z translation. Its steady
  // eye height is .026 m; movement about that point is camera vibration.
  const eye=t.frame(16/9,true).local;
  local.push(Math.abs(eye[2]-.026));
  if(profile){b.push(profile.bump);lift.push(profile.lift);vis.push(profile.visual);}
  h.push(pad.ctx.roadMotors(t,now));pad.update(now);phone.update(now);
 }
 assert.equal(t.hits,0);assert(Math.abs(t.lat)<2.2 && !t.airborne);
 return {weak:mean(h.map(x=>x[0])),heavy:mean(h.map(x=>x[1])),peak:Math.max(...h.map(x=>x[1])),
  bumps:Math.max(...b),visual:mean(vis),lift:Math.max(...lift.map(Math.abs)),local:mean(local),
  phone:phone.events.length,gamepad:pad.events.length};
}
const routes=[
 ['Fir smooth','fir-pass',80],['Fir uneven','fir-pass',870],
 ['Fafe gravel','fafe',680],['Fafe tarmac link','fafe',770],['Fafe gravel exit','fafe',880],
 ['Turini tarmac','turini-entrevaux',190],['Turini ice','turini-entrevaux',150],
 ['Panzerplatte joints','panzerplatte',100],['Panzerplatte tarmac','panzerplatte',630],
 ['Finnish gravel','ouninpohja',100],['Sardinian rocks','monte-lerno',100],
 ['Swedish snow','vargasen',100],['Welsh gravel','sweet-lamb',100]
];
const rows={},num=x=>+x.toFixed(3);
for(const [key,id,d] of routes){const old=coast(older,id,d),cur=coast(newer,id,d);rows[key]={old,cur};assert(cur.gamepad>=14);}
for(const key of ['Fir smooth','Fafe tarmac link','Turini tarmac','Turini ice','Panzerplatte tarmac']){
 const {old,cur}=rows[key];assert(cur.weak<old.weak*(lightBed?.42:.22) && cur.heavy<old.heavy*(lightBed?.45:.25),key+' road motors not damped');
 assert(cur.local<old.local*(lightBed?.24:.15),key+' first-person camera not actually calmer');
 if(lightBed)assert(cur.phone>0&&cur.phone<=2,key+' unexpected smooth-road phone cadence');else assert.equal(cur.phone,0,key+' buzzed on a phone');assert(old.phone>=3);
}
const fir=rows['Fir smooth'].cur,uneven=rows['Fir uneven'].cur;
assert(uneven.bumps>.58 && uneven.peak>(lightBed?10:15)*fir.heavy && uneven.phone>0,'sampled asphalt bump not felt');
assert(uneven.lift>.005&&uneven.local>2*fir.local,'localized bump missing in real cockpit frame');
const continuousGerman=newer.q.RallyStage.find('panzerplatte').surface==='Tarmac';
if(!continuousGerman)assert(rows['Panzerplatte joints'].cur.peak>(lightBed?6:10)*rows['Panzerplatte tarmac'].cur.heavy);
for(const key of ['Fafe gravel','Fafe gravel exit','Finnish gravel','Sardinian rocks','Swedish snow','Welsh gravel']){
 const {old,cur}=rows[key];assert(cur.weak>=.69*old.weak&&cur.weak>(lightBed?3:6)*fir.weak&&cur.phone>0,key+' unpaved texture lost');
}
const {q}=newer,profile=(t,s=22)=>q.RallyStage.roadFeelProfile(t,s);
const t=car(q,course(q,'fir-pass'),80,80),flat=car(q,course(q,'fir-pass',true),80,80),p=profile(flat);
const rising={...flat,c:{...flat.c,road:flat.c.road.map((el,i)=>[el[0],el[1],15+.11*i+.00008*i*i,...el.slice(3)])}};
assert(Math.abs(profile(rising).bump-p.bump)<1e-10,'sustained rising grade turned into fake bumps');
assert(p.texture<(lightBed?.12:.035) && profile({...flat,off:1}).texture>.95);
const ger=car(q,course(q,'panzerplatte'),0,72);ger.d=5.8*36-8-1.24;
if(continuousGerman){assert.equal(profile(ger).joint,0);ger.d+=2.48;assert.equal(profile(ger).joint,0);}
else{assert(profile(ger).joint>.85,'front-axle event is not on the visible joint');ger.d+=2.48;assert(profile(ger).joint>.98,'rear-axle event lost');}
const stopped=rig(newer,flat);flat.vel=0;stopped.update(0);assert.equal(stopped.events.length,0);
const quietPhone=rig(newer,t,true),hardPad=rig(newer,t);let assisted=[];
for(let i=0;i<120;i++){
 t.tick(1/120,{brake:1,turn:0,auto:false,brakeAssist:true});
 const tm=i*1000/120;quietPhone.update(tm);hardPad.update(tm);assisted.push(hardPad.ctx.roadMotors(t,tm)[1]);
}
assert((t.skid.absDuty||0)>.04 && Math.abs(t.lat)<2 && !t.airborne,'did not exercise assisted threshold braking');
if(lightBed)assert(quietPhone.events.length<=3,'ABS made normal pavement chatter');else assert.equal(quietPhone.events.length,0,'ABS controller duty alone caused continuous phone chatter');
assert(mean(assisted)<(lightBed?.11:.085),'normal assisted braking drowned smooth-road feedback');
const e=rig(newer,flat);e.update(0);e.hit(.25,55);e.update(1);
assert(e.events.at(-1)[2]>.24,'stationary shift cue lost');e.hit(.94,180);e.update(2);
assert(e.events.at(-1)[2]>.92,'collision cue attenuated by asphalt');
flat.vel=20;const level=(fields)=>e.ctx.roadMotors({...flat,...fields},20);
assert(level({bumpV:1.8,landingShake:.8})[1]>.34,'landing/suspension cue lost');
assert(level({rearLock:1})[0]>.16,'deliberate locked-wheel cue lost');
for(const setting of ['1','0.5','0']){
 const phone=rig(newer,flat,true,setting),impact=rig(newer,flat,false,setting);
 phone.update(0);impact.update(0);const initial=phone.events.length;assert.equal(initial,lightBed&&setting!=='0'?1:0);
 phone.hit(.75,160);phone.update(10);impact.hit(.75,160);impact.update(10);
 if(setting==='0'){assert(!phone.events.length&&!impact.events.length);continue;}
 assert(phone.events.length===initial+1&&phone.events.at(-1)[1]>=30);
 const strong=impact.events.at(-1)[2];assert(strong>(setting==='1'?.7:.34));
}
for(const [key,{old,cur}] of Object.entries(rows))console.log(key,JSON.stringify({meanWeak:[num(old.weak),num(cur.weak)],meanStrong:[num(old.heavy),num(cur.heavy)],peakStrong:num(cur.peak),phonePulses:cur.phone}));
console.log('PASS: 13 genuine sectors across eight stages, first-person camera movement, '+(continuousGerman?'no fake slab impacts':'rendered slab-joint alignment')+', grade rejection, ABS threshold versus true lock, hardware API dispatch and preserved event/setting semantics.');

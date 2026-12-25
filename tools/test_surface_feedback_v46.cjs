/* Player entry (or RALLY_TEST_SOURCE for candidate), with real on-disk stage packs,
   cockpit/chase matrices, actual fixed-step car and both vibration API dispatchers.
   No claim about the motor gain or driver of a particular real handset/controller. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const {loadQA,car,course}=require(path.resolve('tools/test_handbrake_rotation.cjs'));
const entry='dist/'+fs.readFileSync('dist/index.html','utf8').match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1],v45='dist/rally-f757b5fb6ad3d8ac.js';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length,rnd=n=>Math.round(n*1000)/1000;
function code(file){const q=loadQA(file);return {q,js:fs.readFileSync(file,'utf8').split('/* ROAD_FEEDBACK */')[1].split('/* END_ROAD_FEEDBACK */')[0]};}
function rig(c,t,phone=false,setting='1',legacy=false){
 let now=0,events=[],reset=0;
 const actuator=legacy?{pulse:(power,ms)=>{events.push({now,power,ms})}}:{
  playEffect:(api,x)=>{assert.equal(api,'dual-rumble');events.push({now,weak:x.weakMagnitude,heavy:x.strongMagnitude})},
  reset:()=>{reset++}};
 const ctx={T:t,Se:false,Pn:phone,Oe:phone?null:{vibrationActuator:actuator},RallyStage:c.q.RallyStage,Y:clamp,
  document:{hidden:false},localStorage:{getItem:k=>k==='firPass.feel'?setting:null},performance:{now:()=>now},
  navigator:{vibrate:ms=>{if(ms)events.push({now,ms});else reset++;return true}}};
 vm.runInNewContext(c.js,ctx);
 return {ctx,events,reset:()=>reset,at:n=>{now=n;ctx.updateRoad(n)},hit:(level,ms)=>ctx.Ln(level,ms)};
}
const old=code(v45),cur=code(process.env.RALLY_TEST_SOURCE||entry);
const routes={fir:['fir-pass',70],uneven:['fir-pass',861],fafePaved:['fafe',766],fafeLoose:['fafe',630],fafeExit:['fafe',879],
 nightPaved:['turini-entrevaux',185],nightIce:['turini-entrevaux',129],slabs:['panzerplatte',99],germanPaved:['panzerplatte',610],
 snow:['vargasen',99],snowIce:['vargasen',410],forest:['ouninpohja',65],rocks:['monte-lerno',90],wetGravel:['sweet-lamb',100]};
function measure(c,loc,setting='1'){
 const [id,start]=loc,{q}=c,t=car(q,course(q,id),start,72),pad=rig(c,t,false,setting),phone=rig(c,t,true,setting);
 let local=[],chase=[],bump=[],joint=[],texture=[];
 // Identical speed/distance traces isolate the surface rather than each car's tyres or grade.
 // This 2 s/40 m straight-line probe uses actual route geometry, not a flat synthetic road.
 for(let i=0;i<121;i++){
  const now=i*1000/60;t.d=start+i/3;t.vel=20;t.t=i/60;
  const fn=q.RallyStage.roadFeelProfile,p=fn(t,20);texture.push(p.texture);bump.push(p.bump);joint.push(p.joint);
  if(!(i%3)){
   const eye=t.frame(16/9,true).local[2],boom=t.frame(16/9,'chase').eye[2];
   // Remove only the road-feedback signal from the same physical transform, so
   // slope of the road, camera height and chassis pose do not appear as shake.
   let e,b;try{q.RallyStage.roadFeelProfile=()=>({visual:0,lift:0});e=t.frame(16/9,true).local[2];b=t.frame(16/9,'chase').eye[2];}
   finally{q.RallyStage.roadFeelProfile=fn}
   local.push(Math.abs(eye-e));chase.push(Math.abs(boom-b));
  }
  pad.at(now);phone.at(now);
 }
 const length=2;return {weak:mean(pad.events.map(x=>x.weak)),strong:mean(pad.events.map(x=>x.heavy)),peak:Math.max(...pad.events.map(x=>x.heavy)),
  phone:phone.events.length,ms:phone.events.reduce((a,e)=>a+e.ms,0)/length,
  cockpitMM:mean(local)*1000,chaseMM:mean(chase)*1000,bump:Math.max(...bump),joint:Math.max(...joint),texture:mean(texture)};
}
const rows={};
for(const [n,loc] of Object.entries(routes)){
 const a=measure(old,loc),b=measure(cur,loc);rows[n]={a,b};
 console.log(n,JSON.stringify(Object.fromEntries(['weak','strong','phone','ms','cockpitMM','chaseMM'].map(k=>[k,[rnd(a[k]),rnd(b[k])]]))));
}
const {b:fir}=rows.fir,{b:snow}=rows.snow,{b:forest}=rows.forest;
for(const n of ['fir','fafePaved','nightPaved','germanPaved']){
 const {a,b}=rows[n];assert(b.weak>1.75*a.weak&&b.weak<.28*forest.weak,n+' controller must be noticeable but much lighter than gravel');
 assert(b.ms>10&&b.ms<.36*forest.ms,n+' phone must pulse sparsely, not continuously or never');
 assert(b.cockpitMM>1.20*a.cockpitMM&&b.cockpitMM<.4*forest.cockpitMM,n+' cockpit');
 assert(b.chaseMM>1.20*a.chaseMM&&b.chaseMM<.4*forest.chaseMM,n+' chase');
}
for(const k of ['weak','strong','ms','cockpitMM','chaseMM']){
 assert(snow[k]>1.08*rows.snow.a[k],k+' snow must rise vs V45');
 assert(snow[k]>fir[k]&&snow[k]<forest[k],k+' expected pavement < snow < Finnish forest gravel');
 assert(rows.snowIce.b[k]<snow[k],k+' icy ruts should stay smoother than the packed snow');
}
for(const n of ['forest','rocks','wetGravel','fafeLoose','fafeExit']){
 const {a,b}=rows[n];assert(Math.abs(b.weak-a.weak)<.00001&&Math.abs(b.strong-a.strong)<.00001,n+' existing pad texture changed');
 assert(b.ms>snow.ms,n+' coarse road should feel stronger on the phone');
}
assert(rows.uneven.b.peak>4*fir.strong && rows.uneven.b.bump>.4,'genuine Fir bumps obscured');
if(cur.q.RallyStage.find('panzerplatte').surface==='Tarmac'){
 assert.equal(rows.slabs.b.joint,0,'obsolete slab vibration');assert.equal(rows.germanPaved.b.joint,0);
 assert(rows.slabs.b.texture<=.11&&rows.germanPaved.b.texture<=.11,'continuous paving should feel smooth');
}else assert(rows.slabs.b.peak>3*rows.germanPaved.b.strong && rows.slabs.b.joint>.6,'slab joints lost');
// The production vehicle advances under normal controls on each of the eight actual routes.
for(const id of new Set(Object.values(routes).map(x=>x[0]))){
 const t=car(cur.q,course(cur.q,id),70,72),pad=rig(cur,t),phone=rig(cur,t,true);
 for(let i=0;i<60;i++){t.tick(1/120,{gas:.08,brake:0,turn:0,auto:false});assert(t.gas>0&&t.vel>0&&!t.airborne);pad.at(i*1000/120);phone.at(i*1000/120);}
 assert(pad.events.length>=14&&phone.events.length>0&&!t.hits,id+' actual driving tick/feedback path');
}
const asphaltLow=measure(cur,routes.fir,'0.5'),snowLow=measure(cur,routes.snow,'0.5');
assert(Math.abs(asphaltLow.weak-fir.weak*.5)<1e-8&&Math.abs(snowLow.strong-snow.strong*.5)<1e-8);
assert(asphaltLow.ms>0&&asphaltLow.ms<fir.ms*.85&&snowLow.ms>asphaltLow.ms&&snowLow.ms<snow.ms*.85);
const t=car(cur.q,course(cur.q,'fir-pass',true),80,72),phone=rig(cur,t,true),pad=rig(cur,t),legacy=rig(cur,t,false,'1',true);
const off=rig(cur,t,true,'0'),offPad=rig(cur,t,false,'0');
phone.at(0);pad.at(0);legacy.at(0);assert.equal(phone.events.length,1);assert(legacy.events[0].power>0);
off.at(0);offPad.at(0);off.hit(.95,120);offPad.hit(.95,120);off.at(1);offPad.at(1);assert(!off.events.length&&!offPad.events.length);
phone.hit(.9,160);phone.at(7);assert(phone.events.length===2&&phone.events[1].ms>60,'waiting for next paved tick masked a collision');
t.bumpV=1.8;t.landingShake=.8;const physical=rig(cur,t,true);physical.at(0);assert(physical.events[0].ms>30,'landing lost');
const p=cur.q.RallyStage.roadFeelProfile;t.bumpV=t.landingShake=0;assert.equal(p(t,20).bump,0);
t.d=220;const flat=t.c.road,rising={...t,c:{...t.c,road:flat.map((r,i)=>[r[0],r[1],5+i*.10+i*i*.00007,...r.slice(3)])}};assert.equal(p(rising,20).bump,0,'slope misread as a bump');assert(p({...t,off:1},20).texture>.95);
t.airborne=true;phone.at(240);assert(phone.reset()>0);pad.at(240);assert(pad.reset()>0);
t.airborne=false;t.vel=0;let stopped=rig(cur,t,true);stopped.at(0);assert(!stopped.events.length);
t.vel=20;phone.ctx.document.hidden=true;phone.at(470);assert.equal(phone.events.length,2);
console.log('PASS: matched V45/V46 surface samples, camera transforms, both actuators, real stage driving, bumps, settings and cancellation.');

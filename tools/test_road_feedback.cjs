const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const {loadQA,car,course,sample}=require('./test_handbrake_rotation.cjs');
const q=loadQA('dist/rally.js');
let cases=0;
for(const id of ['fir-pass','ouninpohja','vargasen','panzerplatte','monte-lerno','turini-entrevaux','sweet-lamb','fafe']){
 const c=course(q,id,true);
 for(const speed of [25,80,150])for(const brake of [.35,.7,1])for(const amount of [.2,1]){
  const pair=[-1,1].map(sign=>{
   const t=car(q,c,100,speed);
   for(let i=0;i<120;i++){
    t.tick(1/120,{brake,turn:sign*amount,auto:false}); // Keep this stop test out of automatic reverse.
    assert(t.yaw*sign>=-1e-6 && t.lat*sign>=-1e-6,id+' reversed at '+speed+' '+brake+' '+amount);
    assert(t.gear>0);
   }
   assert(t.lat*sign>.005 && t.vel<speed/3.6);
   cases++;return t;
  });
  assert(Math.abs(pair[0].lat+pair[1].lat)<1e-6);
 }
}
for(const id of ['fir-pass','ouninpohja','vargasen','panzerplatte','monte-lerno','turini-entrevaux','sweet-lamb','fafe']){
 for(const sign of [-1,1])for(const speed of [150,200]){
  const t=car(q,course(q,id,true),100,speed);
  for(let i=0;i<1200&&t.vel>2;i++){
   t.tick(1/120,{brake:1,turn:sign});
   assert(t.yaw*sign>=0 && t.lat*sign>=0 && Math.abs(sample(t).beta)<25,id+' braking stability');
  }
  assert(t.vel<=2);cases++;
 }
}
const src=fs.readFileSync('dist/rally.js','utf8');
const T=car(q,course(q,'fir-pass',true),100,80);
let calls=[],reset=0;
const ctx={T,Se:false,document:{hidden:false},performance:{now:()=>0},Y:(v,l,h)=>Math.min(h,Math.max(l,v)),RallyStage:q.RallyStage,Oe:{vibrationActuator:{playEffect:(mode,o)=>{assert.equal(mode,'dual-rumble');calls.push(o)},reset:()=>reset++}}};
vm.runInNewContext(src.split('/* ROAD_FEEDBACK */')[1].split('/* END_ROAD_FEEDBACK */')[0],ctx);
for(let i=0;i<60;i++)ctx.updateRoad(i*1000/60);
assert(calls.length>=29 && calls.length<=31);
const [fine,heavy]=ctx.roadMotors(T,0);
assert(fine>0&&heavy>0);
for(const [fields,channel] of [[{off:1},0],[{side:6},0],[{brake:1},1],[{bumpV:1},1],[{rearLock:1},0]]){
 const m=ctx.roadMotors({...T,...fields},0);
 assert(m[channel]>[fine,heavy][channel]);
}
ctx.Ln(.94,180);ctx.updateRoad(0);assert(calls.at(-1).strongMagnitude>.9);
for(const o of calls)for(const k of ['weakMagnitude','strongMagnitude'])assert(o[k]>0&&o[k]<=1);
T.airborne=true;ctx.updateRoad(1100);assert.equal(reset,1);
T.airborne=false;ctx.updateRoad(1200);ctx.Se=true;ctx.updateRoad(1210);assert.equal(reset,2);
ctx.Se=false;ctx.Oe=null;ctx.updateRoad(1300);
console.log('PASS',cases,'braking cases and simulated dual-rumble');

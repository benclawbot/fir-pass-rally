/* Exercise the actual pre-render production car, not a steering/camera approximation.
   Usage: node tools/test_handling_v30.cjs   (or RALLY_TEST_SOURCE=dist/rally.js during a build).
   Straight laboratory lanes retain the shipped stage surface at the chosen station.
   A separate check follows a measured bend in every packaged route without changing its geometry. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {course,car}=require('./test_handbrake_rotation.cjs');
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),deg=x=>x*180/Math.PI;
const stages=[// id, contact sample, real bend
 ['fir-pass',320,966],['ouninpohja',100,438],['fafe',1500,393],['monte-lerno',100,87],
 ['turini-entrevaux',217,84],['vargasen',150,690],['panzerplatte',220,126],['sweet-lamb',525,594],
 ['turini-entrevaux',737,null] // polished ice in addition to the Alpine asphalt section
];
const entry=fs.readFileSync('dist/index.html','utf8').match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1];
const before=fs.readFileSync('dist/rally-fc4c4474d0b12e2d.js','utf8'),
      after=fs.readFileSync(process.env.RALLY_TEST_SOURCE||'dist/'+entry,'utf8');
function load(src,id){
 const ctx={TextDecoder,URLSearchParams,console,location:{search:'?car='+id}};
 const cut=src.indexOf(';function Es(r,e,t)');assert(cut>0);
 vm.runInNewContext(src.slice(0,cut)+';globalThis.qa={Sn,ie,RallyStage};})();',ctx);
 const q=ctx.qa;q.cache=new Map();assert.equal(q.RallyStage.sedan.id,id);return q;
}
const cases={
 straight:[80,s=>s<.45?{gas:.72}:{}],
 turn:[80,s=>s<.8?{turn:.50,gas:.36}:{gas:.36}],
 tap:[80,s=>({turn:s<.24?1:s<.36?-1:0,gas:.35})],
 slow:[22,s=>s<.7?{turn:1,gas:.12}:{}],
 hold:[70,s=>s<.18?{turn:1}:s<.78?{slide:1,turn:1}:s<1.35?{turn:-.8,gas:.5}:{gas:.5}],
 catch:[70,s=>({turn:s<.6?1:s<1.1?-.85:0,slide:s<.6?1:0,gas:.12,auto:false})]
};
for(const name of ['lift','trail','digital']){
 const a=name==='digital'?1:.56;
 cases[name]=[85,s=>s<.50?{turn:a,gas:.72}:s<1.35?{turn:a,brake:name==='trail'?.37:0}:
   s<1.6?{turn:name==='digital'?-1:-.38,gas:.32}:{gas:.32}];
}
function lane(q,id,d,mode,sign=1,hz=120){
 const [kph,command]=cases[mode],c=car(q,course(q,id,true),d,kph);
 let old=0,heading=0,peakBeta=0,accel=0,opposite=0,handAngle=0,locked=0,catchBeta,finish;
 for(let i=0;i<Math.round(3.3*hz);i++){
  const s=i/hz,u=command(s);c.tick(1/hz,{...u,turn:sign*(u.turn||0)});
  const beta=deg(Math.atan2(-c.side,c.vel)),rate=deg(c.slip),wheel=deg(c.roadWheelAngle||0);
  assert(Number.isFinite(beta+rate+wheel+c.d));
  if(s<.8)heading=deg(c.yaw)*sign;
  if(s<1.35)peakBeta=Math.max(peakBeta,Math.abs(beta));
  if(s<=.24)accel=Math.max(accel,Math.abs(rate-old)*hz);
  if(s>=1.35&&s<1.8)opposite=Math.max(opposite,-sign*wheel);
  if(s<.78){handAngle=Math.max(handAngle,Math.abs(beta));locked=Math.max(locked,c.rearLock||0)}
  if(i+1===Math.round(hz*1.65))catchBeta=Math.abs(beta);
  finish=Math.abs(beta);old=rate;
 }
 assert.equal(c.hits,0);return {heading,peakBeta,accel,opposite,handAngle,locked,catchBeta,finish};
}
function realBend(q,id,d){
 const c=course(q,id),t=car(q,c,d,53);
 let offset=0,pathAngle0=q.ie(c,d)[3];
 for(let i=0;i<360;i++){
  const r=q.ie(c,t.d),ahead=q.ie(c,t.d+8+.45*t.vel),h=r[3]+t.yaw,
   dx=ahead[0]-r[0]-t.lat*Math.cos(r[3]),dy=ahead[1]-r[1]+t.lat*Math.sin(r[3]);
  const a=clamp(Math.atan(5.5*(dx*Math.cos(h)-dy*Math.sin(h))/Math.max(4,dx*dx+dy*dy))/
    (.465/(1+.0047*t.vel*t.vel)),-1,1);
  t.tick(1/120,{turn:a,gas:clamp(.3+(53/3.6-t.vel)*.48,0,1),brake:clamp((t.vel-53/3.6)*.45,0,1)});
  offset=Math.max(offset,Math.abs(t.lat));
 }
 assert.equal(t.hits,0,id+' touched scenery');assert(t.d>d+38 && offset<1.35,id+' left its course');
 assert(Math.abs(q.ie(c,t.d)[3]-pathAngle0)>.15,id+' route probe must contain an actual bend');return offset;
}
const rows=[],byCar={},round=x=>+x.toFixed(2);let bends=0,offset=0;
for(const id of ['works','i20','gr','a3']){
 const v29=load(before,id),v30=load(after,id);
 for(const [stage,d,bend] of stages){
  const B={},A={};for(const mode of Object.keys(cases)){
   B[mode]=lane(v29,stage,d,mode);A[mode]=lane(v30,stage,d,mode);
  }
  const where=id+'/'+stage+'@'+d;
  assert.equal(A.straight.peakBeta,0,where+' invented straight-line slip');assert.equal(A.straight.heading,0);
  assert(Math.abs(A.slow.heading-B.slow.heading)<.1,where+' lost low-speed steering range');
  // Behind the full-key jab filter, steady analogue steering must still match V29.
  assert(Math.abs(A.turn.heading-B.turn.heading)<.01,where+' ordinary turn-in not in range');
  assert(A.tap.accel<B.tap.accel*.89 && A.tap.heading>1,where+' digital tap too twitchy or dead');
  for(const m of ['lift','trail','digital']){
   assert(A[m].peakBeta < B[m].peakBeta*.67 && A[m].peakBeta>0 && A[m].finish<.5,where+' uncontrolled '+m);
  }
  assert(A.digital.opposite<11.5 && A.digital.opposite<B.digital.opposite*.42,where+' ordinary correction received drift lock');
  assert(A.hold.locked>.999 && A.hold.handAngle>10 && A.hold.handAngle>B.hold.handAngle*.86,where+' handbrake neutered');
  assert(A.catch.catchBeta<3,where+' failed real rolling-wheel recovery after countersteer: '+A.catch.catchBeta);
  if(bend!==null){offset=Math.max(offset,realBend(v30,stage,bend));bends++}
  if(stage==='fir-pass')byCar[id]=A.turn.heading;
  if(stage==='ouninpohja'){
   const flipped=lane(v30,stage,d,'trail',-1),lowFrameRate=lane(v30,stage,d,'trail',1,30);
   assert(Math.abs(flipped.peakBeta-A.trail.peakBeta)<1e-6);
   assert(Math.abs(lowFrameRate.peakBeta-A.trail.peakBeta)<.35);
  }
  rows.push({id,stage,d,B,A});
 }
}
assert(byCar.i20>byCar.works&&byCar.works>byCar.a3,'handling presets became identical');
const result={profiles:rows.length,routeBends:bends,maxRouteOffsetM:round(offset),stats:{}};
const mean=x=>x.reduce((a,b)=>a+b,0)/x.length;
for(const [m,k] of [['turn','heading'],['tap','accel'],['lift','peakBeta'],['trail','peakBeta'],
                    ['digital','opposite'],['hold','handAngle'],['catch','catchBeta']]){
 result.stats[m+'_'+k]=Object.fromEntries(['B','A'].map((p,i)=>[i?'v30':'v29',round(mean(rows.map(r=>r[p][m][k])))]));
}
console.log(JSON.stringify(result,null,2));
console.log('PASS nine repeatable inputs, four car presets, eight stage profiles plus a separate ice zone, signed steering, 30/120 Hz and 32 real bends.');

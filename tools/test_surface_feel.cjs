/* Comparison tests for tyre forces and free flight. Same car, same flat road, same controls for the
   surface comparisons (so a hill, a different curve or a repeatable demo cannot determine the result).
   Then use four real shipped course profiles for the low/high-speed crest test. */
'use strict';const fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const html=fs.readFileSync('dist/index.html','utf8'),entry=html.match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1],src=fs.readFileSync('dist/'+entry,'utf8'),context={TextDecoder,URLSearchParams,console};vm.createContext(context);vm.runInContext(src.slice(0,src.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,ie,RallyStage};})();',context);
const {Sn,RallyStage,ie}=context.qa,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const courses=new Map(RallyStage.all.slice(1).map(st=>{const bytes=zlib.gunzipSync(fs.readFileSync('dist/assets/stage-tour/'+st.pack));return[st.id,RallyStage.parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),st)['course.json']]}));
const straight={...courses.get('fafe'),length:2300,road:Array.from({length:2540},(_,i)=>[0,i-50,0,0,0,9]),solid:[]};
function carFlat(id,d,v){const c={...straight,stage:courses.get(id).stage},t=new Sn(c);t.reset(false);t.d=d;t.vel=v;t.gear=v>16?3:1;return t}
const samples={tarmac:['turini-entrevaux',217],gravel:['ouninpohja',100],rockyGravel:['monte-lerno',100],snow:['vargasen',150],polishedIce:['turini-entrevaux',737]};
const physics={};for(const[label,[id,s]] of Object.entries(samples)){
 const brake=carFlat(id,s,80/3.6);let ticks=0;while(brake.vel>.18&&ticks++<10*120)brake.tick(1/120,{brake:1,auto:true});const accel=carFlat(id,s,0);for(let k=0;k<360;k++)accel.tick(1/120,{gas:1,auto:true});
 const turn=carFlat(id,s,80/3.6);for(let k=0;k<90;k++)turn.tick(1/120,{gas:.14,turn:1,auto:true});
 for(const t of [brake,accel,turn])assert.equal(t.hits,0);
 physics[label]={grip:+RallyStage.surface(brake.c.stage,s).grip.toFixed(2),brake80To0m:+(brake.d-s).toFixed(2),speedAfter3sKmh:+(accel.vel*3.6).toFixed(1),yawAfter075sDeg:+(turn.yaw*180/Math.PI).toFixed(2),lateralAfter075sM:+turn.lat.toFixed(2)};
}
for(const key of ['gravel','rockyGravel','snow','polishedIce']){assert.ok(physics[key].brake80To0m>physics.tarmac.brake80To0m+1);assert.ok(physics[key].speedAfter3sKmh<physics.tarmac.speedAfter3sKmh);}
assert.ok(physics.snow.brake80To0m>physics.gravel.brake80To0m+3);assert.ok(physics.tarmac.yawAfter075sDeg>physics.snow.yawAfter075sDeg+1);assert.ok(physics.snow.yawAfter075sDeg>physics.polishedIce.yawAfter075sDeg);
function driveCrest(id,mark,kmh,hz){
 const c=courses.get(id),t=new Sn(c);t.reset(false);t.d=mark-45;t.vel=kmh/3.6;t.gear=kmh>55?4:2;let max=0,air=0,ticks=0,landing=0,flightBrake=null;
 while(t.d<mark+66&&ticks++<hz*21){
  const h=ie(c,t.d),ahead=ie(c,t.d+6+.72*t.vel),hd=h[3]+t.yaw,dx=ahead[0]-h[0]-t.lat*Math.cos(h[3]),dy=ahead[1]-h[1]+t.lat*Math.sin(h[3]);const steer=clamp(Math.atan(2.45*2*(dx*Math.cos(hd)-dy*Math.sin(hd))/Math.max(1,dx*dx+dy*dy))/(.465/(1+.0047*t.vel*t.vel)),-1,1);
  t.tick(1/hz,{gas:clamp(.41+(kmh/3.6-t.vel)*.55,0,1),brake:clamp((t.vel-kmh/3.6)*.32,0,1),turn:steer,auto:true});
  if(t.airborne){air+=1/hz;max=Math.max(max,t.air);if(!flightBrake&&t.air>.12){
   function instant(grounded,braking){const copy=new Sn(c);Object.assign(copy,t);if(grounded){copy.airborne=false;copy.air=0}copy.tick(1/120,{gas:0,brake:braking,turn:0,auto:true});return copy.vel}
   flightBrake={inAirDelta:instant(false,0)-instant(false,1),groundedDelta:instant(true,0)-instant(true,1)};
  }}
  landing=Math.max(landing,t.lastLanding||0);
 }
 assert.ok(t.d>=mark+66,id+' failed to leave test sector');assert.ok(!t.airborne,id+' never landed');assert.ok(!t.hits,id+' hit an obstacle');if(flightBrake)assert.ok(flightBrake.inAirDelta<.3*flightBrake.groundedDelta);
 return {maxM:+max.toFixed(2),airSeconds:+air.toFixed(2),landingRelativeMps:+landing.toFixed(2),wheelBrakeSuppressed:!!flightBrake}
}
const crests={};for(const [id,m]of [['ouninpohja',565],['fafe',1763],['monte-lerno',823],['vargasen',985]]){
 const slow=driveCrest(id,m,30,120),fast=driveCrest(id,m,100,120),fast60=driveCrest(id,m,100,60);
 assert.equal(slow.maxM,0);assert.ok(fast.maxM>.20,id);assert.ok(fast.airSeconds>.25,id);assert.ok(fast.landingRelativeMps>.6);assert.ok(fast.wheelBrakeSuppressed);
 assert.ok(Math.abs(fast.maxM-fast60.maxM)<.23,id+' depends on frame rate');
 crests[id]={slow30Kmh:slow,fast100Kmh:fast,fast100KmhAt60Hz:fast60}
}
console.log(JSON.stringify({identicalFlatTest:physics,speedSensitiveCrests:crests},null,2));

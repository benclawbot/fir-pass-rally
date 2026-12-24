'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const {loadQA,car,course}=require('./test_handbrake_rotation.cjs');
const src=fs.readFileSync('dist/rally.js','utf8'),q=loadQA('dist/rally.js');
// A rolling gravel fixture exercises the phone's pulse lengths; V44 intentionally silences phones on smooth asphalt.
const T=car(q,course(q,'ouninpohja',true),100,80);
const motors=[],legacy=[],phone=[],settings=new Map(),labels=[];let resets=0,now=0;
const button={textContent:'',setAttribute(k,v){this[k]=v}};
const dual={playEffect(mode,o){assert.equal(mode,'dual-rumble');motors.push({...o})},reset(){resets++}};
const ctx={T,Se:false,Pn:true,document:{hidden:false},performance:{now:()=>now},
 Y:(v,l,h)=>Math.min(h,Math.max(l,v)),RallyStage:q.RallyStage,Oe:{vibrationActuator:dual},
 navigator:{vibrate(ms){phone.push(ms);return true}},localStorage:{getItem(k){return settings.get(k)},setItem(k,v){settings.set(k,v)}},V:id=>{assert.equal(id,'vibration');return button},st:s=>labels.push(s)};
vm.runInNewContext(src.split('/* ROAD_FEEDBACK */')[1].split('/* END_ROAD_FEEDBACK */')[0],ctx);
// New installs and inaccessible/corrupt storage must boot with full feedback.
const feedbackSource=src.split('/* ROAD_FEEDBACK */')[1].split('/* END_ROAD_FEEDBACK */')[0];
for(const [saved,expected] of [[undefined,'Full'],['garbage','Full'],['','Full'],['1','Full'],['0.5','Low'],['0','Off'],[Symbol.for('blocked'),'Full']]){
 const init={...ctx,localStorage:{getItem(k){if(saved===Symbol.for('blocked'))throw Error('storage denied');return k==='firPass.feel'?saved:null}}};
 vm.runInNewContext(feedbackSource,init);assert.equal(init.vibrationName(),expected);
}
const update=(t)=>{now=t;ctx.updateRoad(now)};
ctx.syncVibrationSetting();assert.equal(button.textContent,'Vibration: Full');
update(0);const a=motors.at(-1);assert(a.weakMagnitude>0&&a.strongMagnitude>0);
ctx.cycleVibration();assert.equal(resets,1);assert.equal(button.textContent,'Vibration: Low');update(100);
assert.equal(a.weakMagnitude/2,motors.at(-1).weakMagnitude);assert.equal(a.strongMagnitude/2,motors.at(-1).strongMagnitude);
ctx.cycleVibration();assert.equal(resets,2);assert.equal(settings.get('firPass.feel'),'0');assert.equal(button.textContent,'Vibration: Off');
for(let i=0;i<30;i++)update(200+i*40);
assert.equal(motors.length,2);assert.equal(phone.length,0);
ctx.cycleVibration();assert.equal(settings.get('firPass.feel'),'1');assert.equal(button.textContent,'Vibration: Full');
update(1500);ctx.Se=true;update(1550);assert.equal(resets,3);ctx.Se=false;
update(1600);ctx.document.hidden=true;update(1650);assert.equal(resets,4);ctx.document.hidden=false;
const pulse={pulse(a,d){legacy.push([a,d])}};
ctx.Oe={hapticActuators:[pulse]};update(1700);assert(legacy.at(-1)[0]>0);T.airborne=true;update(1750);assert.deepEqual(legacy.at(-1),[0,0]);T.airborne=false;
ctx.Oe=null;update(1800);const full=phone.at(-1);assert(full>12);update(1820);assert.equal(phone.length,1,'mobile cadence bounded');
ctx.cycleVibration();assert.equal(phone.at(-1),0);update(1900);assert(phone.at(-1)<full&&phone.at(-1)>12,'phone uses shorter pulses in low setting');
ctx.cycleVibration();assert.equal(phone.at(-1),0);const count=phone.length;update(2100);assert.equal(phone.length,count);
ctx.cycleVibration();ctx.Pn=false;update(2150);assert.equal(phone.length,count,'desktop without hardware never vibrates');ctx.Pn=true;
T.demo=true;update(2200);assert.equal(phone.length,count);T.demo=false;T.done=true;update(2400);assert.equal(phone.length,count);T.done=false;
update(2600);assert(phone.at(-1)>0);ctx.stopRoad();assert.equal(phone.at(-1),0);
console.log('PASS: saved 3-level vibration, exact half-strength dual motors, legacy pulse fallback, bounded mobile pulses, and cancellation when paused, hidden, airborne, off, preview or finished');

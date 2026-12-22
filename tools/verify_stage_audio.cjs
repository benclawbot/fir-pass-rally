// Actual course profiles and the production rendering threads; no dependencies.
'use strict';const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),s=fs.readFileSync(path.join(root,'dist/rally.js'),'utf8');
const i=s.indexOf('var RallyStage='),j=s.indexOf('/* END_TOUR_MODULE */',i);
const p=s.indexOf('function rallyStageTyres('),q=s.indexOf('// Native fallback for browsers',p);assert(i>0&&j>i&&p>j&&q>p);
const {tour,profile}=new Function(s.slice(i,j)+s.slice(p,q)+';return {tour:RallyStage,profile:rallyStageTyres};')();
const audio=name=>new Function('AudioWorkletProcessor','registerProcessor',fs.readFileSync(path.join(root,'dist/assets',name),'utf8')+';return RallySynth;')(class{},()=>{});
const oldText=fs.readFileSync(path.join(root,'dist/assets','rally-audio-9d27d36da4d18d83.js'),'utf8').replace('body*.24+this.body*.21+whine*.72+roll*.61+air+thud','roll*.61+air+thud').replace('this.air*.028+whine*.047','this.air*.028');
assert(oldText.includes('clip(1.22*(roll*.61+air+thud))'));
const old=new Function('AudioWorkletProcessor','registerProcessor',oldText+';return RallySynth;')(class{},()=>{}),drive=audio(s.match(/addModule\('assets\/([^']+\.js)'\)/)[1]);
const kinds=Object.fromEntries(tour.all.map(x=>[x.typ,x]));
const samples=[];
for (const rate of [44100,48000]){
 const d={rpm:2900,gear:3,gas:.24,vel:22,shift:0,hitSerial:0};
 function capture(K,d,n=rate){
  const a=new K(rate),l=new Float32Array(n),r=l.slice();if(K===drive)a.debugBedOnly=true;a.set(d);a.fill(l,r);return [l,r];
 }
 const a=capture(old,d),b=capture(drive,d);assert.deepEqual(a,b,'original Fir environmental bed must be sample-identical');
 function roughSignal(typ,at=60,speed=22){
  const [sig]=capture(drive,{...d,vel:speed,tyres:profile(kinds[typ],at)});
  let power=0,steps=0,peak=0;for(let t=rate>>1;t<rate;t++){power+=sig[t]**2;steps+=(sig[t]-sig[t-1])**2;peak=Math.max(peak,Math.abs(sig[t]));}
  return {rms:Math.sqrt(power/(rate/2)),treble:Math.sqrt(steps/(rate/2)),peak};
 }
 for(const k of Object.keys(kinds)) {
  const scenario={...d,tyres:profile(kinds[k],60)};
  assert.deepEqual(capture(old,scenario),capture(drive,scenario),k+' isolated environmental bed changed');
 }
 const signals=Object.fromEntries(Object.keys(kinds).map(k=>[k,roughSignal(k)]));for(const field of Object.values(signals))assert(field.peak<.91&&field.rms>.001);
 assert(signals.sar.treble>signals.fin.treble*1.1 && signals.fin.treble>signals.swe.treble*1.4);
 const tarmac=roughSignal('por',780),gravel=signals.por;assert(gravel.treble>tarmac.treble*1.3);
 assert(profile(kinds.alp,140).soft>.78);assert(profile(kinds.wal,110).wet===1&&profile(kinds.sar,100).wet===0&&profile(kinds.fir,80)===null);
 const ir=roughSignal('fir',0,0),id=roughSignal('sar',0,0);assert(id.treble<ir.treble,'rain must audibly decrease at a dry idle');
 // Abrupt jump between surfaces cannot reset phase or hard-apply the gravel gain.
 const A=new drive(rate),B=new drive(rate);A.debugBedOnly=B.debugBedOnly=true;const l=new Float32Array(128),r=l.slice(),x=l.slice(),y=l.slice();const grass={...d,tyres:profile(kinds.sar,80)};const snow={...d,tyres:profile(kinds.swe,80)};A.set(grass);B.set(grass);
 for(let z=0;z<200;z++){A.fill(l,r);B.fill(x,y);}A.set(snow);A.fill(l,r);B.fill(x,y);assert(Math.abs(l[0]-x[0])<.0004);
 samples.push({rate,firEnvironmentBitExact:true,sardinia:signals.sar.treble,finland:signals.fin.treble,snow:signals.swe.treble,fafeGravel:gravel.treble,fafeTarmac:tarmac.treble,wetIdle:ir.treble,dryIdle:id.treble,zoneFirstSampleChange:Math.abs(l[0]-x[0])});
}
console.log(JSON.stringify(samples,null,2));console.log('All seven stage profiles, two sample rates and original stage verified.');

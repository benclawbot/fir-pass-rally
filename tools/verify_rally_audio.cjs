// Run from any directory: node tools/verify_rally_audio.cjs  (no device or external network).
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
// Use the immutable shipped V6 runtime rather than a pre-history commit
// unavailable in shallow checkouts. Its original audio class is digest-pinned.
const root=path.resolve(__dirname,'..'), base='rally-8d72e58a4c5e9992.js';
const old=fs.readFileSync(path.join(root,'dist',base),'utf8'),src=fs.readFileSync(path.join(root,'dist/rally.js'),'utf8');
const a=old.indexOf('var Gt=class'),b=old.indexOf('var Rn=class',a);assert(a>0&&b>a);assert.equal(crypto.createHash('sha256').update(old.slice(a,b)).digest('hex'),'80151cb374619f3bd3725d49f2def60036d73718cdce4f8fdbb8043ff3e29d9f');const Before=new Function(old.slice(a,b)+'return Gt')();
const match=src.match(/addModule\('assets\/(rally-audio-([0-9a-f]{16})\.js)'\)/);assert(match);
const worklet=fs.readFileSync(path.join(root,'dist/assets',match[1]),'utf8');assert.equal(crypto.createHash('sha256').update(worklet).digest('hex').slice(0,16),match[2]);assert.equal(worklet,fs.readFileSync(path.join(root,'tools/audio_worklet_source.js'),'utf8'));
const After=new Function('registerProcessor','AudioWorkletProcessor',worklet+';return RallySynth;')(()=>{},class{});
assert(!src.includes('createScriptProcessor'));assert(!src.includes('getUserMedia'));assert(!src.includes('getDisplayMedia'));
const state=(o={})=>Object.assign({rpm:1600,gear:2,vel:3,gas:.1,shift:0,hit:false,hitSerial:0},o);
function run(s,old,l,r,d){if(old)s.fill(l,r,d);else{s.set(d);s.fill(l,r);}}
function diffAtEvent(rate,prior,type){
 const limit=128,l=new Float32Array(limit),r=l.slice(),x=l.slice(),y=l.slice();let max=0,median=[],windowSq=0;
 for(let seed=0;seed<44;seed++){
  const ctor=prior?Before:After,A=new ctor(rate),B=new ctor(rate);const d=state();
  for(let j=0;j<40+seed;j++){run(A,prior,l,r,d);run(B,prior,x,y,d);}
  const moved=state(type==='collision'?{hit:true,hitSerial:1}:{gear:3});run(A,prior,l,r,moved);run(B,prior,x,y,d);
  const diff=Math.max(Math.abs(l[0]-x[0]),Math.abs(r[0]-y[0]));max=Math.max(max,diff);median.push(diff);
  for(let j=0;j<limit;j++)windowSq+=(l[j]-x[j])**2;
 }
 median.sort((a,b)=>a-b);return {max,median:median[22],attackWindowRms:Math.sqrt(windowSq/(44*limit))};
}
const originalClass=old.slice(a,b);
const trigger='_>.9984&&(this.drops=.1+.06*this.low)';
assert.equal(originalClass.split(trigger).length,2);
const WithoutDrops=new Function(originalClass.replace(trigger,'false&&(this.drops=.1+.06*this.low)')+'return Gt')();
function steadyIdle(rate){
 const old=new Before(rate),control=new WithoutDrops(rate),fresh=new After(rate),d=state({rpm:1250,gear:1,gas:0,vel:0});
 const l=new Float32Array(128),r=l.slice(),x=l.slice(),y=l.slice(),a=l.slice(),b=l.slice(),warm=rate,samples=rate*10;
 let stateRng=72,triggered=0,n=0,oldSharp=0,newSharp=0,maxOld=0,maxNew=0,maxRainJump=0,rms=0,prev=0,prevNew=0,prevRain=0;
 fresh.set(d);
 for(let off=0;off<warm+samples;off+=128){
  old.fill(l,r,d);control.fill(x,y,d);fresh.fill(a,b);
  for(let i=0;i<128;i++){
   stateRng=(Math.imul(1664525,stateRng)+1013904223)>>>0;
   const rain=l[i]-x[i],delta=Math.abs(l[i]-prev),newDelta=Math.abs(a[i]-prevNew);
   if(off+i>=warm&&off+i<warm+samples){
    n++;if(stateRng/2147483648-1>.9984)triggered++;maxOld=Math.max(maxOld,delta);maxNew=Math.max(maxNew,newDelta);oldSharp+=(delta>.13);newSharp+=(newDelta>.13);maxRainJump=Math.max(maxRainJump,Math.abs(rain-prevRain));rms+=a[i]*a[i];
   }prev=l[i];prevNew=a[i];prevRain=rain;
  }
 }
 assert(triggered>n*0.0006 && triggered<n*.001);
 assert(maxRainJump>.17 && oldSharp>15 && newSharp===0 && maxNew<.065 && Math.sqrt(rms/n)>.02);
 return {stationarySeconds:n/rate,oldRandomRetriggersPerSecond:triggered/(n/rate),oldSuddenRainContribution:maxRainJump,oldPeakStep:maxOld,newPeakStep:maxNew,oldStepsOver013:oldSharp,newStepsOver013:newSharp,newIdleRms:Math.sqrt(rms/n)};
}
const out=[];
for(const rate of [44100,48000]){
 const tests={rate,idle:steadyIdle(rate)};
 for(const e of ['shift','collision']){
  const old=diffAtEvent(rate,true,e),now=diffAtEvent(rate,false,e);assert(old.max>.18,[e,old.max]);assert(now.max<.0005,[e,now.max]);assert(now.attackWindowRms>.001,[e,'impact lost']);
  tests[e]={oldMax:old.max,newMax:now.max,oldMedian:old.median,newMedian:now.median};
 }
 const samples=Math.floor(rate*4.5),engine=new After(rate),pcm=new Float32Array(samples);let mx=0,dx=0,prev=0,sq=0,d=state();let offset=0;
 for(const v of [state(),state({rpm:7400,gas:1,vel:34}),state({rpm:4500,gas:1,vel:42,gear:3}),state({rpm:1100,vel:4,gear:1,hitSerial:1}),state({rpm:1400,vel:6,gear:-1,hitSerial:1})]){
  const end=Math.min(samples,offset+Math.floor(samples/5));engine.set(v);
  while(offset<end){const l=new Float32Array(Math.min(128,end-offset)),r=new Float32Array(l.length);engine.fill(l,r);pcm.set(l,offset);offset+=l.length;for(let i=0;i<l.length;i++){assert(Number.isFinite(l[i])&&Number.isFinite(r[i]));mx=Math.max(mx,Math.abs(l[i]),Math.abs(r[i]));dx=Math.max(dx,Math.abs(l[i]-prev));prev=l[i];sq+=l[i]*l[i];}}
 }
 assert(mx<.88&&mx>.1);assert(dx<.18);assert(sq/offset>.001);tests.stage={peak:mx,maxStep:dx,rms:Math.sqrt(sq/offset)};
 const duration=Math.round(rate*.55),whole=new After(rate),seg=new After(rate),L=new Float32Array(duration),R=L.slice();whole.set(d);seg.set(d);whole.fill(L,R);let pos=0;
 for(const span of [63,127,256,511,2048,4096,11999,16384]){if(pos===duration)break;const count=Math.min(span,duration-pos),t=new Float32Array(count),u=t.slice();seg.fill(t,u);assert.deepEqual(t,L.subarray(pos,pos+count));assert.deepEqual(u,R.subarray(pos,pos+count));pos+=count;}assert.equal(pos,duration);
 tests.exactAcrossBufferSizes=true;out.push(tests);
}
console.log(JSON.stringify(out,null,2));

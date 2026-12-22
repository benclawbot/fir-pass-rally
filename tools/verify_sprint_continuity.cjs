'use strict';const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),cp=require('node:child_process');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')); const dir=path.join(root,'tools');
const v9=fs.readFileSync(path.join(root,'dist/assets/rally-audio-9d27d36da4d18d83.js'),'utf8');
const voice=fs.readFileSync(path.join(dir,'audio_worklet_source.js'),'utf8');
function scope(src){return new Function('registerProcessor','AudioWorkletProcessor',src+';return RallySynth;')(()=>{},class{});}
function muteV9(s){
 s=s.replace('body*.24+this.body*.21+whine*.72+roll*.61+air+thud','roll*.61+air+thud').replace('this.air*.028+whine*.047','this.air*.028');
 assert(s.includes('clip(1.22*(roll*.61+air+thud))'));return s;}
const K=scope(voice),M=scope(muteV9(v9));
const state=o=>({rpm:5300,gas:.8,vel:31,active:true,gear:3,hitSerial:0,shift:0,...o});
const results=[];
for(const rate of [44100,48000,96000]){
 const a=new K(rate), b=new M(rate);a.debugBedOnly=true;
 const slew=new K(rate), control=new K(rate),mono=new Float32Array(128),right=mono.slice(),xl=mono.slice(),xr=mono.slice(),yl=mono.slice(),yr=mono.slice();let mx=0,foot=0,bedDiff=0,peak=0,prev=0,ss=0,total=0;
 for(let j=0;j<1120;j++){
  const section=Math.floor(j/160), d=state({rpm:section%2?7400:3500,gas:(section%3)/2,vel:19+section*3,gear:2+(section%4),shift:j%160<40?.1:0,hitSerial:Math.floor(j/400),tyres:{rough:(section%3)/2,wet:section%2,soft:section===5?.84:0}});
  a.set(d);b.set(d);a.fill(mono,right);b.fill(xl,xr);
  for(let t=0;t<128;t++)bedDiff=Math.max(bedDiff,Math.abs(xl[t]-mono[t]),Math.abs(xr[t]-right[t]));
  slew.set(d);slew.fill(yl,yr);
  for(let t=0;t<128;t++){mx=Math.max(mx,Math.abs(yl[t]-prev));peak=Math.max(peak,Math.abs(yl[t]),Math.abs(yr[t]));prev=yl[t];ss+=yl[t]**2;total++;}
 }
 assert.equal(bedDiff,0); assert(peak<.88); assert(mx<.18); assert(ss/total>.001);
 let firstShift=0,firstImpact=0,attShift=0,attHit=0; const base=state({rpm:1600,gas:.1,gear:2,vel:3});
 for(const kind of ['shift','impact']){
   for(let seed=0;seed<25;seed++){
    const A=new K(rate),B=new K(rate);A.set(base);B.set(base);for(let j=0;j<25+seed;j++){A.fill(mono,right);B.fill(xl,xr);}
    A.set({...base,...(kind==='impact'?{hitSerial:1}:{gear:3})});A.fill(mono,right);B.fill(xl,xr);
    const step=Math.abs(mono[0]-xl[0]); assert(step<.0005); let energy=0;for(let t=0;t<128;t++)energy+=(mono[t]-xl[t])**2;
    if(kind==='shift'){firstShift=Math.max(firstShift,step);attShift+=energy;}
    else{firstImpact=Math.max(firstImpact,step);attHit+=energy;}
   }
 }
 let idleStep=0,idleSq=0,oldSample=0,over=0,measured=0;const idle=new K(rate);idle.set(state({rpm:1250,gas:0,vel:0,gear:1}));
 for(let j=0;j<rate*10/128;j++){idle.fill(mono,right);for(let t=0;t<128;t++){if(j>rate/128){const step=Math.abs(mono[t]-oldSample);idleStep=Math.max(idleStep,step);if(step>.13)over++;measured++;idleSq+=mono[t]**2;}oldSample=mono[t];}}
 assert(idleStep<.065);assert.equal(over,0);assert(Math.sqrt(idleSq/measured)>.02);assert(Math.sqrt(attHit/(25*128))>.001);assert(Math.sqrt(attShift/(25*128))>.001);
 const S1=new K(rate),S2=new K(rate),blocks=round=>Math.round(rate*round),n=blocks(.47),L=new Float32Array(n),R=L.slice();S1.set(base);S2.set(base);S1.fill(L,R);
 let pos=0;while(pos<n){const len=Math.min(n-pos,[17,48,128,255,1024,2048][pos%6]),v=new Float32Array(len),w=v.slice();S2.fill(v,w);assert.deepEqual(v,L.subarray(pos,pos+len));assert.deepEqual(w,R.subarray(pos,pos+len));pos+=len;}
 results.push({rate,bedSampleDifference:bedDiff,idleMaxStep:idleStep,idleStepsOver013:over,idleRms:Math.sqrt(idleSq/measured),dynamicPeak:peak,dynamicMaxStep:mx,dynamicRms:Math.sqrt(ss/total),shiftFirstSample:firstShift,impactFirstSample:firstImpact,shiftAttackRms:Math.sqrt(attShift/(25*128)),impactAttackRms:Math.sqrt(attHit/(25*128)),bitExactAcrossBlocks:true});
}
console.log(JSON.stringify(results,null,2));

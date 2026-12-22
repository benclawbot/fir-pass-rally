'use strict';
/* Verified production physics -> Rn -> real AudioWorklet processor and native fallback.
   Compare the exact no-landing engine/bed to the old approved audio. */
const fs=require('fs'),vm=require('vm'),zlib=require('zlib'),assert=require('assert/strict');
const entry=fs.readFileSync('dist/index.html','utf8').match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1],src=fs.readFileSync('dist/'+entry,'utf8'),ctx={TextDecoder,URLSearchParams,console};
vm.createContext(ctx);vm.runInContext(src.slice(0,src.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,RallyStage,ie};})();',ctx);
const Q=ctx.qa,stage=Q.RallyStage.find('fafe'),b=zlib.gunzipSync(fs.readFileSync('dist/assets/stage-tour/'+stage.pack));
const course=Q.RallyStage.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),stage)['course.json'];
const flat={...course,stage:null,road:Array.from({length:3500},(_,i)=>[0,i-50,0,0,0,50]),solid:[],length:3200};
function flight(){const t=new Q.Sn(flat);t.reset(false);t.d=300;t.vel=25;t.side=0;t.gear=4;t.yaw=0;t.slip=.14;t.airWorld=1;t.air=1;t.airV=4;t.airTime=0;t.airborne=true;t.airPitch=.12;t.airPitchV=-.18;t.lastGroundY=0;return t}
const dt=1/120,A=flight(),B=flight(),world=t=>[Math.sin(t.yaw)*t.vel+Math.cos(t.yaw)*t.side,Math.cos(t.yaw)*t.vel-Math.sin(t.yaw)*t.side];
for(let i=0;i<60;i++){
 A.tick(dt,{gas:1,turn:1,auto:false});B.tick(dt,{brake:1,turn:-1,slide:1,auto:false});
 assert(A.airborne&&B.airborne);assert(Math.abs(A.airWorld-(1+4*(i+1)*dt-.5*9.81*((i+1)*dt)**2))<1e-9,'non-ballistic vertical path');
 assert(Math.abs(A.airV-(4-9.81*(i+1)*dt))<1e-9,'vertical acceleration not gravity');
 for(let j=0;j<2;j++)assert(Math.abs(world(A)[j]-world(B)[j])<1e-8,'airborne controls changed world momentum');
 assert(Math.abs(A.yaw-B.yaw)<1e-8,'midair steering changed chassis heading');
}
assert(A.steer>0&&B.steer<0,'wheel animation should still follow input');
const expected=(4+Math.sqrt(16+2*9.81))/9.81,impact=Math.sqrt(16+2*9.81);
let elapsed=.5;while(A.airborne&&elapsed<2){A.tick(dt,{gas:.1,auto:false});elapsed+=dt}
assert(!A.airborne&&Math.abs(elapsed-expected)<dt+.0001,'wrong landing time');
assert(Math.abs(A.lastLanding-impact)<.03,'incorrect impact speed');
assert(A.bump>0&&A.bumpV>0&&A.landingShake>0&&A.landingCount===1&&A.hits===0,'landing must compress suspension, shake cabin and not count as crash');
let min=A.bump,max=A.bump;for(let i=0;i<180;i++){A.tick(dt,{auto:false});min=Math.min(min,A.bump);max=Math.max(max,A.bump)}
assert(max>.06&&max<=.23&&min<0&&Math.abs(A.bump)<.001,'spring/rebound failed');assert.equal(A.landingCount,1);A.recover();assert.equal(A.landingCount,0);

// Feed actual landing telemetry through production controller; two synths differ only
// in their landing serial. The resulting delta must have audible energy and decay.
const doc={hidden:false}, {C,N}=new Function('document','RallyStage',src.slice(src.indexOf('function rallyStageTyres('),src.indexOf('var Cn=',src.indexOf('class RallyNativeAudio{'))) + ';return {C:Rn,N:RallyNativeAudio}')(doc,Q.RallyStage);
const name=src.match(/addModule\('assets\/(rally-audio-[0-9a-f]{16}\.js)'\)/)[1],voice=fs.readFileSync('dist/assets/'+name,'utf8');
const oldVoice=fs.readFileSync('dist/assets/rally-audio-9df3f399fde6bb56.js','utf8'),make=(text,rate)=>{let P;new Function('AudioWorkletProcessor','registerProcessor','sampleRate',text)(class{constructor(){this.port={}}},(_,p)=>P=p,rate);return new P()};
const report=[];
for(const rate of [44100,48000,96000]){
 const current=make(voice,rate),silent=make(voice,rate),old=make(oldVoice,rate),ground=make(voice,rate);
 const block=256,l=new Float32Array(block),r=l.slice(),x=l.slice(),y=l.slice();
 const base={rpm:3900,gear:3,gas:.6,vel:24,shift:0,hitSerial:0,landingSerial:0,active:true,airborne:false};
 for(let n=0;n<20;n++){ground.port.onmessage({data:base});old.port.onmessage({data:base});ground.process([],[[l,r]]);old.process([],[[x,y]]);assert.deepEqual(l,x,'original ground engine changed');assert.deepEqual(r,y)}
 const sim=flight(),rn=new C();rn.live=true;let latest;rn.node={port:{postMessage(data){latest=data;current.port.onmessage({data});silent.port.onmessage({data:{...data,landingSerial:0,landingImpact:0}})}}};
 let landingAt=-1,peak=0,deltaPeak=0,deltaPower=0,deltaN=0,tail=0;const frames=Math.ceil(2.4*120),per=Math.floor(rate/120);
 const ll=new Float32Array(per),rr=ll.slice(),xx=ll.slice(),yy=ll.slice();
 for(let j=0;j<frames;j++){
  sim.tick(dt,{gas:.13,auto:false});rn.update(sim,false);
  if(latest.landingSerial>0&&landingAt<0){landingAt=j;assert(latest.landingImpact>5);assert(!latest.airborne)}
  current.process([],[[ll,rr]]);silent.process([],[[xx,yy]]);
  for(let i=0;i<per;i++){assert(Number.isFinite(ll[i])&&Number.isFinite(rr[i]));peak=Math.max(peak,Math.abs(ll[i]),Math.abs(rr[i]));const d=ll[i]-xx[i];if(landingAt>=0&&j-landingAt<35){deltaPower+=d*d;deltaN++;deltaPeak=Math.max(deltaPeak,Math.abs(d))}else if(landingAt>=0&&j-landingAt>100)tail=Math.max(tail,Math.abs(d));}
 }
 assert(landingAt>=0&&current.synth.eventCounts.landing===1&&silent.synth.eventCounts.landing===0,'landing event missing or repeated');
 const rms=Math.sqrt(deltaPower/deltaN);assert(rms>.02&&deltaPeak>.1&&tail<.006&&peak<.92,'landing impact inaudible, clipping or not decaying');report.push({rate,landingTime:landingAt/120,rms,deltaPeak,peak,tail});
}
class Param{constructor(v=0){this.value=v;this.events=[]}setTargetAtTime(v,t,k){assert(Number.isFinite(v)&&t>=0&&k>0);this.events.push({v,t,k})}cancelAndHoldAtTime(t){this.events.push({hold:t})}cancelScheduledValues(t){this.events.push({cancel:t})}}
class Node{constructor(){for(const k of ['gain','frequency','Q','delayTime'])this[k]=new Param()}connect(n){return n}disconnect(){}start(){}stop(){}setPeriodicWave(){}}
class AC{constructor(){this.sampleRate=48000;this.currentTime=0}createGain(){return new Node}createOscillator(){return new Node}createBiquadFilter(){return new Node}createDelay(){return new Node}createBufferSource(){return new Node}createPeriodicWave(){return{}}createBuffer(_,n){return{getChannelData:()=>new Float32Array(n)}}}
const native=new N(new AC),rnNative=new C(),car=flight();rnNative.node=native;rnNative.live=true;
for(let j=0;j<210;j++){car.tick(dt,{gas:.13,auto:false});native.ctx.currentTime=j*dt;rnNative.update(car,false)}
assert.equal(native.landingThump.gain.events.filter(x=>x.hold!==undefined).length,1);assert(Math.max(...native.landingThump.gain.events.map(x=>x.v||0))>.25);assert(Math.max(...native.landingSlap.gain.events.map(x=>x.v||0))>.15);
console.log(JSON.stringify({ballistic:{flightSeconds:elapsed,expected,impact,compression:max,rebound:min},audio:report,nativeLandingEvents:1},null,2));

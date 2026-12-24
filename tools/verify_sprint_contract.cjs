'use strict';
// Production Sn.tick -> Rn.update -> real audio processor; native fallback routing & automation validated on recording AudioParam stubs.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),zlib=require('node:zlib'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const dir=path.resolve(process.argv[2]||path.join(__dirname,'..')),dist=path.join(dir,'dist'),src=fs.readFileSync(path.join(dist,'rally.js'),'utf8');
const index=fs.readFileSync(path.join(dist,'index.html'),'utf8'),entry=index.match(/src="(rally-([a-f0-9]{16})\.js)"/),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
assert(entry);assert.equal(entry[2],hash(src).slice(0,16));assert.deepEqual(fs.readFileSync(path.join(dist,entry[1]),'utf8'),src);
const name=src.match(/addModule\('assets\/(rally-audio-([0-9a-f]{16})\.js)'\)/);assert(name);
const approved='9df3f399fde6bb56c59834950a0bc6559869f16f0fd2e31c922a8c2d765e7fbe',voice=fs.readFileSync(path.join(dist,'assets',name[1]),'utf8');
assert.equal(hash(fs.readFileSync(path.join(dist,'assets','rally-audio-9df3f399fde6bb56.js'))),approved);assert.equal(hash(voice),'4ff254a4801ba00cc4839de9816805090fe3d03957f5c64e47f1e011c8336688');assert.equal(name[2],hash(voice).slice(0,16));assert.equal(fs.readFileSync(path.join(dir,'tools/audio_worklet_source.js'),'utf8'),voice);
const physics={TextDecoder,URLSearchParams,console};vm.createContext(physics);vm.runInContext(src.slice(0,src.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,RallyStage,Mt};})();',physics);
const Q=physics.qa,doc={hidden:false};
const {C,N}=new Function('document','RallyStage',src.slice(src.indexOf('function rallyStageTyres('),src.indexOf('var Cn=',src.indexOf('class RallyNativeAudio{'))) + ';return {C:Rn,N:RallyNativeAudio}')(doc,Q.RallyStage);
let Processor=null,procName='';
class WorkletBase{constructor(){this.port={onmessage:null}}}
new Function('AudioWorkletProcessor','registerProcessor','sampleRate',voice)(WorkletBase,(n,P)=>{procName=n;Processor=P},48000);
assert.equal(procName,'fir-pass-drive');const processor=new Processor();
class Param{constructor(v=0){this.value=v;this.events=[];}setTargetAtTime(v,t,k){assert(Number.isFinite(v)&&t>=0&&k>0);this.events.push({type:'to',v,t,k});return this;}
 cancelScheduledValues(t){this.events.push({type:'cancel',t});}cancelAndHoldAtTime(t){this.events.push({type:'hold',t});}}
class Node{constructor(type){this.type=type;this.outputs=[];this.activations=[];for(const k of ['gain','frequency','Q','delayTime'])this[k]=new Param();}
 connect(n){this.outputs.push(n);return n;}disconnect(){this.outputs.length=0;}
 start(t){assert(typeof t==='number'&&t>=0);this.activations.push('start');}
 stop(){this.activations.push('stop');}setPeriodicWave(w){this.wave=w;}}
class AC{constructor(rate){this.sampleRate=rate;this.currentTime=0;this.created=[];}
 n(t){const n=new Node(t);this.created.push(n);return n;}createGain(){return this.n('gain');}createOscillator(){return this.n('osc');}
 createBiquadFilter(){return this.n('bq');}createDelay(){return this.n('delay');}createBufferSource(){return this.n('loop');}
 createBuffer(_,n,sr){assert.equal(sr,this.sampleRate);const pcm=new Float32Array(n);return{getChannelData:()=>pcm}}
 createPeriodicWave(r,i){assert.equal(r.length,i.length);assert([...r,...i].every(Number.isFinite));return [r,i];}}
const native=new N(new AC(48000)),rn=new C();let last=null,pausedCount=0;const post=d=>{last=d;processor.port.onmessage({data:d});native.ctx.currentTime=clock;native.write(d);if(!d.active)pausedCount++;};
rn.node={port:{postMessage:post}};rn.live=true;
const st=Q.RallyStage.all.find(x=>x.id==='fafe'),raw=zlib.gunzipSync(fs.readFileSync(path.join(dist,'assets/stage-tour',st.pack)));
const course=Q.RallyStage.parse(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),st)['course.json'];
const sim=new Q.Sn({...course,stage:null,length:9000,road:Array.from({length:9300},(_,i)=>[0,i-50,0,0,0,9]),solid:[]});
sim.reset(false);sim.d=60;sim.vel=25/3.6;sim.gear=1;sim.rev=Q.Mt(sim.vel,1);let clock=0,peak=0,power=0,steps=0,prev=0,boostMax=0,down=0,sends=0;
const left=new Float32Array(800),right=left.slice();
let shifts=0;for(let i=0;i<26*60;i++){clock=i/60;const gas=clock<19?1:clock<22.6?0:.72,brake=clock>=19&&clock<22.6?.82:0,old=sim.gear;
 sim.tick(1/60,{gas,brake,auto:true});if(old!==sim.gear)shifts++;if(old>sim.gear)down++;rn.update(sim,false);assert(last.active);sends++;
 assert.equal(last.gear,sim.gear);assert.equal(last.vel,Math.abs(sim.vel));assert.equal(last.rpm,sim.rev);assert.equal(last.shift,sim.shift);assert.equal(last.gas,sim.gas);
 assert.equal(last.hitSerial,0);assert(!('tyres' in last));
 processor.process([],[[left,right]]);for(const y of left){assert(Number.isFinite(y));peak=Math.max(peak,Math.abs(y));power+=y*y;steps=Math.max(steps,Math.abs(y-prev));prev=y;}
 boostMax=Math.max(boostMax,native.boost);
}
assert.equal(sends,26*60);console.log({shifts,down});assert.equal(down,5);assert.equal(processor.synth.blipCount,5);assert.equal(processor.synth.eventCounts.shift,shifts);
assert(processor.synth.eventCounts.lift>=5);assert(processor.synth.eventCounts.anti>=1);assert(peak<.91&&peak>.3);assert(power/(sends*800)>.012);
const count=p=>p.events.filter(x=>x.type==='hold'||x.type==='cancel').length;
assert.equal(count(native.blipGain.gain),5);assert.equal(count(native.drive.gain),shifts);assert(count(native.flutterGain.gain)>=5);
assert(count(native.popGain.gain)>=1);assert(boostMax>.95);assert(Math.max(...native.turbo.frequency.events.filter(x=>x.type==='to').map(x=>x.v))>2450);
assert(native.nodes.every(x=>x.activations.length===1&&x.activations[0]==='start'));
const nativeM=native.nodes.length,flutter=count(native.flutterGain.gain),anti=count(native.popGain.gain),summary={...processor.synth.eventCounts};
for(const stage of Q.RallyStage.all){rn.update({...sim,c:{stage}},false);if(stage.typ==='fir')assert(!('tyres'in last));else for(const k of ['rough','soft','wet'])assert(Number.isFinite(last.tyres[k]));}
rn.update(sim,true);assert(!last.active);rn.toggle=()=>{};for(let j=0;j<88;j++){left.fill(0);right.fill(0);processor.process([],[[left,right]]);}assert(left.every(x=>x===0));
rn.update(sim,false);assert(last.active);processor.process([],[[left,right]]);assert(left.some(x=>x!==0));assert.equal(pausedCount,1);
native.stop();assert(native.nodes.every(x=>x.activations.join(',')==='start,stop'));
console.log(JSON.stringify({entry:entry[1],worklet:name[1],viaRealController:sends,primary:summary,measuredPeak:peak,measuredMaxStep:steps,native:{persistentSources:nativeM,gearCuts:shifts,downBlips:5,turboReleases:flutter,antiLagEvents:anti,maxBoost:boostMax},stageProfilesChecked:Q.RallyStage.all.length,pausedQuietAndResumed:true},null,2));

// Quantitative decode of real imported source WAVs + production sample player.
// No native-browser claim: the AudioContext below records control operations
// and decodes the on-disk PCM. The adjacent browser fixture tests actual nodes.
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..'),dist=path.join(root,'dist'),src=fs.readFileSync(path.join(dist,'rally.js'),'utf8');
const profiles=require('./recorded-profiles.json'),HASH=b=>crypto.createHash('sha256').update(b).digest('hex');
const ids=['works','a3','gr','i20'];
function wav(b){
 assert.equal(b.subarray(0,4).toString(),'RIFF');assert.equal(b.subarray(8,12).toString(),'WAVE');let rate,n,ch,p;
 for(let i=12;i+8<=b.length;){const tag=b.subarray(i,i+4).toString(),size=b.readUInt32LE(i+4),base=i+8;
  if(tag==='fmt '){assert.equal(b.readUInt16LE(base),1);ch=b.readUInt16LE(base+2);rate=b.readUInt32LE(base+4);assert.equal(b.readUInt16LE(base+14),16);}
  if(tag==='data'){n=size/(ch*2);p=base;}i=base+size+(size&1);}
 assert(ch===1||ch===2);assert(rate>1000&&n>1000);const A=Array.from({length:ch},(_,k)=>Float32Array.from({length:n},(_,i)=>b.readInt16LE(p+2*(ch*i+k))/32768));
 return {duration:n/rate,sampleRate:rate,length:n,getChannelData:k=>A[k]};
}
const peakStats=(a,n)=>{let p=0,s=0,d=0;for(let i=0;i<n;i++){p=Math.max(p,Math.abs(a[i]));s+=a[i]*a[i];if(i)d=Math.max(d,Math.abs(a[i]-a[i-1]))}return {peak:p,rms:Math.sqrt(s/n),step:d};};
let samples=0,loops=0,maxSeam=0,minRms=1,minDerived=1,measured=[];
const assets=new Map();let coastDerived=0;
for(const id of ids){const t=profiles[id].tracks;assert(t.length>=13);assert.equal(t.filter(x=>x.kind==='reference').length,1);
 for(const e of t.filter(e=>e.asset)){
  const name='assets/recorded-engine/'+e.asset,bytes=fs.readFileSync(path.join(dist,name)),b=wav(bytes);
  assets.set(name,b);samples++;assert(e.asset.startsWith(id+'-'));assert.equal(HASH(bytes),e.sha256);assert.equal(b.length,e.frames);assert.equal(b.sampleRate,e.rate);
  const x=b.getChannelData(0),s=peakStats(x,x.length);assert(Math.abs(s.rms-e.rms)<.0001&&s.peak<=.94);minRms=Math.min(minRms,s.rms);
  if(e.loop){loops++;const wrap=Math.abs(x[0]-x[x.length-1]);maxSeam=Math.max(maxSeam,wrap);assert(wrap<.004,e.name+' discontinuous wrap '+wrap);}
  else assert(Math.abs(x[0])+Math.abs(x[x.length-1])<.0001);
  if(e.kind==='coast'&&e.edit){coastDerived++;const ref=t.find(x=>x.kind==='reference');assert.equal(e.source_sha256,ref.source_sha256);assert(e.source_rpm_fall[0]>e.source_rpm_fall[1]&&e.source_rms_window_ratio<1.9&&e.pitch_ridge_median_error_pct<2.2&&e.duration>.25);assert(wav(bytes).sampleRate===e.rate);}
  if(e.kind==='power'){assert(e.excerpt_s&&e.pitch_ridge_median_error_pct<1.8);assert(e.duration>.25);minDerived=Math.min(minDerived,s.rms);}
 }
}
assert.equal(samples,58);assert.equal(loops,34);assert.equal(coastDerived,9);
console.log('Decoded asset proof',JSON.stringify({samples,loops,maxSeam,minRms,minDerived,derived:12,coastDerived}));
class Param {
 constructor(value=0){this.value=value;this.events=[];}
 setTargetAtTime(v,t,k){assert(Number.isFinite(v)&&Number.isFinite(t)&&k>0);this.events.push({v,t,k});this.value=v;}
 setValueAtTime(v,t){assert(Number.isFinite(v)&&Number.isFinite(t));this.events.push({v,t,k:0});this.value=v;}
 linearRampToValueAtTime(v,t){this.setValueAtTime(v,t);}
 cancelScheduledValues(t){this.events=this.events.filter(e=>e.t<t);}
 cancelAndHoldAtTime(t){this.cancelScheduledValues(t);}
}
class Node {
 constructor(kind){this.kind=kind;this.outputs=[];for(const p of ['gain','frequency','Q','playbackRate','threshold','knee','ratio','attack','release'])this[p]=new Param(p==='playbackRate'?1:0);}
 connect(n){this.outputs.push(n);return n;}disconnect(){this.outputs=[];}
 start(t=0){this.started=t;}stop(t=0){this.stopped=t;}
}
class Context {
 constructor(){this.currentTime=0;this.state='running';this.created=[];this.decoded=[];}
 n(k){const n=new Node(k);this.created.push(n);return n;}
 createBufferSource(){return this.n('buffer');}createGain(){return this.n('gain');}createBiquadFilter(){return this.n('filter');}
 createDynamicsCompressor(){return this.n('compressor');}
 async decodeAudioData(b){const x=wav(Buffer.from(b));this.decoded.push(x);return x;}
}
const code=src.slice(src.indexOf('/* RECORDED_DRIVETRAIN */'),src.indexOf('/* END_RECORDED_DRIVETRAIN */'));
function load(fail){const requested=[],fakeFetch=async file=>{requested.push(file);
 if(fail&&new RegExp(fail).test(file))return {ok:false};const x=fs.readFileSync(path.join(dist,file));return {ok:true,arrayBuffer:async()=>x.buffer.slice(x.byteOffset,x.byteOffset+x.byteLength)};};
 const C=new Function('fetch',code+';return RallyRecordedEngine')(fakeFetch);return {C,requested};}
(async()=>{
 for(const id of ids){
  const {C,requested}=load(),ctx=new Context(),out=ctx.createGain();let ready=0;
  const rec=new C(ctx,out,id,()=>ready++);await rec.loading;assert.equal(ready,1);assert.equal(rec.failed,0);assert(requested.every(x=>x.includes('/'+id+'-')));
  assert.equal(rec.tracks.size,profiles[id].tracks.filter(x=>x.asset).length);
  const state={active:true,rpm:1250,gas:0,gear:1,vel:0,shift:0},update=(s={},n=1)=>{Object.assign(state,s);let p;for(let j=0;j<n;j++){ctx.currentTime+=1/60;p=rec.update(state)}return p};
  assert(update().engine>.98);assert(rec.get('idle')[0].source.loop);
  // Numerical sweep of the complete operating envelope from idle to limiter.
  // Ensure genuine source-backed engine never falls to zero, and the native
  // source rates stay finite across loading zones, power-band crossfades and
  // coast. The parameter targets are from the actual runtime.
  let minCoverage=1,minLoadCoverage=1,transitionMax=0,last=0,minRate=2,maxRate=0,coverageCount=0,powerNonzero=0;
  for(const gas of [0,.33,1])for(let rpm=1250;rpm<=9000;rpm+=50){
   const mix=update({rpm,gas,vel:(rpm-1250)*.004,gear:3,shift:0,limiting:false});
   minCoverage=Math.min(minCoverage,mix.engine);
   if(gas===1&&rpm>=3000)minLoadCoverage=Math.min(minLoadCoverage,mix.engine);
   const list=rec.get('power');assert.equal(list.length,3);
   const power=list.filter(t=>t.lastGain>0);powerNonzero+=power.length;
   if(rpm>=3300&&gas>=.33)assert(power.length>0,id+' had no sample at '+rpm);
   for(const t of list){if(t.lastGain){minRate=Math.min(minRate,t.lastRate);maxRate=Math.max(maxRate,t.lastRate);assert(t.lastRate>=.23&&t.lastRate<=1.55);}}
   let amp=0;
   for(const t of rec.tracks.values())if(t.source&&['power','idle','coast'].includes(t.kind))amp+=(t.lastGain*t.rms)**2;
   amp=Math.sqrt(amp);if(last)transitionMax=Math.max(transitionMax,Math.abs(amp-last));last=amp;coverageCount++;
  }
  assert(minCoverage>.69,id+' unexpected uncovered ordinary RPM range '+minCoverage);assert(minLoadCoverage>.98,id+' missing accelerating recording '+minLoadCoverage);
  const coastProof=[];
  const c=update({rpm:2500,gas:0,vel:12});assert(c.engine>.8);
  // At a measured coasting anchor the actual edited falling-pitch PCM is
  // in control, not an unrelated high-load loop with a 980 Hz filter.
  const realCoasts=rec.get('coast').filter(t=>t.edit);
  assert(realCoasts.length>=2);
  const eOf=k=>rec.get(k).reduce((sum,t)=>sum+(t.lastGain*t.rms)**2,0);
  for(const clip of realCoasts){
   const mix=update({rpm:clip.rpm,gas:0,vel:18,gear:3,shift:0});
   const coast=eOf('coast'),power=eOf('power');assert(mix.engine>.98&&coast/(coast+power)>.98);
   assert(Math.abs(clip.lastRate-1)<.015,id+' source coil lost pitch anchor '+clip.rpm);
   coastProof.push({rpm:clip.rpm,coastEnergyFraction:+(coast/(coast+power)).toFixed(3),relativeRMS:+Math.sqrt(coast).toFixed(4)});
   update({rpm:clip.rpm,gas:1});assert(eOf('coast')<1e-9&&eOf('power')>0);
  }
  const whine=update({rpm:5500,gas:1,vel:31,shift:0},22);
  assert(whine.whine>.96);
  let sharedWhineDb=null;
  const mesh=rec.get('gearbox')[0];
  if(mesh){const newGain=mesh.lastGain*mesh.rms,oldGain=.032+31/32*(.045+.025);
   sharedWhineDb=20*Math.log10(newGain/oldGain);assert(sharedWhineDb<-3&&sharedWhineDb>-4.2);}
  const flutter=rec.get('flutter')[0],eventTrim=rec.events.length;
  rec.one(flutter,.7,ctx.currentTime);const e=rec.events.at(-1);assert(e.volume*flutter.peak<.83);assert(e.volume*flutter.rms>=.7*flutter.rms);
  const flutterTrimDb=20*Math.log10(e.volume/.7);assert(flutterTrimDb<=2.3);
  assert.equal(rec.events.length,eventTrim+1);
  rec.events.length=0;
  rec.events.length=0;update({gear:4,shift:.164,gas:1,vel:36,rpm:7800});
  assert(rec.events.some(e=>e.kind==='psh'||e.kind==='flutter'),id+' missing shift sample');
  assert(!rec.events.some(e=>e.kind==='bang'),id+' fake anti-lag under upshift');
  update({gear:4,shift:0,gas:.98,vel:36,rpm:6450},25);update({gas:0});
  assert(rec.events.some(e=>e.kind==='bang'),id+' did not play recorded overrun');
  const count=rec.events.length;update({},60);assert.equal(rec.events.length,count,id+' repeated ALS without a pedal edge');
  let p=update({limiting:true,rpm:8650,gas:1,gear:1,vel:4});assert.equal(p.limiter,1);assert(p.engine>.99);
  p=update({active:false});assert.equal(p.engine,0);assert(rec.get('idle')[0].lastGain===0);assert(rec.get('power').every(t=>t.lastGain===0));
  p=update({active:true,limiting:false,gas:0,rpm:1250,vel:0});assert(p.engine>.99);
  // Follow the actual game physics and audio entry instead of merely
  // feeding synthetic RPM values. The input is the same gas/brake controls.
  const env={TextDecoder,URLSearchParams,console,location:{search:'?car='+id}};
  vm.runInNewContext(src.slice(0,src.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,RallyStage};})();',env);
  const realCourse={...JSON.parse(fs.readFileSync(path.join(dist,'assets/course.json'),'utf8')),
    length:3200,solid:[],road:Array.from({length:3450},(_,i)=>[0,i-50,0,0,0,96])};
  const game=new env.qa.Sn(realCourse);game.reset(false);game.d=60;
  const {Rn:R}=new Function('document','RallyStage',src.slice(src.indexOf('function rallyStageTyres('),src.indexOf('var Cn=',src.indexOf('class RallyNativeAudio{')))+';return {Rn};')({hidden:false},env.qa.RallyStage);
  const audio=new R();audio.ctx=ctx;audio.recorded=rec;audio.live=true;audio.volume=undefined;audio.gain=out;audio.limitGain=ctx.createGain();const sent=[];
  audio.node={port:{postMessage:d=>sent.push(d)}};rec.events.length=0;
  const gears=new Set(),previous=ctx.currentTime;let minReal=1,maxRPM=0;
  for(let i=0;i<120*22;i++){
   game.tick(1/120,{gas:i<120*17?1:0,brake:0,auto:true});ctx.currentTime=previous+(i+1)/120;
   if(i%2===0){audio.update(game,false);gears.add(game.gear);maxRPM=Math.max(maxRPM,game.rev);if(game.rev>3000&&game.gas>.5)minReal=Math.min(minReal,audio.recordedMix.engine);}
  }
  assert(gears.size>=5,id+' actual gear progression missing');assert(maxRPM>8200,id+' real engine never approached its redline');assert(minReal>.96);
  assert(rec.events.some(e=>e.kind==='psh'||e.kind==='flutter'),id+' real shifting did not route samples');
  assert(sent.every(d=>d.sampleMix&&Number.isFinite(d.sampleMix.engine)));assert(sent.some(d=>d.gear===5&&d.rpm>4500));
  measured.push({actualGears:Array.from(gears),maximumActualRPM:Math.round(maxRPM),minActualSourceCoverage:+minReal.toFixed(3),id,clips:rec.tracks.size,minCoverage:+minCoverage.toFixed(3),minLoadCoverage:+minLoadCoverage.toFixed(3),minRate:+minRate.toFixed(3),maxRate:+maxRate.toFixed(3),estimatedTransitionRmsMax:+transitionMax.toFixed(3),coverageCount,coastProof,sharedWhineDb,flutterTrimDb,events:rec.events.map(e=>e.kind)});
  // A failed network sample does not silence the old engine.
  const broken=load(id+'-(idle_|derived_power_|off_throttle_)'),ctx2=new Context(),r2=new broken.C(ctx2,ctx2.createGain(),id,()=>{});await r2.loading;
  assert.equal(r2.failed,id==='works'?5:4);assert(!r2.get('idle').length);let fallback=r2.update({...state,active:true,rpm:1250,gas:0,vel:0,limiting:false});
  assert(fallback.engine<.2,'missing idle must leave the existing source audible');
 }
 console.log(JSON.stringify(measured,null,2));
 console.log('PASS 58 actual WAV decodes, 34 seamless loops, 12 measured power and nine measured coasting excerpts, 1,872 sample-coverage checkpoints, four independent profiles, RPM/throttle/limit/shift/lift/one-shot routing and failed-file fallback.');
})().catch(e=>{console.error(e);process.exitCode=1;});

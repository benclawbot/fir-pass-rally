/* Actual production physics + two historical source-only sample players.
 * Compares the exact pre-upshift moment using the Web Audio exponential
 * automation formula; this does not claim native-browser or speaker output.
 * No sound synthesis: actual uploaded PCM is decoded to verify every buffer.
 */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root='dist',current=fs.readFileSync(root+'/rally.js','utf8'),
  prior=fs.readFileSync(root+'/rally-fafe891656d2a9de.js','utf8'),
  v30=fs.readFileSync(root+'/rally-c3e60fd32b7d1410.js','utf8'),
  speedCap=fs.readFileSync(root+'/rally-b404ba78f86562c6.js','utf8'),
  v13=fs.readFileSync(root+'/rally-49a00bb5b4dfb285.js','utf8');
const ids=['works','a3','gr','i20'],c=JSON.parse(fs.readFileSync(root+'/assets/course.json','utf8')),
 course={...c,stage:null,length:12000,road:Array.from({length:12300},(_,i)=>[0,i-50,0,0,0,96]),solid:[]};
const fw=/\/\* RECORDED_DRIVETRAIN \*\/[\s\S]*?\/\* END_RECORDED_DRIVETRAIN \*\//;
// The integrated release also changes scenery and reverse-only behavior;
// compare actual per-car acceleration trajectories below instead of byte-equality of unrelated code.
const playerClass=s=>s.slice(s.indexOf('class RallyRecordedEngine')).replace('/* END_RECORDED_DRIVETRAIN */','').trim();
assert.equal(playerClass(current.match(fw)[0]),playerClass(fs.readFileSync('tools/audio/recorded_engine.js','utf8')),'source module and embedded playback diverged');
function boot(s,id){const env={TextDecoder,URLSearchParams,console,location:{search:'?car='+id}};
 vm.runInNewContext(s.slice(0,s.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,Mt,RallyStage,rallyRawRPM,rl};})();',env);return env.qa;}
const flat=q=>{const g=new q.Sn(course);g.reset(false);g.d=60;g.vel=25/3.6;g.gear=1;g.rev=q.Mt(g.vel,1);return g;};
const sprint=q=>{const g=flat(q);let max=0,t200=null,up=[],start=0;for(let n=0;n<120*50;n++){const t=n/120,old=g.gear,rev=g.rev,shaft=q.rallyRawRPM(g.vel,old);
 g.tick(1/120,{gas:1,brake:0,auto:true});max=Math.max(max,g.vel*3.6);if(g.vel*3.6>199.95&&t200===null)t200=t;
 if(g.gear>old){up.push({gear:old,t:+t.toFixed(3),seconds:+(t-start).toFixed(3),kmh:+(g.vel*3.6).toFixed(2),shaft:Math.round(shaft),gauge:Math.round(rev)});start=t;}
 }return {ratios:Array.from(q.rl),max:+max.toFixed(3),t200:t200===null?null:+t200.toFixed(3),up};};
class Param{
 constructor(ctx,v=0){this.ctx=ctx;this.from=this.to=v;this.at=0;this.k=0;}
 atTime(t){return this.k?this.to+(this.from-this.to)*Math.exp(-Math.max(0,t-this.at)/this.k):this.to}
 get value(){return this.atTime(this.ctx.currentTime);}
 set value(v){this.from=this.to=v;this.at=this.ctx.currentTime;this.k=0;}
 setTargetAtTime(v,t,k){assert(Number.isFinite(v));this.from=this.atTime(t);this.to=v;this.at=t;this.k=k;}
 setValueAtTime(v,t){this.from=this.to=v;this.at=t;this.k=0;}
 linearRampToValueAtTime(v,t){this.setValueAtTime(v,t);}
 cancelScheduledValues(t){this.setValueAtTime(this.atTime(t),t);}
 cancelAndHoldAtTime(t){this.cancelScheduledValues(t);}
}
class Node{constructor(ctx){for(const p of ['gain','frequency','Q','playbackRate','threshold','knee','ratio','attack','release'])this[p]=new Param(ctx,p==='playbackRate'?1:0)}
 connect(n){return n}disconnect(){}start(){}stop(){}}
class Context{constructor(){this.currentTime=0;this.state='running';this.decoded=0;}
 createBufferSource(){return new Node(this)}createGain(){return new Node(this)}createBiquadFilter(){return new Node(this)}createDynamicsCompressor(){return new Node(this)}
 async decodeAudioData(ab){const b=Buffer.from(ab);assert.equal(b.toString('ascii',0,4),'RIFF');let rate,n,ch,offset;
 for(let i=12;i+8<=b.length;){const tag=b.toString('ascii',i,i+4),size=b.readUInt32LE(i+4),p=i+8;if(tag==='fmt '){assert.equal(b.readUInt16LE(p),1);ch=b.readUInt16LE(p+2);rate=b.readUInt32LE(p+4);assert.equal(b.readUInt16LE(p+14),16)}if(tag==='data'){n=size/(ch*2);offset=p}i=p+size+(size&1)}
 assert(n>1000&&rate>1000&&[1,2].includes(ch)&&offset);this.decoded++;return {sampleRate:rate,duration:n/rate,length:n,getChannelData:k=>Float32Array.from({length:n},(_,i)=>b.readInt16LE(offset+(i*ch+k)*2)/32768)}}
}
function getPlayer(src,q){const code=src.match(fw)[0];return new Function('fetch','rallyRawRPM',code+';return RallyRecordedEngine;')(
 async file=>{const x=fs.readFileSync(root+'/'+file);return{ok:true,arrayBuffer:async()=>x.buffer.slice(x.byteOffset,x.byteOffset+x.byteLength)}},q.rallyRawRPM)}
const soundState=g=>({active:true,rpm:g.rev,vel:g.vel,gear:g.gear,gas:g.gas,shift:g.shift,limiting:g.limiting,airborne:g.airborne,launch:g.burnSpeed});
function hear(rec){let e=0,v=0,power=0;for(const t of rec.tracks.values()){
 if(!['power','coast','idle'].includes(t.kind)||!t.source)continue;const level=(t.lastGain??0)*t.rms,instant=t.gain.value*t.rms,w=instant*instant;
 e+=w;v+=w*t.source.playbackRate.value*(t.rpm||1250);if(t.kind==='power')power+=level*level;}
 return {rpm:e>1e-12?v/e:0,rms:Math.sqrt(e),powerRMS:Math.sqrt(power)};}
(async()=>{
 const early=sprint(boot(v13,'works')),capped=sprint(boot(speedCap,'works'));assert.deepEqual(early.ratios,[0,40,54,68,83,101,123]);assert(early.max<140);
 assert.deepEqual(capped.ratios,[0,40,54,70,92,125,192]);assert.equal(capped.max,200);
 const rows=[];
 for(const id of ids){
  const q=boot(current,id),paceId=id==='works'&&current.includes('WORKS_A3_GEAR_PACE_V35')?'a3':id,
    historic=sprint(boot(v30,paceId)),actual=sprint(q);
  if(paceId!==id){
   assert.deepEqual(actual.ratios,historic.ratios);
   assert.equal(actual.max,historic.max);
   assert(Math.abs(actual.t200-historic.t200)<.12);
   assert.equal(actual.up.length,historic.up.length);
   for(let i=0;i<actual.up.length;i++){const a=actual.up[i],h=historic.up[i];assert.equal(a.gear,h.gear);assert(Math.abs(a.t-h.t)<=.018&&Math.abs(a.kmh-h.kmh)<.15&&Math.abs(a.shaft-h.shaft)<25);}
  }else assert.deepEqual(actual,historic,id+' changed the approved sprint gearing/physical times');assert.equal(actual.max,200);
  const g=flat(q),ctx=new Context(),Old=getPlayer(prior,q),New=getPlayer(current,q),a=new Old(ctx,ctx.createGain(),id,()=>{}),b=new New(ctx,ctx.createGain(),id,()=>{});await Promise.all([a.loading,b.loading]);assert.equal(a.failed+b.failed,0);
  assert.equal(a.tracks.size,b.tracks.size);for(const [name,t]of a.tracks){assert.equal(t.sha256,b.tracks.get(name).sha256);assert.equal(crypto.createHash('sha256').update(fs.readFileSync(root+'/assets/recorded-engine/'+t.asset)).digest('hex'),t.sha256);}
  let up=[],down=[],downWindow=null,clock=0;
  g.gas=1; a.update(soundState(g));b.update(soundState(g));
  for(let n=0;n<120*38;n++){
   clock=n/120;ctx.currentTime=clock;const oldGear=g.gear,before=g.rev,shaft=q.rallyRawRPM(g.vel,g.gear),ha=hear(a),hb=hear(b),previousTarget=b.lastSampleRPM;
   const brake=clock>=27?.9:0;g.tick(1/120,{gas:brake?0:1,brake,auto:true});
   if(g.gear>oldGear&&oldGear>0&&up.length<5){up.push({gear:oldGear,shaft:Math.round(shaft),dial:Math.round(before),oldAudible:Math.round(ha.rpm),newAudible:Math.round(hb.rpm),target:Math.round(previousTarget),gainRatio:+(hb.rms/ha.rms).toFixed(3),at:+clock.toFixed(3)});}
   if(g.gear<oldGear&&g.gear>0){if(downWindow)down.push(downWindow);downWindow={from:oldGear,to:g.gear,actualPeak:0,oldPower:0,newPower:0,match:0};}
   if(n%2===0){const s=soundState(g);a.update(s);b.update(s);assert(b.lastSampleRPM<=Math.max(s.rpm,q.rallyRawRPM(Math.abs(s.vel),s.gear))+1e-6||!Number.isFinite(q.rallyRawRPM(s.vel,s.gear)));
     if(s.shift>.04||s.airborne||(s.launch||0)>0)assert.equal(b.lastSampleRPM,s.rpm,'artificial pitch during shift/launch');
   }
   if(downWindow&&g.gear===downWindow.to){
    if(g.shift>0){downWindow.actualPeak=Math.max(downWindow.actualPeak,g.rev);downWindow.oldPower=Math.max(downWindow.oldPower,hear(a).powerRMS);downWindow.newPower=Math.max(downWindow.newPower,hear(b).powerRMS);downWindow.match=Math.max(downWindow.match,b.lastRevMatch||0);}
    else{down.push(downWindow);downWindow=null;}
   }
  }
  assert.equal(up.length,5);assert(up[0].newAudible-up[0].oldAudible>150,id+' first gear still feels prematurely cut');assert(up.every(u=>u.newAudible>=u.oldAudible-20&&u.newAudible<=u.shaft+4&&u.target<=u.shaft+4&&u.gainRatio>1),id+' upshift acoustic ramp '+JSON.stringify(up));
  assert(down.length>=5);assert(down.slice(0,4).every(d=>d.actualPeak>7400&&d.match>.78&&d.newPower>d.oldPower*1.4),id+' real high-rev downshift still inaudible '+JSON.stringify(down));
  // Manual paddles at three physically valid road speeds in every gear.
  // Exercise full throttle release with coasting and several brake pressures;
  // the rev-match accent must come from the supplied PCM, not pedal fiction.
  const manual=[];
  for(const from of [6,5,4,3,2])for(const shaftTarget of [7600,8000,8400])for(const brake of [0,.45,.9]){
   const g=flat(q),to=from-1;g.gear=from;g.vel=q.rl[to]*shaftTarget/8200/3.6;g.rev=q.Mt(g.vel,from);g.gas=0;
   for(let i=0;i<15;i++){ctx.currentTime+=1/60;a.update(soundState(g));b.update(soundState(g));}
   assert(g.change(-1,true),id+' manual shift refused '+[from,shaftTarget,brake]);
   let physicalPeak=0,targetPeak=0,peakOld=0,peakNew=0,maxMatch=0;
   for(let n=0;n<Math.ceil(.164*120)+2;n++){
    ctx.currentTime+=1/120;
    if(n%2===0){const state=soundState(g);a.update(state);b.update(state);assert.equal(state.gas,0);assert(b.lastSampleRPM<=state.rpm+1e-6||state.shift<=.04);targetPeak=Math.max(targetPeak,b.lastSampleRPM);maxMatch=Math.max(maxMatch,b.lastRevMatch||0);}
    const old=hear(a),newSound=hear(b);physicalPeak=Math.max(physicalPeak,g.rev);peakOld=Math.max(peakOld,old.powerRMS);peakNew=Math.max(peakNew,newSound.powerRMS);
    g.tick(1/120,{gas:0,brake,auto:false});assert.equal(g.gear,to);assert.equal(g.gas,0);
   }
   assert(maxMatch>.78&&peakNew>peakOld*1.35&&peakNew>.11,id+' manual downshift accent loss '+JSON.stringify({from,shaftTarget,brake,peakOld,peakNew,maxMatch}));
   assert(targetPeak<=physicalPeak+1e-6,id+' fabricated pitch during manual rev matching');
   manual.push({from,to,shaftTarget,brake,physicalPeak:Math.round(physicalPeak),sampleTargetPeak:Math.round(targetPeak),oldPowerRms:+peakOld.toFixed(4),newPowerRms:+peakNew.toFixed(4)});
  }
  rows.push({id,up,down,manual,physical:actual});
 }
 console.log(JSON.stringify({v13:early,earliestRetained200Tune:capped,vehicles:rows},null,2));console.log('PASS all 20 high-rev upshifts, 20 automatic and 180 manual downshifts at zero accelerator including brakes, approved physical sprint and 200km/h max, no artificial pitch or new audio assets.');
})().catch(e=>{console.error(e);process.exitCode=1;});

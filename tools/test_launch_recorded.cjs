/* Production stationary launch + actual imported PCM and audio control graph.
 * This deterministic check records Web Audio parameter schedules, not native
 * browser audio output. Run against hashed entry or RALLY_TEST_SOURCE=dist/rally.js.
 */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const entry=fs.readFileSync('dist/index.html','utf8').match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1];
const file=process.env.RALLY_TEST_SOURCE||'dist/'+entry,src=fs.readFileSync(file,'utf8');
const ids=['works','a3','gr','i20'],course={...JSON.parse(fs.readFileSync('dist/assets/course.json','utf8')),
 length:3200,solid:[],road:Array.from({length:3450},(_,i)=>[0,i-50,0,0,0,96])};
class Param{
 constructor(value=0){this.value=value;this.schedules=0;}
 setTargetAtTime(v,t,k){assert(Number.isFinite(v)&&Number.isFinite(t)&&k>0);this.value=v;this.schedules++;}
 setValueAtTime(v,t){assert(Number.isFinite(v)&&Number.isFinite(t));this.value=v;}
 linearRampToValueAtTime(v,t){this.setValueAtTime(v,t);}
 cancelAndHoldAtTime(){}cancelScheduledValues(){}
}
class Node{
 constructor(){this.outputs=[];for(const p of ['gain','frequency','Q','playbackRate','threshold','knee','ratio','attack','release'])this[p]=new Param(p==='playbackRate'?1:0);}
 connect(n){this.outputs.push(n);return n;}
 disconnect(){this.outputs=[];}start(){}stop(){}
}
class Context{
 constructor(){this.currentTime=0;this.state='running';this.count=0;}
 createBufferSource(){return new Node();}createGain(){return new Node();}createBiquadFilter(){return new Node();}createDynamicsCompressor(){return new Node();}
 async decodeAudioData(data){
  const b=Buffer.from(data);assert.equal(b.subarray(0,4).toString(),'RIFF');let sampleRate=0,frames=0,sq=0;
  for(let i=12;i+8<=b.length;){const tag=b.subarray(i,i+4).toString(),n=b.readUInt32LE(i+4),off=i+8;
   if(tag==='fmt '){assert.equal(b.readUInt16LE(off),1);assert.equal(b.readUInt16LE(off+14),16);assert.equal(b.readUInt16LE(off+2),1);sampleRate=b.readUInt32LE(off+4);}
   if(tag==='data'){frames=n/2;for(let j=off;j<off+n;j+=2)sq+=(b.readInt16LE(j)/32768)**2;}i=off+n+(n&1);}
  assert(sampleRate&&frames>1000&&Math.sqrt(sq/frames)>.01);this.count++;return {sampleRate,length:frames,duration:frames/sampleRate};
 }
}
const fetch=async file=>{const x=fs.readFileSync('dist/'+file);return {ok:true,arrayBuffer:async()=>x.buffer.slice(x.byteOffset,x.byteOffset+x.byteLength)}};
async function run(id){
 const env={TextDecoder,URLSearchParams,console,location:{search:'?car='+id}};
 vm.runInNewContext(src.slice(0,src.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,RallyStage};})();',env);
 const {Sn,RallyStage}=env.qa;assert.equal(RallyStage.sedan.id,id);
 const audioSrc=src.slice(src.indexOf('function rallyStageTyres('),src.indexOf('var Cn=',src.indexOf('class RallyNativeAudio{')));
 const {Rn,RallyRecordedEngine}=new Function('document','RallyStage','fetch',audioSrc+';return {Rn,RallyRecordedEngine};')({hidden:false},RallyStage,fetch);
 const ctx=new Context(),audio=new Rn(),out=ctx.createGain();let ready=false;
 const rec=new RallyRecordedEngine(ctx,out,id,()=>{ready=true;});await rec.loading;assert(ready&&rec.failed===0);
 audio.ctx=ctx;audio.recorded=rec;audio.live=true;audio.gain=out;audio.limitGain=ctx.createGain();
 let packet;audio.node={port:{postMessage:d=>{packet=d}}};
 const limiter=rec.get('limiter')[0],fresh=()=>{const t=new Sn(course);t.reset(false);t.d=100;return t};
 const tick=(t,cmd)=>{t.tick(1/120,cmd);ctx.currentTime+=1/120;audio.update(t,false);assert.equal(packet.rpm,t.rev);assert.equal(packet.limiting,t.limiting);
  assert.equal(packet.sampleMix.limiter,t.limiting?1:0);assert.equal(audio.limitOn,false);
  if(!t.limiting){assert.equal(limiter.lastGain,0);}else{assert(limiter.lastGain>.2);assert(Math.abs(limiter.lastRate*limiter.rpm-t.rev)<8);}
 };
 const rows=[];
 for(const [pre,pedal,brake,auto,gear] of [[0,1,1,true,1],[.25,1,1,true,1],[.36,1,1,true,1],[.5,1,1,true,1],[.65,1,1,true,1],[1,1,1,true,1],[1.5,1,1,true,1],[.65,1,.60,true,1],[.65,.55,.70,true,1],[1.0,1,1,false,1],[.65,1,.60,false,3],[.3,.55,.70,false,3]]){
  const t=fresh();t.gear=gear;let held=null,limitAt=null,properRise=0,initialGear;
  for(let i=0;i<Math.round(pre*120);i++)tick(t,{gas:0,brake,auto});
  initialGear=t.gear;const initialVel=t.vel;
  if(auto&&pre>=.36)assert.equal(initialGear,-1,'must reproduce brake-selected reverse '+id);
  const expectedGear=auto?1:gear;
  for(let i=0;i<360;i++){
   const prevVel=t.vel,prevD=t.d;tick(t,{gas:pedal,brake,auto});
   if(t.gear!==initialGear&&initialVel<-.35&&prevVel<-.35)assert.fail('changed direction while rolling');
   if(t.burnSpeed>0&&held===null){held={d:t.d,lat:t.lat,frontSpin:t.frontSpin,at:(i+1)/120};}
   if(held){assert.equal(t.gear,expectedGear);assert.equal(t.d,held.d);assert.equal(t.lat,held.lat);assert.equal(t.frontSpin,held.frontSpin);assert.equal(t.vel,0);assert.equal(t.side,0);}
   if(!t.limiting&&t.rev>3400&&t.rev<8100&&held){assert.equal(limiter.lastGain,0);assert(rec.get('power').some(x=>x.lastGain>.03));properRise++;}
   if(t.limiting&&limitAt===null)limitAt=(i+1)/120;
   if(initialVel<-.35&&!held&&prevVel<-.35){assert.equal(t.gear,initialGear);assert(t.d<=prevD);}
  }
  assert(held);assert.equal(t.limiting,pedal===1);assert.equal(limitAt!==null,pedal===1);assert(properRise>0);
  assert(t.rev>(pedal===1?8600:4600));assert(t.rev<(pedal===1?8901:5100));
  const row={pre,pedal,brake,auto,expectedGear,initialGear,initialKmh:+(initialVel*3.6).toFixed(3),holdAtSec:+held.at.toFixed(3),limitAtSec:limitAt&&+limitAt.toFixed(3),rpm:Math.round(t.rev),distanceDuringHold:t.d-held.d,properPowerFrames:properRise,limiterRate:pedal===1?+limiter.lastRate.toFixed(3):null};
  // Repeated revs with brake held, no ghost automatic reverse.
  for(let i=0;i<120;i++)tick(t,{gas:0,brake,auto});assert.equal(t.gear,expectedGear);assert.equal(t.vel,0);assert.equal(t.d,held.d);assert(t.rev<1200&&!t.limiting);
  for(let i=0;i<180;i++)tick(t,{gas:1,brake,auto});assert(t.limiting&&t.rev>8600);assert.equal(t.d,held.d);
  for(let i=0;i<120;i++)tick(t,{gas:1,brake:0,auto});
  assert(t.vel>2&&!t.burnSpeed&&!t.launchHold&&!t.limiting);assert(t.d>held.d+1);
  row.releaseKmh=+(t.vel*3.6).toFixed(2);rows.push(row);
 }
 // Intentional reverse (manual both transmission settings) is not mistaken
 // for automatic reverse by a later co-pedal request.
 for(const auto of [true,false]){
  const t=fresh();assert(t.change(-1,auto));for(let i=0;i<30;i++)tick(t,{gas:0,brake:0,auto});
  for(let i=0;i<360;i++)tick(t,{gas:1,brake:1,auto});assert.equal(t.gear,-1);assert(!t.burnSpeed&&!t.reverseByBrake);
 }
 // Explicit back input is also not classified as service-brake automatic R.
 const t=fresh();for(let i=0;i<75;i++)tick(t,{gas:0,brake:0,back:1,auto:true});assert.equal(t.gear,-1);assert(!t.reverseByBrake);
 // Moving in forward gear and anti-lock braking must not turn into a stationary burnout.
 const rolling=fresh();rolling.vel=50/3.6;rolling.gear=3;for(let i=0;i<12;i++)tick(rolling,{gas:1,brake:1,auto:true});
 assert(rolling.vel>5&&!rolling.burnSpeed);assert(rolling.d>101);
 // Recovery clears both explicit reverse provenance and staging state.
 const parked=fresh();for(let i=0;i<120;i++)tick(parked,{gas:1,brake:1,auto:true});parked.recover();assert(!parked.launchHold&&!parked.reverseByBrake&&!parked.burnSpeed&&!parked.limiting);
 console.log(JSON.stringify({id,assetsDecoded:ctx.count,rows}));return rows.length;
}
(async()=>{let count=0;for(const id of ids)count+=await run(id);console.log('PASS '+count+' actual stationary launch tests with decoded profile PCM, real RPM/sample routing, full/partial trigger, brake-first auto-reverse regression, repeated throttle lift, intentional reverse, rolling braking and launch release.');})().catch(e=>{console.error(e);process.exitCode=1});

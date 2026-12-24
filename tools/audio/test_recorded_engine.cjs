// Exercise the actual selected-car loader and Rn player through native browser
// audio graphs (both paths, 44.1/48 kHz), with telemetry-driven transitions.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'../..'),dist=path.join(root,'dist');
const src=fs.readFileSync(path.join(dist,'rally.js'),'utf8'),profiles=JSON.parse(fs.readFileSync(path.join(__dirname,'recorded-profiles.json'),'utf8'));
const pos=src.indexOf(';function Es(r,e,t)'),voice=src.match(/addModule\('assets\/(rally-audio-[a-f0-9]{16}\.js)'\)/)[1];
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const meter=`registerProcessor('sample-meter',class extends AudioWorkletProcessor {
 constructor(){super();this.reset();this.port.onmessage=e=>{if(e.data==='reset')this.reset();else if(e.data==='read')this.port.postMessage({n:this.n,peak:this.peak,rms:Math.sqrt(this.sq/Math.max(1,this.n)),step:this.step,longSilent:this.longSilent});};}
 reset(){this.n=0;this.sq=0;this.peak=0;this.step=0;this.last=null;this.count=0;this.longSilent=0;}
 process(ins,outs){const a=ins[0],b=outs[0];if(!a||!a.length)return true;for(let k=0;k<b.length;k++)b[k].set(a[Math.min(a.length-1,k)]);
  for(const x of a[0]){this.n++;this.sq+=x*x;this.peak=Math.max(this.peak,Math.abs(x));if(this.last!==null)this.step=Math.max(this.step,Math.abs(x-this.last));this.last=x;
    this.count=Math.abs(x)<1e-8?this.count+1:0;this.longSilent=Math.max(this.longSilent,this.count);}return true;}
});`;
const server=http.createServer((req,res)=>{
 const name=req.url.split('?')[0];if(name==='/'){res.setHeader('Content-Type','text/html');return res.end('<button id="drive">Drive</button><button id="mute">Mute</button>');}
 res.setHeader('Content-Type',name.endsWith('.wav')?'audio/wav':'application/javascript');if(name==='/qa-engine.js'){
 const code=src.slice(0,pos)+';globalThis.RallyStage=RallyStage;globalThis.Sn=Sn;})();\n'+src.slice(src.indexOf('function rallyStageTyres('),src.indexOf('var Cn=',src.indexOf('class RallyNativeAudio{')))+';globalThis.rallyQA=new Rn();';
 return res.end(code);
 }
 if(name==='/meter.js')return res.end(meter);
 if(!name.startsWith('/assets/')){res.statusCode=404;return res.end();}
 const file=path.join(dist,name);if(!fs.existsSync(file)){res.statusCode=404;return res.end();}
 res.end(fs.readFileSync(file));
});
const ms=n=>new Promise(ok=>setTimeout(ok,n));
for(const [id,p] of Object.entries(profiles))for(const t of p.tracks.filter(t=>t.asset)){
 assert(t.asset.startsWith(id+'-'));assert.equal(hash(fs.readFileSync(path.join(dist,'assets/recorded-engine',t.asset))),t.sha256);
}
(async()=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const url='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 try{
 for(const [id,fallback,rate] of [['works',false,48000],['works',true,44100],['a3',false,44100],['a3',true,48000],['gr',false,48000],['gr',true,44100],['i20',false,44100],['i20',true,48000]]){
  const page=await browser.newPage({viewport:{width:780,height:360},isMobile:true,hasTouch:true});
  const errors=[],requested=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url().includes('/recorded-engine/'))requested.push(r.url().split('/').pop())});
  await page.goto(url+'/?car='+id);await page.evaluate(({fallback,rate})=>{
   const AC=AudioContext;window.captureCalls=0;if(navigator.mediaDevices)Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:()=>{captureCalls++;throw Error('unexpected capture')}});
   window.AudioContext=class extends AC{constructor(o){super({...o,sampleRate:rate});window.qaWorklet=this.audioWorklet;if(fallback)Object.defineProperty(this,'audioWorklet',{value:undefined});}};
  },{fallback,rate});
  await page.addScriptTag({url:url+'/qa-engine.js'});
  await page.evaluate(()=>{
   window.data={rev:1250,gear:1,gas:0,vel:0,shift:0,hits:0,limiting:false};
   window.push=(next,paused=false)=>{Object.assign(data,next);rallyQA.update(data,paused);};
   drive.onclick=()=>{rallyQA.wake();push({});};mute.onclick=()=>rallyQA.toggle();
  });
  await page.click('#drive');
  await page.waitForFunction(()=>rallyQA.live&&rallyQA.ctx.state==='running'&&rallyQA.recorded?.ready,null,{timeout:18000});
  const initial=await page.evaluate(async()=>{
   const c=rallyQA.ctx,rec=rallyQA.recorded;await qaWorklet.addModule('/meter.js');
   window.meter=new AudioWorkletNode(c,'sample-meter',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2]});rallyQA.gain.disconnect();rallyQA.gain.connect(meter).connect(c.destination);
   window.readMeter=()=>new Promise(ok=>{meter.port.onmessage=e=>ok(e.data);meter.port.postMessage('read');});
   push({});return {id:rec.id,failed:rec.failed,tracks:rec.tracks.size,loaded:Array.from(rec.tracks.keys()),seams:Array.from(rec.tracks.values()).filter(t=>t.loop).map(t=>{
     const y=t.buffer.getChannelData(0),n=y.length,d=Math.abs(y[n-1]-y[0]),local=[];for(let i=0;i<512;i++){local.push(Math.abs(y[i+1]-y[i]),Math.abs(y[n-1-i]-y[n-2-i]));}return {name:t.name,join:d,local:Math.max(...local),seconds:t.buffer.duration};}),
    mix:rallyQA.recordedMix,ctx:c.sampleRate,native:!rallyQA.node.port};
  });
  assert.equal(initial.failed,0);assert.equal(initial.id,id);assert.equal(initial.native,fallback);assert.equal(initial.ctx,rate);
  assert.equal(initial.tracks,profiles[id].tracks.filter(t=>t.asset).length);
  assert.equal(requested.length,initial.tracks);assert(requested.every(n=>n.startsWith(id+'-')));
  assert(initial.mix.engine>.9);for(const seam of initial.seams)assert(seam.join<Math.max(.045,seam.local*2.6),JSON.stringify(seam));
  await ms(150);
  // A complete native idle loop including the seam. Stall the render thread
  // briefly; the scheduled AudioBufferSource must continue on the audio thread.
  const idle=await page.evaluate(async()=>{meter.port.postMessage('reset');await new Promise(ok=>setTimeout(ok,220));const end=performance.now()+260;while(performance.now()<end){}await new Promise(ok=>setTimeout(ok,3750));return await readMeter();});
  assert(idle.n>rate*3.5&&idle.rms>.025&&idle.peak<.9&&idle.longSilent<32,JSON.stringify(idle));assert(idle.step<.18,JSON.stringify(idle));
  await page.evaluate(()=>push({rev:2500,vel:14,gear:3,gas:0}));await ms(110);
  const coast=await page.evaluate(()=>({...rallyQA.recordedMix}));
  assert(coast.engine>.85);
  // Author-derived acceleration samples must replace the existing generic
  // engine here, and follow the selected vehicle and throttle conditions.
  await page.evaluate(()=>{meter.port.postMessage('reset');push({rev:5500,vel:28,gas:1,gear:3});});
  for(let j=0;j<12;j++){await ms(35);await page.evaluate(()=>push({}));}
  const load=await page.evaluate(()=>({mix:{...rallyQA.recordedMix},events:rallyQA.recorded.events.length}));assert(load.mix.engine>.96);
  assert(load.mix.whine>.96);
  await page.evaluate(()=>push({rev:7800,vel:35,gear:4,shift:.16,gas:1}));await ms(210);
  const shift=await page.evaluate(()=>({events:rallyQA.recorded.events.slice()}));
  assert(shift.events.some(e=>e.kind==='psh'||e.kind==='flutter'),'no authentic shift release '+id);
  await page.evaluate(()=>push({shift:0,rev:6500,gas:1,vel:32}));
  for(let j=0;j<13;j++){await ms(35);await page.evaluate(()=>push({}));}
  await page.evaluate(()=>push({gas:0,rev:6200}));await ms(340);
  const lift=await page.evaluate(()=>({events:rallyQA.recorded.events.slice(),meter:null}));assert(lift.events.some(e=>e.kind==='bang'),'no authentic overrun pop '+id);
  const ecount=lift.events.length;
  await page.evaluate(()=>push({}));await ms(160);assert.equal(await page.evaluate(()=>rallyQA.recorded.events.length),ecount,' repeated idle/pop trigger');
  await page.evaluate(()=>push({rev:8650,gear:1,vel:3,gas:1,limiting:true}));await ms(220);
  const limit=await page.evaluate(()=>({mix:{...rallyQA.recordedMix},legacyLimit:rallyQA.limitOn}));
  assert.equal(limit.mix.limiter,1);assert.equal(limit.legacyLimit,false);assert(limit.mix.engine>.99);
  const run=await page.evaluate(()=>readMeter());assert(run.peak<.99&&run.rms>.015&&run.step<.44,JSON.stringify(run));
  await page.click('#mute');await page.waitForFunction(()=>rallyQA.ctx.state==='suspended');await page.click('#mute');
  await page.waitForFunction(()=>rallyQA.ctx.state==='running');await page.evaluate(()=>push({rev:1250,gas:0,limiting:false,vel:0,gear:1}));await ms(180);
  await page.evaluate(()=>meter.port.postMessage('reset'));await ms(120);const resumed=await page.evaluate(()=>readMeter());assert(resumed.rms>.025&&resumed.peak<.9);
  assert.equal(await page.evaluate(()=>captureCalls),0);assert.deepEqual(errors,[]);
  console.log(JSON.stringify({id,fallback,rate,tracks:initial.tracks,seams:initial.seams,idle,coast,load:load.mix,shift:shift.events.map(x=>x.kind),lift:lift.events.map(x=>x.kind),limit:limit.mix,run,resumed}));await page.close();
 }
 console.log('PASS four source-specific profiles, eight real browser graphs, native loops across a seam, no microphone, measured transitions, limiter, shift, lift/overrun, lifecycle and playback fallback.');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});

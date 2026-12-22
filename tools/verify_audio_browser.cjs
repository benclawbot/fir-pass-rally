// Chromium's actual Web Audio thread and output-only graphs. No mic or speaker
// hardware is needed; ideal to run in addition to an Android-device listening test.
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),cp=require('node:child_process'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'..');
const v6=cp.execFileSync('git',['show','64bf7ee9260c75d1bfadf45651be0f452cf6bf01:dist/rally.js'],{cwd:root,encoding:'utf8',maxBuffer:3e6}),v7=fs.readFileSync(path.join(root,'dist/rally.js'),'utf8'),name=v7.match(/addModule\('assets\/(rally-audio-[0-9a-f]+\.js)'\)/)[1];
const tap=`registerProcessor('qa-output-meter',class extends AudioWorkletProcessor{
 constructor(){super();this.reset();this.port.onmessage=e=>{if(e.data==='reset')this.reset();if(e.data==='read')this.port.postMessage({n:this.n,rms:Math.sqrt(this.energy/Math.max(1,this.n)),longestSilent:this.longest,maxStep:this.ds,peak:this.peak})};}
 reset(){this.n=0;this.energy=0;this.peak=0;this.silent=0;this.longest=0;this.ds=0;this.prev=null;}
 process(ins,outs){let a=ins[0],b=outs[0];if(!a||!a.length)return true;for(let k=0;k<b.length;k++)b[k].set(a[Math.min(a.length-1,k)]);for(let x of a[0]){
 this.longest=Math.max(this.longest,this.silent=Math.abs(x)<1e-9?this.silent+1:0);if(this.prev!==null)this.ds=Math.max(this.ds,Math.abs(x-this.prev));this.prev=x;this.peak=Math.max(this.peak,Math.abs(x));this.energy+=x*x;this.n++;
 }return true;}
});`;
const server=http.createServer((req,res)=>{
 let p=req.url.split('?')[0];
 if(p==='/'){res.setHeader('Content-Type','text/html');return res.end('<button id="start">Drive</button><button id="toggle">Audio</button><button id="pause">Pause</button><button id="resume">Resume</button>');}
 res.setHeader('Content-Type','application/javascript');
 if(p==='/tap.js')return res.end(tap);
 if(p==='/assets/'+name)return res.end(fs.readFileSync(path.join(root,'dist/assets',name)));
 if(p==='/before.js'||p==='/after.js'){let s=p==='/before.js'?v6:v7;let st=s.indexOf(p==='/before.js'?'var Gt=class':'class RallyNativeAudio{'),end=s.indexOf('var Cn=',st);assert(st>0&&end>st);return res.end(s.slice(st,end)+';globalThis.rallyAudio=new Rn();');}
 res.statusCode=404;res.end();
});
function delay(ms){return new Promise(r=>setTimeout(r,ms));}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 try{
  const reports=[];
  for(const [before,fallback,rate] of [[true,true,48000],[false,true,48000],[false,false,48000],[false,false,44100],[false,true,44100]]){
   const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:780,height:360}});
   await page.goto(url);
   await page.evaluate(({fallback,rate})=>{
    window.observed={captureCalls:0,scriptProcessor:0,options:null};const AC=AudioContext;
    if(navigator.mediaDevices){Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value(){observed.captureCalls++;throw Error('forbidden microphone path');}});}
    class TestContext extends AC{constructor(options){observed.options=options;super({...options,sampleRate:rate});window.qaWorklet=this.audioWorklet;
     if(fallback)Object.defineProperty(this,'audioWorklet',{value:undefined});}
     createScriptProcessor(...args){observed.scriptProcessor++;return super.createScriptProcessor(...args);}
    }
    window.AudioContext=TestContext;
   },{fallback,rate});
   await page.addScriptTag({url:url+'/'+(before?'before':'after')+'.js'});
   await page.evaluate(()=>{window.idle={rev:1250,gear:1,gas:0,vel:0,shift:0,hits:0};start.onclick=()=>{rallyAudio.wake();rallyAudio.update(idle,false);};toggle.onclick=()=>rallyAudio.toggle();pause.onclick=()=>rallyAudio.update(idle,true);resume.onclick=()=>{rallyAudio.wake();rallyAudio.update(idle,false);};});
   await page.click('#start');await page.waitForFunction(()=>rallyAudio.live&&rallyAudio.ctx.state==='running');
   await page.evaluate(async()=>{
    const a=rallyAudio;let c=a.ctx;await qaWorklet.addModule('/tap.js');window.meter=new AudioWorkletNode(c,'qa-output-meter',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2]});
    a.gain.disconnect();a.gain.connect(meter).connect(c.destination);a.update(idle,false);
    window.snapshot=()=>new Promise((ok,bad)=>{let t=setTimeout(()=>bad(new Error('meter timeout')),2200);meter.port.onmessage=e=>{clearTimeout(t);ok(e.data);};meter.port.postMessage('read');});
   });
   await delay(400);
   const stress=await page.evaluate(async()=>{
    const wait=n=>new Promise(r=>setTimeout(r,n));meter.port.postMessage('reset');await wait(120);
    let tmp=1,end=performance.now()+465;while(performance.now()<end){tmp=Math.sqrt(tmp+323.1);}window.qaJank=tmp;
    await wait(140);return await snapshot();
   });
   assert(stress.n>rate*.45&&stress.rms>.009&&stress.peak<.95,JSON.stringify(stress));
   if(!before){assert(stress.longestSilent<130,'audible dropout '+JSON.stringify(stress));assert(stress.maxStep<.09,'unexpected step in steady idle '+JSON.stringify(stress));}
   const life={};
   if(!before){
    await page.click('#toggle');await delay(140);life.faded=await page.evaluate(async()=>{meter.port.postMessage('reset');await new Promise(r=>setTimeout(r,18));return (await snapshot()).rms;});assert(life.faded<.002);
    await page.waitForFunction(()=>rallyAudio.ctx.state==='suspended');await page.click('#toggle');
    await page.waitForFunction(()=>rallyAudio.ctx.state==='running'&&!rallyAudio.muted);await delay(180);life.unmuted=await page.evaluate(async()=>{meter.port.postMessage('reset');await new Promise(r=>setTimeout(r,65));return (await snapshot()).rms;});assert(life.unmuted>.01);
    await page.click('#pause');await page.waitForFunction(()=>rallyAudio.ctx.state==='suspended');await page.click('#resume');await page.waitForFunction(()=>rallyAudio.ctx.state==='running');await delay(140);
    life.resumed=await page.evaluate(async()=>{meter.port.postMessage('reset');await new Promise(r=>setTimeout(r,65));return (await snapshot()).rms;});assert(life.resumed>.01);
    await page.evaluate(()=>dispatchEvent(new Event('pagehide')));await page.waitForFunction(()=>rallyAudio.ctx.state==='suspended');await page.evaluate(()=>dispatchEvent(new Event('pageshow')));await page.click('#resume');await page.waitForFunction(()=>rallyAudio.ctx.state==='running');life.pageRestored=true;
   }
   const obs=await page.evaluate(()=>({...observed,node:rallyAudio.node.constructor.name,rate:rallyAudio.ctx.sampleRate}));assert.equal(obs.captureCalls,0);assert.equal(obs.scriptProcessor,before?1:0);if(!before)assert.equal(obs.options.latencyHint,'balanced');assert.equal(obs.rate,rate);
   const row={version:before?'V6':'V7',mode:fallback?'fallback':'worklet',rate,realGraph:obs.node,stalledOutput:stress,lifecycle:life,captureCalls:obs.captureCalls};reports.push(row);console.log(JSON.stringify(row));await page.close();
  }
  console.log('Verified 5 real browser output graphs; ' +name);
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});

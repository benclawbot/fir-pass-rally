/* Exercise the complete, hashed index entry: real JS, real fetch/response bodies, integrity checks,
   gzip decoding, stage selection, driving, pausing and replay. DOM and GL are instrumentation doubles;
   native EGL image/readback coverage of every program and geometry is separate. */
'use strict';const fs=require('fs'),assert=require('assert/strict'),vm=require('vm'),crypto=require('crypto'),path=require('path');
const html=fs.readFileSync('dist/index.html','utf8'),entry=html.match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1],src=fs.readFileSync('dist/'+entry,'utf8'),catalog=JSON.parse(fs.readFileSync('dist/assets/stage-tour/manifest.json'));
const words='ACTIVE_UNIFORMS 8B86 ARRAY_BUFFER 8892 CLAMP_TO_EDGE 812F COLOR_ATTACHMENT0 8CE0 COLOR_BUFFER_BIT 4000 COMPILE_STATUS 8B81 DEPTH_ATTACHMENT 8D00 DEPTH_BUFFER_BIT 0100 DEPTH_COMPONENT24 81A6 DEPTH_TEST 0B71 DYNAMIC_DRAW 88E8 ELEMENT_ARRAY_BUFFER 8893 FLOAT 1406 FRAGMENT_SHADER 8B30 FRAMEBUFFER 8D40 FRAMEBUFFER_COMPLETE 8CD5 LINEAR 2601 LINEAR_MIPMAP_LINEAR 2703 LINK_STATUS 8B82 MAX_TEXTURE_SIZE 0D33 RENDERBUFFER 8D41 REPEAT 2901 RGBA 1908 RGBA8 8058 SCISSOR_TEST 0C11 STATIC_DRAW 88E4 TEXTURE0 84C0 TEXTURE_2D 0DE1 TEXTURE_MAG_FILTER 2800 TEXTURE_MIN_FILTER 2801 TEXTURE_WRAP_S 2802 TEXTURE_WRAP_T 2803 TRIANGLES 0004 TRIANGLE_STRIP 0005 UNSIGNED_BYTE 1401 UNSIGNED_INT 1405 VERTEX_SHADER 8B31'.split(' ');
function context(slug,settings={},direct=false,worldSpawn=null){const log=[],sels={},controls={},draws={n:0};let id=0,nav='';const constants={};for(let i=0;i<words.length;i+=2)constants[words[i]]=parseInt(words[i+1],16);
 const gl=new Proxy(constants,{get(t,k){if(k in t)return t[k];return(...a)=>{if(k==='getExtension')return k==='WEBGL_debug_renderer_info'?{UNMASKED_RENDERER_WEBGL:0x9246}:null;if(k==='getParameter')return a[0]===0x9246?'llvmpipe':8192;if(k.startsWith('create'))return{i:++id};if(k==='shaderSource')a[0].src=a[1];if(k==='attachShader')(a[0].sh??=[]).push(a[1]);if(k==='linkProgram'){const u=new Set();for(const sh of a[0].sh)for(const m of sh.src.matchAll(/\buniform\s+(?:highp\s+|mediump\s+|lowp\s+)?\w+\s+([\w\s,]+);/g))for(const q of m[1].split(','))u.add(q.trim());a[0].names=[...u]}
 if(k==='getShaderParameter')return true;if(k==='getProgramParameter')return a[1]===constants.ACTIVE_UNIFORMS?a[0].names.length:true;if(k==='getActiveUniform')return {name:a[0].names[a[1]]};if(k==='getUniformLocation')return {s:a[1]};if(k==='checkFramebufferStatus')return constants.FRAMEBUFFER_COMPLETE;if(k==='getError')return 0;if(k.startsWith('draw'))draws.n++}}});
 const full={requests:0,exits:0,fail:false},audio={starts:0,resumes:0,frames:[],activeDuringFull:[]};
 const docEvents={};const doc={activeElement:null,fullscreenElement:null,addEventListener(name,fn){(docEvents[name]??=[]).push(fn)},querySelector:n=>node(n),querySelectorAll:n=>n==='[data-key]'?Object.values(controls):[]};
 doc.documentElement={requestFullscreen(){full.requests++;audio.activeDuringFull.push(audio.starts>0);if(full.fail)return Promise.reject(Error('denied'));doc.fullscreenElement=doc.documentElement;return Promise.resolve()}};
 doc.exitFullscreen=()=>{full.exits++;doc.fullscreenElement=null;return Promise.resolve()};
 class QAContext{constructor(){audio.starts++;this.state='suspended';this.currentTime=0;this.audioWorklet={addModule:async()=>{}}}createGain(){return {gain:{value:0,setTargetAtTime(){},cancelScheduledValues(){},setValueAtTime(){}},connect(){}}} resume(){audio.resumes++;this.state='running';return Promise.resolve()} suspend(){this.state='suspended';return Promise.resolve()}}
 class QANode{constructor(){this.port={postMessage:d=>audio.frames.push(d)}}connect(){}disconnect(){}}

 const paint=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})}, {get:(t,k)=>k in t?t[k]:(()=>{})});
 function node(n){if(sels[n])return sels[n];let attrs={},children=[],inner='',events={};const x={dataset:{},hidden:false,style:{},tagName:n.includes('button')?'BUTTON':'DIV',textContent:'',getContext:k=>k==='webgl2'?gl:paint,blur(){},focus(){doc.activeElement=this;if(this.dataset.id)node('#stage-tour').emit('focusin',{target:this})},setAttribute(k,v){attrs[k]=String(v)},getAttribute(k){return attrs[k]},removeAttribute(k){delete attrs[k]},click(){if(n.startsWith('button:'))node('#stage-list').onclick({target:this});else this.onclick?.({currentTarget:this,target:this})},closest(q){return this},addEventListener(k,f){(events[k]??=[]).push(f)},emit(k,e){for(const f of events[k]||[])f(e)},append(...nodes){children.push(...nodes)},get children(){return children},querySelector(q){return q==='[aria-pressed=true]'?children.find(b=>b.getAttribute('aria-pressed')==='true'):children[0]},querySelectorAll(q){return children},showModal(){this.open=true},close(){this.open=false},get innerHTML(){return inner},set innerHTML(v){inner=v;if(n==='#stage-list')children=Array.from(v.matchAll(/data-id="([^"]+)"/g),m=>{const b=node('button:'+m[1]);b.dataset.id=m[1];return b})}};return sels[n]=x}
 for(let a of html.matchAll(/<[^>]+\bid="([^"]+)"[^>]*>/g)){const el=node('#'+a[1]);el.hidden=/\bhidden\b/.test(a[0]);el.id=a[1];el.tagName=a[0].match(/^<(\w+)/)[1].toUpperCase();}
 for(const m of html.matchAll(/<button[^>]*data-key="([^"]+)"[^>]*>/g)){
  const key=m[1],b=controls[key]=node('key:'+key);b.dataset.key=key;b.setPointerCapture=()=>{};b.classList={add(){},remove(){}};
 }
 Object.assign(node('#world-map-canvas'),{width:1280,height:720,getBoundingClientRect:()=>({left:90,top:30,width:800,height:500}),ownerDocument:doc});const track=node('#menu-track');let rejected=!slug,plays=0,pauses=0,lateReject=null;const mediaEvents={};Object.assign(track,{paused:true,loop:false,volume:1,addEventListener(name,fn){mediaEvents[name]=fn},play(){plays++;if(process.argv.includes('--early-music')&&plays===1)return new Promise((resolve,reject)=>{lateReject=reject});if(rejected){rejected=false;return Promise.reject(Object.assign(Error("Autoplay denied"),{name:"NotAllowedError"}))}this.paused=false;mediaEvents.playing?.();return Promise.resolve()},pause(){this.paused=true;pauses++;}});

 let created=0;doc.createElement=tag=>tag==='canvas'?({getContext:()=>paint}):node('created:'+tag+':'+(++created));const hs=new Map(),store=new Map(Object.entries(settings)),loc=new URL('http://localhost/?qa=1'+(slug?'&stage='+slug:'')+(direct?'&start=1':'')+(worldSpawn?'&mode=world&x='+worldSpawn.x+'&z='+worldSpawn.z:''));loc.assign=u=>nav=u;
 const pad={connected:true,index:0,id:'QA Standard Mapping',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false}))};let connected=false;
 const c={innerWidth:949,innerHeight:423,devicePixelRatio:1,performance,console:{log(){},warn(){},error:e=>log.push('ERROR: '+e?.stack)},document:doc,location:loc,history:{state:null,replaceState(_state,_title,u){loc.href=u}},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v))},navigator:{getGamepads:()=>connected?[pad]:[],userActivation:{isActive:true}},AudioContext:QAContext,AudioWorkletNode:QANode,matchMedia:()=>({matches:true}),addEventListener(k,fn){hs.set(k,fn)},requestAnimationFrame(fn){c.nextFrame=fn},setTimeout,clearTimeout,URL,URLSearchParams,TextDecoder,TextEncoder,Blob,Response,DecompressionStream,ArrayBuffer,crypto:crypto.webcrypto,Image:class{naturalWidth=1280;naturalHeight=720;set src(v){queueMicrotask(()=>this.onload?.())}},
 fetch:async url=>{const u=new URL(url,'http://localhost/'),f=u.pathname.slice(1);assert.ok(u.origin==='http://localhost'&&f.startsWith('assets/')&&!f.includes('..'));log.push(f);return new Response(fs.readFileSync(path.join('dist',f)))},createImageBitmap:async()=>({close(){}})};
 c.window=c;vm.createContext(c);vm.runInContext(src,c);return{c,doc,log,draws,node,full,audio,track,pad,touch:controls,keyEvent(name,code,target={tagName:'BODY'}){hs.get(name)?.({code,target,preventDefault(){}})},gesture(name){for(const fn of docEvents[name]||[])fn({isTrusted:true})},rejectAutoplay(){lateReject?.(Object.assign(Error('Autoplay denied late'),{name:'NotAllowedError'}))},connect(){connected=true},disconnect(){connected=false},get plays(){return plays},get pauses(){return pauses},get nav(){return nav},store}
}
(async()=>{
 if(process.argv.includes('--world')){
  const ready=async sys=>{const progress=[],start=performance.now();while(performance.now()-start<240000&&!sys.c.stageTest&&!sys.log.some(x=>x.startsWith('ERROR'))){const value=parseFloat(sys.node('#load i').style.width);if(Number.isFinite(value)&&progress.at(-1)!==value)progress.push(value);await new Promise(r=>setTimeout(r,10));}assert.ok(sys.c.stageTest,sys.log.filter(x=>x.startsWith('ERROR')).join(';'));return progress;};
  const main=context('');await ready(main);await Promise.resolve();main.node('#drive').click();assert.equal(main.node('#world-map-panel').hidden,false);assert.equal(main.nav,'');
  main.node('#world-map-canvas').emit('click',{clientX:290,clientY:430,preventDefault(){}});
  const target=new URL(main.nav),map=require('./world/geography.js').create(61),chosen=map.spawnFromMap(.25,.8);assert.equal(target.searchParams.get('mode'),'world');assert.equal(+target.searchParams.get('x'),chosen.x);assert.equal(+target.searchParams.get('z'),chosen.z);
  const sys=context('',{},true,{x:chosen.x,z:chosen.z});const loading=await ready(sys);assert(loading.length>=6&&loading.some(x=>x>=32&&x<92),'expected measured progressive world tiles');assert(loading.every((x,i)=>!i||x>=loading[i-1]),'world loading must be monotonic');assert.equal(parseFloat(sys.node('#load i').style.width),100);const g=sys.c.stageTest.run;assert.equal(g.c.stage.id,'open-world');assert.equal(g.demo,false);assert.equal(g.c.world.edges.length,map.edges.length);assert.equal(g.c.spawn.x,chosen.x);assert.equal(g.c.spawn.z,chosen.z);assert(!g.done);
  assert(sys.log.includes('assets/openworld/world-assets.json'));assert(!sys.log.some(f=>f.startsWith('assets/stage-tour/')));assert.equal(sys.track.paused,true);assert(sys.c.stageTest.game.stats.world);
  for(let i=0;i<360;i++)g.tick(1/120,{gas:1,auto:true,turn:.06});assert(g.worldDistance>10);assert(!g.done);assert(g.frame(16/9,'chase').eye.every(Number.isFinite));sys.node('#pause').click();sys.node('#world-pause').click();assert.equal(sys.node('#world-map-panel').hidden,false);sys.node('#world-map-back').click();assert.equal(sys.c.stageTest.data.paused,true);
  sys.node('#stage-pause').click();const item=sys.node('#stage-list').querySelectorAll('button').find(b=>b.dataset.id==='fir-pass');item.click();const loc=new URL(sys.nav);assert.equal(loc.searchParams.get('mode'),null);assert.equal(loc.searchParams.get('x'),null);assert.equal(loc.searchParams.get('start'),'1');console.log('PASS main menu, exact world spawn, asset load, world driving, pause/map and timed stage navigation');return;
 }
 if(process.argv.includes('--direct-stage')){
  const ready=async(sys)=>{for(let k=0;k<200&&!sys.c.stageTest&&!sys.log.some(x=>x.startsWith('ERROR'));k++)await new Promise(r=>setTimeout(r,10));assert.ok(sys.c.stageTest,sys.log.filter(x=>x.startsWith('ERROR')).join(';'));};
  assert(!html.includes('id="stage-confirm"'),'no confirm button');
  for(const slug of ['',...catalog.map(x=>x.id)]){
   const started=context(slug,{},true);await ready(started);
   assert.equal(started.c.stageTest.run.demo,false);assert.equal(started.c.stageTest.run.c.stage?.id||'',slug);assert.equal(started.track.paused,true);assert.equal(started.plays,0);assert.equal(new URL(started.c.location.href).searchParams.get('start'),null);assert.ok(started.c.stageTest.tape);
   const sys=context(slug);await ready(sys);
   const {node,c,doc}=sys,act=id=>node('#'+id).click(),list=node('#stage-list'),tour=node('#stage-tour');
   act('stage-open');const entries=list.querySelectorAll('button'),current=entries.find(b=>b.dataset.id===(slug||'fir-pass')),next=entries.find(b=>b!==current);
   current.focus();next.focus();assert.equal(sys.nav,'');assert.equal(next.getAttribute('aria-pressed'),'true','focus previews');
   list.emit('pointerover',{target:current,pointerType:'mouse'});assert.equal(sys.nav,'');assert.equal(current.getAttribute('aria-pressed'),'true','hover previews');
   next.focus();tour.emit('keydown',{key:'Enter',repeat:false,preventDefault(){},stopPropagation(){}});const target=new URL(sys.nav);assert.equal(target.searchParams.get('stage')||'fir-pass',next.dataset.id);assert.equal(target.searchParams.get('start'),'1');
   act('stage-back');act('stage-open');current.click();assert.equal(c.stageTest.run.demo,false,'same stage click begins new run');assert(tour.hidden);
   console.log('PASS direct boot, keyboard one-action launch, non-activating preview, same-stage restart:',slug||'fir-pass');
  }
  for(const slug of ['', 'fafe']){
   const sys=context(slug);await ready(sys);const {node,c,pad}=sys;
   if(!slug)node('#menu-music-enable').click();
   node('#stage-open').click();sys.connect();c.stageTest.controls();
   pad.buttons[13].value=1;c.stageTest.controls();pad.buttons[13].value=0;c.stageTest.controls();
   const selected=node('#stage-list').querySelectorAll('button').find(b=>b.getAttribute('data-pad-focus')==='true');assert(selected&&selected.dataset.id!==(slug||'fir-pass'));assert.equal(sys.nav,'');pad.buttons[0].value=1;c.stageTest.controls();assert.equal(new URL(sys.nav).searchParams.get('start'),'1');assert.equal(new URL(sys.nav).searchParams.get('stage')||'fir-pass',selected.dataset.id);
   console.log('PASS one controller A press, D-pad preview only',slug||'fir-pass');
  }
  return;
 }
 for(const slug of process.argv.includes('--early-music')?['fafe']:process.argv.includes('--gamepad')?['','fafe']:process.argv.includes('--replay-quick')?['','fafe']:['',...catalog.map(x=>x.id)]){const sys=context(slug,slug==="sweet-lamb"?{"firPass.brakeAssist":"off","firPass.feel":"0.5","firPass.handling":JSON.stringify({steeringSensitivity:-1,handlingBalance:2}),"firPass.driverCamera":JSON.stringify({yaw:.12,pitch:.04,distance:1.03,offset:.02}),"firPass.behindCamera":JSON.stringify({yaw:-.11,pitch:-.03,distance:.95,offset:-.01})}:{});
 if(process.argv.includes('--early-music')){
  assert.equal(sys.plays,1,'autoplay must be requested before stage fetch completes');
  assert.equal(sys.c.stageTest,undefined,'stage still loading');
  sys.gesture('pointerup');assert.equal(sys.plays,2,'first trusted gesture must not be swallowed by pending autoplay');
  assert.equal(sys.track.paused,false);sys.rejectAutoplay();await Promise.resolve();await Promise.resolve();assert.equal(sys.track.paused,false,'stale autoplay rejection must not stop valid playback');
 }
 for(let k=0;k<160&&!sys.c.stageTest&&!sys.log.some(x=>x.startsWith('ERROR'));k++)await new Promise(r=>setTimeout(r,10));
 assert.ok(sys.c.stageTest,slug+': boot failed '+sys.log.filter(x=>x.startsWith('ERROR')));const {c,log,draws,node,full,audio,doc,track}=sys,act=(id)=>{const q=node('#'+id);assert.ok(q.onclick,id);q.onclick({currentTarget:q})};assert.ok(draws.n>0);assert.equal(c.stageTest.data.brakeAssist,slug!=="sweet-lamb","restore persisted brake assist, default on");assert.equal(c.stageTest.data.feel,slug==="sweet-lamb"?.5:1);assert.equal(node("#vibration").textContent,slug==="sweet-lamb"?"Vibration: Low":"Vibration: Full");assert.equal(c.stageTest.data.handling.steeringSensitivity,slug==="sweet-lamb"?-1:0);assert.equal(c.stageTest.data.handling.handlingBalance,slug==="sweet-lamb"?2:0);assert.equal(node("#steering-sensitivity").getAttribute("aria-valuetext"),slug==="sweet-lamb"?"Low":"Normal");assert.equal(node("#handling-balance").getAttribute("aria-valuetext"),slug==="sweet-lamb"?"More oversteer":"Balanced");assert.equal(c.stageTest.cameras.driver.yaw,slug==='sweet-lamb'?.12:0);assert.equal(c.stageTest.cameras.behind.yaw,slug==='sweet-lamb'?-.11:0);assert.ok(!node('#hud').hidden&&node('#boot').hidden);assert.equal(c.stageTest.run.c.stage?.id||'',slug);
 assert.ok(log.some(f=>f.includes('cockpit-')));let packs=log.filter(f=>f.includes('/stage-tour/'));assert.equal(packs.length,slug?1:0);assert.equal(log.some(f=>f==='assets/earth.raw.gz'),!slug);assert.equal(log.some(f=>f==='assets/course.json'),!slug);
 await Promise.resolve();await Promise.resolve();assert.equal(track.loop,true);assert.equal(track.volume,.36);
 assert.equal(node('#sound').getAttribute('aria-pressed'),'true');assert.equal(audio.starts,0);assert.equal(full.requests,0);
 if(!slug){assert.ok(track.paused,'blocked autoplay must be quiet');assert.equal(node('#menu-music-enable').hidden,false);assert.equal(node('#menu-music-enable').textContent,'Enter rally');assert.equal(node('#drive').hidden,false,'both modes available during audio activation');act('menu-music-enable');await Promise.resolve();await Promise.resolve();assert.equal(track.paused,false);assert.equal(node('#menu-music-enable').hidden,true);assert.equal(node('#drive').hidden,false);assert.equal(full.requests,1);assert.equal(audio.starts,0);}
 else assert.equal(track.paused,false);if(process.argv.includes('--early-music')){assert.equal(sys.plays,2);assert.equal(node('#sound').getAttribute('aria-pressed'),'true');assert.equal(node('#menu-music-enable').hidden,true);console.log('Early trusted touch started soundtrack without sound toggle; late rejected autoplay ignored.');}


 if(process.argv.includes('--gamepad')){
  // Drive the full shipped entry via navigator.getGamepads, not direct menu handlers.
  const pad=sys.pad;sys.connect(); const poll=()=>c.stageTest.controls();
  const release=()=>{pad.axes.fill(0);pad.buttons.forEach(b=>b.value=0);poll()};
  const press=(i)=>{pad.buttons[i].value=1;poll();release()};
  const stick=(x,y)=>{pad.axes[0]=x;pad.axes[1]=y;poll();release()};
  const focused=b=>b?.getAttribute('data-pad-focus')==='true';
  const is=id=>focused(node('#'+id));
  const expect=id=>assert.ok(is(id),'Expected gamepad focus: '+id);
  const route=()=>node('#stage-list').querySelectorAll('button').find(focused);
  // Use fallback order under instrumented DOM (which has no pixel rectangles).
  poll();expect('drive');press(15);expect('stage-open');press(0);assert.ok(!node('#stage-tour').hidden);assert.ok(route());
  assert.ok(route(),'initial stage focus');const old=route();stick(1,0);assert.ok(route()&&route()!==old,'analog navigates between stages');
  const chosen=route();assert.equal(chosen.getAttribute('aria-pressed'),'true');
  assert.equal(sys.nav,'','browsing must not load stage');
  press(0);assert.ok(sys.nav.includes('stage='+chosen.dataset.id)&&sys.nav.includes('start=1'),'one A loads and starts selected stage');
  // Stub navigation leaves the old document alive. B closes the route dialog.
  press(1);assert.ok(node('#stage-tour').hidden);expect('drive');
  press(15);expect('stage-open');press(15);expect('garage-open');press(15);expect('mode');const auto=c.stageTest.data.auto;press(0);assert.notEqual(c.stageTest.data.auto,auto);press(0);assert.equal(c.stageTest.data.auto,auto);
  press(14);expect('garage-open');press(14);expect('stage-open');press(0);assert.ok(route());press(0);assert.equal(c.stageTest.run.demo,false);assert.ok(track.paused);
  // Normal driving controls remain analog and triggers are untouched.
  pad.axes[0]=.8;pad.buttons[7].value=.85;pad.buttons[1].value=1;const controls=poll();assert.ok(controls.turn>.6&&controls.gas===.85&&controls.slide===1,'B/Circle is handbrake during live driving');release();
  // B/Circle supports graded pressure when the pad reports it. Right stick
  // and R3 are now exclusively available to the camera, never the car.
  for(const amount of [0,.25,.5,.75,1]){pad.buttons[1].value=amount;assert.equal(poll().slide,amount);}
  release();
  for(const [x,y] of [[0,-1],[0,1],[.8,.8],[-.8,-.8]]){
   pad.axes[2]=x;pad.axes[3]=y;pad.buttons[11].value=1;
   const held=poll();assert.equal(held.slide,0,'right stick must not handbrake');assert.equal(held.back,0,'R3 must not reverse');assert.equal(held.turn,0);assert.equal(held.gas,0);assert.equal(held.brake,0);release();
  }
  // Real frame loop: right stick edits the chase view only. R3 is a
  // click/release mode switch; long hold returns to the default. Menu never edits it.
  let cameraTime=c.performance.now()+5;
  const frames=(n)=>{for(let j=0;j<n;j++){cameraTime+=1000/60;c.nextFrame(cameraTime);}};
  const chase=()=>JSON.parse(JSON.stringify(c.stageTest.chase));
  const initial=chase();assert.equal(initial.mode,'angle');assert.equal(initial.distance,1);
  pad.axes[2]=.9;pad.axes[3]=-.8;frames(16);pad.axes[2]=pad.axes[3]=0;frames(1);
  const angled=chase();assert(angled.yaw>.08&&angled.pitch>.04);assert.equal(angled.distance,1);assert.equal(angled.offset,0);
  pad.buttons[11].value=1;frames(1);pad.buttons[11].value=0;frames(1);
  assert.equal(chase().mode,'position');
  pad.axes[2]=-.9;pad.axes[3]=.9;frames(22);pad.axes[2]=pad.axes[3]=0;frames(1);
  const placed=chase();assert(placed.distance>1.1&&placed.offset<-.15);assert.equal(placed.yaw,angled.yaw);assert.equal(placed.pitch,angled.pitch);
  assert.equal(JSON.parse(sys.store.get('firPass.chaseCamera')).distance,placed.distance);
  pad.buttons[9].value=1;frames(1);pad.buttons[9].value=0;frames(1);assert(c.stageTest.data.paused);
  pad.axes[2]=pad.axes[3]=1;pad.buttons[11].value=1;frames(3);pad.axes[2]=pad.axes[3]=0;pad.buttons[11].value=0;frames(1);
  assert.deepEqual(chase(),placed,'pause menu must not adjust camera');
  pad.buttons[1].value=1;frames(1);pad.buttons[1].value=0;frames(1);assert(!c.stageTest.data.paused);
  pad.buttons[11].value=1;frames(55);pad.buttons[11].value=0;frames(1);assert.deepEqual(chase(),initial);
  // Each interior seat has its own real R3 look / position controls.
  const cameras=()=>JSON.parse(JSON.stringify(c.stageTest.cameras)),beforeSeats=cameras();
  press(3);assert.equal(c.stageTest.data.view,'driver');frames(1);
  pad.axes[2]=.9;pad.axes[3]=-.8;frames(20);pad.axes[2]=pad.axes[3]=0;frames(1);
  const driverLook=cameras().driver;assert(driverLook.yaw>.10&&driverLook.pitch>.05);assert.deepEqual(cameras().behind,beforeSeats.behind);assert.deepEqual(cameras().chase,beforeSeats.chase);
  pad.buttons[11].value=1;frames(1);pad.buttons[11].value=0;frames(1);assert.equal(cameras().driver.mode,'position');
  pad.axes[2]=-.9;pad.axes[3]=.8;frames(24);pad.axes[2]=pad.axes[3]=0;frames(1);
  const driverTuned=cameras().driver;assert(driverTuned.offset<-.03&&driverTuned.distance>1.05);assert.equal(JSON.parse(sys.store.get('firPass.driverCamera')).distance,driverTuned.distance);
  press(3);assert.equal(c.stageTest.data.view,'behind');frames(1);pad.axes[2]=-.9;pad.axes[3]=.8;frames(20);pad.axes[2]=pad.axes[3]=0;frames(1);
  const behindTuned=cameras().behind;assert(behindTuned.yaw<-.10&&behindTuned.pitch<-.05);assert.deepEqual(cameras().driver,driverTuned);assert.deepEqual(cameras().chase,beforeSeats.chase);
  pad.buttons[11].value=1;frames(55);pad.buttons[11].value=0;frames(1);assert.deepEqual(cameras().behind,beforeSeats.behind);assert.deepEqual(cameras().driver,driverTuned);
  // A mouse/touch range changes only camera data; its arrow keys do not
  // propagate to driving, nor block actual touch pedal input.
  press(3);assert.equal(c.stageTest.data.view,'chase');press(3);assert.equal(c.stageTest.data.view,'driver');frames(1);
  act('camera-adjust');assert.equal(node('#camera-tune-panel').hidden,false);
  const slider=node('#camera-tune-yaw');slider.oninput({target:{value:'0.18'}});assert.equal(cameras().driver.yaw,.18);
  sys.keyEvent('keydown','ArrowLeft',slider);assert.equal(poll().turn,0);sys.keyEvent('keyup','ArrowLeft',slider);
  sys.touch.KeyW.onpointerdown({pointerId:27});assert.equal(poll().gas,1);sys.touch.KeyW.onlostpointercapture();
  act('camera-tune-reset');assert.deepEqual(cameras().driver,beforeSeats.driver);act('camera-tune-close');assert(node('#camera-tune-panel').hidden);
  press(3);press(3);assert.equal(c.stageTest.data.view,'chase');frames(1);
  // Restore wall-clock rAF time before the following shift/menu regression.
  c.nextFrame(c.performance.now());
  console.log('PASS independent chase/driver/behind R3 angle, position, persistence, hold-reset and touch/keyboard camera sliders');
  const car=c.stageTest.run,prep=(gear=2,speed=10)=>{car.gear=gear;car.vel=speed;car.shift=car.deny=car.override=0;};
  prep();press(0);assert.equal(car.gear,3,'A/Cross upshift');assert.equal(c.stageTest.data.auto,auto,'A must not toggle mode');
  prep(3);press(2);assert.equal(car.gear,2,'X/Square downshift');assert.equal(c.stageTest.data.auto,auto,'X must not toggle mode');
  prep();press(5);assert.equal(car.gear,3,'RB/R1 remains paddle up');prep(3);press(4);assert.equal(car.gear,2,'LB/L1 remains paddle down');
  prep();pad.buttons[0].value=1;pad.buttons[5].value=1;poll();assert.equal(car.gear,3);
  car.shift=0;poll();assert.equal(car.gear,3,'shift button hold does not repeat');pad.buttons[0].value=0;poll();assert.equal(car.gear,3,'alias held does not double shift');release();
  prep();pad.buttons[0].value=1;pad.buttons[2].value=1;poll();assert.equal(car.gear,2,'opposing held shift directions cancel');release();
  prep();sys.keyEvent('keydown','KeyE');sys.keyEvent('keyup','KeyE');assert.equal(car.gear,3,'keyboard upshift preserved');
  prep(3);const downTouch=sys.touch.KeyQ;downTouch.onpointerdown({pointerId:3});downTouch.onlostpointercapture();assert.equal(car.gear,2,'touch downshift preserved');
  prep();pad.buttons[6].value=.64;assert.equal(poll().brake,.64,'LT/L2 stays analog');release();
  pad.buttons[6].value=.54;pad.buttons[7].value=.84;
  {const both=poll();assert.equal(both.gas,.84,'RT/R2 still delivered while braking');assert.equal(both.brake,.54,'LT/L2 still delivered while accelerating');}
  release();
  sys.keyEvent('keydown','KeyW');sys.keyEvent('keydown','KeyS');
  {const both=poll();assert.equal(both.gas,1);assert.equal(both.brake,1);}
  sys.keyEvent('keyup','KeyW');sys.keyEvent('keyup','KeyS');
  sys.touch.KeyW.onpointerdown({pointerId:4});sys.touch.KeyS.onpointerdown({pointerId:5});
  {const both=poll();assert.equal(both.gas,1);assert.equal(both.brake,1);}
  sys.touch.KeyW.onlostpointercapture();assert.equal(poll().brake,1);sys.touch.KeyS.onlostpointercapture();release();
  // Actual routed keyboard, touch and analog trigger input all select
  // reverse while steering at rest, independently of brake assist.
  const park=()=>{prep(1,0);Object.assign(car,{d:90,lat:0,yaw:0,side:0,slip:0,steer:0,airborne:false,
   rearLock:0,handPressure:0,skid:null,reverse:0,reverseByBrake:false,launchHold:false,launchBrakeOnly:0,burnSpeed:0});};
  function checkReverseInputs(assist){
   park();pad.axes[0]=.7;pad.buttons[6].value=.18;assert.equal(poll().brakeAssist,assist);
   for(let i=0;i<65;i++)car.tick(1/120,poll());assert.equal(car.gear,-1,'analog LT/L2 plus steering at stop selects reverse');release();
   park();sys.keyEvent('keydown','KeyS');sys.keyEvent('keydown','KeyD');
   for(let i=0;i<65;i++)car.tick(1/120,poll());assert.equal(car.gear,-1,'keyboard brake+steer selects reverse');assert(car.vel<0);
   sys.keyEvent('keyup','KeyS');sys.keyEvent('keyup','KeyD');release();
   park();const brk=sys.touch.KeyS,left=sys.touch.KeyA;brk.onpointerdown({pointerId:14});left.onpointerdown({pointerId:15});
   for(let i=0;i<65;i++)car.tick(1/120,poll());assert.equal(car.gear,-1,'touch brake+steer selects reverse');assert(car.vel<0);
   brk.onlostpointercapture();left.onlostpointercapture();release();
  }
  checkReverseInputs(true);
  sys.keyEvent('keydown','KeyG');sys.keyEvent('keyup','KeyG');assert.equal(c.stageTest.data.auto,false);
  park();press(2);assert.equal(car.gear,-1,'manual X/Square shifts first to reverse');
  pad.buttons[7].value=.8;for(let i=0;i<25;i++)car.tick(1/120,poll());assert.ok(car.vel<0,'RT/R2 accelerates in manual reverse');release();
  sys.keyEvent('keydown','KeyG');sys.keyEvent('keyup','KeyG');assert.equal(c.stageTest.data.auto,auto);
  prep();
  const oldView=c.stageTest.data.view;press(3);assert.notEqual(c.stageTest.data.view,oldView,'Y/Triangle camera cycle is independent');
  sys.keyEvent('keydown','Space');sys.keyEvent('keydown','KeyD');assert.ok(poll().slide===1&&poll().turn===1,'Space + steer');
  sys.keyEvent('keyup','Space');sys.keyEvent('keyup','KeyD');assert.equal(poll().slide,0);
  const hand=sys.touch.Space,steer=sys.touch.KeyA;hand.onpointerdown({pointerId:1});steer.onpointerdown({pointerId:2});
  assert.ok(poll().slide===1&&poll().turn===-1,'touch can hold handbrake and steer together');
  hand.onlostpointercapture();assert.ok(poll().slide===0&&poll().turn===-1,'release only handbrake');
  steer.onlostpointercapture();release();

  press(9);assert.ok(c.stageTest.data.paused);expect('resume');stick(1,0);expect('recover');stick(1,0);expect('restart');stick(1,0);expect('watch');stick(1,0);expect('stage-pause');press(0);assert.ok(!node('#stage-tour').hidden);press(1);assert.ok(c.stageTest.data.paused);
  expect('resume');for(const id of ['recover','restart','watch','stage-pause','garage-pause','mode-pause']){stick(1,0);expect(id);}
  const gearBefore=car.gear;
  press(0);assert.notEqual(c.stageTest.data.auto,auto);assert.equal(car.gear,gearBefore,'menu A does not shift');
  press(0);assert.equal(c.stageTest.data.auto,auto);
  stick(1,0);expect('brake-assist');assert.equal(c.stageTest.data.brakeAssist,true);
  press(0);assert.equal(c.stageTest.data.brakeAssist,false);assert.equal(sys.store.get("firPass.brakeAssist"),"off");assert.equal(node('#brake-assist').getAttribute('aria-pressed'),'false');
  stick(1,0);expect('vibration');for(const [value,label] of [[.5,'Low'],[0,'Off'],[1,'Full']]){press(0);assert.equal(c.stageTest.data.feel,value);assert.equal(node('#vibration').textContent,'Vibration: '+label);assert.equal(sys.store.get('firPass.feel'),String(value))}
  // New controls are real menu targets. Gamepad left/right edits a
  // focused range; up/down or A can leave it. No drive input while paused.
  stick(1,0);expect('steering-sensitivity');stick(1,0);assert.equal(c.stageTest.data.handling.steeringSensitivity,1);
  stick(0,1);expect('handling-balance');stick(-1,0);assert.equal(c.stageTest.data.handling.handlingBalance,-1);
  assert.equal(node("#handling-balance").getAttribute("aria-valuetext"),"Understeer");
  assert.deepEqual(JSON.parse(sys.store.get("firPass.handling")),{steeringSensitivity:1,handlingBalance:-1});
  press(1);assert.equal(c.stageTest.data.paused,false);
  assert.equal(poll().steeringSensitivity,1);assert.equal(poll().handlingBalance,-1);
  press(9);expect('resume');for(const id of ['recover','restart','watch','stage-pause','garage-pause','mode-pause','brake-assist','vibration','steering-sensitivity']){stick(1,0);expect(id);}
  stick(0,1);expect('handling-balance');stick(0,1);expect('handling-reset');press(0);
  assert.deepEqual(JSON.parse(sys.store.get("firPass.handling")),{steeringSensitivity:0,handlingBalance:0});
  assert.equal(c.stageTest.data.auto,auto);assert.equal(c.stageTest.data.brakeAssist,false);assert.equal(c.stageTest.data.feel,1);
  press(1);assert.equal(c.stageTest.data.paused,false);
  assert.equal(poll().brakeAssist,false,'actual gamepad input must carry saved unassisted mode');checkReverseInputs(false);press(9);expect('resume');
  for(const id of ['recover','restart','watch','stage-pause','garage-pause','mode-pause','brake-assist']){stick(1,0);expect(id);}
  press(0);assert.equal(c.stageTest.data.brakeAssist,true);assert.equal(sys.store.get("firPass.brakeAssist"),"on");press(1);assert.equal(c.stageTest.data.paused,false);
  const g=c.stageTest.run;g.d=g.c.length-.005;g.vel=16;g.running=true;g.clock=85;c.nextFrame(c.performance.now()+40);assert.ok(g.done);poll();expect('again');press(15);expect('replay');press(15);expect('stage-finish');press(0);assert.ok(!node('#stage-tour').hidden);press(1);assert.ok(g.done);const completed=[g.d,g.clock,g.gear,g.hits,g.t],best=sys.store.get(slug?'firPass.tour.v1.'+slug:'firPass.v1');
  press(1);assert.ok(c.stageTest.replay&&g.done&&!g.demo);assert.ok(!node('#replay-panel').hidden&&node('#finish').hidden);assert.equal(track.paused,true);expect('replay-play');
  press(9);assert.equal(c.stageTest.replay.playing,false);press(3);assert.equal(c.stageTest.replay.view,'chase');press(3);assert.equal(c.stageTest.replay.view,'driver');
  cameraTime=c.performance.now()+5;frames(1);const frozenReplay=c.stageTest.replay.time,beforeReplayCamera=cameras().driver;
  pad.axes[2]=.9;pad.axes[3]=-.8;frames(20);pad.axes[2]=pad.axes[3]=0;frames(1);
  assert(cameras().driver.yaw>beforeReplayCamera.yaw+.08);assert.equal(c.stageTest.replay.time,frozenReplay);
  assert.deepEqual([g.d,g.clock,g.gear,g.hits,g.t],completed,'replay right stick cannot mutate finished run');
  press(0);assert.equal(c.stageTest.replay.playing,true);
  press(1);assert.equal(c.stageTest.replay,null);assert.ok(g.done&&!g.demo&&!node('#finish').hidden);assert.deepEqual([g.d,g.clock,g.gear,g.hits,g.t],completed);
  assert.equal(sys.store.get(slug?'firPass.tour.v1.'+slug:'firPass.v1'),best);assert.ok(track.paused);
  // Stage preview remains a separate deliberate action on a new race.
  press(0);assert.ok(!g.demo&&!g.done);press(9);expect('resume');stick(1,0);stick(1,0);stick(1,0);expect('watch');press(0);
  assert.ok(g.demo);await Promise.resolve();assert.equal(track.paused,false);
  sys.disconnect();poll();assert.equal(node('#drive').getAttribute('data-pad-focus'),undefined);
  console.log(slug||'fir-pass',': GAMEPAD preview → stage list → select → start → settings → drive → pause → stages → finish → replay passed');continue;
 }
 if(slug==='fafe'){act('sound');assert.equal(node('#sound').getAttribute('aria-pressed'),'false');assert.equal(audio.starts,0);assert.equal(track.paused,false,'menu music independent of driving mute');}
 if(slug){act('stage-open');assert.equal(node('#stage-tour').hidden,false);const list=node('#stage-list'),items=list.querySelectorAll('button');assert.equal(items.length,8);let choice=items.find(b=>b.dataset.id===(slug==='fafe'?'vargasen':'fafe'));list.onclick({target:choice});assert.equal(choice.getAttribute('aria-pressed'),'true');assert.ok(sys.nav.includes('stage='+choice.dataset.id)&&sys.nav.includes('start=1'));act('stage-back');assert.equal(node('#stage-tour').hidden,true);}
 assert.equal(full.requests,slug?0:1);
 if(slug==='vargasen')full.fail=true;
 act('stage-open');node('#stage-list').querySelectorAll('button').find(b=>b.dataset.id===(slug||'fir-pass')).click();await Promise.resolve();await Promise.resolve();assert.ok(!c.stageTest.run.demo);assert.equal(full.requests,1);assert.ok(track.paused,'music must stop before gameplay');
 if(slug==='fafe'){assert.equal(audio.starts,0);act('sound');await Promise.resolve();await Promise.resolve();assert.ok(audio.starts);}
 else{assert.equal(audio.starts,1);assert.equal(audio.activeDuringFull[0],!!slug);assert.equal(c.stageTest.data.audio,'running');assert.ok(audio.frames.some(f=>f.active));}
 assert.equal(node('#sound').getAttribute('aria-pressed'),'true');
 if(slug==='vargasen'){assert.equal(doc.fullscreenElement,null);c.stageTest.action('KeyW');assert.equal(full.requests,1);full.fail=false;act('full');assert.equal(full.requests,2);}
 else{assert.equal(doc.fullscreenElement,doc.documentElement);}
 act('full');assert.equal(doc.fullscreenElement,null);assert.equal(full.exits,1);const attempts=full.requests;act('restart');assert.equal(full.requests,attempts);
 act('pause');assert.ok(c.stageTest.data.paused);assert.ok(track.paused,'no music in a paused race');
 const originalFeel=c.stageTest.data.feel;for(let k=0;k<3;k++){const expected=c.stageTest.data.feel===1?.5:c.stageTest.data.feel===.5?0:1;act('vibration');assert.equal(c.stageTest.data.feel,expected);assert.equal(sys.store.get("firPass.feel"),String(expected))}assert.equal(c.stageTest.data.feel,originalFeel);
 // Mouse/touch range input, saved labels, bounds, keyboard non-leakage,
 // pause-resume and the reset that leaves all other settings untouched.
 const sense=node("#steering-sensitivity"),balance=node("#handling-balance");
 sense.value="2";sense.oninput({target:sense});balance.value="-2";balance.oninput({target:balance});
 assert.equal(c.stageTest.data.handling.steeringSensitivity,2);assert.equal(c.stageTest.data.handling.handlingBalance,-2);
 assert.deepEqual(JSON.parse(sys.store.get("firPass.handling")),{steeringSensitivity:2,handlingBalance:-2});
 assert.equal(sense.getAttribute("aria-valuetext"),"Very high");assert.equal(balance.getAttribute("aria-valuetext"),"More understeer");
 const preGear=c.stageTest.run.gear;sys.keyEvent("keydown","ArrowLeft",sense);sys.keyEvent("keydown","ArrowRight",balance);assert.equal(c.stageTest.run.gear,preGear);assert.equal(c.stageTest.controls().turn,0);
 const settingsBefore=c.stageTest.data;act('resume');assert.equal(c.stageTest.controls().steeringSensitivity,2);assert.equal(c.stageTest.controls().handlingBalance,-2);act('pause');
 act('handling-reset');assert.equal(c.stageTest.data.handling.steeringSensitivity,0);assert.equal(c.stageTest.data.handling.handlingBalance,0);
 assert.equal(c.stageTest.data.feel,settingsBefore.feel);assert.equal(c.stageTest.data.auto,settingsBefore.auto);assert.equal(c.stageTest.data.brakeAssist,settingsBefore.brakeAssist);
 const originalAssist=c.stageTest.data.brakeAssist;act('brake-assist');assert.equal(c.stageTest.data.brakeAssist,!originalAssist);assert.equal(sys.store.get("firPass.brakeAssist"),originalAssist?"off":"on");assert.equal(node('#brake-assist').getAttribute("aria-pressed"),String(!originalAssist));act('brake-assist');assert.equal(c.stageTest.data.brakeAssist,originalAssist);act('stage-pause');assert.equal(node('#stage-tour').hidden,false);act('stage-back');assert.ok(c.stageTest.data.paused);act('resume');c.stageTest.run.lat=7;c.stageTest.action('Backspace');assert.equal(c.stageTest.run.lat,0);
 const g=c.stageTest.run;g.d=g.c.length-.005;g.vel=16;g.running=true;g.clock=85;c.nextFrame(c.performance.now()+40);assert.ok(g.done);assert.ok(!node('#finish').hidden);assert.ok(sys.store.has(slug?'firPass.tour.v1.'+slug:'firPass.v1'));act('stage-finish');act('stage-back');const completed=[g.d,g.clock,g.gear,g.hits,g.recoveries,g.t],pbkey=slug?'firPass.tour.v1.'+slug:'firPass.v1',pb=sys.store.get(pbkey);
 act('replay');assert.ok(g.done&&!g.demo&&c.stageTest.tape.playable);assert.ok(!node('#replay-panel').hidden&&node('#finish').hidden);assert.ok(track.paused,'menu music off during actual replay');
 assert.equal(c.stageTest.replay.view,'cinematic');assert.equal(c.stageTest.replay.time,0);
 act('replay-view-driver');assert.equal(c.stageTest.replay.view,'driver');act('replay-adjust');assert(!node('#camera-tune-panel').hidden);node('#camera-tune-distance').oninput({target:{value:'1.12'}});assert.equal(c.stageTest.cameras.driver.distance,1.12);act('camera-tune-close');act('replay-view-behind');assert.equal(c.stageTest.replay.view,'behind');act('replay-view-chase');assert.equal(c.stageTest.replay.view,'chase');
 act('replay-play');assert.equal(c.stageTest.replay.playing,false);assert.equal(audio.frames.at(-1)?.active,false,'audio paused');
 const dur=c.stageTest.replay.duration;node('#replay-timeline').oninput({target:{value:String(dur)}});assert.equal(c.stageTest.replay.time,dur);assert.equal(c.stageTest.replay.s,g.c.length);assert.equal(c.stageTest.replay.playing,false);
 node('#replay-timeline').oninput({target:{value:String(dur*.25)}});assert.equal(c.stageTest.replay.time,dur*.25);
 act('replay-restart');assert.equal(c.stageTest.replay.time,0);assert.equal(c.stageTest.replay.playing,true);
 c.nextFrame(c.performance.now()+20);assert.ok(c.stageTest.replay.time>0);
 act('replay-sound');assert.equal(node('#replay-sound').getAttribute('aria-pressed'),'false');assert.equal(audio.frames.at(-1)?.active,false);
 act('replay-sound');assert.equal(node('#replay-sound').getAttribute('aria-pressed'),'true');act('replay-exit');assert.equal(c.stageTest.replay,null);
 assert.ok(g.done&&!g.demo&&!node('#finish').hidden);assert.deepEqual([g.d,g.clock,g.gear,g.hits,g.recoveries,g.t],completed);
 assert.equal(sys.store.get(pbkey),pb);assert.ok(track.paused);assert.equal(audio.frames.at(-1)?.active,false);
 act('again');assert.ok(!g.done&&!g.demo);assert.equal(c.stageTest.tape.playable,false);act('pause');act('watch');assert.ok(g.demo);await Promise.resolve();assert.equal(track.paused,false);assert.equal(audio.frames.at(-1)?.active,false);console.log(slug||'fir-pass',': index → verified pack → preview → picker → drive → pause → recover → finish → personal best → replay;',draws.n,'draw submissions')
}})().catch(e=>{console.error(e);process.exitCode=1});

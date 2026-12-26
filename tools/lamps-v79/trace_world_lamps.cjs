(async()=>{
/* Offline rendering QA: record the released renderer's real GLES-compatible draw
   stream in Node. No website, no browser emulation, and no fake scene geometry.
   replay_stage.py executes the stream in a native EGL pbuffer. */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),zlib=require('zlib');const {performance}=require('perf_hooks');
const scene=Number(process.argv[2]||0),out=process.argv[3]||'/tmp/rally-frame';
const srcPath=process.argv[4]||'dist/rally.js',src=fs.readFileSync(srcPath,'utf8').replace('if(RallyWorld.enabled())Object.assign(fleet,streetFleet);','Object.assign(fleet,streetFleet);');
const words='ACTIVE_UNIFORMS 8B86 ARRAY_BUFFER 8892 CLAMP_TO_EDGE 812F COLOR_ATTACHMENT0 8CE0 COLOR_BUFFER_BIT 4000 COMPILE_STATUS 8B81 DEPTH_ATTACHMENT 8D00 DEPTH_BUFFER_BIT 0100 DEPTH_COMPONENT24 81A6 DEPTH_TEST 0B71 DYNAMIC_DRAW 88E8 ELEMENT_ARRAY_BUFFER 8893 FLOAT 1406 FRAGMENT_SHADER 8B30 FRAMEBUFFER 8D40 FRAMEBUFFER_COMPLETE 8CD5 LINEAR 2601 LINEAR_MIPMAP_LINEAR 2703 LINK_STATUS 8B82 MAX_TEXTURE_SIZE 0D33 RENDERBUFFER 8D41 REPEAT 2901 RGBA 1908 RGBA8 8058 RGBA16F 881A HALF_FLOAT 140B SCISSOR_TEST 0C11 STATIC_DRAW 88E4 TEXTURE0 84C0 TEXTURE_2D 0DE1 TEXTURE_MAG_FILTER 2800 TEXTURE_MIN_FILTER 2801 TEXTURE_WRAP_S 2802 TEXTURE_WRAP_T 2803 TRIANGLES 0004 TRIANGLE_STRIP 0005 UNSIGNED_BYTE 1401 UNSIGNED_INT 1405 VERTEX_SHADER 8B31'.split(' ');
const constants={};for(let i=0;i<words.length;i+=2)constants[words[i]]=parseInt(words[i+1],16);
Object.assign(constants,{DEPTH_COMPONENT:0x1902,TEXTURE_COMPARE_MODE:0x884c,COMPARE_REF_TO_TEXTURE:0x884e,TEXTURE_COMPARE_FUNC:0x884d,LEQUAL:0x203,LESS:0x201,
 READ_FRAMEBUFFER:0x8ca8,DRAW_FRAMEBUFFER:0x8ca9,SAMPLES:0x80a9,NONE:0,BLEND:0x0be2,SRC_ALPHA:0x0302,ONE_MINUS_SRC_ALPHA:0x0303,SHORT:0x1402,NEAREST:0x2600});
Object.assign(constants,{TEXTURE_3D:0x806f,TEXTURE_2D_ARRAY:0x8c1a,RG:0x8227,RG8:0x822b,TEXTURE_WRAP_R:0x8072,CULL_FACE:0x0b44,UNSIGNED_SHORT:0x1403});Object.assign(constants,{ZERO:0,ONE:1,ALPHA:0x1906,DEPTH_COMPONENT:0x1902});const commands=[],fd=fs.openSync(out+'.bin','w');let written=0,id=0;const obj=(kind)=>({i:++id,k:kind});
const bin=data=>{const b=ArrayBuffer.isView(data)?Buffer.from(data.buffer,data.byteOffset,data.byteLength):Buffer.from(data);let o=written;written+=b.length;fs.writeSync(fd,b);return{b:o,n:b.length};};
const rec=(name,args)=>commands.push([name,...args]);const typed=a=>Array.from(a),wrappers={};
const gl=new Proxy(constants,{get(t,k){
 if(k in t)return t[k];if(k in wrappers)return wrappers[k];
 if(/^[A-Z_0-9]+$/.test(k))throw Error('unknown constant '+k);
 return wrappers[k]=(...a)=>{
  if(k==='getExtension')return a[0]==='WEBGL_debug_renderer_info'?{UNMASKED_RENDERER_WEBGL:0x9246}:a[0]==='EXT_color_buffer_float'&&process.env.RALLY_HDR_PROFILE==='1'?{}:null;
  // Override only the game’s capability decision for controlled comparisons.
  // The EGL replay still names its actual device and is not a phone benchmark.
  if(k==='getParameter')return a[0]===0x9246?(process.env.RALLY_GPU_PROFILE==='hardware'?'QA hardware capability profile':'llvmpipe'):16384;
  if(k==='getInternalformatParameter')return process.env.RALLY_MSAA_PROFILE==='4'?new Int32Array([4]):new Int32Array([]);
  if(k==='getShaderParameter')return true;
  if(k==='getProgramParameter')return a[1]===constants.ACTIVE_UNIFORMS?a[0].names.length:true;
  if(k==='getShaderInfoLog'||k==='getProgramInfoLog')return '';
  if(k==='getActiveUniform')return{name:a[0].names[a[1]]};
  if(k==='checkFramebufferStatus')return constants.FRAMEBUFFER_COMPLETE;
  if(k==='getError')return 0;
  if(k.startsWith('create')){const h=obj(k.slice(6));rec(k,[h.i,...a]);return h;}
  if(k==='shaderSource')a[0].src=a[1];
  if(k==='attachShader')(a[0].sh??=[]).push(a[1]);
  if(k==='linkProgram'){const uniforms=new Set();for(const sh of a[0].sh){for(const m of sh.src.matchAll(/\buniform\s+(?:highp\s+|mediump\s+|lowp\s+)?\w+\s+([\w\s,]+);/g))for(let n of m[1].split(','))uniforms.add(n.trim());}a[0].names=Array.from(uniforms);}
  if(k==='getUniformLocation')return {loc:a[0].i,s:a[1]};
  if(k==='bufferData'&&typeof a[1]!=='number')a[1]=bin(a[1]);
  if(k==='bufferSubData'){const v=a[2];a[2]=bin(a.length>=5?v.subarray(a[3],a[3]+a[4]):v);a.length=3;}
  if(k==='texImage3D'&&ArrayBuffer.isView(a[9]))a[9]=bin(a[9]);if(k==='texImage2D'&&a.length===9&&ArrayBuffer.isView(a[8]))a[8]=bin(a[8]);if(k==='texImage2D'&&a.length===6)a[5]=a[5].file?{image:a[5].file}:{image:'dash',draws:dashDraws.slice()};
  if(k==='uniformMatrix4fv')a[2]=typed(a[2]);if(k==='uniform4fv'||k==='uniform3fv')a[1]=typed(a[1]);
  rec(k,a.map(x=>x?.i?{i:x.i}:x??null));
 };
}});
let dashDraws=[];
const dummy2d={fillStyle:"#000",strokeStyle:"#000",font:"10px monospace",textAlign:"left",lineWidth:1,
 fillRect(x,y,w,h){if(x===0&&y===0&&w===384&&h===192)dashDraws=[];dashDraws.push({kind:"rect",x,y,w,h,color:this.fillStyle})},
 fillText(value,x,y){dashDraws.push({kind:"text",value:String(value),x,y,color:this.fillStyle,font:this.font,align:this.textAlign})},
 strokeText(value,x,y){dashDraws.push({kind:"stroke",value:String(value),x,y,color:this.strokeStyle,font:this.font,align:this.textAlign,width:this.lineWidth})}};
const width=Number(process.env.RALLY_WIDTH||1000),height=Number(process.env.RALLY_HEIGHT||360),aspect=width/height;
const sweep=process.env.RALLY_SWEEP==='1',touch=process.env.RALLY_DEVICE==='touch';
const ctx={console,TextDecoder,URLSearchParams,performance,atob:b=>Buffer.from(b,"base64").toString("binary"),location:{search:"?qa=1&damage=off&car="+(process.env.RALLY_CAR||"works")+(process.env.QA_WORLD?"&mode=world&x="+(process.env.WORLD_X||0)+"&z="+(process.env.WORLD_Z||0):"")},matchMedia:()=>({matches:touch}),innerWidth:width,innerHeight:height,devicePixelRatio:1,addEventListener(){},document:{createElement:()=>({getContext:()=>dummy2d})}};
let weatherWorkers=[];
if(process.env.QA_WORLD_WORKERS){
 const {Worker}=require('node:worker_threads');
 const bridge=`const {parentPort,workerData}=require('node:worker_threads'),fs=require('fs');globalThis.postMessage=(v,t)=>parentPort.postMessage(v,t);new Function('module',fs.readFileSync(workerData.path,'utf8'))(undefined);parentPort.on('message',data=>globalThis.onmessage({data}));`;
 class WorkerAdapter{constructor(url){const name=path.basename(String(url));if(!/^world-geometry-worker-[a-f0-9]{16}\.js$/.test(name))throw Error('unexpected worker '+name);this.worker=new Worker(bridge,{eval:true,workerData:{path:path.resolve('dist',name)}});weatherWorkers.push(this.worker);this.worker.on('message',v=>this.onmessage?.({data:v}));this.worker.on('error',e=>this.onerror?.(e));this.worker.on('messageerror',e=>this.onmessageerror?.(e));}postMessage(v,t){this.worker.postMessage(v,t);}terminate(){return this.worker.terminate();}}
 Object.assign(ctx,{Worker:WorkerAdapter,URL,Float32Array,Float64Array,Uint16Array,Uint32Array,Int32Array,Uint8Array,ArrayBuffer,navigator:{hardwareConcurrency:8,deviceMemory:8}});
}
vm.createContext(ctx);vm.runInContext('let _r=12345;Math.random=()=>((_r=(Math.imul(_r,1664525)+1013904223)>>>0)/4294967296);',ctx);let cut=src.indexOf('var Cn=');if(cut==-1)throw Error('Renderer boundary changed.');
vm.runInContext(src.slice(0,cut)+';globalThis.qa={Hs,Sn,Ri,RallyStage,ie,cockpitVariants,parseCockpitVariant,RallyWorld,RallyWorldAssets,RallyWorldWeather,WorldRender,rallyPreviewInput,nt,rallyWiperContacts,Tn};})();',ctx);
const assets={},base='dist/assets/';
const aliases=JSON.parse(src.match(/const leaves=(\{[^}]+\});/)?.[1]||'{}');
for(const file of ctx.qa.Ri){
 if(file.endsWith('.json'))assets[file]=JSON.parse(fs.readFileSync(base+file));
 else if(file.endsWith('.raw')){const b=zlib.gunzipSync(fs.readFileSync(base+file+'.gz'));assets[file]=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);}
 else assets[file]={file:aliases[file]||file,close(){}};
}
const selected=process.argv[5];
if(selected&&selected!=='fir-pass'){
 const descriptor=ctx.qa.RallyStage.find(selected);
 if(descriptor.id!==selected)throw Error("Unknown stage: "+selected);
 const b=zlib.gunzipSync(fs.readFileSync(base+'stage-tour/'+descriptor.pack));
 Object.assign(assets,ctx.qa.RallyStage.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),descriptor));
}
if(process.env.QA_WORLD){Object.assign(assets,{"course.json":ctx.qa.RallyWorld.createCourse(),"ranges.json":[],"grove.json":Array(19).fill(0),"earth.raw":new ArrayBuffer(0),"grove.raw":new ArrayBuffer(0),worldTraffic:{}});
for(const id of ['bmw','ferrari']){const meta=JSON.parse(fs.readFileSync(base+'world-traffic/'+id+'.json'));const pack=m=>{const b=zlib.gunzipSync(fs.readFileSync(base+m.file));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};assets.worldTraffic[id]={meta,bytes:pack(meta.npc||meta),far:meta.npcFar?pack(meta.npcFar):null};}
const wm=JSON.parse(fs.readFileSync(base+"openworld/world-assets.json")),wb=zlib.gunzipSync(fs.readFileSync(base+"openworld/"+wm.pack));assets["world.assets"]=ctx.qa.RallyWorldAssets.parse(new Uint8Array(wb));
}
if(ctx.qa.RallyStage?.sedan){
 for(const file of Object.values(ctx.qa.RallyStage.maps(assets['course.json'].stage)))assets[file]={file,close(){}};
 const paint=ctx.qa.RallyStage.sedan.paint;if(paint)assets[paint]={file:paint,close(){}};
 const f=ctx.qa.RallyStage.sedan.file,b=zlib.gunzipSync(fs.readFileSync(base+f));
 assets[f]=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
}
const cabinId=process.env.RALLY_CAR||"works",variant=ctx.qa.cockpitVariants[cabinId];
if(variant){const buf=zlib.gunzipSync(fs.readFileSync(base+variant.file));assets["cabin.variant"]=ctx.qa.parseCockpitVariant(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),cabinId);}
const game=new ctx.qa.Sn(assets['course.json']);game.reset(false);game.d=scene;game.yaw=Number(process.env.RALLY_YAW||0);game.steer=Number(process.env.RALLY_STEER||.08);game.t=1;game.vel=10;game.brake=Math.max(0,Math.min(1,Number(process.env.RALLY_BRAKE||0)));
if(process.env.RALLY_PADDLE_SIDE){game.dir=Math.sign(Number(process.env.RALLY_PADDLE_SIDE));game.shift=Math.asin(Math.max(0,Math.min(1,Number(process.env.RALLY_PADDLE_PRESS||1))))*.182/Math.PI;}
if(process.env.RALLY_CHASE_SETTINGS)game.chaseSettings=JSON.parse(process.env.RALLY_CHASE_SETTINGS);
if(process.env.RALLY_INTERIOR_SETTINGS)game.interiorSettings=JSON.parse(process.env.RALLY_INTERIOR_SETTINGS);
if(ctx.qa.RallyStage.loadWreckSidecarV3){
 const spec=ctx.qa.RallyStage.sedan,pack=ctx.qa.RallyStage.wreckProfiles()[spec.id],packRoot=process.env.WRECK_PACK_DIR;
 if(!pack)throw Error('no sidecar descriptor for selected model '+spec.id);
 const expected='assets/'+pack.file,fetchLog=[];
 Object.assign(ctx,{AbortController,setTimeout,clearTimeout,Blob,DecompressionStream,Response,crypto:require('node:crypto').webcrypto,
  fetch:async (url,opts)=>{if(String(url)!==expected)throw Error('unexpected asset fetch '+url);
   fetchLog.push(String(url));
   if(process.env.WRECK_PACK_FAIL==='missing')return new Response(null,{status:404});
   const file=packRoot?path.join(packRoot,path.basename(pack.file)):path.join('dist',expected);
   const bytes=fs.readFileSync(file);
   if(process.env.WRECK_PACK_FAIL==='corrupt')bytes[Math.floor(bytes.length/2)]^=1;
   return new Response(bytes,{status:200});
  }});
 const start=performance.now(),loaded=await ctx.qa.RallyStage.loadWreckSidecarV3(spec),ms=performance.now()-start;
 if(!loaded&&!process.env.WRECK_PACK_FAIL)throw Error('actual production sidecar loader returned fallback');
 if(loaded&&process.env.WRECK_PACK_FAIL)throw Error('expected safe loader fallback');
 if(loaded)assets['wreck.pack']=loaded;
 fs.writeFileSync(out+'-asset-loader.json',JSON.stringify({selected:spec.id,expected,decodeMs:ms,requested:fetchLog,decodedBytes:loaded?.byteLength??0,ok:!!loaded,fallBack:process.env.WRECK_PACK_FAIL||null}));
}
if(process.env.QA_WORLD){ctx.fetch=async (url)=>{const rel=String(url).replace(/^https?:\/\/[^/]+\//,'');const file=path.resolve('dist',rel);if(!file.startsWith(path.resolve('dist')+path.sep)||!fs.existsSync(file))return new Response(null,{status:404});return new Response(fs.readFileSync(file),{status:200})};ctx.setTimeout=setTimeout;ctx.clearTimeout=clearTimeout;ctx.URL=URL;ctx.scheduler={yield:()=>new Promise(r=>setImmediate(r))};ctx.document.baseURI='http://localhost/';}
if(process.env.QA_NPC_LAMPS==='1'){
 const fetches=[];const f=ctx.fetch;ctx.fetch=async url=>{fetches.push(String(url));return f(url);};
 ctx.createImageBitmap=async blob=>{if(blob.type!=='image/png')throw Error('unexpected image '+blob.type);return{file:'world-traffic/npc-optics-atlas-710ecc26b373.png',close(){}}};
 assets.worldTraffic=await ctx.RallyWorldTrafficRender.load();
 fs.writeFileSync(out+'-npc-loader.json',JSON.stringify({fetches,atlas:!!assets.worldTraffic.atlas,lod:Object.fromEntries(Object.entries(assets.worldTraffic).map(([k,v])=>[k,{near:v.bytes?.byteLength,far:v.far?.byteLength,close:v.close?.byteLength}]))},null,2));
}
const canvas={getContext:()=>gl},renderer=ctx.qa.Hs(canvas,assets);if(process.env.RALLY_MSAA_PROFILE==="4"&&renderer.observe)for(let k=0;k<210;k++)renderer.observe(16.66);if(process.env.RALLY_RENDER_SCALE)renderer.scale(Number(process.env.RALLY_RENDER_SCALE));const frame=game.frame(aspect,process.env.RALLY_SEAT==="chase"?"chase":process.env.RALLY_SEAT==="driver"?true:false);
if(process.env.QA_NPC_LAMPS==='1'){
 const assert=require('assert'),fixture=JSON.parse(fs.readFileSync(process.env.QA_LAMP_ROAD))[0],w=game.c.world,T=ctx.RallyWorldTraffic,traffic=T.active(w),M=ctx.qa.RallyWorldWeather,road=w.edges[fixture.edge];
 const scenarios=(process.env.QA_LAMP_SCENARIOS||'night,day,dusk,rain').split(','),count=Number(process.env.QA_COUNT||6),warm=Number(process.env.QA_WARM||4);
 const outdata=[],expected=[{kind:'bmw',s:15,dir:-1},{kind:'ferrari',s:34,dir:1},{kind:'ferrari',s:52,dir:-1},{kind:'bmw',s:100,dir:1},{kind:'ferrari',s:130,dir:-1}];
 function setup(fn){
  game.reset(false);game.c.pose={x:fixture.x,y:fixture.z,heading:fixture.heading};game.running=true;game.vel=0;game.steer=0;game.brake=1;game.yaw=0;
  traffic.cars().length=0;
  for(let {kind,s,dir} of expected){if(fn==='far-only'&&s<70)continue;const c=traffic.add(road,fixture.s+s,dir,kind);if(!c)throw Error('test NPC placement rejected '+kind+':'+s);}
  let time=fixture.timings[fn==='far-only'?'night':fn].t;
  game.c.weatherElapsed=time;game.c.weather=M.sample(time,{x:game.c.pose.x,z:game.c.pose.y,world:w});
 }
 setup('night');
 const f0=game.frame(aspect,'roof');
 if(renderer.prewarmWorld)await renderer.prewarmWorld(f0,()=>{},()=>{});
 renderer.prewarmDamage?.(game.frame(aspect,'chase'));
 const states=new Map();let program=null;
 function updateState(c) {
  if(c[0]==='useProgram'){program=c[1]?.i;return null;}
  if(c[0].startsWith('uniform')&&c[1]?.s){let st=states.get(c[1].loc);if(!st){st={};states.set(c[1].loc,st);}st[c[1].s]=c.slice(2);}
  return states.get(program)||null;
 }
 for(const c of commands)updateState(c);
 for(const mode of scenarios){
  setup(mode);
  for(let i=-warm;i<count;i++){
   const perf=process.env.QA_PERF==='1';
   if(i>-warm){
    if(perf){for(let j=0;j<2;j++){M.advance(game,1/120);game.tick(1/120,{auto:false,gas:.3,brake:0,turn:0,slide:0});}}
    else{traffic.update(1/60,{x:game.c.pose.x,z:game.c.pose.y,heading:game.c.pose.heading,speed:0,length:4.7,width:1.85});}
   }
   const f=game.frame(aspect,'roof');if(i===-warm)f.replayReset=true;
   const start=commands.length;
   commands.push(i>=0?['qaDamageStart',i]:['qaDamageWarm',i]);const shown=renderer.paint(f);if(shown===false)throw Error('frame not presented '+mode+':'+i);
   if(i>=0){
    commands.push(['qaDamageEnd',i,false,mode,scenarios.indexOf(mode)]);
    const calls=commands.slice(start);
    let roadUniforms={};
    const npcCalls=[];let stageUniforms={},draws=0,textures=0;

    for(const c of calls){
     const k=c[0],st=updateState(c);
     if(k.startsWith('draw')&&st?.rwNpcAim0){roadUniforms=Object.fromEntries(Object.entries(st).filter(([n])=>/^rwNpc(?:Aim|Origin)/.test(n)));}
     if(k.startsWith('draw')&&st?.playerLampPower)stageUniforms.playerLampPower=st.playerLampPower;
     if(k==='drawElements'&&st?.weather&&st?.hubs&&st?.npcAtlasNear&&st?.npcFinish){npcCalls.push({program,pose:st.pose,weather:st.weather,hubs:st.hubs,near:st.npcAtlasNear[0],indexCount:c[2]});}
     if(/^draw/.test(k))draws++;
     if(k==='createTexture'||k==='texImage2D'||k==='texImage3D')textures++;
    }
    const cars=traffic.cars().map(({x,z,y,heading,pitch,kind,length,id,speed})=>({x,z,y,heading,pitch,kind,length,id,speed}));
    const nearest=cars.map(c=>({...c,d:Math.hypot(c.x-f.eye[0],c.z-f.eye[1])})).filter(c=>c.d<65).sort((a,b)=>a.d-b.d).slice(0,2);
    if(Object.keys(roadUniforms).length&&f.weather.lamps>.01){
     for(let j=0;j<2;j++){const c=nearest[j],a=roadUniforms['rwNpcAim'+j],o=roadUniforms['rwNpcOrigin'+j];if(!a)throw Error('missing cone aim '+j+' '+JSON.stringify(roadUniforms));
     if(!c){assert.equal(a[3],0);continue;}
     const fx=Math.sin(c.heading),fy=Math.cos(c.heading),p=Math.tan(c.pitch),front=c.length*.40,g=ctx.qa.WorldRender.driveHeight(w,c.x,c.z),want=[c.x+fx*front,c.z+fy*front,g+(c.kind==='ferrari'?.68:.58)+p*front,1];
     assert.ok(Math.abs(a[0]-fx)<1e-8&&Math.abs(a[1]-fy)<1e-8&&Math.abs(a[2]-p)<1e-8&&Math.abs(a[3]-f.weather.lamps)<1e-8,'beam not aligned/nearest');
     for(let k=0;k<4;k++)assert.ok(Math.abs(o[k]-want[k])<1e-6,'origin not at lamp position');
     }
    }
    if(Object.keys(roadUniforms).length&&f.weather.lamps<=.01)for(let j=0;j<2;j++)assert.equal(roadUniforms['rwNpcAim'+j][3],0,'day cone active');
    outdata.push({mode,i,eye:f.eye,weather:{elapsed:f.weather.elapsed,hour:f.weather.hour,daylight:f.weather.daylight,rain:f.weather.rain,lamps:f.weather.lamps,condition:f.weather.condition},car:{x:game.c.pose.x,z:game.c.pose.y,heading:game.c.pose.heading,vel:game.vel},roadUniforms,nearest,cars,npcCalls,stageUniforms,draws,textures,stats:renderer.stats});
    if(i===0||i===count-1){commands.push(['qaDamageShot',mode+'-'+String(i).padStart(4,'0')]);}
   }else{for(const c of commands.slice(start))updateState(c);}
  }
 }
 fs.writeFileSync(out+'-npc-lamps.json',JSON.stringify({fixture,frames:outdata},null,2));
 console.log('NPC LAMPS: actual Open World '+outdata.length+' frames, cars '+outdata[0].cars.length);
}

else if(process.env.QA_WEATHER==='damage'){
 const world=!!game.c.world,D=ctx.RallyDamagePrototype;D.setMode('full',true);game.reset(false);game.running=true;
 let actualWeather=null,wall;const f=(view='chase')=>game.frame(aspect,view==='driver'?true:view);
 const paint=(label,view='chase')=>{const z=f(view),rendered=renderer.paint(z);if(rendered===false)throw Error('weather damage frame not presented '+label);commands.push(['qaDamageShot',label]);};
 if(world){
  const w=game.c.world;
  // Same real guardrail previously verified for the actual Full 170 km/h
  // wreck and safe recovery test. Find it in the live render collision index.
  for(const e of w.edges){for(const t of [0,.25,.5,.75,1]){const p=e.points[Math.floor(t*(e.points.length-1))];wall=ctx.qa.WorldRender.colliders(w,p.x,p.z,36).find(o=>o.kind==='guardrail'&&o.bounds);if(wall)break;}if(wall)break;}
  if(!wall)throw Error('actual OW guardrail not found');
  const h=wall.heading,dx=-Math.sin(h),dz=Math.cos(h);game.c.pose={x:wall.x+dx*2.25,y:wall.z+dz*2.25,heading:Math.atan2(-dx,-dz)};game.vel=0;game.d=0;game.lat=0;game.yaw=0;
  let best=null;for(let t=0;t<4800;t+=15){const wstate=ctx.qa.RallyWorldWeather.sample(t,{x:game.c.pose.x,z:game.c.pose.y,world:w});if(wstate.rain>.60&&wstate.daylight>.25){best=t;break;}}
  if(best==null)throw Error('actual wet OW fixture not found');game.c.weatherElapsed=best;game.c.weather=ctx.qa.RallyWorldWeather.sample(best,{x:game.c.pose.x,z:game.c.pose.y,world:w});actualWeather=game.c.weather;
  if(renderer.prewarmWorld)await renderer.prewarmWorld(f(),()=>{},()=>{});
  renderer.prewarmDamage?.(f());paint('world-wet-damage-intact');
  game.vel=175/3.6;game.gear=3;for(let i=0;i<20&&!D.state(game).wrecked;i++){ctx.qa.RallyWorldWeather.advance(game,1/120);game.tick(1/120,{auto:false,gas:0});}
 }else{
  // Real Sweet Lamb timber barrier instead of the separate dry concrete fixture.
  let station=838,lat=-4.326,p=ctx.qa.ie(game.c,station),px=p[0]+Math.cos(p[3])*lat,pz=p[1]-Math.sin(p[3])*lat,best=null;
  for(const o of game.c.roadside.shapes){if(o.kind!=='timber')continue;const b=o.b,x=(b[0]+b[1])*.5,z=(b[2]+b[3])*.5,d=Math.hypot(px-x,pz-z);if(!best||d<best.d)best={x,z,d};}
  if(!best)throw Error('actual wet stage timber fixture absent');
  for(let j=0;j<8;j++){const p=ctx.qa.ie(game.c,station);station+=Math.max(-2,Math.min(2,Math.sin(p[3])*(best.x-p[0])+Math.cos(p[3])*(best.z-p[1])));}
  const here=ctx.qa.ie(game.c,station);lat=(best.x-here[0])*Math.cos(here[3])-(best.z-here[1])*Math.sin(here[3]);
  game.d=station;game.lat=0;game.yaw=Math.sign(lat)*Math.PI/2;game.vel=0;
  renderer.prewarmDamage?.(f());paint('stage-wet-damage-intact');game.vel=175/3.6;game.gear=3;
  for(let i=0;i<120&&!D.state(game).wrecked;i++)game.tick(1/120,{auto:false,gas:0});
 }
 const st=D.state(game);if(!st.wrecked||st.total<.999)throw Error('genuine wet crash fixture failed '+JSON.stringify({total:st.total,events:st.events?.slice(-1),wall}));
 paint((world?'world':'stage')+'-wet-damage-wrecked');paint((world?'world':'stage')+'-wet-damage-wrecked-roof','roof');paint((world?'world':'stage')+'-wet-damage-wrecked-driver','driver');
 const rs=ctx.RallyDamageRenderQA?.stats??null;
 fs.writeFileSync(out+'-wet-damage.json',JSON.stringify({world,actualWeather:actualWeather?{rain:actualWeather.rain,wetness:actualWeather.wetness,condition:actualWeather.condition,elapsed:actualWeather.elapsed}:null,damage:{total:st.total,wrecked:st.wrecked,catastrophicZone:st.catastrophicZone,catastrophicSeverity:st.catastrophicSeverity,events:st.events?.length,done:game.done,dnf:!!game.damageDNF},renderer:rs,air:renderer.stats.airWeather},null,2));
 if(!rs?.wreckActive||!rs?.wreckDraws||!rs?.wreckWarmRenders)throw Error('wet severe shader did not activate: '+JSON.stringify(rs));
 console.log('ACTUAL WET DAMAGE PASS '+(world?'Open World':'Sweet Lamb')+' '+JSON.stringify(rs));
}
else if(process.env.QA_WEATHER){
 const mode=process.env.QA_WEATHER,seat=process.env.QA_SEAT||'roof',view=seat==='driver'?true:seat==='behind'?false:seat;
 const world=!!game.c.world,stats=[],captures=[],D=ctx.RallyDamagePrototype;D?.setMode('off',true);
 const count=+(process.env.QA_COUNT||12),fps=+(process.env.QA_FPS||20),warm=+(process.env.QA_WARM||6);
 const selectedCases=(process.env.QA_CASES||'stationary,accelerate,slow,fast,left,right,brake').split(',');
 const fixtureCases={stationary:{velocity:0,gear:1,gas:0,brake:1,turn:0},accelerate:{velocity:2,gear:2,gas:.9,brake:0,turn:0},slow:{velocity:8,gear:2,gas:.35,brake:0,turn:0},fast:{velocity:30,gear:4,gas:.65,brake:0,turn:0},left:{velocity:15,gear:3,gas:.3,brake:0,turn:-.75},right:{velocity:15,gear:3,gas:.3,brake:0,turn:.75},brake:{velocity:27,gear:4,gas:0,brake:.8,turn:0},skid:{velocity:21,gear:3,gas:.3,brake:0,turn:.65,slide:.75},driftleft:{velocity:17,gear:3,gas:.4,brake:0,turn:-.68,slide:.65}};
 function setup(spec){
  game.reset(false);game.d=scene;game.running=true;game.vel=spec.velocity;game.gear=spec.gear;game.steer=0;game.rev=Math.min(7300,1500+spec.velocity*170/spec.gear);game.yaw=0;game.brake=spec.brake;
  if(world){game.c.weatherElapsed=+(process.env.QA_ELAPSED||315);game.c.weather=ctx.qa.RallyWorldWeather.sample(game.c.weatherElapsed,{x:game.c.pose.x,z:game.c.pose.y,world:game.c.world});}
 }
 function input(spec){const turn=process.env.QA_AUTOPILOT==='1'?ctx.qa.rallyPreviewInput(game).turn:spec.turn;return {auto:false,gas:spec.gas,brake:spec.brake,turn,slide:spec.slide||0};}
 // Warm actual selected damage variant (to duplicate live startup behavior)
 // using exactly the same car and stage pose in both releases.
 const firstSpec=fixtureCases[selectedCases[0]];setup(firstSpec);
 if(world&&process.env.QA_WORLD_PREWARM==='1'&&renderer.prewarmWorld)await renderer.prewarmWorld(game.frame(aspect,'chase'),()=>{},()=>{});
 if(renderer.prewarmDamage){const f=game.frame(aspect,'chase'),warmDone=renderer.prewarmDamage(f);if(process.env.QA_PERF==='1'&&!warmDone){f.replayReset=true;for(let k=0;k<3;k++)renderer.paint(f);}}
 for(const scenario of selectedCases){
  const spec=fixtureCases[scenario];if(!spec)throw Error('unknown case '+scenario);
  setup(spec);
  for(let i=-warm;i<count;i++){
   const substeps=Math.round(120/fps);if(i>-warm)for(let j=0;j<substeps;j++){if(world)ctx.qa.RallyWorldWeather.advance(game,1/120);game.tick(1/120,input(spec));}
   if(game.done)throw Error('drive fixture finished unexpectedly '+scenario);
   const f=game.frame(aspect,view);if(i===-warm)f.replayReset=true;
   // Capture actual frame state; don't synthesize particles or override generated
   // camera/physics. Derive debug telemetry from real uniforms and statistics.
   const t0=performance.now(),index=commands.length;
   if(i>=0)commands.push(['qaDamageStart',i]);else commands.push(['qaDamageWarm',i]);
   const shown=renderer.paint(f);const cpu=performance.now()-t0;
   if(shown===false)throw Error('renderer not presented '+scenario+':'+i);
   if(i>=0){
    commands.push(['qaDamageEnd',i,false,scenario,selectedCases.indexOf(scenario)]);
    const calls=commands.slice(index);
    const uniforms={};
    for(const cmd of calls)if(cmd[0].startsWith('uniform')&&cmd[1]?.s&&/waterFlow|glassMotion|precip|rain|snow|airWeather|rwGlassCrack/i.test(cmd[1].s))uniforms[cmd[1].s]=cmd.slice(2);
    const stat=JSON.parse(JSON.stringify(renderer.stats));stats.push({scenario,i,t:game.t,d:game.d,lat:game.lat,yaw:game.yaw,vel:game.vel,side:game.side,slip:game.slip,steer:game.steer,pitch:game.pitch,roll:game.roll,gas:game.gas,brake:game.brake,hits:game.hits,frameEye:f.eye,cameraMatrix:f.view,worldMatrix:f.world,weather:f.weather?{rain:f.weather.rain,snow:f.weather.snow,wetness:f.weather.wetness,cover:f.weather.cover,elapsed:f.weather.elapsed,condition:f.weather.condition,wind:f.weather.wind}:null,frameMotion:{glass:f.glassMotion,body:f.vehicle?.waterAccel,air:f.airWeather||null},uniforms,stats:{width:stat.width,height:stat.height,renderScale:stat.renderScale,drops:stat.drops,air:stat.airWeather,world:stat.world?{tiles:stat.world.tiles,pending:stat.world.pending}:null},cpu});
    if(i===0||i===count-1||process.env.QA_MOVIE==='1'){const label=scenario+'-'+String(i).padStart(4,'0');commands.push(['qaDamageShot',label]);captures.push(label);}
   }
  }
 }
 fs.writeFileSync(out+'-weather-fixture.json',JSON.stringify({mode,seat,world,car:ctx.qa.RallyStage.sedan.id,stage:game.c.stage?.id||'fir-pass',fps,count,warm,weatherTime:process.env.QA_ELAPSED||null,stats,captures},null,2));
 console.log('WEATHER FIXTURE '+mode+' '+seat+' actual poses '+stats.length+' captures '+captures.length);
}

else if(process.env.RALLY_RENDER_BENCH){
 // Record contiguous *real* render poses. No geometry, shaders or passes mocked.
 // Use replay_stage.py to time native presentation separately from GL submission.
 const count=Number(process.env.RALLY_RENDER_BENCH);
 if(!Number.isInteger(count)||count<8||count>240)throw Error('8–240 render samples required');
 const seat=process.env.RALLY_SEAT==='chase'?'chase':process.env.RALLY_SEAT==='driver'?true:false;
 game.vel=22;game.gear=3;
 commands.push(['qaPerfStart',-1]);
 for(let i=0;i<count;i++){
  game.d=scene+22*i/60;game.t=1+i/60;game.rev=5100;
  renderer.paint(game.frame(aspect,seat));commands.push(['qaPerfEnd',i]);
 }
}else if(process.env.RALLY_WIPER_TRACE){
 const cases=JSON.parse(process.env.RALLY_WIPER_TRACE);
 for(const [label,time,view] of cases){
  game.t=time;game.rev=1300;game.vel=10;
  const f=game.frame(aspect,view==="driver"?true:false);
  renderer.paint(f);commands.push(["qaStageFrame",Math.round(time*100),label+"-"+view]);
 }
}else if(process.env.RALLY_ROADSIDE_TRACE==="1"){
 // Hit an actual Fir Pass red-and-white marker, then show its original and
 // tipped vertex positions from the same camera, all through Hs.paint.
 game.reset(false);game.d=432.00266;game.lat=-2.38804;game.vel=70/3.6;game.gear=3;
 const e=assets['earth.raw'],writes=[],r=game.frame(aspect,'chase'),earthBytes=e.byteLength;
 const vertexUpload=commands.findIndex(([op,target,data])=>op==='bufferData'&&target===gl.ARRAY_BUFFER&&data?.n===earthBytes);
 if(vertexUpload<1)throw Error('terrain VBO not located');const earthID=commands[vertexUpload-1][2]?.i;
 if(!earthID)throw Error('terrain VBO not bound');
 function exactly(out,t,ft){const before=commands.length;renderer.paint(out);commands.push(['qaStageFrame',t,ft]);
  let buffer;for(const [op,target,arg,size] of commands.slice(before)){if(op==='bindBuffer'&&target===gl.ARRAY_BUFFER)buffer=arg?.i;
   if(op==='bufferSubData'&&buffer===earthID)writes.push([t,arg,size.n]);}}
 exactly(r,0,'upright');
 for(let i=0;i<72;i++)game.tick(1/120,{auto:false});
 const g=game._propRun.events[0];if(!g)throw Error('no detector event');
 if(!Number.isFinite(g.up))throw Error('spring still occupied after the rear bumper cleared');
 const camera={...r,propRun:game._propRun,t:g.t+.035};exactly(camera,1,'bending');
 exactly({...camera,t:g.t+.12},2,'folded');exactly({...camera,t:g.up+.20},3,'springing');
 exactly({...camera,t:g.up+.70},4,'upright-again');exactly({...r,t:0},5,'rewind');
 exactly({...camera,t:g.t+.12},6,'folded-after-seek');exactly({...r,t:0},7,'rewind-from-folded');
 if(writes.length!==6||writes.some(([,at,size])=>at!==g.g.first*4||size!==g.g.length*4))throw Error('wrong active terrain writes '+JSON.stringify(writes));
 console.log('Live Hs.paint terrain VBO #'+earthID+' isolated writes:',writes);
}else if(process.env.RALLY_PREVIEW_TRACE==="1"){
 // Render the actual menu driving loop, at real contiguous simulation times.
 game.reset(true);
 const seats=process.env.RALLY_SEAT==="chase"?"chase":process.env.RALLY_SEAT==="behind"?false:true;
 let prior=0;
 for(const at of [0,2,4,6,8,12,16,19]){
  const ticks=Math.round((at-prior)*120);
  for(let j=0;j<ticks;j++)game.tick(1/120,{});
  renderer.paint(game.frame(aspect,seats));
  commands.push(["qaStageFrame",at*100, "preview"]);
  prior=at;
 }
}else if(process.env.RALLY_INTERIOR_TRACE==="1"){
 // Same-position native render: neutral and opposing bounded extreme
 // settings for both cabin seats. No added projection/shader mock.
 for(const view of ["driver","behind"]){
  const limits=view==="driver"?{yaw:.31,pitch:[-.14,.15],distance:[.85,1.15],offset:.072}:{yaw:.35,pitch:[-.15,.17],distance:[.80,1.20],offset:.090};
  for(const [label,tune] of [["neutral",{yaw:0,pitch:0,distance:1,offset:0}],["left-down-back",{yaw:-limits.yaw,pitch:limits.pitch[0],distance:limits.distance[1],offset:-limits.offset}],["right-up-forward",{yaw:limits.yaw,pitch:limits.pitch[1],distance:limits.distance[0],offset:limits.offset}]]){
   game.interiorSettings={[view]:tune};renderer.paint(game.frame(aspect,view==="driver"));
   commands.push(["qaStageFrame",scene,view+"-"+label]);
  }
 }
}else if(process.env.RALLY_CINEMATIC_TRACE){
 // Use a real simulated run and a sampled tape, with the same camera
 // time/sample contract as the application's replay controller.
 game.reset(false);game.d=scene;const matrix=process.env.RALLY_CINEMA_MATRIX==='1';
 game.vel=matrix?17:18;game.gear=3;
 const course=assets["course.json"],data=[],keys=["d","lat","vel","side","yaw","air","airborne","airTrim","heave","crossfall","grade","roll","pitch","rough","steer","roadWheelAngle","frontSpin","rearSpin","rearLock","slip","brake","t","gear","rev","gas","off","crash","burnSpeed","limiting","landingShake","bump","skid","clock"];
 const capture=()=>Object.fromEntries(keys.map(k=>[k,game[k]]));
 for(let i=0;i<=120*31;i++){
  if(i%(matrix?4:12)===0)data.push(capture());
  const here=ctx.qa.ie(course,game.d),next=ctx.qa.ie(course,game.d+7+Math.abs(game.vel)*.5),alpha=here[3]+game.yaw;
  const dx=next[0]-here[0]-Math.cos(here[3])*game.lat,dy=next[1]-here[1]+Math.sin(here[3])*game.lat;
  const turn=Math.max(-1,Math.min(1,Math.atan(4.9*(dx*Math.cos(alpha)-dy*Math.sin(alpha))/Math.max(8,dx*dx+dy*dy))/(.465/(1+.0047*game.vel*game.vel))));
  const accel=(matrix?19:18)-game.vel;game.tick(1/120,{auto:true,turn:matrix?Math.abs(turn)>.40?Math.sign(turn):turn:turn,gas:Math.max(0,Math.min(1,accel*.7)),brake:Math.max(0,Math.min(1,-accel*.5))});
 }
 const tape={duration:31,sample(t){return data[Math.max(0,Math.min(data.length-1,Math.round(t*(matrix?30:10))))]}};
 const picks=[2.3,6.5,10.3,14.2,19.1,24.1,28.4];if(process.env.RALLY_CINEMA_TIME)picks.splice(0,picks.length,...process.env.RALLY_CINEMA_TIME.split(",").map(Number));
 for(const tm of picks){
  Object.assign(game,tape.sample(tm));game.replayTime=tm;game.replayDuration=tape.duration;game.replayTimeline=tape;
  const f=game.frame(aspect,"cinematic");console.log(tm,f.cinematicShot,f.cinematicTripod,f.eye.slice(0,3),game.d);
  renderer.paint(f);commands.push(["qaStageFrame",Math.round(tm*100),f.cinematicShot]);
 }
}else if(process.env.RALLY_PROBE_TRACE){
 // Through actual production drive state: inspect successive atlas publications
 // and ensure a camera change resumes a complete probe instead of stale faces.
 game.reset(false);game.d=scene;game.vel=15;game.gear=3;
 for(let i=0;i<15;i++){
  game.tick(1/60,{gas:.30,turn:0});
  renderer.paint(game.frame(aspect,"chase"));
  commands.push(["qaStageFrame",i,"probe"]);
 }
 game.tick(1/60,{gas:.25});renderer.paint(game.frame(aspect,false));commands.push(["qaStageFrame",15,"cockpit"]);
 game.tick(1/60,{gas:.25});renderer.paint(game.frame(aspect,"chase"));commands.push(["qaStageFrame",16,"return"]);
}else if(process.env.RALLY_HAIRPIN_TRACE){
 const trace=JSON.parse(fs.readFileSync(process.env.RALLY_HAIRPIN_TRACE,'utf8'));
 if(selected!==trace.stage)throw Error("Trace stage mismatch");
 game.reset(false);game.d=1488;game.vel=55/3.6;game.gear=3;
 const take=new Set([0,47,65,127,177,240,359,539]);
 for(let i=0;i<trace.frames.length;i++){
   const q=trace.frames[i];game.tick(1/trace.hz,{...q.controls,auto:true});
   if(Math.abs(game.d-q.state.d)>1e-8 || Math.abs(game.yaw-q.state.yaw)>1e-8)throw Error("Physics trace mismatch at "+i);
   if(take.has(i)||process.env.RALLY_SPRAY_TRACE&&i%6===0){renderer.paint(game.frame(aspect,"chase"));if(take.has(i))commands.push(["qaStageFrame",i,q.phase]);}
 }
 if(game.hits!==0)throw Error("hairpin contact");
 }else if(process.env.RALLY_V34_SPRAY_JUMP){
 game.reset(false);game.d=scene;game.vel=28;game.gear=4;
 const course=assets["course.json"],qa=ctx.qa;let airborne=false,landed=false,landTick=null;
 for(let i=0;i<300;i++){
  const tr=qa.ie(course,game.d),next=qa.ie(course,game.d+9),h=tr[3]+game.yaw,dx=next[0]-tr[0]-Math.cos(tr[3])*game.lat,dy=next[1]-tr[1]+Math.sin(tr[3])*game.lat;
  const turn=Math.max(-1,Math.min(1,Math.atan(4.9*(dx*Math.cos(h)-dy*Math.sin(h))/Math.max(8,dx*dx+dy*dy))/(.465/(1+.0047*game.vel*game.vel))));
  game.tick(1/120,{gas:.30,turn,auto:true});
  if(game.airborne&&!airborne){airborne=true;renderer.paint(game.frame(aspect,"chase"));commands.push(["qaStageFrame",i,"takeoff"]);}
  else if(!game.airborne&&airborne&&!landed){landed=true;landTick=i;renderer.paint(game.frame(aspect,"chase"));commands.push(["qaStageFrame",i,"landing"]);}
  else if(i%8===0){renderer.paint(game.frame(aspect,"chase"));if(i===64)commands.push(["qaStageFrame",i,"airborne"]);if(landed&&i-landTick>=24&&i-landTick<32)commands.push(["qaStageFrame",i,"grounded"]);}
 }
 if(!airborne||!landed||game.hits)throw Error("Fixture no longer drives cleanly over the real Fafe jump");
}else if(process.env.RALLY_SPRAY_TRACE){
 // Real production simulation and draw stream, at 20 visual samples per second.
 // Start at a selected real route station, not a flat test fixture.
 game.reset(false);game.d=scene;game.vel=50/3.6;game.gear=3;
 const route=assets["course.json"],qa=ctx.qa;
 for(let i=0;i<168;i++){
  const t=i/120,cmd=t<.35?{gas:.45,turn:0}:t<.93?{turn:.78,slide:1}:{turn:-.6,gas:.38};
  game.tick(1/120,{...cmd,auto:true});
  if(i%6===0||[48,110,150].includes(i)){renderer.paint(game.frame(aspect,"chase"));if([0,48,110,150].includes(i))commands.push(["qaStageFrame",i,t<.35?"rolling":t<.93?"drift":"recovery"]);}
 }
}else if(sweep){
 const len=assets['course.json'].length,step=Number(process.env.RALLY_SWEEP_STEP||150);
 for(let d=0;d<=len;d+=step){
  game.reset(false);game.d=d;game.t=d/20+1;game.vel=15;game.yaw=0;renderer.paint(game.frame(aspect,process.env.RALLY_SEAT==="chase"?"chase":process.env.RALLY_SEAT==="driver"?true:false));commands.push(['qaStageFrame',d,'ahead']);
  // At every fourth station, inspect the other side of the scenery as well.
  if(d%(step*4)===0){game.yaw=1.15;renderer.paint(game.frame(aspect,process.env.RALLY_SEAT==="chase"?"chase":process.env.RALLY_SEAT==="driver"?true:false));commands.push(['qaStageFrame',d,'turn']);}
 }
 game.reset(false);game.d=len-1;game.t=len/20+1;renderer.paint(game.frame(aspect,process.env.RALLY_SEAT==="chase"?"chase":process.env.RALLY_SEAT==="driver"?true:false));commands.push(['qaStageFrame',len-1,'finish']);
}else if(process.env.RALLY_HEADLAMP_VERIFY==="1"){
 // Replay the actual renderer from a FIXED camera, not a camera-local
 // fake cone. The second sampling series orbits the camera with the vehicle
 // fixed and verifies its lamp uniform is still chassis-anchored.
 if(selected!=="turini-entrevaux")throw Error("Select the night stage");
 const neutral=game.frame(aspect,"chase");
 for(const [n,mode,yaw] of [[0,"bodyLeft",-.48],[1,"straight",0],[2,"bodyRight",.48],[3,"cameraOnly",0]]){
  game.yaw=yaw;game.chaseSettings=n===3?{yaw:.43,pitch:.01,distance:1.05,offset:0}:{};
  const f=game.frame(aspect,"chase");
  if(n!==3)for(const k of ["world","view","inv","eye"]){f[k]=neutral[k];}
  const from=commands.length;renderer.paint(f);commands.push(["qaStageFrame",n,mode]);
  // The time-sliced reflection probe deliberately completes six faces
  // from an immutable historical pose. Inspect each program's most recent
  // binding, after the foreground scene restores the live frame.
  const find=name=>[...new Map(commands.slice(from).filter(x=>x[0]==="uniform4f"&&x[1].s===name)
    .map(x=>[x[1].loc,x.slice(2,5)])).values()];
  const aims=find("stageAim"),origins=find("beamOrigin");
  if(!aims.length||!origins.length)throw Error("Lamp uniforms weren't bound");
  const chassis=f.chassis,angle=[chassis[4],chassis[5],chassis[6]],
   origin=[chassis[12]+1.63*angle[0],chassis[13]+1.63*angle[1],chassis[14]-.565+1.63*angle[2]];
  const near=(a,b)=>a.every((x,i)=>Math.abs(x-b[i])<.0001);
  if(!aims.every(a=>near(a,angle))||!origins.every(a=>near(a,origin)))throw Error("Lamp moved with the camera");
  console.log(mode,JSON.stringify({aim:angle,origin}));
 }
}else renderer.paint(frame);
for(const w of weatherWorkers)w.terminate();fs.closeSync(fd);fs.writeFileSync(out+'.json',JSON.stringify({commands,width:canvas.width,height:canvas.height,eye:frame.eye,d:scene,probeOrigin:frame.probeOrigin||null,car:ctx.qa.RallyStage.sedan.id,stage:assets["course.json"].stage?.id||"fir-pass",aspect,stats:renderer.stats}));
console.log(commands.length,'actual draw/state commands;',Math.ceil(written/1024/1024),'MiB buffers;',canvas.width,canvas.height);

})().catch(e=>{console.error(e);process.exitCode=1;});

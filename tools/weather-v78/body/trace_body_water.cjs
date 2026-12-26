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
Object.assign(constants,{TEXTURE_3D:0x806f,TEXTURE_2D_ARRAY:0x8c1a,RG:0x8227,RG8:0x822b,TEXTURE_WRAP_R:0x8072,CULL_FACE:0x0b44,UNSIGNED_SHORT:0x1403});const commands=[],fd=fs.openSync(out+'.bin','w');let written=0,id=0;const obj=(kind)=>({i:++id,k:kind});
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
const ctx={console,TextDecoder,URLSearchParams,performance,atob:b=>Buffer.from(b,"base64").toString("binary"),location:{search:"?qa=1&damage=surface&car="+(process.env.RALLY_CAR||"works")},matchMedia:()=>({matches:touch}),innerWidth:width,innerHeight:height,devicePixelRatio:1,addEventListener(){},document:{createElement:()=>({getContext:()=>dummy2d})}};
vm.createContext(ctx);vm.runInContext('let _r=12345;Math.random=()=>((_r=(Math.imul(_r,1664525)+1013904223)>>>0)/4294967296);',ctx);let cut=src.indexOf('var Cn=');if(cut==-1)throw Error('Renderer boundary changed.');
vm.runInContext(src.slice(0,cut)+';globalThis.qa={Hs,Sn,Ri,RallyStage,ie,cockpitVariants,parseCockpitVariant};})();',ctx);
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
const canvas={getContext:()=>gl},renderer=ctx.qa.Hs(canvas,assets);if(process.env.RALLY_MSAA_PROFILE==="4"&&renderer.observe)for(let k=0;k<210;k++)renderer.observe(16.66);if(process.env.RALLY_RENDER_SCALE)renderer.scale(Number(process.env.RALLY_RENDER_SCALE));const frame=game.frame(aspect,process.env.RALLY_SEAT==="chase"?"chase":process.env.RALLY_SEAT==="driver"?true:false);
if(process.env.RALLY_BODY_WATER_TRACE){
 const table=[['parked',0,0,0,0],['airflow',32,0,0,0],['brake',6,0,.034,0],['side-slip',19,5,0,.27]];
 const views=(process.env.WATER_VIEWS||'roof,chase').split(','),orig=fs.readFileSync(srcPath,'utf8').includes('V78: surface flow');
 const diagnostics=[];
 game.chaseSettings={distance:.78,pitch:.09,yaw:.25,offset:0};
 for(const [label,vel,side,pitch,slip] of table){
  game.d=scene;game.vel=vel;game.side=side;game.pitch=pitch;game.slip=slip;game.t=14.8;game.gear=vel>1?3:1;game.brake=label==='brake'?.8:0;
  for(const view of views){
   const from=commands.length;
   const f=game.frame(aspect,view);renderer.paint(f);commands.push(['qaStageFrame',table.findIndex(r=>r[0]===label),label+'-'+view]);
   const flow=commands.slice(from).filter(x=>x[0]==='uniform4f'&&x[1]?.s==='bodyWaterFlow').map(x=>x.slice(2));
   if(orig&&(!flow.length||flow.some(a=>Math.abs(Math.hypot(...a.slice(0,3))-1)>1e-6||!(a[3]>=.035&&a[3]<=.24))))throw Error('Invalid water flow '+JSON.stringify(flow));
   diagnostics.push({label,view,vel,side,pitch,slip,flow:flow.at(-1)||null,draws:commands.slice(from).filter(x=>x[0].startsWith('draw')).length});
  }
 }
 fs.writeFileSync(out+'-flow.json',JSON.stringify(diagnostics,null,2));console.log(JSON.stringify(diagnostics));
}else if(process.env.RALLY_DAMAGE_BENCH){
 const variant=process.env.RALLY_DAMAGE_BENCH; // off, clean, active, contact-off, contact
 const damage=ctx.RallyDamagePrototype||null,qaRendering=ctx.RallyDamageRenderQA||null;
 if(!['off','clean','active','contact-off','contact'].includes(variant))throw Error('invalid variant');
 const mode=(variant==='off'||variant==='contact-off')?'off':(process.env.DAMAGE_FULL==='1'?'full':'surface');
 if(mode!=='off'&&!damage)throw Error('damage candidate module is not installed');
 if(damage)damage.setMode(mode);
 const count=+(process.env.DAMAGE_FRAMES||160),warm=+(process.env.DAMAGE_WARM||20),seat=process.env.DAMAGE_SEAT||'chase';
 const view=seat==='driver'?true:seat==='behind'?false:seat, c=game.c, ie=ctx.qa.ie;
 const phys=['d','lat','yaw','slip','vel','side','steer','airborne','air','airTime','airTrim','airV','airWorld','heave','shift','gear','rev','hits','clock','pitch','roll','rearLock','roadWheelAngle','t','crash','running','done'];
 const snapshot=()=>Object.fromEntries(phys.map(k=>[k,game[k]??null]));
 function contactState(){const s=damage?.state(game);if(!s)return null;return Object.fromEntries(['front','rear','left','right','roof','fl','fr','rl','rr','total','glass','sequence','events','wrecked','failure','failureStatus','detachedMask','hardWreck','catastrophicZone','catastrophicSeverity','criticalImpact'].map(k=>[k,k==='events'?s[k]?.length??null:s[k]]));}
 function fixture(){
  // Same actual segmented concrete collision fixture used in tools/test_side_barriers.cjs.
  let d=972.847,lat=ie(c,d)[5]+1.2,p=ie(c,d),px=p[0]+Math.cos(p[3])*lat,pz=p[1]-Math.sin(p[3])*lat,best=null;
  if(!c.roadside)throw Error('Real roadside collision geometry unavailable');
  for(const o of c.roadside.shapes){if(o.kind!=='block')continue;const b=o.b,x=(b[0]+b[1])*.5,z=(b[2]+b[3])*.5,v=Math.hypot(px-x,pz-z);if(!best||v<best.v)best={x,z,v};}
  if(!best)throw Error('No Panzerplatte concrete block (use stage panzerplatte)');
  for(let j=0;j<6;j++){const p=ie(c,d);d+=Math.max(-2,Math.min(2,Math.sin(p[3])*(best.x-p[0])+Math.cos(p[3])*(best.z-p[1])));}
  p=ie(c,d);lat=(best.x-p[0])*Math.cos(p[3])-(best.z-p[1])*Math.sin(p[3]);return {d,lat};
 }
 const target=fixture();
 function setupHit(){game.reset(false);game.running=true;game.d=target.d;game.lat=0;game.yaw=Math.sign(target.lat)*Math.PI/2;game.vel=Number(process.env.DAMAGE_HIT_KMH||110)/3.6;game.gear=3;}
 function setupNormal(){
  game.reset(false);game.running=true;game.d=scene;game.t=1;game.vel=22;game.gear=3;game.rev=5100;
 }
 function tickHit(){game.tick(1/120,{auto:false,gas:0,brake:0,turn:0,slide:0});}
 const readDamage=()=>contactState()?.total||0;
 const impacts=[],ticks=[],reports=[],solverByMode={off:{ticks:[],impacts:[]},surface:{ticks:[],impacts:[]},full:{ticks:[],impacts:[]}};
 // Actual-contact physics run before render. This also repeatedly evaluates mode overhead without instrumenting the graphics driver.
 for(let rep=0;rep<(process.env.DAMAGE_SMOKE?24:180);rep++){
  const testMode=process.env.DAMAGE_SOLVER_AB&&damage?(rep%2?'full':'off'):mode;if(damage)damage.setMode(testMode);setupHit();let previous=game.hits,seq=contactState()?.sequence??0,t0=performance.now();
  for(let i=0;i<60;i++){
   const start=performance.now();tickHit();const ms=performance.now()-start,seq0=contactState()?.sequence??0,isHit=previous!==game.hits||seq0!==seq;
   if(rep>=20){ticks.push(ms);solverByMode[testMode].ticks.push(ms);if(isHit){impacts.push(ms);solverByMode[testMode].impacts.push(ms);}}
   previous=game.hits;seq=seq0;
   if(rep===(process.env.DAMAGE_SMOKE?23:177))reports.push({step:i,physics:snapshot(),damage:contactState()});if(game.done&&testMode==='full'&&process.env.DAMAGE_SOLVER_AB)break;
  }
 }
 if(damage)damage.setMode(mode);
 if(!game.hits||!reports.some(x=>x.physics.hits>0))throw Error('Real concrete contact fixture did not hit');
 if(mode!=='off'&&!readDamage())throw Error('Actual Surface contact did not cause damage: '+JSON.stringify(contactState()));
 // Record warmup plus subsequent 60 Hz frames. For the active cosmetic-only run
 // use genuinely collision-derived state and a fixed matched path.
 const blockNames=process.env.DAMAGE_CONTACT_ABBA?['contact-off','contact','contact','contact-off','contact','contact-off','contact-off','contact']:process.env.DAMAGE_ABBA?['off','active','active','off','active','off','off','active']:process.env.DAMAGE_AB?['off','active']:[variant];const meta=[],blockStates=[];
 for(const [block,trial] of blockNames.entries()){
 if(damage)damage.setMode(trial==='off'||trial==='contact-off'?'off':(process.env.DAMAGE_FULL==='1'?'full':'surface'));
 setupNormal();
 const baselinePose={...game}; // copy intact chassis fields, not another run or any damage fields
 if(trial==='active'){
  setupHit();for(let i=0;i<60;i++)tickHit();
  if(!readDamage())throw Error('No damaged state to render');
  const safe=Object.keys(baselinePose).filter(k=>!(/damage|contact|episode/i.test(k)));
  for(const k of safe){game[k]=baselinePose[k];}
  if(!readDamage())throw Error('Damage state unexpectedly reset while positioning camera');
 }
 if(process.env.DAMAGE_ORBIT)game.chaseSettings={yaw:Number(process.env.DAMAGE_ORBIT),distance:Number(process.env.DAMAGE_CAM_DISTANCE||1),pitch:.01,offset:0};
 if(process.env.DAMAGE_CAR_YAW)game.yaw=Number(process.env.DAMAGE_CAR_YAW);
 const contact=trial==='contact'||trial==='contact-off';
 if(contact)setupHit();
 const initState=contactState();blockStates.push({block,trial,state:initState});
 let phase=0,prev=game.hits;
 for(let i=-warm;i<count;i++){
  let impact=false,tickMs=0;
  if(contact){
   if(phase%Number(process.env.DAMAGE_CONTACT_PERIOD||65)===0){setupHit();prev=game.hits;}
   const before=performance.now(),p=readDamage();
   tickHit();tickHit();tickMs=performance.now()-before;
   impact=game.hits!==prev||readDamage()!==p;prev=game.hits;phase++;
  }else{
   // Explicit matched path for rendering cost. Normal chassis fields and
   // camera drive the production frame() unchanged. No impacts are fabricated.
   game.d=scene+22*(i+warm)/60;game.t=1+(i+warm)/60;
  }
  const before=commands.length,fStart=performance.now(),f=game.frame(aspect,view),frameMs=performance.now()-fStart;
  if(i>=0)commands.push(['qaDamageStart',i]);
  else commands.push(['qaDamageWarm',i]);
  const start=performance.now();const shown=renderer.paint(f);const genMs=performance.now()-start;
  if(shown===false)throw Error('not presented '+i);
  if(i>=0){
   commands.push(['qaDamageEnd',i,impact,trial,block]);
   meta.push({i,trial,block,impact,tickMs,frameMs,genMs,draws:commands.slice(before).filter(c=>c[0].startsWith('draw')).length,eye:f.eye,damage:contactState(),pose:snapshot()});
   if(i===0||i===count-1||impact&&meta.filter(x=>x.impact).length===1)commands.push(['qaDamageShot',block+'-'+trial+'-'+i]);
  }
 }
 }
 fs.writeFileSync(out+'-fixture.json',JSON.stringify({variant,mode,seat,target,initState:blockStates[0].state,blockStates,summary:meta.slice(-1)[0],frames:meta,realCollision:reports,solver:{ticksMs:ticks,impactTicksMs:impacts,byMode:solverByMode},renderStats:qaRendering?.stats??null},null,2));
 console.log('DAMAGE FIXTURE',variant,mode,JSON.stringify(blockStates),'contact tick samples',impacts.length,JSON.stringify(contactState()));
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
fs.closeSync(fd);fs.writeFileSync(out+'.json',JSON.stringify({commands,width:canvas.width,height:canvas.height,eye:frame.eye,d:scene,probeOrigin:frame.probeOrigin||null,car:ctx.qa.RallyStage.sedan.id,stage:assets["course.json"].stage?.id||"fir-pass",aspect,stats:renderer.stats}));
console.log(commands.length,'actual draw/state commands;',Math.ceil(written/1024/1024),'MiB buffers;',canvas.width,canvas.height);

})().catch(e=>{console.error(e);process.exitCode=1;});

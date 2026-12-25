/* Offline rendering QA: record the released renderer's real GLES-compatible draw
   stream in Node. No website, no browser emulation, and no fake scene geometry.
   replay_stage.py executes the stream in a native EGL pbuffer. */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),zlib=require('zlib');
const scene=Number(process.argv[2]||0),out=process.argv[3]||'/tmp/rally-frame';
const srcPath=process.argv[4]||'dist/rally.js';let src=fs.readFileSync(srcPath,'utf8');src=src.replace('budget=planSourceBudget(specs,budget,{small:opts.small,now,headroom:sourceHeadroom});','budget=planSourceBudget(specs,budget,{small:opts.small,now,headroom:sourceHeadroom});globalThis.QA_BUDGET={budget,specs,sourceHeadroom,sourceEMA};');
const words='ACTIVE_UNIFORMS 8B86 ARRAY_BUFFER 8892 CLAMP_TO_EDGE 812F COLOR_ATTACHMENT0 8CE0 COLOR_BUFFER_BIT 4000 COMPILE_STATUS 8B81 DEPTH_ATTACHMENT 8D00 DEPTH_BUFFER_BIT 0100 DEPTH_COMPONENT24 81A6 DEPTH_TEST 0B71 DYNAMIC_DRAW 88E8 ELEMENT_ARRAY_BUFFER 8893 FLOAT 1406 FRAGMENT_SHADER 8B30 FRAMEBUFFER 8D40 FRAMEBUFFER_COMPLETE 8CD5 LINEAR 2601 LINEAR_MIPMAP_LINEAR 2703 LINK_STATUS 8B82 MAX_TEXTURE_SIZE 0D33 RENDERBUFFER 8D41 REPEAT 2901 RGBA 1908 RGBA8 8058 RGBA16F 881A HALF_FLOAT 140B SCISSOR_TEST 0C11 STATIC_DRAW 88E4 TEXTURE0 84C0 TEXTURE_2D 0DE1 TEXTURE_MAG_FILTER 2800 TEXTURE_MIN_FILTER 2801 TEXTURE_WRAP_S 2802 TEXTURE_WRAP_T 2803 TRIANGLES 0004 TRIANGLE_STRIP 0005 UNSIGNED_BYTE 1401 UNSIGNED_INT 1405 VERTEX_SHADER 8B31'.split(' ');
const constants={};for(let i=0;i<words.length;i+=2)constants[words[i]]=parseInt(words[i+1],16);
Object.assign(constants,{DEPTH_COMPONENT:0x1902,TEXTURE_COMPARE_MODE:0x884c,COMPARE_REF_TO_TEXTURE:0x884e,TEXTURE_COMPARE_FUNC:0x884d,LEQUAL:0x203,LESS:0x201,
 CULL_FACE:0x0b44,ZERO:0,READ_FRAMEBUFFER:0x8ca8,DRAW_FRAMEBUFFER:0x8ca9,SAMPLES:0x80a9,NONE:0,BLEND:0x0be2,SRC_ALPHA:0x0302,ONE_MINUS_SRC_ALPHA:0x0303,SHORT:0x1402,NEAREST:0x2600});
const commands=[],fd=fs.openSync(out+'.bin','w');let written=0,id=0;const obj=(kind)=>({i:++id,k:kind});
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
  if(k==='linkProgram'){const uniforms=new Set();for(const sh of a[0].sh){for(const m of sh.src.matchAll(/\buniform\s+(?:highp\s+|mediump\s+|lowp\s+)?\w+\s+([\w\s,\[\]\d]+);/g))for(let n of m[1].split(','))uniforms.add(n.trim().replace(/\[\d+\]$/,"[0]"));}a[0].names=Array.from(uniforms);}
  if(k==='getUniformLocation')return {loc:a[0].i,s:a[1]};
  if(k==='bufferData'&&typeof a[1]!=='number')a[1]=bin(a[1]);
  if(k==='bufferSubData'){const v=a[2];a[2]=bin(a.length>=5?v.subarray(a[3],a[3]+a[4]):v);a.length=3;}
  if(k==='texImage2D'&&a.length===6)a[5]=a[5].file?{image:a[5].file}:{image:'dash',draws:dashDraws.slice()};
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
const ctx={console,TextDecoder,setTimeout,clearTimeout,performance,URLSearchParams,GraphicsSettings:{level:()=>+(process.env.QA_LEVEL||2)},location:{search:"?mode=world&x="+(process.env.WORLD_X||0)+"&z="+(process.env.WORLD_Z||0)+"&car="+(process.env.RALLY_CAR||"works")+(process.env.QA_GRAPHICS?"&graphics="+process.env.QA_GRAPHICS:"")+(process.env.QA_FIXED==="1"?"&perfFixed=1":"")},matchMedia:()=>({matches:touch}),innerWidth:width,innerHeight:height,devicePixelRatio:1,addEventListener(){},document:{createElement:()=>({getContext:()=>dummy2d})}};
vm.createContext(ctx);let cut=src.indexOf('var Cn=');if(cut==-1)throw Error('Renderer boundary changed.');
vm.runInContext(src.slice(0,cut)+';globalThis.qa={C,O,Hs,Sn,Ri,RallyStage,ie,cockpitVariants,parseCockpitVariant,RallyWorld,RallyWorldAssets,RallyWorldWeather};})();',ctx);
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
Object.assign(assets,{"course.json":ctx.qa.RallyWorld.createCourse(),"ranges.json":[],"grove.json":Array(19).fill(0),"earth.raw":new ArrayBuffer(0),"grove.raw":new ArrayBuffer(0),worldTraffic:{}});
for(const id of ['bmw','ferrari']){const meta=JSON.parse(fs.readFileSync(base+'world-traffic/'+id+'.json'));const pack=m=>{const b=zlib.gunzipSync(fs.readFileSync(base+m.file));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};assets.worldTraffic[id]={meta,bytes:pack(meta.npc||meta),far:meta.npcFar?pack(meta.npcFar):null,close:meta.npcClose&&!(touch&&id==='bmw')?pack(meta.npcClose):null};}
Object.defineProperty(assets.worldTraffic,'atlas',{value:{file:"world-traffic/npc-optics-atlas-710ecc26b373.png",close(){}},enumerable:false});
const wm=JSON.parse(fs.readFileSync(base+"openworld/world-assets.json")),wb=zlib.gunzipSync(fs.readFileSync(base+"openworld/"+wm.pack));assets["world.assets"]=ctx.qa.RallyWorldAssets.parse(new Uint8Array(wb));
if(ctx.qa.RallyStage?.sedan){
 for(const file of Object.values(ctx.qa.RallyStage.maps(assets['course.json'].stage)))assets[file]={file,close(){}};
 const paint=ctx.qa.RallyStage.sedan.paint;if(paint)assets[paint]={file:paint,close(){}};
 const f=ctx.qa.RallyStage.sedan.file,b=zlib.gunzipSync(fs.readFileSync(base+f));
 assets[f]=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
}
const cabinId=process.env.RALLY_CAR||"works",variant=ctx.qa.cockpitVariants[cabinId];
if(variant){const buf=zlib.gunzipSync(fs.readFileSync(base+variant.file));assets["cabin.variant"]=ctx.qa.parseCockpitVariant(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),cabinId);}
const game=new ctx.qa.Sn(assets['course.json']);game.reset(false);game.d=scene;if(process.env.WORLD_HEADING!==undefined)game.c.pose.heading=Number(process.env.WORLD_HEADING);game.yaw=Number(process.env.RALLY_YAW||0);game.steer=Number(process.env.RALLY_STEER||.08);game.t=1;game.clock=Number(process.env.RALLY_CLOCK||0);game.vel=Number(process.env.RALLY_SPEED||10);game.brake=Math.max(0,Math.min(1,Number(process.env.RALLY_BRAKE||0)));
if(process.env.RALLY_PADDLE_SIDE){game.dir=Math.sign(Number(process.env.RALLY_PADDLE_SIDE));game.shift=Math.asin(Math.max(0,Math.min(1,Number(process.env.RALLY_PADDLE_PRESS||1))))*.182/Math.PI;}
if(process.env.RALLY_CHASE_SETTINGS)game.chaseSettings=JSON.parse(process.env.RALLY_CHASE_SETTINGS);
if(process.env.RALLY_INTERIOR_SETTINGS)game.interiorSettings=JSON.parse(process.env.RALLY_INTERIOR_SETTINGS);
if(process.env.WORLD_TEST_TRAFFIC==='1'){const w=game.c.world,p=game.c.pose,r=w.nearestRoad(p.x,p.y,10);if(!r||r.distance>r.width*.5)throw Error('test spawn not on road');const seg=w.querySegments(p.x-12,p.y-12,p.x+12,p.y+12).filter(x=>x.edge===r.edge).sort((a,b)=>Math.hypot(a.a.x-p.x,a.a.z-p.y)-Math.hypot(b.a.x-p.x,b.a.z-p.y))[0];const station=seg.a.distance+Math.max(0,Math.min(1,((p.x-seg.a.x)*seg.dx+(p.y-seg.a.z)*seg.dz)/seg.len2))*(seg.b.distance-seg.a.distance);const dir=Math.cos(game.c.pose.heading-r.heading)>0?1:-1;const tr=ctx.RallyWorldTraffic.active(w);for(const [delta,k,d] of [[15,'bmw',-dir],[95,'ferrari',dir]]){const q=station+dir*delta;if(q>8&&q<r.edge.length-8)tr.add(r.edge,q,d,k)}console.log('Native QA fixture active traffic',tr.cars().length,'vehicles on existing lanes');}
if(process.env.QA_LOW_TEXTURES==="1"){
 const ledger=JSON.parse(fs.readFileSync(base+"low-v69/texture-tier-manifest.json"));
 const map=new Map(ledger.maps.map(m=>[m.source,m.file]));let count=0;
 for(const v of Object.values(assets))if(v&&typeof v==="object"&&typeof v.file==="string"&&map.has(v.file)){v.file=map.get(v.file);count++;}
 console.log("Low actual image references",count);
}
const canvas={getContext:()=>gl},renderer=ctx.qa.Hs(canvas,assets);if(process.env.RALLY_MSAA_PROFILE==="4"&&renderer.observe)for(let k=0;k<210;k++)renderer.observe(16.66);if(process.env.RALLY_RENDER_SCALE)renderer.scale(Number(process.env.RALLY_RENDER_SCALE));const frame=game.frame(aspect,process.env.RALLY_SEAT==="roof"?"roof":process.env.RALLY_SEAT==="chase"?"chase":process.env.RALLY_SEAT==="driver"?true:false);
(async function proof(){
if(process.env.MOBILE_WORLD_TRACE==="1"){
 const count=+(process.env.QA_COUNT||12),warm=+(process.env.QA_WARM||4), velocity=+(process.env.QA_V||8),dt=1/30;
 const pt={...game.c.pose},yaw=Number.isFinite(+process.env.QA_ANGLE)?+process.env.QA_ANGLE:pt.heading;
 if(!renderer.prewarmWorld)throw Error('production world prewarm hook missing');
 const bf=game.frame(aspect,"roof");await renderer.prewarmWorld(bf,()=>{});
 if(process.env.QA_SLOW_FRAMES)for(let i=0;i<Number(process.env.QA_SLOW_FRAMES);i++)renderer.observe(298.4);
 const cam="roof"; const summary=[],assetsSeen=Object.values(ctx.qa.RallyStage.maps(assets['course.json'].stage));
 if(!assetsSeen.includes('openworld/world-surfaces-cc0-v66.webp'))throw Error('Missing exact world material');
 console.log("POSE",JSON.stringify({start:pt,initialEye:bf.eye,car:ctx.qa.RallyStage.sedan.id,assetsSeen}));
 for(let i=-warm;i<count;i++){
  const t=Math.max(0,i)*dt;
  game.c.pose={x:pt.x+Math.sin(yaw)*t*velocity,y:pt.y+Math.cos(yaw)*t*velocity,heading:yaw};
  game.vel=velocity;game.gear=3;game.t=1+(i+warm)*dt;game.rev=4600;
  const f=game.frame(aspect,cam),from=commands.length,p=performance.now();
  if(i>=0)commands.push(['qaPerfStart',i]);
  renderer.paint(f);
  if(i>=0){
   commands.push(['qaPerfEnd',i]);
   const report={i,pose:{...game.c.pose},eye:f.eye,ms:performance.now()-p,cmds:commands.length-from,stats:JSON.parse(JSON.stringify(renderer.stats))};
   summary.push(report);if(i===0||i===count-1)console.log("FRAME",JSON.stringify(report));
  }
 }
 fs.writeFileSync(out+'-cpu.json',JSON.stringify(summary,null,2));
} else if(process.env.BMW_MOVING_QA==="1"){
 const tr=ctx.RallyWorldTraffic.active(game.c.world),car=tr.cars().find(c=>c.kind==="bmw");if(!car)throw Error("No actual BMW");car.tint=[.86,.86,.86];
 const C=ctx.qa.C,O=ctx.qa.O,base=ctx.WorldRender.driveHeight(game.c.world,car.x,car.z)+.023,localTarget=[0,-.11969348,.6418087];
 function worldP(a){const [x,y,z]=a,cp=Math.cos(car.pitch),sp=Math.sin(car.pitch),yp=cp*y-sp*z,zp=sp*y+cp*z,c=Math.cos(car.heading),s=Math.sin(car.heading);
 return new C(car.x+c*x+s*yp,car.z-s*x+c*yp,base+zp);}
 const steps=[9.9,8.8,7.4,6.65,4.8,1.0,7.8,9.9];
 const records=[];
 for(const [i,scale] of steps.entries()){
  const localEye=[-5.58369565*scale,7.4931313*scale,3.07921739];const eye=worldP(localEye),target=worldP(localTarget),up=new C(0,0,1),near=.086,q=near*(36/58/2)/aspect;
  const view=new O().lookAt(eye,target,up).setPosition(eye),vp=new O().makePerspective(-q*aspect,q*aspect,q,-q,near,4096).multiply(view.clone().invert());
  frame.eye=[...eye.toArray(),0];frame.world=vp.elements;frame.view=vp.elements;frame.inv=vp.clone().invert().elements;frame.chase=true;frame.fp=false;frame.t=1+i*.9;
  const from=commands.length;renderer.paint(frame);const drawn=commands.slice(from).filter(c=>c[0]==="drawElements"&&[48785,18957,241730-16388,16388,47806,84208,7487].map(v=>v*3).includes(c[2])).map(c=>c[2]/3);
  const distance=Math.hypot(car.x-frame.eye[0],car.z-frame.eye[1]);records.push({i,distance,drawn,policy:ctx.QA_BUDGET,bmwClose:drawn.includes(241730-16388)&&drawn.includes(16388)});console.log('BMW_LOD_FRAME',i,distance,JSON.stringify(drawn));commands.push(["qaStageFrame",i,drawn.includes(241730-16388)?"source":"base"]);
 }
 fs.writeFileSync(out+"-lod.json",JSON.stringify(records,null,2));
 if(!records.some(r=>r.bmwClose&&r.distance>45)||!records.some(r=>r.bmwClose&&r.distance<15)||records[0].bmwClose||records.at(-1).bmwClose)throw Error("Moving source close hysteresis failure: "+JSON.stringify(records));
}else if(process.env.RALLY_RENDER_BENCH){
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
  game.reset(false);game.d=d;game.t=d/20+1;game.vel=15;game.yaw=0;renderer.paint(game.frame(aspect,process.env.RALLY_SEAT==="roof"?"roof":process.env.RALLY_SEAT==="chase"?"chase":process.env.RALLY_SEAT==="driver"?true:false));commands.push(['qaStageFrame',d,'ahead']);
  // At every fourth station, inspect the other side of the scenery as well.
  if(d%(step*4)===0){game.yaw=1.15;renderer.paint(game.frame(aspect,process.env.RALLY_SEAT==="roof"?"roof":process.env.RALLY_SEAT==="chase"?"chase":process.env.RALLY_SEAT==="driver"?true:false));commands.push(['qaStageFrame',d,'turn']);}
 }
 game.reset(false);game.d=len-1;game.t=len/20+1;renderer.paint(game.frame(aspect,process.env.RALLY_SEAT==="roof"?"roof":process.env.RALLY_SEAT==="chase"?"chase":process.env.RALLY_SEAT==="driver"?true:false));commands.push(['qaStageFrame',len-1,'finish']);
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
}else if(process.env.WORLD_LAKE_SWEEP==="1"){for(const [i,time,label] of [[0,0,"calm"],[1,315,"rain"]]){game.c.weatherElapsed=time;game.c.weather=ctx.qa.RallyWorldWeather.sample(time,{x:game.c.pose.x,z:game.c.pose.y,world:game.c.world});game.t=1+time;console.log("weather fixture",label,game.c.weather.condition,game.c.weather.rain,game.c.weather.cover);renderer.paint(game.frame(aspect,"chase"));commands.push(["qaLakeFrame",i,label]);}}else renderer.paint(frame);
fs.closeSync(fd);fs.writeFileSync(out+'.json',JSON.stringify({commands,width:canvas.width,height:canvas.height,eye:frame.eye,d:scene,probeOrigin:frame.probeOrigin||null,car:ctx.qa.RallyStage.sedan.id,stage:assets["course.json"].stage?.id||"fir-pass",aspect,stats:renderer.stats}));
console.log(commands.length,'actual draw/state commands;',Math.ceil(written/1024/1024),'MiB buffers;',canvas.width,canvas.height);

})().catch(e=>{console.error(e);process.exitCode=1});

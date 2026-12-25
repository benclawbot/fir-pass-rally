/* Offline rendering QA: record the released renderer's real GLES-compatible draw
   stream in Node. No website, no browser emulation, and no fake scene geometry.
   replay_stage.py executes the stream in a native EGL pbuffer. */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),zlib=require('zlib');
const device=process.env.RALLY_DEVICE||'touch', sequence=process.env.RALLY_SEQUENCE||'full';
const scene=Number(process.argv[2]||0),out=process.argv[3]||'/tmp/rally-frame';
const srcPath=process.argv[4]||'dist/rally.js',src=fs.readFileSync(srcPath,'utf8');
const words='ACTIVE_UNIFORMS 8B86 ARRAY_BUFFER 8892 CLAMP_TO_EDGE 812F COLOR_ATTACHMENT0 8CE0 COLOR_BUFFER_BIT 4000 COMPILE_STATUS 8B81 DEPTH_ATTACHMENT 8D00 DEPTH_BUFFER_BIT 0100 DEPTH_COMPONENT24 81A6 DEPTH_TEST 0B71 DYNAMIC_DRAW 88E8 ELEMENT_ARRAY_BUFFER 8893 FLOAT 1406 FRAGMENT_SHADER 8B30 FRAMEBUFFER 8D40 FRAMEBUFFER_COMPLETE 8CD5 LINEAR 2601 LINEAR_MIPMAP_LINEAR 2703 LINK_STATUS 8B82 MAX_TEXTURE_SIZE 0D33 RENDERBUFFER 8D41 REPEAT 2901 RGBA 1908 RGBA8 8058 SCISSOR_TEST 0C11 STATIC_DRAW 88E4 TEXTURE0 84C0 TEXTURE_2D 0DE1 TEXTURE_MAG_FILTER 2800 TEXTURE_MIN_FILTER 2801 TEXTURE_WRAP_S 2802 TEXTURE_WRAP_T 2803 TRIANGLES 0004 TRIANGLE_STRIP 0005 UNSIGNED_BYTE 1401 UNSIGNED_INT 1405 VERTEX_SHADER 8B31'.split(' ');
const constants={};for(let i=0;i<words.length;i+=2)constants[words[i]]=parseInt(words[i+1],16);
Object.assign(constants,{DEPTH_COMPONENT:0x1902,TEXTURE_COMPARE_MODE:0x884c,COMPARE_REF_TO_TEXTURE:0x884e,TEXTURE_COMPARE_FUNC:0x884d,LEQUAL:0x203,LESS:0x201,
 NONE:0,BLEND:0x0be2,SRC_ALPHA:0x0302,ONE_MINUS_SRC_ALPHA:0x0303,SHORT:0x1402,NEAREST:0x2600});
const commands=[],fd=fs.openSync(out+'.bin','w');let written=0,id=0;const obj=(kind)=>({i:++id,k:kind});
const bin=data=>{const b=ArrayBuffer.isView(data)?Buffer.from(data.buffer,data.byteOffset,data.byteLength):Buffer.from(data);let o=written;written+=b.length;fs.writeSync(fd,b);return{b:o,n:b.length};};
const rec=(name,args)=>commands.push([name,...args]);const typed=a=>Array.from(a),wrappers={};
const gl=new Proxy(constants,{get(t,k){
 if(k in t)return t[k];if(k in wrappers)return wrappers[k];
 if(/^[A-Z_0-9]+$/.test(k))throw Error('unknown constant '+k);
 return wrappers[k]=(...a)=>{
  if(k==='getExtension')return a[0]==='WEBGL_debug_renderer_info'?{UNMASKED_RENDERER_WEBGL:0x9246}:null;
  if(k==='getParameter')return a[0]===0x9246?(device==='software'?'llvmpipe':'GPU'):16384;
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
  if(k==='texImage2D'&&a.length===6)a[5]={image:a[5].file||'dash'};
  if(k==='uniformMatrix4fv')a[2]=typed(a[2]);if(k==='uniform4fv')a[1]=typed(a[1]);
  rec(k,a.map(x=>x?.i?{i:x.i}:x??null));
 };
}});
const dummy2d={fillRect(){},fillText(){},strokeText(){}};
const ctx={console,matchMedia:()=>({matches:device==='touch'}),innerWidth:800,innerHeight:288,devicePixelRatio:1,addEventListener(){},document:{createElement:()=>({getContext:()=>dummy2d})}};
vm.createContext(ctx);let cut=src.indexOf('var Cn=');if(cut==-1)throw Error('Renderer boundary changed.');
vm.runInContext(src.slice(0,cut)+';globalThis.qa={Hs,Sn,Ri,RallyStage:typeof RallyStage==="undefined"?null:RallyStage};})();',ctx);
const assets={},base='dist/assets/';
const aliases=JSON.parse(src.match(/const leaves=(\{[^}]+\});/)?.[1]||'{}');
for(const file of ctx.qa.Ri){
 if(file.endsWith('.json'))assets[file]=JSON.parse(fs.readFileSync(base+file));
 else if(file.endsWith('.raw')){const b=zlib.gunzipSync(fs.readFileSync(base+file+'.gz'));assets[file]=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);}
 else assets[file]={file:aliases[file]||file,close(){}};
}
if(ctx.qa.RallyStage?.sedan){
 for(const file of Object.values(ctx.qa.RallyStage.maps(assets['course.json'].stage)))assets[file]={file,close(){}};
 const f=ctx.qa.RallyStage.sedan.file,b=zlib.gunzipSync(fs.readFileSync(base+f));
 assets[f]=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
}
const game=new ctx.qa.Sn(assets['course.json']);game.reset(false);game.d=scene;game.steer=.08;game.t=1;game.vel=0;
const canvas={getContext:()=>gl},renderer=ctx.qa.Hs(canvas,assets);
const samples=[];
function frame(tag,t,yaw,dist,steer=.08){
 game.t=t;game.yaw=yaw;game.d=dist;game.steer=steer;
 const q=game.frame(800/288,false),start=commands.length;renderer.paint(q);
 let uniforms={};for(const a of commands.slice(start)){if(a[0]==='uniform1i'&&a[1]?.s==='probe')uniforms.curr=a[2];if(a[0]==='uniform1i'&&a[1]?.s==='oldProbe')uniforms.prev=a[2];if(a[0]==='uniform4f'&&a[1]?.s==='probeBlend')uniforms.mix=a[2];}
 commands.push(['qaFrame',samples.length,tag,uniforms]);
 samples.push({tag,t,yaw,dist,steer,probeWorld:q.probeWorldOrigin||null,body:q.chassis});
}
if(sequence==='single')frame('still',1,0,scene);
else{
 for(let k=0;k<5;k++)frame('static',1,0,scene);
 // No physical translation: rotate camera/chassis while keeping head pose fixed.
 for(let k=1;k<=18;k++)frame('turn',1+k/30,.038*k,scene);
 // Now make an abrupt recovery/teleport; stale previous-location colour must not ghost.
 frame('recovery',.1,-.25,scene+510);
 for(let k=1;k<=14;k++)frame('move',.1+k/30,-.25+.025*k,scene+510+k*.46);
}
fs.closeSync(fd);fs.writeFileSync(out+'.json',JSON.stringify({commands,samples,width:canvas.width,height:canvas.height}));
console.log(samples.length,'frames',commands.length,'commands',Math.ceil(written/1024/1024),'MiB',device);

/* End-to-end initial WorldRender.prewarm CPU benchmark: actual main bundle,
 * asset pack, complete tile queue, objects/features and exact uploaded byte
 * hashes. GL upload calls are recorded in-process, not timed on physical GPU. */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),zlib=require('zlib'),crypto=require('crypto'),assert=require('node:assert/strict'),{Worker}=require('node:worker_threads'),{performance}=require('node:perf_hooks'),{pathToFileURL}=require('node:url');
const root=path.resolve(process.argv[2]||'../rally-perf-v64'),src=fs.readFileSync(path.join(root,'dist/rally.js'),'utf8'),workerName=src.match(/new root.URL\('(world-geometry-worker-(?:v64|[a-f0-9]{16})\.js)',base\)/)?.[1],workerPath=path.join(root,'dist',workerName||'world-geometry-worker-v64.js');
const bridge=`const {parentPort,workerData}=require('node:worker_threads'),fs=require('fs'),vm=require('vm');const ctx={console,Float64Array,postMessage:(value,transfer)=>parentPort.postMessage(value,transfer)};vm.createContext(ctx);vm.runInContext(fs.readFileSync(workerData.path,'utf8'),ctx);parentPort.on('message',data=>ctx.onmessage({data}));`;
class Adapter{constructor(){this.w=new Worker(bridge,{eval:true,workerData:{path:workerPath}});this.w.on('message',d=>this.onmessage?.({data:d}));this.w.on('error',e=>this.onerror?.(e));this.w.on('messageerror',e=>this.onmessageerror?.(e));}postMessage(v){this.w.postMessage(v)}terminate(){return this.w.terminate()}}
function boot(useWorkers){const c={console,TextDecoder,URLSearchParams,URL,Float64Array,Worker:useWorkers?Adapter:undefined,navigator:{hardwareConcurrency:8,deviceMemory:8},location:{search:'?mode=world&x=-11246&z=-2602',href:pathToFileURL(path.join(root,'dist/index.html')).href},document:{baseURI:pathToFileURL(path.join(root,'dist/index.html')).href,createElement:()=>({getContext:()=>({})})},matchMedia:()=>({matches:false}),innerWidth:960,innerHeight:540,devicePixelRatio:1,addEventListener(){},setTimeout,clearTimeout,scheduler:{yield:()=>new Promise(r=>setImmediate(r))}};vm.createContext(c);vm.runInContext(src.slice(0,src.indexOf('var Cn='))+';globalThis.qa={WorldGeography,WorldRender,RallyWorldAssets};})();',c);return c.qa;}
const m=JSON.parse(fs.readFileSync(path.join(root,'dist/assets/openworld/world-assets.json'))),b=zlib.gunzipSync(fs.readFileSync(path.join(root,'dist/assets/openworld',m.pack)));
async function run(useWorkers){
 const a=boot(useWorkers),w=a.WorldGeography.create(61),assets=a.RallyWorldAssets.parse(new Uint8Array(b)),h=crypto.createHash('sha256');let bytes=0,uploads=0,objects=0;
 const gl={
  ARRAY_BUFFER:0x8892,ELEMENT_ARRAY_BUFFER:0x8893,STATIC_DRAW:0x88e4,FLOAT:0x1406,
  createBuffer:()=>({id:++objects}),createVertexArray:()=>({id:++objects}),bindVertexArray(){},bindBuffer(){},enableVertexAttribArray(){},vertexAttribPointer(){},deleteBuffer(){},deleteVertexArray(){},
  bufferData(target,data){const d=Buffer.from(data.buffer,data.byteOffset,data.byteLength);h.update(String(target)+':'+d.length+':');h.update(d);bytes+=d.length;uploads++;}
 };
 const r=a.WorldRender.create(gl,w,{'world.assets':assets},{small:false}),frame={eye:[-11246,-2602,0],probeWorldOrigin:[-11246,-2602]};let last=0,total=0,callbacks=0,t=performance.now();
 await r.prewarm(frame,(done,n)=>{assert.ok(done>=last&&done<=n);last=done;total=n;callbacks++;});
 const ms=performance.now()-t;assert.equal(last,total);assert.equal(r.stats.tiles,total);assert.equal(r.stats.pending,0);
 return {ms,total,callbacks,bytes,uploads,quads:r.stats.quads,gpuBytes:r.stats.bytes,hash:h.digest('hex')};
}
(async()=>{const base=await run(false),parallel=await run(true);for(let k of ['total','bytes','uploads','quads','gpuBytes','hash'])assert.equal(parallel[k],base[k],k);console.log(JSON.stringify({base,parallel,speedup:base.ms/parallel.ms,exactUploadedBuffers:true},null,2));})().catch(e=>{console.error(e);process.exitCode=1});

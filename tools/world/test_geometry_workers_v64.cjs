/* Exact runtime-derived geometry worker contract test and cold-start benchmark.
   Node worker_threads adapter runs the browser worker source in a clean VM.
   No synthetic mesh geometry; queue and tile LOD match real startup. */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),assert=require('node:assert/strict'),{Worker}=require('node:worker_threads'),{performance}=require('node:perf_hooks'),{pathToFileURL}=require('node:url');
const workerPath=path.resolve(process.argv[2]||'dist/world-geometry-worker-v64.js'),bundle=fs.readFileSync(process.argv[3]||'dist/rally.js','utf8');
const workerCode=fs.readFileSync(workerPath,'utf8'),poolCode=bundle.slice(bundle.indexOf('/* WORLD_GEOMETRY_WORKERS_V64:'),bundle.indexOf('/* END_WORLD_GEOMETRY_WORKERS_V64 */')+'/* END_WORLD_GEOMETRY_WORKERS_V64 */'.length);
const bridge=`const {parentPort,workerData}=require('node:worker_threads'),fs=require('fs'),vm=require('vm');const ctx={console,Float64Array,postMessage:(value,transfer)=>parentPort.postMessage(value,transfer)};vm.createContext(ctx);vm.runInContext(fs.readFileSync(workerData.path,'utf8'),ctx);parentPort.on('message',data=>ctx.onmessage({data}));`;
class Adapter{constructor(url){this.w=new Worker(bridge,{eval:true,workerData:{path:workerPath}});this.w.on('message',d=>this.onmessage?.({data:d}));this.w.on('error',e=>this.onerror?.(e));this.w.on('messageerror',e=>this.onmessageerror?.(e));}postMessage(v){this.w.postMessage(v)}terminate(){return this.w.terminate()}}
function ctx(){const x={console,Float64Array,URL,Worker:Adapter,navigator:{hardwareConcurrency:8,deviceMemory:8},document:{baseURI:pathToFileURL(workerPath).href},setTimeout,clearTimeout};vm.createContext(x);vm.runInContext(workerCode,x);vm.runInContext(poolCode,x);return x;}
function queue(cx,cz,small=false){const ix=Math.floor(cx/256),iz=Math.floor(cz/256),r=4470,span=Math.ceil(r/256),out=[];for(let a=ix-span;a<=ix+span;a++)for(let b=iz-span;b<=iz+span;b++){const x=(a+.5)*256,z=(b+.5)*256,d=Math.hypot(x-cx,z-cz);if(d>r||x<-16000-256||x>16000+256||z<-9000-256||z>9000+256)continue;out.push([d,a,b,d<(small?650:850)?8:32]);}out.sort((a,b)=>a[0]-b[0]);return out;}
function digest(mesh){const h=crypto.createHash('sha256'),values=[mesh.terrain,mesh.road,mesh.road.transition||[]];for(let v of values){let a=v instanceof Float64Array?v:Float64Array.from(v);h.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));}h.update(String(mesh.terrain.gridN));return h.digest('hex')}
(async()=>{
 const c=ctx(),tasks=queue(Number(process.env.WORLD_X||-11246),Number(process.env.WORLD_Z||-2602));
 const selected=process.env.WORKER_LIMIT?tasks.slice(0,Number(process.env.WORKER_LIMIT)):tasks;let world=c.WorldGeography.create(61),start=performance.now(),ref=[],roadTiles=0,vertices=0;
 for(const [,ix,iz,step] of selected){const terrain=c.WorldRender.makeTerrain(world,ix,iz,step,true),road=c.WorldRender.makeRoad(world,ix,iz);ref.push(digest({terrain,road}));vertices+=terrain.length/13+road.length/13;if(road.length)roadTiles++;}
 const syncMs=performance.now()-start;
 // Worker init included, unlike warm microbench; every consumed tile hashed.
 start=performance.now();const pool=c.WorldGeometryWorkersV64.start(selected,{seed:61,small:false});
 assert.ok(pool);let maxAhead=0,bytes=0;
 try{for(let i=0;i<selected.length;i++){const [,ix,iz,step]=selected[i],mesh=await pool.get(ix,iz,step);assert.ok(mesh,'worker tile missing '+i);assert.equal(digest(mesh),ref[i],'mesh changed at '+ix+','+iz);bytes+=mesh.terrain.byteLength+mesh.road.byteLength+mesh.road.transition.byteLength;maxAhead=Math.max(maxAhead,pool.queued);}}finally{pool.close();}
 const workerMs=performance.now()-start;assert.ok(maxAhead<=pool.count*2+1);
 const low=ctx();low.navigator.deviceMemory=2;assert.equal(low.WorldGeometryWorkersV64.start(selected,{seed:61,small:true}),null);
 const fail=ctx();fail.Worker=class {constructor(){throw Error('CSP blocked worker')}};assert.equal(fail.WorldGeometryWorkersV64.start(selected,{seed:61}),null);
 console.log(JSON.stringify({fullStartupTiles:tasks.length,checkedTiles:selected.length,roadTiles,vertices,workerCount:pool.count,maxAhead,transferredBytes:bytes,syncMs,workerMs,speedup:syncMs/workerMs,exactDoubleHashes:selected.length,lowMemoryFallback:true,constructorFailureFallback:true},null,2));
})().catch(e=>{console.error(e);process.exitCode=1});

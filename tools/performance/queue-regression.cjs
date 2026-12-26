'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(process.argv[2]||'dist/rally.js','utf8');
const a=src.indexOf('function* loadSteps(ix,iz,detail,generated=null){'),b=src.indexOf(' async function prewarm(f,progress)',a);
assert(a>0&&b>a);
const ctx={console,queues:[]};
vm.runInNewContext(`
let small=false,world={bounds:{minX:128,minZ:128,maxX:128,maxZ:128}},assets={},gl={},frame,cx=128,cz=128,tick=1,foliageTiles,horizonReady,horizonValid,baseResident=2100,nearRadius=850,STEP=8,COARSE=32,TILE=256,bucketX=0,bucketZ=0;
const tileKey=(a,b)=>a+':'+b,tiles=new Map;const pcActive=false,pcBootMode=false,pcGet=()=>null,pcSameTile=()=>{},pcTickDecor=()=>{};let pcDirty=false;
const old={ix:0,iz:0,stamp:1,step:8,full:true,fine:false,flora:true,features:[],terrain:{quads:1,bytes:32},road:null,objects:null};
tiles.set('0:0',old);
const streamClock=()=>0,gridTile=(a,b,d,x)=>({step:d,quads:1,bytes:32}),drop=()=>{},primeFeatureCache=(w,a,b,as,f,features)=>features,
 objectSteps=function*(){return []},uploadObjectsPC=function*(){return null},updateDrawBuckets=()=>{},makeMesh=()=>null;
let pending=[],activeLoad=null,evictQueue=[],workerJobs=[],stats={};const streamPerf={slices:0,steps:0,commits:0,maxStepMs:0,maxSliceMs:0};
const tileWorker={failed:false,generate(a,b,d,opts){return new Promise(resolve=>queues.push({a,b,d,opts,resolve}));}};
`+src.slice(a,b)+`
globalThis.x={
 request(xz){cx=xz;cz=128;tick++;prepare.x=cx;prepare.z=cz;pending=[[Math.hypot(128-cx,128-cz),0,0,32]];streamTile();},
 refresh(xz){prepare({eye:[xz,128,1],probeWorldOrigin:[xz,128,0]});},
 pump(){streamTile();}, tiles, get pending(){return pending},get jobs(){return workerJobs},
 restrictToCenter(){const d=tiles.get('0:0'),r=pending.filter(q=>q[1]===0&&q[2]===0);pending.splice(0,pending.length,...r);return {old:d.step,wanted:r.map(x=>x[3])};}
};`,ctx);
(async()=>{const x=ctx.x;
 // Produce a real pending coarse mesh for 900m while an exact fine mesh is resident.
 x.request(128+892);
 assert(ctx.queues.length===1);
 // Car crosses back over the exact 850m threshold before asynchronous result returns.
 x.refresh(128+827);const mid=x.restrictToCenter();
 assert.equal(mid.old,8);assert.equal(mid.wanted.length,0,'old mesh correct, no new request');
 const job=ctx.queues[0];job.resolve({terrain:[true],road:[],features:[],objectPack:{},opts:job.opts});await Promise.resolve();
 // Give the coordinator adequate frames to finish; keep player stationary.
 for(let t=0;t<60;t++){x.pump();await Promise.resolve();}
 const after=x.tiles.get('0:0'),queuedForTile=x.pending.filter(q=>q[1]===0&&q[2]===0).length,jobForTile=x.jobs.filter(k=>k.a===0&&k.b===0).length;
 const result={tile:'0:0',submitDistance:892,afterReversalDistance:827,expectedLoD:8,meshBefore:mid.old,meshAfter60:after.step,queuedForTile,jobForTile};
 console.log(JSON.stringify(result,null,2));assert.equal(after.step,8,'stale far-worker result replaced still-required fine geometry at rest');
})().catch(e=>{console.error(e.message);process.exitCode=1});

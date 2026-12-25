'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process'),os=require('os'),repo=path.resolve(__dirname,'../../../..'),base=repo+'/tools/world',mode=process.argv[2]||'base',G=require(base+'/geography.js');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'rally-v64-eco-bench-'));for(const n of ['render.js','understory.js'])fs.writeFileSync(path.join(temp,n),cp.execFileSync('git',['-C',repo,'show','a06b51be4d5605feb8efa2b445239b47bdb75b22:tools/world/'+n]));
const R=mode==='base'?require(temp+'/render.js'):(require('./world-ecology.js'),require(base+'/render.js'));require(mode==='base'?temp+'/understory.js':base+'/understory.js');
const w=G.create(61),cx=-4039,cz=-773,T=256,assets={};R.layout(w);global.gc();const heap=process.memoryUsage().heapUsed,t=performance.now(),held=[];let n=0,near=0,roots=0,others=0,max=0;
const threshold=mode==='base'?2120:2180;
for(let j=Math.floor((cz-4470)/T);j<=Math.ceil((cz+4470)/T);j++)for(let i=Math.floor((cx-4470)/T);i<=Math.ceil((cx+4470)/T);i++){
 const x=(i+.5)*T,z=(j+.5)*T,d=Math.hypot(x-cx,z-cz);if(d>4470)continue;const at=performance.now(),f=R.features(w,i,j,assets,{far:d>=threshold});max=Math.max(max,performance.now()-at);held.push(f);n++;if(d<threshold)near++;for(const r of f)r.kind==='tree'?roots++:others++;
}
const ms=performance.now()-t;global.retainedEcology=held;global.gc();console.log(JSON.stringify({mode,tiles:n,near,roots,other:others,setupMs:ms,heapMiB:(process.memoryUsage().heapUsed-heap)/1048576,heapBeforeMiB:heap/1048576,heapAfterMiB:process.memoryUsage().heapUsed/1048576,maxTileMs:max,scope:'actual world tree/features arrays and geography/height caches; no stage GPU resources or props modules, GC retained arrays, not FPS'}));

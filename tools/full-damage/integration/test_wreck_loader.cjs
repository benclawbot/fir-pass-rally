const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict'),{webcrypto}=require('crypto');
const src=fs.readFileSync(process.argv[2],'utf8'),dist=path.resolve(process.argv[3]||'dist');
const a=src.indexOf('const wreckPacksV3='),b=src.indexOf(';\nconst wreckWarmStateV3=',a);
const c=src.indexOf('async function loadWreckSidecarV3('),d=src.indexOf('function unpackWreckV3(',c);
assert(a>=0&&b>a&&c>0&&d>c);
let mode='valid',calls=[];
const box={console:{warn(){}},AbortController,Blob,Response,DecompressionStream,Uint8Array,ArrayBuffer,crypto:webcrypto,setTimeout,clearTimeout,fetch:async url=>{
 calls.push(url);
 if(mode==='missing')return new Response('',{status:404});
 let data=fs.readFileSync(path.join(dist,url));
 if(mode==='corrupt'){data=Buffer.from(data);data[25]^=0xff;}
 if(mode==='truncated')data=data.subarray(0,Math.max(1,data.length-5));
 return new Response(data,{status:200});
}};
vm.runInNewContext(src.slice(a,b)+';'+src.slice(c,d)+';globalThis.qa={packs:wreckPacksV3,load:loadWreckSidecarV3};',box);
(async()=>{
 for(const [id,p] of Object.entries(box.qa.packs)){
  const n=calls.length,raw=await box.qa.load({id,sha256:p.sourceSHA256});
  assert.equal(calls.length,n+1);assert.equal(raw.byteLength,p.decodedBytes);
  assert.equal(Buffer.from(raw).subarray(0,8).toString('ascii'),'RWRECK01');
 }
 for(const bad of ['missing','corrupt','truncated']){
  mode=bad;const p=box.qa.packs.works;assert.equal(await box.qa.load({id:'works',sha256:p.sourceSHA256}),null);
 }
 let n=calls.length;assert.equal(await box.qa.load({id:'works',sha256:'0'.repeat(64)}),null);assert.equal(calls.length,n);
 assert.equal(await box.qa.load({id:'fake',sha256:'none'}),null);assert.equal(calls.length,n);
 console.log('Actual loader passed six compressed asset checks, truncated/missing/corrupt fallback and source-digest gate. Selected model only.');
})().catch(e=>{console.error(e);process.exit(1)});

/* LAKE_GEOMETRY_BAKE_V1_START: inside WorldLake.create.
   The build is independent of light/weather, reflection and player position.
   Content-addressed buffers hold only static IEEE-754 attributes; no visual LOD. */
 const bakedLakeIndex=__LAKE_INDEX__, bakedCode=__LAKE_CODEKEY__;
 const lakeTick=()=>new Promise(r=>setTimeout(r,0));
 const lakeClock=()=>globalThis.performance?.now?.()??Date.now();
 const fingerprint=v=>{let h=2166136261;for(let i=0;i<v.length;i++)h=Math.imul(h^v.charCodeAt(i),16777619);return h>>>0;};
 // Geography is computed by each JS engine. A millimetre-scale key ignores libm's sub-ULP differences; the actual packed floats are never rounded.
 function lakeShape(l){let h=fingerprint(String(l.id??l.name));const mix=v=>{h=Math.imul(h^(v|0),16777619)>>>0;},q=(v,k=1000)=>Number.isFinite(v)?Math.round(v*k):0x7fffffff;
  for(const v of [l.x,l.z,l.rx,l.rz,l.level,l.maxDepth])mix(q(v));mix(q(l.rotation,1e6));mix((l.shoreline||[]).length);
  for(const p of l.shoreline||[]){mix(q(p.x));mix(q(p.z));mix(q(p.shoreWidth));mix(q(p.bankWidth));mix(fingerprint(p.shoreType||''));}return h;
 }
 async function runLakeSteps(gen){for(;;){const stop=lakeClock()+3;let p;do{p=gen.next();if(p.done)return p.value;}while(lakeClock()<stop);await lakeTick();}}
 // Inverse of the lossless per-channel XOR/byte shuffle; mesh order is unchanged.
 function* unpackLake(b,n){
  const N=21*n+1,u=new Uint32Array(20*N);
  for(let c=0;c<20;c++){let prev=0,o=c*4*N;for(let i=0;i<N;i++){prev^=b[o+i]|(b[o+N+i]<<8)|(b[o+2*N+i]<<16)|(b[o+3*N+i]<<24);u[i*20+c]=prev;if((i&2047)===2047)yield;}}
  const water=new Uint32Array(51*n),land=new Uint32Array(66*n);let k=0;
  for(let j=0;j<8;j++){for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=b+n,d=a+n;water[k++]=a;water[k++]=b;water[k++]=c;water[k++]=a;water[k++]=c;water[k++]=d;}yield;}
  for(let i=0;i<n;i++){water[k++]=8*n+i;water[k++]=8*n+(i+1)%n;water[k++]=9*n;}k=0;
  const base=9*n+1;for(let j=0;j<11;j++){for(let i=0;i<n;i++){const a=base+j*n+i,b=a+n,d=base+j*n+(i+1)%n,c=d+n;land[k++]=a;land[k++]=b;land[k++]=c;land[k++]=a;land[k++]=c;land[k++]=d;}yield;}
  return {vertices:new Float32Array(u.buffer),land,water};
 }
 // Reject truncated, oversized, HTML or corrupted data. Some hosts serve a .gz file
 // as Content-Encoding:gzip (already inflated by Fetch), others serve its gzip bytes.
 async function readFixed(stream,limit){
  if(!stream?.getReader)throw Error('lake stream unavailable');
  const reader=stream.getReader(),result=new Uint8Array(limit);let n=0;
  try{for(;;){const {done,value}=await reader.read();if(done)break;if(value.byteLength>limit-n)throw Error('lake byte limit');result.set(value,n);n+=value.byteLength;}
    return result.subarray(0,n);
  }finally{if(n!==limit)try{await reader.cancel()}catch{}reader.releaseLock();}
 }
 async function loadBakedLake(e){
  if(!globalThis.crypto?.subtle||!globalThis.fetch)throw Error('lake integrity unavailable');
  const [n,bytes,hash]=[e[0],e[1],e[2]],rawSize=(21*n+1)*80;
  if(n<8||n>4096||bytes<32||bytes>=rawSize||!/^([a-f0-9]{64})$/.test(hash))throw Error('bad lake metadata');
  const file='assets/openworld/lake-v1-'+hash.slice(0,20)+'.bin.gz';
  const abort=typeof AbortController!=='undefined'?new AbortController():null;
  const timer=abort&&setTimeout(()=>abort.abort(),20000);
  try{
   const resp=await fetch(file,abort?{signal:abort.signal}:undefined);
   if(!resp.ok)throw Error('lake HTTP '+resp.status);
   const reader=resp.body?.getReader?.();if(!reader)throw Error('lake response stream unavailable');
   let first;try{first=await reader.read();}catch(err){reader.releaseLock();throw err;}
   if(first.done){reader.releaseLock();throw Error('empty lake');}
   // Decide allocation from the stream (headers are not reliably preserved by SWs).
   let head=first.value;
   if(head.length<2){const next=await reader.read();if(next.done){reader.releaseLock();throw Error('truncated lake');}const p=new Uint8Array(head.length+next.value.length);p.set(head);p.set(next.value,head.length);head=p;}
   const gzip=head[0]===31&&head[1]===139,expected=gzip?bytes:rawSize;
   const fileData=new Uint8Array(expected);let used=0;
   try{for(let chunk=head;;){if(chunk.length>expected-used)throw Error('oversized lake');fileData.set(chunk,used);used+=chunk.length;const r=await reader.read();if(r.done)break;chunk=r.value;}
      if(used!==expected)throw Error('lake size mismatch');
   }finally{if(used!==expected)try{await reader.cancel()}catch{}reader.releaseLock();}
   let data=fileData;
   if(gzip){if(typeof DecompressionStream==='undefined')throw Error('lake inflate unavailable');data=await readFixed(new Blob([fileData]).stream().pipeThrough(new DecompressionStream('gzip')),rawSize);}
   if(data.byteLength!==rawSize)throw Error('lake raw size mismatch');
   const actual=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),v=>v.toString(16).padStart(2,'0')).join('');
   if(actual!==hash)throw Error('lake checksum mismatch');
   return await runLakeSteps(unpackLake(data,n));
  }finally{if(timer)clearTimeout(timer);}
 }
 let warming=null;
 async function prewarm(onProgress){
  if(small)return;
  if(warming)return warming;
  const all=world.lakes||[];stats.baked=0;stats.bakeFallback=0;
  warming=(async()=>{
   const ok=world.seed===61&&fingerprint([globalThis.WorldLake.build,globalThis.WorldRender.lattice,world.terrainHeight,world.biomeMix,world.lakeAt,globalThis.WorldGeography.create].join('\n'))===bakedCode;
   let next=0,done=0,uploads=Promise.resolve();
   // Two bounded requests, at most one GPU upload per queued turn. Loader waits
   // for completion before accepting driving input, and desktop keeps the VAOs.
   async function lane(){for(;;){const j=next++;if(j>=all.length)break;const l=all[j],key=l.id??l.name,e=bakedLakeIndex[String(key)];
     if(cache.has(key)){onProgress?.(++done,all.length);continue;}
     let g;
     if(ok&&e&&e[0]===points(l).length&&e[3]===lakeShape(l)){
      try{g=await loadBakedLake(e);stats.baked++;}catch{/* Missing/offline/incompatible pack: same canonical geometry, cooperatively. */}
     }
     if(!g){stats.bakeFallback++;g=await runLakeSteps(buildLakeFallback(world,l,false));}
     await (uploads=uploads.then(async()=>{await lakeTick();mesh(l,g);onProgress?.(++done,all.length);}));
   }}
   await Promise.all([lane(),lane()]);
  })();
  try{return await warming;}catch(e){warming=null;throw e;}
 }
 /* LAKE_GEOMETRY_BAKE_V1_END */

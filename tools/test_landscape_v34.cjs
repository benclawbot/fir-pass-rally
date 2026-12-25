/* V34 forest geometry QA: whole-bough compact mesh partition is a true
   subset; the full mesh contains exactly the original vertex bytes. Verify
   actual native draw-stream attribute binding if a trace JSON is supplied.
   RALLY_TEST_SOURCE=dist/rally.js node tools/test_landscape_v34.cjs [trace.json]
*/
'use strict';
const fs=require('fs'),zlib=require('zlib'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto');
const entry=fs.readFileSync('dist/index.html','utf8').match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1];
const source=fs.readFileSync(process.env.RALLY_TEST_SOURCE||'dist/'+entry,'utf8'),ctx={console,TextDecoder,URLSearchParams};
vm.runInNewContext(source.slice(0,source.indexOf(';function Es(r,e,t)'))+';globalThis.qa={RallyStage};})();',ctx);
const raw=zlib.gunzipSync(fs.readFileSync('dist/assets/plants.raw.gz')),meta=JSON.parse(fs.readFileSync('dist/assets/plants.json'));
const compact=ctx.qa.RallyStage.compactTreeMeshes(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),meta);
const output=Buffer.from(compact.data),stride=12*4;
const botanical=source.includes('function botanicalTrees(raw,info)');
if(!botanical)assert.equal(output.length,raw.length);
if(botanical){
 const second=ctx.qa.RallyStage.compactTreeMeshes(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),meta);
 assert(output.equals(Buffer.from(second.data)), 'tree species geometry is not deterministic');
 let past=0,oldTotal=0,newTotal=0;
 for(let i=0;i<meta.length;i++){
  const [start,n,extra,h,w]=meta[i],now=compact.meta[i],count=now[1]+now[2];
  assert.equal(now[0],past);past+=count;assert.equal(now[3],h);assert.equal(now[4],w);
  if(i>=10){assert.equal(count,n+extra);assert(output.subarray(now[0]*stride,past*stride).equals(raw.subarray(start*stride,(start+n+extra)*stride)));continue}
  const tags=new Set();oldTotal+=n+extra;newTotal+=count;
  assert(now[1]>0&&now[2]>0&&now[5]===now[1]);
  assert(count%3===0&&now[1]%3===0);assert(count<=n+extra);
  for(let v=now[0];v<past;v++){
   const f=Array.from({length:12},(_,j)=>output.readFloatLE(v*stride+j*4));assert(f.every(Number.isFinite));
   assert(f[2]<=h+1e-4&&f[2]>=-.65);assert(Math.hypot(f[0],f[1])<w*1.15);
   assert(Math.abs(Math.hypot(f[3],f[4],f[5])-1)<1e-4);tags.add(f[11]);assert(f[6]>=0&&f[7]>=0||f[11]!==3);
  }
  assert(tags.has(3)&&(tags.has(4)||tags.has(44)||tags.has(45)), 'missing woody branches/leaves '+i);
  if(i===5||i===7)assert(tags.has(44),'missing silver birch bark');
  if(i===6)assert(tags.has(45),'missing aspen bark');
 }
 assert(output.length===past*stride);assert(newTotal<.66*oldTotal);
 console.log({oldVertices:oldTotal,newVertices:newTotal,ratio:newTotal/oldTotal});
}else{
const signatures=(buf,a,b)=>{
 const rows=[];
 for(let k=a;k<b;k+=3)rows.push(crypto.createHash('sha256').update(buf.subarray(k*stride,(k+3)*stride)).digest('hex'));
 return rows.sort();
};
let oldLow=0,newLow=0,triangles=0;
for(let i=0;i<meta.length;i++){
 const [start,n,extra,h,w]=meta[i],now=compact.meta[i];assert.equal(now[0],start);assert.equal(now[1]+now[2],n+extra);assert.equal(now[3],h);assert.equal(now[4],w);
 assert.deepEqual(signatures(output,start,start+n+extra),signatures(raw,start,start+n+extra),"detailed mesh changed "+i);
 if(i<10){
  oldLow+=n;newLow+=now[1];assert.equal(now[5],n);assert(now[1]>0&&now[1]<n&&now[1]%6===0);
  let tags=new Set();
  for(let v=start;v<start+now[1];v++)tags.add(output.readFloatLE(v*stride+44));
  assert(tags.has(3)&&tags.has(4),"compact tree must keep actual leaves and bark");
  // Original low mesh is still exactly available in the shadow caster.
  assert.deepEqual(signatures(output,start,start+n),signatures(raw,start,start+n),"shadow casters changed "+i);
 }
 triangles+=(n+extra)/3;
}
console.log({oldLowVertices:oldLow,compactVertices:newLow,compactPercent:100*newLow/oldLow,unchangedFullMeshTriangles:triangles});
}
if(process.argv[2]){
 const trace=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),programs=new Map(),shaders=new Map();
 for(const a of trace.commands){
  if(a[0]==='shaderSource')shaders.set(a[1].i,a[2]);
  if(a[0]==='attachShader'){const row=programs.get(a[1].i)||[];row.push(a[2].i);programs.set(a[1].i,row);}
 }
 const prog=[...programs].find(([id,sh])=>sh.some(i=>(shaders.get(i)||'').includes("crownRepeat")&&(shaders.get(i)||'').includes("gl_VertexID")));
 assert(prog,"Missing actual crown renderer");const pid=prog[0];
 let active=0,pass=-1,attrs={},batches=0,trees=0,shrubs=0,tufts=0;
 for(const a of trace.commands){
  if(a[0]==='useProgram')active=a[1]?.i||0;
  if(a[0]==='uniform1i'&&a[1]?.loc===pid&&a[1].s==='passKind')pass=a[2];
  if(active===pid&&a[0]==='vertexAttribPointer')attrs[a[1]]=a[6];
  if(active===pid&&pass===0&&a[0]==='drawArraysInstanced'){
   assert.equal(attrs[6]-attrs[5],16);assert.equal(attrs[7]-attrs[5],32);assert.equal(attrs[8]-attrs[5],48,"wrong per-plant instance bindings");
   if(a[1]===4){assert.equal(attrs[5],0);assert(a[3]>=24);trees+=a[4];}
   else if(a[3]===10){assert(attrs[5]>0);shrubs+=a[4];}
   else if(a[3]===4){assert(attrs[5]>0);tufts+=a[4];}
   batches++;
  }
 }
 assert(trees>0&&shrubs>0&&tufts>0,"all real landscape card batches must render");
 console.log({actualMainCardBatches:batches,treeInstances:trees,shrubInstances:shrubs,tuftInstances:tufts});
}
console.log(botanical?"PASS botanical meshes, original culling bounds, deterministic geometry, unchanged understory, and native card stream (if supplied).":"PASS original detailed/sun geometry, compact foliage subset, and real card stream (if supplied).");

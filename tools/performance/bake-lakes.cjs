/* Regenerate desktop lake render inputs. Uses the release's canonical generator,
   never a reimplementation of terrain, water or bank geometry. No npm dependencies.
   Usage: node tools/performance/bake-lakes.cjs [repository] [outputRepository]
   The manifest is an input to install_baked_lakes.py; do not hand edit it. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),zlib=require('node:zlib'),crypto=require('node:crypto'),assert=require('node:assert/strict'),os=require('node:os');
const root=path.resolve(process.argv[2]||'.'),out=path.resolve(process.argv[3]||root),D=path.join(out,'dist','assets','openworld');
fs.mkdirSync(D,{recursive:true});
const src=fs.readFileSync(path.join(root,'dist','rally.js'),'utf8'),end=src.indexOf('var Cn=');assert(end>0);
const hash=b=>crypto.createHash('sha256').update(b).digest('hex'),asBuf=v=>Buffer.from(v.buffer,v.byteOffset,v.byteLength);
const c={console,TextDecoder,URLSearchParams,URL,Float32Array,Float64Array,location:{search:'?mode=world'},document:{createElement:()=>({getContext:()=>({})})},matchMedia:()=>({matches:false}),navigator:{},addEventListener(){},setTimeout,clearTimeout};
vm.createContext(c);vm.runInContext(src.slice(0,end)+';globalThis.qa={WorldGeography,WorldRender,WorldLake};})();',c);
const {WorldGeography:G,WorldLake:L}=c.qa;const w=G.create(61),manifest={format:1,seed:61,lakes:[]};let buildMs=0,decodeMs=0,gpuBytes=0,totalBytes=0;
assert.equal(os.endianness(),'LE');
const id=l=>String(l.id??l.name);
function lakeShape(l){let h=fingerprint(String(l.id??l.name));const mix=v=>{h=Math.imul(h^(v|0),16777619)>>>0;},q=(v,k=1000)=>Number.isFinite(v)?Math.round(v*k):0x7fffffff;
  for(const v of [l.x,l.z,l.rx,l.rz,l.level,l.maxDepth])mix(q(v));mix(q(l.rotation,1e6));mix((l.shoreline||[]).length);
  for(const p of l.shoreline||[]){mix(q(p.x));mix(q(p.z));mix(q(p.shoreWidth));mix(q(p.bankWidth));mix(fingerprint(p.shoreType||''));}return h;
 }
function fingerprint(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;}
const codeKey=fingerprint([L.build,c.qa.WorldRender.lattice,w.terrainHeight,w.biomeMix,w.lakeAt,G.create].join('\n'));
manifest.codeKey=codeKey;
function encode(v){
 const u=new Uint32Array(v.buffer,v.byteOffset,v.length),n=v.length/20,b=Buffer.allocUnsafe(v.byteLength);
 for(let c=0;c<20;c++){let last=0,offset=c*n*4;for(let i=0;i<n;i++){const cur=u[i*20+c],d=(cur^last)>>>0;last=cur;b[offset+i]=d;b[offset+n+i]=d>>>8;b[offset+n*2+i]=d>>>16;b[offset+n*3+i]=d>>>24;}}
 return b;
}
function decode(b,n){
 const N=21*n+1,array=new Uint32Array(N*20);
 for(let c=0;c<20;c++){let last=0,o=c*N*4;for(let i=0;i<N;i++){const d=b[o+i]|(b[o+N+i]<<8)|(b[o+2*N+i]<<16)|(b[o+3*N+i]<<24);last=(last^d)>>>0;array[i*20+c]=last;}}
 const land=new Uint32Array(66*n),water=new Uint32Array(51*n);let k=0;
 for(let j=0;j<8;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=b+n,d=a+n;water[k++]=a;water[k++]=b;water[k++]=c;water[k++]=a;water[k++]=c;water[k++]=d;}
 for(let i=0;i<n;i++){water[k++]=8*n+i;water[k++]=8*n+(i+1)%n;water[k++]=9*n;}k=0;
 const base=9*n+1;for(let j=0;j<11;j++)for(let i=0;i<n;i++){const a=base+j*n+i,b=a+n,d=base+j*n+(i+1)%n,c=d+n;land[k++]=a;land[k++]=b;land[k++]=c;land[k++]=a;land[k++]=c;land[k++]=d;}
 return {vertices:new Float32Array(array.buffer),water,land};
}
console.log('Baking',w.lakes.length,'lakes (desktop), seed',w.seed);
for(const l of w.lakes){
 const t=performance.now(),g=L.build(w,l,false),ms=performance.now()-t;buildMs+=ms;
 assert.equal(g.vertices.length,(21*g.count+1)*20);assert.equal(g.land.length,g.count*66);assert.equal(g.water.length,g.count*51);
 const plain=encode(g.vertices),zip=zlib.gzipSync(plain,{level:9,mtime:0});const raw=hash(plain),file='lake-v1-'+raw.slice(0,20)+'.bin.gz';
 const t1=performance.now();const fresh=decode(zlib.gunzipSync(zip),g.count);const dt=performance.now()-t1;
 for(const k of ['vertices','land','water'])assert.deepEqual(asBuf(fresh[k]),asBuf(g[k]));
 const hashes=['vertices','land','water'].map(k=>hash(asBuf(g[k])));const e={id:id(l),shape:lakeShape(l),n:g.count,bytes:zip.length,file,sha256:raw,sourceSHA256:hashes};manifest.lakes.push(e);
 fs.writeFileSync(path.join(D,file),zip);decodeMs+=dt;gpuBytes+=g.vertices.byteLength+g.land.byteLength+g.water.byteLength;totalBytes+=zip.length;
 console.log(id(l),g.count,Math.round(ms)+' ms -> '+dt.toFixed(1)+' ms',zip.length+' bytes','verified exact');
}
const meta=JSON.stringify(manifest,null,2)+'\n';fs.writeFileSync(path.join(D,'lake-bakes-v1.json'),meta);
console.log(JSON.stringify({generator:'WorldLake.build',seed:w.seed,lakes:w.lakes.length,buildMs,decodeMs,rawGPUBytes:gpuBytes,packedBytes:totalBytes,metaBytes:Buffer.byteLength(meta),node:process.version,platform:process.platform,arch:process.arch,cpus:os.cpus()?.[0]?.model}));

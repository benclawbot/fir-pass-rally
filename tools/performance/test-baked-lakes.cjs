/* Actual game prewarm, real fetch-stream/inflate/digest, captured GL upload bytes.
   No GPU/FPS claims. Usage node tools/performance/test-baked-lakes.cjs [checkout] [asset output root]. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto'),zlib=require('node:zlib');
const root=path.resolve(process.argv[2]||'.'),D=path.join(path.resolve(process.argv[3]||root),'dist','assets','openworld'),m=JSON.parse(fs.readFileSync(path.join(D,'lake-bakes-v1.json'))),src=fs.readFileSync(path.join(root,'dist','rally.js'),'utf8');
const eidx=new Map(m.lakes.map(e=>[e.file,e])),seen=new Map();let mode='mixed';
const read=async url=>{const file=String(url).split('/').pop(),e=eidx.get(file);if(!e)throw Error('unexpected remote resource '+url);const b=fs.readFileSync(path.join(D,file));seen.set(file,(seen.get(file)||0)+1);
 if(mode==='missing')return new Response('',{status:404});
 if(mode==='corrupted'){const plain=zlib.gunzipSync(b);plain[751]^=8;return new Response(plain);}
 return new Response(mode==='mixed'&&Number(e.id)%2?zlib.gunzipSync(b):b);
};
const ctx={console,TextDecoder,URL,URLSearchParams,Float32Array,Float64Array,location:{search:'?mode=world'},document:{createElement:()=>({getContext:()=>({})})},matchMedia:()=>({matches:false}),navigator:{},addEventListener(){},setTimeout,clearTimeout,performance,crypto:crypto.webcrypto,Response,Blob,DecompressionStream,AbortController,fetch:read};
vm.createContext(ctx);vm.runInContext(src.slice(0,src.indexOf('var Cn='))+';globalThis.qa={WorldGeography,WorldLake};})();',ctx);
const world=ctx.qa.WorldGeography.create(61),WL=ctx.qa.WorldLake;
let id=0,vao,passUploads;
const hash=u=>crypto.createHash('sha256').update(Buffer.from(u.buffer,u.byteOffset,u.byteLength)).digest('hex');
const gl={ARRAY_BUFFER:1,ELEMENT_ARRAY_BUFFER:2,STATIC_DRAW:3,FLOAT:4,createVertexArray:()=>({id:++id}),createBuffer:()=>({}),bindVertexArray:x=>vao=x,bindBuffer(){},enableVertexAttribArray(){},vertexAttribPointer(){},bufferData(k,v){
 if(k===1){const n=(v.length/20-1)/21;const matches=m.lakes.filter(e=>e.n===n&&e.sourceSHA256[0]===hash(v));assert.equal(matches.length,1,'vertex upload must equal source exactly');vao.entry=matches[0];}
 else{const e=vao.entry;assert(e);assert.equal(hash(v.subarray(0,66*e.n)),e.sourceSHA256[1]);assert.equal(hash(v.subarray(66*e.n)),e.sourceSHA256[2]);passUploads.add(e.id);}
}};
async function run(lakes,opts,expectedBaked,expectedFallback){
 const r=WL.create(gl,{...world,lakes},opts);passUploads=new Set();const steps=[];
 const t=performance.now();await Promise.all([r.prewarm((d,total)=>{steps.push(d);assert.equal(total,lakes.length);}),r.prewarm()]);const elapsed=performance.now()-t;
 assert.deepEqual(steps,Array.from({length:lakes.length},(_,i)=>i+1));assert.equal(passUploads.size,lakes.length);
 assert.equal(r.stats.baked,expectedBaked);assert.equal(r.stats.bakeFallback,expectedFallback);const num=id;await r.prewarm();assert.equal(num,id,'warm called twice should not upload twice');return elapsed;
}
(async()=>{
 const t=await run(world.lakes,{},12,0);for(const e of m.lakes)assert.equal(seen.get(e.file),1);
 console.log('PASS all 12 desktop lakes: exact 36 GPU inputs, mixed gz/pre-inflated responses, single fetch/upload per lake, no fallback; '+t.toFixed(1)+' ms for complete VM preload including digest, timers and QA hashing, local files (not real GPU upload).');
 mode='corrupted';console.log('PASS corrupted lake recovers with byte-exact cooperative source mesh in '+(await run([world.lakes[0]],{},0,1)).toFixed(1)+' ms.');
 mode='missing';console.log('PASS HTTP 404 recovers with byte-exact cooperative source mesh in '+(await run([world.lakes[0]],{},0,1)).toFixed(1)+' ms.');
 const before=[...seen.values()].reduce((a,b)=>a+b,0);await WL.create(gl,world,{small:true}).prewarm();assert.equal([...seen.values()].reduce((a,b)=>a+b,0),before);console.log('PASS no bake fetch on small profile.');
})().catch(e=>{console.error(e);process.exitCode=1;});

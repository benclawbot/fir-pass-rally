'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),zlib=require('zlib'),path=require('path'),crypto=require('crypto');
const src=fs.readFileSync('dist/rally.js','utf8'),worker=src.match(/new root.URL\('(world-geometry-worker-[a-f0-9]{16}\.js)',base\)/)[1];
const meta=JSON.parse(fs.readFileSync('dist/assets/openworld/world-assets.json')),pack=zlib.gunzipSync(fs.readFileSync(path.join('dist/assets/openworld',meta.pack)));
const context={console,TextDecoder,URLSearchParams,URL,Float32Array,Float64Array,location:{search:'?mode=world'},document:{createElement:()=>({getContext:()=>({})})},matchMedia:()=>({matches:false}),navigator:{},addEventListener(){},setTimeout,clearTimeout};
vm.createContext(context);vm.runInContext(src.slice(0,src.indexOf('var Cn='))+';globalThis.qa={WorldGeography,WorldRender,RallyWorldAssets};})();',context);
const {WorldGeography:G,WorldRender:R,RallyWorldAssets:A}=context.qa,w=G.create(61),assets=A.parse(new Uint8Array(pack));
let answer;const ctx={console,Float32Array,Float64Array,postMessage:r=>{answer=r}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join('dist',worker),'utf8'),ctx);
ctx.onmessage({data:{type:'init',seed:61,assets,event:false}});assert.equal(answer.type,'ready');
const hash=a=>crypto.createHash('sha256').update(Buffer.from(a.buffer,a.byteOffset,a.byteLength)).digest('hex');
const eq=(a,b)=>assert.equal(hash(a),hash(b));
for(const [ix,iz,detail,full,fine,flora] of [[-16,-3,8,true,true,true],[-44,-10,32,true,false,true],[13,19,32,false,false,false],[-12,-8,8,true,true,true]]){
 const opts={small:false,full,fine,flora,needTerrain:true,needRoad:true};ctx.onmessage({data:{type:'tile',id:0,ix,iz,detail,opts}});assert.equal(answer.type,'result',answer.message);
 const terrain=R.packWorldFaciesV65(w,R.makeTerrain(w,ix,iz,detail,true),ix,iz),road=R.makeRoad(w,ix,iz),features=R.features(w,ix,iz,assets,{far:!flora}),objects=R.objectData(w,ix,iz,assets,features,opts);
 eq(answer.terrain,Float64Array.from(terrain));eq(answer.facies,Float32Array.from(terrain.transition));eq(answer.road,Float64Array.from(road));eq(answer.transition,Float64Array.from(road.transition));const op=R.packObjectsPC(objects);eq(answer.objectPack.verts,op.verts);eq(answer.objectPack.indices,op.indices);assert.deepEqual(Array.from(answer.objectPack.bounds),Array.from(op.bounds));assert.equal(JSON.stringify(answer.features),JSON.stringify(features));console.log('EXACT',ix,iz,detail,answer.features.length,answer.objectPack.verts.length,answer.terrain.length);
}

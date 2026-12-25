'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),zlib=require('zlib'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'../../..'),base=path.join(root,'dist/assets');
require('../traffic-render');
const calls=[],gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true,getUniformLocation:(_p,n)=>n,createProgram:()=>({}),createShader:()=>({}),createVertexArray:()=>({}),createBuffer:()=>({}),createTexture:()=>({}),drawElements:(_mode,n)=>calls.push(n/3)}, {get(t,k){return k in t?t[k]:/^[A-Z_0-9]+$/.test(k)?1:()=>{}}});
const data={}; for(const id of ['bmw','ferrari']){
 const meta=JSON.parse(fs.readFileSync(path.join(base,'world-traffic',id+'.json')));
 function pack(m){if(!m)return null;const b=fs.readFileSync(path.join(base,m.file));assert.equal(crypto.createHash('sha256').update(b).digest('hex'),m.sha256);const raw=zlib.gunzipSync(b);return raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength)}
 data[id]={meta,bytes:pack(meta.npc),far:pack(meta.npcFar),close:pack(meta.npcClose)};
}
const cars=[{id:1,kind:'ferrari',x:0,z:0,heading:0,width:2.3,length:4.7,pitch:0,roll:0,turn:0,speed:20,edge:{surface:'tarmac'},tint:[.82,0,.09]}, {id:2,kind:'ferrari',x:0,z:58,heading:0,width:2.3,length:4.7,pitch:0,roll:0,turn:0,speed:20,edge:{surface:'tarmac'},tint:[.82,0,.09]}];
globalThis.RallyWorldTraffic={active:()=>({visible:()=>cars}),paintFor:()=>[.82,0,.09]};
const world={terrainHeight:()=>0};const mat=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const r=RallyWorldTrafficRender.create(gl,world,data,{small:false,shadowUnit:1,probeUnit:2,atlasUnit:31});const samples=[];
for(const [i,d] of [14,12.1,11.9,11.8,10,14,15.9,16.1,16.2].entries()){
 cars[1].z=58-d; calls.length=0;r.draw({eye:[d,0,1],t:i*.65},mat,0);
 const q=r.budget();assert(q.total[0]<=q.base[0]&&q.total[1]<=q.base[1]);assert.equal(calls.reduce((a,b)=>a+b,0),q.total[0]);
 samples.push({d,focus:q.focus,triangles:calls.slice(),total:q.total,base:q.base})
}
assert(samples.some(x=>x.focus===1)); assert(samples.some(x=>x.focus===null));assert.equal(samples.at(-1).focus,null);
const mobile=RallyWorldTrafficRender.create(gl,world,data,{small:true,shadowUnit:1,probeUnit:2,atlasUnit:31});calls.length=0;mobile.draw({eye:[9,0,1],t:0},mat,0);assert(!calls.includes(84208));
console.log(JSON.stringify(samples,null,2));console.log('PASS actual production renderer budget selection, decoded asset hashes, draw-count agreement, hysteresis and mobile fallback.');

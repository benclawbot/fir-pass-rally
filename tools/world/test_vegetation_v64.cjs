/* Exact deterministic patch parity on real procedural map across biomes. */
'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),path=require('node:path');
const p=path.resolve(process.argv[2]||'../rally-perf-v64/tools/world'),cand=path.resolve(process.argv[3]||__dirname),G=require(path.join(p,'geography.js')),
 R=require(path.join(p,'render.js')),U0=require(path.join(p,'understory.js')),V0=require(path.join(p,'verge.js')),
 U=require(path.join(cand,'understory.js')),V=require(path.join(cand,'verge.js'));
const w=G.create(61),h=(w,x,z,d)=>d<3.6?R.driveHeight(w,x,z):R.lattice(w,x,z),cells=new Map;
for(const reg of w.regions){const r=w.nearestRoad(reg.x,reg.z),biome=w.biomeAt(r.x,r.z);if(!cells.has(biome))cells.set(biome,[Math.floor(r.x/256),Math.floor(r.z/256)]);}
cells.set('forest',[-44,-11]);const checks=[];let n=0;
for(const [biome,[ix,iz]] of cells){for(const small of [false,true]){
 const opts={small,obstacles:R.features(w,ix,iz,{})},before=U0.build(w,ix,iz,h,opts);const task=U.buildSteps(w,ix,iz,h,opts);let result,steps=0;
 do{result=task.next();steps++;}while(!result.done);const after=result.value;
 assert.deepEqual(after,before,'vegetation packet changed '+biome+' '+small);
 assert.deepEqual(V.samplePositions(w,ix,iz,opts),V0.samplePositions(w,ix,iz,opts));
 assert.deepEqual(V.samplePositions(w,ix,iz,opts),V.samplePositions(w,ix,iz,opts));const roots=after.bins.reduce((n,b)=>n+b.rows.length,0);n+=roots;
 checks.push({biome,small,roots,steps});
}}
console.log(JSON.stringify({checks,roots:n,result:'PASS'},null,2));

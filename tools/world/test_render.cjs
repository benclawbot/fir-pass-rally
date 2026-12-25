'use strict';
const assert=require('assert/strict'),G=require('./geography.js'),R=require('./render.js'),fs=require('fs'),zlib=require('zlib'),A=require('../stages/world-assets/runtime.js');
const world=G.create(61),manifest=JSON.parse(fs.readFileSync('dist/assets/openworld/world-assets.json')),assets=A.parse(zlib.gunzipSync(fs.readFileSync('dist/assets/openworld/'+manifest.pack)));
const roads=world.edges.filter(e=>e.points.length>2);let checked=0;
for(const edge of roads.filter((_,i)=>i%43===0)){
 const p=edge.points[edge.points.length>>1],q=world.nearestRoad(p.x,p.z,2);
 assert(q&&Math.abs(R.driveHeight(world,p.x,p.z)-(q.y+.035))<.08);
 const ix=Math.floor(p.x/256),iz=Math.floor(p.z/256),data=R.makeRoad(world,ix,iz);
 assert(data.length%52===0&&data.every(Number.isFinite));
 if(data.length){for(let j=0;j<data.length;j+=13){assert(data[j+5]>0);assert(data[j+11]>=50&&data[j+11]<=58);}checked++;}
}
const area=world.regions.flatMap(r=>[[Math.floor(r.x/256),Math.floor(r.z/256)]]);
let min=Infinity,max=-Infinity;
for(const [x,z] of area){const T=R.makeTerrain(world,x,z,8),C=R.makeTerrain(world,x,z,32);assert(T.length>0&&C.length>0&&T.every(Number.isFinite)&&C.every(Number.isFinite));for(let j=0;j<T.length;j+=13){min=Math.min(min,T[j+2]);max=Math.max(max,T[j+2]);assert(Math.abs(Math.hypot(...T.slice(j+3,j+6))-1)<1e-4);if(T[j+11]===2)assert(T[j+5]>0);}const F=R.features(world,x,z,assets);assert.deepEqual(F,R.features(world,x,z,assets));const fine=R.lattice(world,x*256+37,z*256+69);assert(Number.isFinite(fine));}
assert(max-min>500);assert(checked>5);
console.log('Verified',checked,'road tiles,',area.length,'biome terrain tiles, deterministic features and unit normals; elevation span',Math.round(max-min),'m.');

'use strict';
const assert=require('node:assert/strict'),G=require('./geography.js'),R=require('./render.js'),V=require('./verge.js');const w=G.create(61);let cardCount=0;let buildings=0,quads=0,types=new Set,biomes=new Set,tiles=0;
for(const r of w.regions){
 const s=w.nearestRoad(r.x,r.z),i=Math.floor(s.x/256),j=Math.floor(s.z/256);
 for(const small of [true,false]){
  const p=V.samplePositions(w,i,j,{small});assert.deepEqual(p,V.samplePositions(w,i,j,{small}));assert(p.length<=(small?220:460));
  for(const o of p){assert(Math.floor(o.x/256)===i&&Math.floor(o.z/256)===j);const road=w.nearestRoad(o.x,o.z,28);assert(road&&road.distance>=road.width*.5+1.72);assert(!w.lakeAt(o.x,o.z).water);types.add(o.type);biomes.add(o.biome);buildings++}
  const data=V.geometry(w,i,j,(w,x,z)=>R.lattice(w,x,z),{small});assert(data.length%52===0&&data.every(Number.isFinite));assert(data.length/52<=460*52);
  for(let k=0;k<data.length;k+=13){assert(Math.abs(Math.hypot(...data.slice(k+3,k+6))-1)<1e-5);assert([20,21].includes(data[k+11]));}
  quads+=data.length/52;const cards=V.cards(w,i,j,(w,x,z)=>R.lattice(w,x,z),{small});assert(cards.length%16===0&&cards.every(Number.isFinite));assert.deepEqual(cards,V.cards(w,i,j,(w,x,z)=>R.lattice(w,x,z),{small}));for(let k=0;k<cards.length;k+=16){assert(cards[k+11]>=0&&cards[k+11]<=15&&cards[k+15]===19.25);const n=w.nearestRoad(cards[k],cards[k+1],25);assert(n&&n.distance>=n.width*.5+1.3);}cardCount+=cards.length/16;tiles++;
 }
}
assert(types.size===2&&biomes.size>=5&&buildings>100);console.log('PASS',tiles,'tile/device cases;',buildings,'ground clusters;',quads,'quads;',biomes.size,'biomes;',cardCount,'photographed foliage planes; clearance and water safety verified.');

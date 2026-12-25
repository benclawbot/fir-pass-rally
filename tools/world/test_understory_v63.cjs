/* Fixed-coordinate coverage + resource regression, does not substitute for the rendered frame. */
'use strict';
const assert=require('node:assert/strict'),G=require('./geography.js'),R=require('./render.js'),U=require('./understory.js'),crypto=require('crypto');
const world=G.create(61),reg=new Map(),h=(w,x,z,d)=>d<3.6?R.driveHeight(w,x,z):R.lattice(w,x,z);
for(const r of world.regions){const road=world.nearestRoad(r.x,r.z),b=world.biomeAt(road.x,road.z);if(!reg.has(b))reg.set(b,[road.x,road.z]);}
reg.set('forest',[-11246,-2602]); if(!reg.has('snow'))reg.set('snow',[5309,-5708]);
const report=[],seen=new Set;let count=0;
for(const [name,pt] of reg){
 const ix=Math.floor(pt[0]/256),iz=Math.floor(pt[1]/256);
 for(const small of [false,true]){const opts={small,obstacles:R.features(world,ix,iz,{})};const start=performance.now();const f=U.build(world,ix,iz,h,opts);const ms=performance.now()-start;
  const rows=f.bins.flatMap(b=>b.rows),digest=q=>crypto.createHash('sha256').update(JSON.stringify(q)).digest('hex');
  assert(rows.length<=f.cap&&f.cap===(small?4200:6400));assert.equal(f.bins.length,new Set(f.bins.map(b=>b.x+','+b.z)).size);
  assert.equal(digest(f),digest(U.build(world,ix,iz,h,opts)));
  let close=0,far=0,under=0,hmax=0,hsum=0;const nearSeed=[];
  for(const r of rows){
   assert([r.x,r.z,r.y,r.w,r.h,r.a,r.phase].every(Number.isFinite));assert(r.x>=ix*256&&r.x<(ix+1)*256&&r.z>=iz*256&&r.z<(iz+1)*256);
   const n=world.nearestRoad(r.x,r.z,45),ed=n?n.distance-n.width*.5:1000;assert(ed>=1.05-1e-7);if(ed<18)close++;else far++;
   assert(U.shoreClear(world,r.x,r.z,7));assert(!world.junctionAt(r.x,r.z));if(r.kind===1)assert(ed>=6-.00001);
   assert(r.kind===2?r.g>=19&&r.g<35:r.kind===1?r.g>=0&&r.g<10:r.g>=10&&r.g<19);
   if(r.kind!==2)under++;
   if(r.kind!==2&&ed<16&&nearSeed.length<12)nearSeed.push([r.x,r.z]);
   const real=(r.kind===1?15:r.kind===0?1.82:1)*r.h;hmax=Math.max(hmax,real);hsum+=real;
   seen.add(r.g);count++;
  }
  if(name==='forest'){assert(under>(small?90:140),'understory must genuinely occupy this forest');assert(close>100&&far>180);}
  if(name==='desert'||name==='canyon'){assert(!rows.some(r=>r.kind===1));}
  if(name==='snow')assert(!rows.some(r=>r.kind===1));
  report.push({name,small,ms:Math.round(ms),shrubs:f.counts.shrubs,saplings:f.counts.saplings,tufts:f.counts.tufts,near:close,inland:far,meanM:+(hsum/(rows.length||1)).toFixed(2),highestM:+hmax.toFixed(2)});
 }
}
assert(reg.size>=5);assert(seen.size>=18);
console.log(JSON.stringify({result:'PASS',sites:reg.size,plantRows:count,distinctGroups:seen.size,report},null,2));

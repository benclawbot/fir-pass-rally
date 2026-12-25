'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),zlib=require('zlib'),vm=require('vm'),path=require('path'),crypto=require('crypto');
const cp=require('child_process'),os=require('os'),base=path.resolve(__dirname,'../../../..'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rally-v64-eco-')),sha='a06b51be4d5605feb8efa2b445239b47bdb75b22';
for(const n of ['render.js','understory.js'])fs.writeFileSync(path.join(tmp,n),cp.execFileSync('git',['-C',base,'show',sha+':tools/world/'+n]));
const R0=require(tmp+'/render.js'),U0=require(tmp+'/understory.js'),G=require(base+'/tools/world/geography.js'),E=require('./world-ecology.js'),R=require(base+'/tools/world/render.js'),U=require(base+'/tools/world/understory.js');
const newWorld=G.create(61),w=newWorld,H=(w,x,z,d)=>d<3.6?R.driveHeight(w,x,z):R.lattice(w,x,z),cells=new Map();
for(const r of w.regions){const road=w.nearestRoad(r.x,r.z),ix=Math.floor(road.x/256),iz=Math.floor(road.z/256);for(const [dx,dz]of [[0,0],[1,0],[0,1]])cells.set((ix+dx)+':'+(iz+dz),{ix:ix+dx,iz:iz+dz,region:r.id});}
for(const s of w.settlements){const ix=Math.floor(s.x/256),iz=Math.floor(s.z/256);cells.set(ix+':'+iz,{ix,iz,region:'settlement:'+s.name});}
const worldTests=[];let roots=0,rows=0,minRoad=Infinity,minHouse=Infinity,minDistance=Infinity,nearBase=0,nearNext=0,softBase=0,softNext=0,t0=0,t1=0;
const hashes=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const newTrees=[];
for(const {ix,iz,region}of cells.values()){
 const assets={},a0=performance.now();const old=R0.features(w,ix,iz,assets);t0+=performance.now()-a0;
 const b0=performance.now();const near=R.features(w,ix,iz,assets);t1+=performance.now()-b0;
 const far=R.features(w,ix,iz,assets,{far:true}),oldT=old.filter(o=>o.kind==='tree'),N=near.filter(o=>o.kind==='tree'),F=far.filter(o=>o.kind==='tree'),map=new Map(N.map(o=>[o.x+':'+o.z,o]));
 assert(N.length<=E.budget(w,ix*256+128,iz*256+128));assert(F.length<=N.length);
 for(const t of F)assert.deepEqual(t,map.get(t.x+':'+t.z),'far root not exact near subset');
 assert.equal(hashes(near),hashes(R.features(w,ix,iz,assets)));
 for(const t of N){roots++;newTrees.push(t);assert(t.x>=ix*256&&t.x<(ix+1)*256&&t.z>=iz*256&&t.z<(iz+1)*256);assert(t.biome!=='desert'&&t.biome!=='canyon');if(t.biome==='snow')assert(t.group<5);assert(t.r===.34*t.scale);assert.deepEqual(U.canopy(t,t.biome),{group:t.group,width:t.ecoWidth,height:t.ecoHeight,tint:1});
  assert(Math.abs(t.y-(R.lattice(w,t.x,t.z)-.055))<1e-9);const r=w.nearestRoad(t.x,t.z,95);if(r){const d=r.distance-r.width*.5;assert(d>=6.1);minRoad=Math.min(minRoad,d);}
  assert(!w.junctionAt(t.x,t.z,5.5)&&U.shoreClear(w,t.x,t.z,12));
  for(const h of R.layout(w).houses){const d=Math.hypot(t.x-h.x,t.z-h.z);assert(d>=Math.max(13,10*h.scale+4));minHouse=Math.min(minHouse,d);}
 }
 nearBase+=oldT.length;nearNext+=N.length;const non=o=>o.kind!=='tree'&&!o.kind.startsWith('prop_');
 // Legacy houses and original desert rocks/cacti remain exact (props may
 // now adapt to the new canopy occupancy as intended).
 const landmarks=a=>a.filter(x=>x.kind==='house'||x.asset?.startsWith('desert_'));assert.deepEqual(landmarks(old),landmarks(near));
 const report={region,ix,iz,biome:w.biomeAt(ix*256+128,iz*256+128),oldTrees:oldT.length,trees:N.length,far:F.length,soft:[]};
 for(const small of [false,true]){const opt={small,obstacles:near},p=U0.build(w,ix,iz,H,{small,obstacles:old}),q=U.build(w,ix,iz,H,opt),check=U.build(w,ix,iz,H,opt);
  assert.deepEqual(q,check);const P=p.bins.flatMap(b=>b.rows),Q=q.bins.flatMap(b=>b.rows);assert(Q.length<=q.cap);
  for(const t of Q){rows++;assert([t.x,t.z,t.y,t.w,t.h,t.cs,t.sn,t.r,t.v,t.b].every(Number.isFinite));const r=w.nearestRoad(t.x,t.z,45);assert(!r||r.distance-r.width*.5>=1.05-1e-9);assert(U.shoreClear(w,t.x,t.z,7));assert(!w.junctionAt(t.x,t.z));}
  softBase+=P.length;softNext+=Q.length;report.soft.push({small,before:P.length,after:Q.length});}
 worldTests.push(report);
}
const spatial=new Map;for(const t of newTrees){const i=Math.floor(t.x/8),j=Math.floor(t.z/8);for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)for(const v of spatial.get(a+':'+b)||[]){const d=Math.hypot(t.x-v.x,t.z-v.z);assert(d>=5.9-1e-9);minDistance=Math.min(minDistance,d);}const k=i+':'+j;if(!spatial.has(k))spatial.set(k,[]);spatial.get(k).push(t);}
console.log(JSON.stringify({result:'PASS',worldTests,roots,rows,minRoad,minHouse,minDistance,nearBase,nearNext,softBase,softNext,coldFeatureTimeMs:[t0,t1]},null,2));

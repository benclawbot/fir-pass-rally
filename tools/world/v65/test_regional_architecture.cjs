'use strict';
const fs=require('fs'),assert=require('assert/strict'),path=require('path'),os=require('os'),cp=require('child_process');
const world=require('../geography.js').create(61);
const baseline=fs.readFileSync('dist/rally-61ff0ddbf5ec3ae4.js','utf8'),k=baseline.indexOf('root.WorldRender=api;'),start=baseline.lastIndexOf('(function(root,factory)',k),end=baseline.indexOf('return {create,shade,vertexShader,driveHeight,colliders,layout:houses,makeTerrain,makeRoad,features,lattice,roadSupport,SHOULDER};',k),tail=baseline.indexOf('\n});',end)+4;
assert(start>=0&&end>start&&tail>end);const raw=baseline.slice(start,tail);
let p=path.join(os.tmpdir(),'rally-regional-render-'+process.pid+'.js'),before=p+'.before.js';fs.writeFileSync(before,raw);fs.writeFileSync(p,raw);
const base=require(before);
cp.execFileSync('python',['tools/world/v65/install_regional_architecture.py',p],{stdio:'inherit'});
const model=require(p),assets=JSON.parse(fs.readFileSync('dist/assets/openworld/world-assets.json')).models;
let houses=0,changes=0,delta=0,unsafe=0,oldUnsafe=0,region={};
function safe(h){const b=h.bounds,s=h.scale,c=Math.cos(h.heading),sn=Math.sin(h.heading);for(const [a,d] of [[b[0][0],b[0][1]],[b[1][0],b[1][1]],[b[0][0],b[1][1]],[b[1][0],b[0][1]]]){let x=h.x+s*(a*c-d*sn),z=h.z+s*(a*sn+d*c),near=world.nearestRoad(x,z,60);if(world.lakeAt(x,z).water||(near&&near.distance<near.width*.5+3.65))return false;}return true}
for(const [key,hs] of model.layout(world).houseTiles){const [ix,iz]=key.split(':').map(Number),a=model.features(world,ix,iz,assets).filter(x=>x.kind==='house'),b=base.features(world,ix,iz,assets).filter(x=>x.kind==='house'),far=model.features(world,ix,iz,assets,{far:true}).filter(x=>x.kind==='house');assert.equal(a.length,b.length);assert.deepEqual(a,far);
 for(let i=0;i<a.length;i++){let x=a[i],y=b[i];for(const k of ['x','z','y','heading','scale'])assert.equal(x[k],y[k]);houses++;if(x.asset!==y.asset)changes++;delta+=assets[x.asset].quads-assets[y.asset].quads;if(!safe(x))unsafe++;if(!safe(y))oldUnsafe++;const k=world.settlements.find(s=>s.id===x.settlementId)?.name;region[k]??={};region[k][x.asset]=(region[k][x.asset]||0)+1;}}
assert.equal(unsafe,0);assert(houses>=170);assert(changes>100);assert(delta<15000);assert(!Object.keys(region['White Ridge']).some(k=>k.startsWith('desert')||k.startsWith('sardinia')||k.startsWith('portugal')));
console.log(JSON.stringify({houses,changes,addedQuadsWholeWorld:delta,unsafe,oldUnsafe,region},null,2))

'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib'),P=require('./props.js'),G=require('./geography.js'),A=require('../stages/world-assets/runtime.js'),R=require('./render.js');
globalThis.RallyWorldAssets=A;globalThis.WorldRoadside=require('./roadside.js');
const w=G.create(61),m=JSON.parse(fs.readFileSync('dist/assets/openworld/world-assets.json')),assets=A.parse(zlib.gunzipSync(fs.readFileSync('dist/assets/openworld/'+m.pack)));
for(const k of P.keys)assert(assets[k]&&assets[k].quads>100,k);
const layout=R.layout(w);let totals={},placed=0,pathQuads=0,tiles=new Set;
for(const t of w.settlements){
 for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const i=Math.floor(t.x/256)+a,j=Math.floor(t.z/256)+b,k=i+':'+j;if(tiles.has(k))continue;tiles.add(k);
 const paths=P.accessGeometry(w,i,j,layout.houses,(w,x,z)=>R.lattice(w,x,z));assert(paths.length%52===0&&paths.every(Number.isFinite));pathQuads+=paths.length/52;const f=R.features(w,i,j,assets),p=f.filter(o=>o.asset?.startsWith('prop_'));for(const o of p){
  placed++;totals[o.asset]=(totals[o.asset]||0)+1;assert(!w.lakeAt(o.x,o.z).water);const n=w.nearestRoad(o.x,o.z,55);assert(!n||n.distance>n.width*.5+1.1);
  const q=A.transform(assets[o.asset],o.x,o.z,o.y,o.heading,o.scale,o.tint);assert(q.every(Number.isFinite)&&q.length===assets[o.asset].vertices.length);
 }
 }
}
assert(placed>=20);assert(pathQuads>20);assert(Object.keys(totals).length>=7);console.log('PASS original prop geometry and placement:',{placed,pathQuads,tiles:tiles.size,totals});

// Run after continuous V63 geography is integrated:
// node tools/stages/shore-assets/test_shore_actual.cjs [path-to-geography.js]
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const G=require(process.argv[2]?path.resolve(process.argv[2]):'../../world/geography.js'),api=require('../../world/shore-assets'),loader=require('../world-assets/runtime');
const dir=path.resolve(__dirname,'../../../dist/assets/openworld/shore'),meta=require(path.join(dir,'manifest.json')),assets=loader.parse(zlib.gunzipSync(fs.readFileSync(path.join(dir,meta.pack))));
const w=G.create(61),tiles=new Set(),seen=new Set(),counts={};let total=0,max=0,small=0,wet=0,road=0;
assert.ok(w.lakes.length>=10&&w.lakes.every(l=>l.shoreline?.length>32),'continuous V63 lake polygons required');
for(const l of w.lakes)for(const q of l.shoreline){let ix=Math.floor(q.x/256),iz=Math.floor(q.z/256);for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)tiles.add((ix+dx)+','+(iz+dz))}
for(const tile of tiles){
 const [ix,iz]=tile.split(',').map(Number),a=api.features(w,ix,iz,{assets}),b=api.features(w,ix,iz,{assets,small:true});
 assert.deepEqual(a,api.features(w,ix,iz,{assets}));assert.deepEqual(b,a.slice(0,b.length));
 assert.ok(a.length<=64&&b.length<=20);assert.ok(a.reduce((n,r)=>n+assets[r.key].quads,0)<=18000);
 total+=a.length;small+=b.length;max=Math.max(max,a.length);
 for(const o of a){
  assert.equal(Math.floor(o.x/256),ix);assert.equal(Math.floor(o.z/256),iz);
  const key=o.x+','+o.z;assert.ok(!seen.has(key));seen.add(key);
  if(['desert','canyon','snow','alpine'].includes(o.biome))assert.notEqual(o.key,api.KEYS.reeds);
  const n=w.nearestRoad(o.x,o.z,28+o.r);if(n&&n.distance<n.width*.5+4+o.r)road++;
  const [lo,hi]=assets[o.key].bounds,c=Math.cos(o.heading),s=Math.sin(o.heading);
  const pts=[[o.x,o.z],...[lo[0],hi[0]].flatMap(x=>[lo[1],hi[1]].map(z=>[o.x+(x*c-z*s)*o.scale,o.z+(x*s+z*c)*o.scale]))];
  for(const [x,z] of pts)if(w.lakeAt(x,z).water||w.lakeAt(x,z).signedDistance<.10)wet++;
  counts[o.key]=(counts[o.key]||0)+1;
 }
}
assert.equal(wet,0);assert.equal(road,0);assert.ok(total>300);assert.equal(Object.keys(counts).length,8);assert.ok(small>100&&small<=total);
console.log('PASS real geography',JSON.stringify({lakes:w.lakes.length,tiles:tiles.size,total,max,small,wet,road,counts}));

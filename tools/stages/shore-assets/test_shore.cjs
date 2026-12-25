const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),crypto=require('node:crypto');
const loader=require('../world-assets/runtime.js'),p=require('../../world/shore-assets.js');
const dir=path.resolve(__dirname,'../../../dist/assets/openworld/shore'),m=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json')));
const gz=fs.readFileSync(path.join(dir,m.pack));assert.equal(gz.length,m.bytes);assert.equal(crypto.createHash('sha256').update(gz).digest('hex'),m.sha256);
const raw=zlib.gunzipSync(gz);assert.equal(raw.length,m.rawBytes);const assets=loader.parse(raw);assert.equal(Object.keys(assets).length,8);
for(const [k,a] of Object.entries(assets)){
 assert.ok(a.quads>50&&a.quads<1000,k);assert.equal(a.vertices.length,a.quads*48);
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<a.vertices.length;i+=12){
  for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],a.vertices[i+j]);hi[j]=Math.max(hi[j],a.vertices[i+j]);assert.ok(a.vertices[i+8+j]>=0&&a.vertices[i+8+j]<=1)}
  assert.ok(Math.abs(Math.hypot(a.vertices[i+3],a.vertices[i+4],a.vertices[i+5])-1)<1e-4,k);assert.ok([20,21,22].includes(a.vertices[i+11]));
 }
 assert.deepEqual([lo,hi],a.bounds);
}
assert.throws(()=>loader.parse(raw.subarray(0,-10)));
function mock(biome){
 const r=620,level=42;
 const lake={id:'test',name:'Test lake',level,shoreline:[]};
 for(let j=0;j<360;j++){const a=j*Math.PI/180,rr=r+18*Math.sin(a*5)+11*Math.cos(a*9),x=rr*Math.cos(a),z=rr*Math.sin(a);lake.shoreline.push({x,z,nx:Math.cos(a),nz:Math.sin(a),shoreWidth:9+6*(.5+.5*Math.sin(a*4)),bankWidth:18})}
 const bounds={minX:-1100,maxX:1100,minZ:-1100,maxZ:1100};
 function lakeAt(x,z){const a=Math.atan2(z,x),rr=r+18*Math.sin(a*5)+11*Math.cos(a*9),d=Math.hypot(x,z)-rr;return {lake,signedDistance:d,water:d<0,waterLevel:level}}
 return {seed:63,bounds,lakes:[lake],lakeAt,biomeAt:()=>biome,nearestRoad(x,z,dist){const d=Math.abs(z-58);return d<dist?{distance:d,width:11}:null},junctionAt(){return false},terrainHeight(x,z){return level+Math.max(-.3,Math.min(2.3,lakeAt(x,z).signedDistance*.16))}};
}
for(const b of ['forest','meadow','snow','alpine','desert','canyon']){
 const world=mock(b),counts={},seen=new Set();let total=0,max=0,smallTotal=0;
 for(let ix=-4;ix<=4;ix++)for(let iz=-4;iz<=4;iz++){
  const a=p.features(world,ix,iz,{assets}),small=p.features(world,ix,iz,{assets,small:true});
  assert.deepEqual(a,p.features(world,ix,iz,{assets}));assert.deepEqual(small,a.slice(0,small.length));
  assert.ok(a.length<=64&&small.length<=20);assert.ok(a.reduce((n,o)=>n+assets[o.key].quads,0)<=18000);
  total+=a.length;smallTotal+=small.length;max=Math.max(max,a.length);
  for(const o of a){assert.equal(Math.floor(o.x/256),ix);assert.equal(Math.floor(o.z/256),iz);assert.ok(!world.lakeAt(o.x,o.z).water);const road=world.nearestRoad(o.x,o.z,28+o.r);assert.ok(!road||road.distance>=road.width*.5+4+o.r);const k=o.x+','+o.z;assert.ok(!seen.has(k));seen.add(k);counts[o.key]=(counts[o.key]||0)+1;}
 }
 assert.ok(total>50);assert.ok(smallTotal>10);
 if(['snow','alpine','desert','canyon'].includes(b))assert.ok(!counts[p.KEYS.reeds],b);
 else assert.ok(counts[p.KEYS.reeds]>2,b);
 if(b==='desert'||b==='canyon')assert.ok(counts[p.KEYS.sandstone]>10,b);
 if(b==='forest'||b==='meadow')assert.ok(counts[p.KEYS.wood]>2,b);
 console.log(b,total,'props across tiles, max',max,'small:',smallTotal,counts)
}
assert.deepEqual(p.features(mock('forest'),0,0,{}),[]);
console.log('PASS: pack SHA256, geometry/tags/unit normals, deterministic ownership, LOD prefix, biome rules, density, roads, dry footprint.');

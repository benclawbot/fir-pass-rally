const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),crypto=require('node:crypto');
const api=require('./runtime');
const dir=path.resolve(__dirname,'../../../dist/assets/openworld/props');
const manifest=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'))),compressed=fs.readFileSync(path.join(dir,manifest.pack));
assert.equal(compressed.length,manifest.bytes);assert.equal(crypto.createHash('sha256').update(compressed).digest('hex'),manifest.sha256);
const raw=zlib.gunzipSync(compressed);assert.equal(raw.length,manifest.rawBytes);const assets=api.parse(raw);assert.equal(Object.keys(assets).length,9);
for(const [k,a] of Object.entries(assets)){
 assert.equal(a.vertices.length,a.quads*48);assert.ok(a.quads<4800&&a.quads>50,k);
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity],verts=a.vertices;
 for(let i=0;i<verts.length;i+=12){
  for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],verts[i+j]);hi[j]=Math.max(hi[j],verts[i+j]);assert.ok(verts[i+8+j]>=0&&verts[i+8+j]<=1);}
  assert.ok(Math.abs(Math.hypot(verts[i+3],verts[i+4],verts[i+5])-1)<1e-4,k);
  assert.ok([20,21,22,23,25,26,46].includes(verts[i+11]),k);
 }
 assert.deepEqual([lo,hi],a.bounds);assert.ok(hi[2]-lo[2]>.2,k);
 const x=api.transform(a,12,-9,4,1.25,[1.2,.9,.8],[.9,1,.8]);
 for(let i=0;i<x.length;i+=12){assert.ok(Math.abs(Math.hypot(x[i+3],x[i+4],x[i+5])-1)<.0002);assert.equal(x[i+11],verts[i+11]);}
 console.log(k,a.quads,'quads');
}
assert.throws(()=>api.parse(raw.subarray(0,-5)));console.log('PASS: pack hash, model count/contents, bounds, tags, normals, tint, transformed normals, truncated input rejection')

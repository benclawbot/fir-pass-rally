const assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib'),path=require('node:path'),crypto=require('node:crypto');
const api=require('./runtime.js');
const p=path.resolve(__dirname,'../../../dist/assets/openworld'),m=JSON.parse(fs.readFileSync(path.join(p,'world-assets.json')));
const compressed=fs.readFileSync(path.join(p,m.pack));assert.equal(compressed.length,m.bytes);assert.equal(crypto.createHash('sha256').update(compressed).digest('hex'),m.sha256);
const raw=zlib.gunzipSync(compressed);assert.equal(raw.length,m.rawBytes);const assets=api.parse(raw);assert.equal(Object.keys(assets).length,38);
for(const [name,a] of Object.entries(assets)){
 assert.equal(a.vertices.length,a.quads*48);
 assert.ok(a.quads>100,name);assert.ok(a.bounds[1].every((v,i)=>v>a.bounds[0][i]));
 let b=api.transform(a,120,50,2,Math.PI/3,[1.2,.9,1.1],.85);
 for(let i=0;i<b.length;i+=12){assert.ok(Math.abs(Math.hypot(b[i+3],b[i+4],b[i+5])-1)<.0002,name);assert.equal(b[i+11],a.vertices[i+11]);}
}
assert.throws(()=>api.parse(raw.subarray(0,raw.length-5)));
console.log('38 assets verified: compressed SHA-256, schema, bounds, all transformed normals, tags, invalid pack rejection.');

var RallyWorldAssets=(()=>{
 'use strict';
 const layout='quad-f32le-XYZ-normal-UV-RGB-tag',pending=new Map();
 const assert=(v,m)=>{if(!v)throw Error('World assets: '+m)};
 function parse(buffer){
  const bytes=buffer instanceof Uint8Array?buffer:new Uint8Array(buffer);
  assert(bytes.length>16,'truncated pack');
  const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  assert(new TextDecoder().decode(bytes.subarray(0,8))==='FIRASSET','wrong magic');
  const h=d.getUint32(8,true),len=d.getUint32(12,true),start=16+h;
  assert(start+len===bytes.length,'pack size mismatch');
  const meta=JSON.parse(new TextDecoder().decode(bytes.subarray(16,start)));
  assert(meta.schema===1&&meta.layout===layout,'unsupported layout');
  const out=Object.create(null);let previous=0;
  for(const [key,m] of Object.entries(meta.models)){
   assert(/^[a-z][a-z0-9_]+$/.test(key),'invalid model key');
   assert(m.byteOffset===previous&&m.byteLength===m.quads*192&&m.quads>0&&m.byteOffset+m.byteLength<=len,'geometry bounds');
   assert(Array.isArray(m.bounds)&&m.bounds.length===2&&m.bounds.every(a=>a.length===3&&a.every(Number.isFinite)),'invalid bounds');
   const vertices=new Float32Array(m.quads*48);
   for(let i=0;i<vertices.length;i++)vertices[i]=d.getFloat32(start+m.byteOffset+i*4,true);
   assert(vertices.every(Number.isFinite),'nonfinite vertex');
   out[key]=Object.freeze({vertices,quads:m.quads,bounds:m.bounds.map(Object.freeze)});
   previous+=m.byteLength;
  }
  assert(previous===len,'geometry trailing bytes');
  return Object.freeze(out);
 }
 async function load(url='assets/openworld/world-assets.json'){
  if(pending.has(url))return pending.get(url);
  const p=(async()=>{
   const resp=await fetch(url);assert(resp.ok,'manifest HTTP '+resp.status);const m=await resp.json();
   assert(m.schema===1&&m.layout===layout&&/^world-assets-[0-9a-f]{14}\.bin\.gz$/.test(m.pack),'unsupported manifest');
   const base=new URL(url,globalThis.location?.href||'http://localhost/');
   const response=await fetch(new URL(m.pack,base));assert(response.ok,'pack HTTP '+response.status);
   const blob=await response.arrayBuffer();assert(blob.byteLength===m.bytes,'compressed size');
   if(globalThis.crypto?.subtle){const hash=Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',blob)),a=>a.toString(16).padStart(2,'0')).join('');assert(hash===m.sha256,'SHA-256 mismatch')}
   assert(typeof DecompressionStream!=='undefined','gzip unavailable');
   const raw=await new Response(new Blob([blob]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
   assert(raw.byteLength===m.rawBytes,'raw size mismatch');
   const dict=parse(raw);
   assert(Object.keys(dict).length===Object.keys(m.models).length&&Object.entries(m.models).every(([k,v])=>dict[k]?.quads===v.quads),'manifest model mismatch');
   return dict;
  })();pending.set(url,p);
  try{return await p}catch(e){pending.delete(url);throw e}
 }
 function transform(asset,x,y,z,heading=0,scale=1,tint=1){
  const src=asset.vertices,out=new Float32Array(src.length);
  const s=Array.isArray(scale)?scale:[scale,scale,scale];
  assert(s.every(a=>Number.isFinite(a)&&a>0),'invalid scale');
  const t=Array.isArray(tint)?tint:[tint,tint,tint],c=Math.cos(heading),r=Math.sin(heading);
  for(let i=0;i<src.length;i+=12){
   const px=src[i]*s[0],py=src[i+1]*s[1],nx=src[i+3]/s[0],ny=src[i+4]/s[1],nz=src[i+5]/s[2],n=Math.hypot(nx,ny,nz)||1;
   out[i]=x+px*c-py*r;out[i+1]=y+px*r+py*c;out[i+2]=z+src[i+2]*s[2];out[i+3]=(nx*c-ny*r)/n;out[i+4]=(nx*r+ny*c)/n;out[i+5]=nz/n;out[i+6]=src[i+6];out[i+7]=src[i+7];
   for(let j=0;j<3;j++)out[i+8+j]=Math.max(0,Math.min(1,src[i+8+j]*t[j]));out[i+11]=src[i+11];
  }return out;
 }
 return {parse,load,transform};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=RallyWorldAssets;

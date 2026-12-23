"""Patch the runtime loader after editing the steering animation.
Build the immutable, content-addressed script and cockpit mesh asset.
"""
import hashlib,re,sys
from pathlib import Path
from pack_cockpit import pack
root=Path(__file__).resolve().parents[1]/'dist'
name,sha=pack();p=root/'rally.js';s=p.read_text()
# Keep offline BUNDLE compatibility but validate its legacy trio.
old='async function Vs(r){let e=0,t={};return await Promise.all(Ri.map(async n=>{t[n]=await kl(n),r(++e/Ri.length)})),t}'
assert s.count(old)==1 or 'function parseCockpitPack(' in s
new='''function checkCockpitMesh(vertices,indices,groups){
 if(vertices.byteLength%64||indices.byteLength%4||groups.length!==12)throw Error("Cockpit mesh size is invalid");
 const n=vertices.byteLength/64, ix=new Uint32Array(indices);
 if(groups.some(x=>!Number.isSafeInteger(x)||x<=0||x%3)||groups.reduce((a,b)=>a+b,0)!==ix.length)throw Error("Cockpit mesh index counts do not match");
 for(let i=0;i<ix.length;i++)if(ix[i]>=n)throw Error("Cockpit mesh index out of range");
 // The shader skins groups 6–9; unrelated vertices must never enter them.
 const v=new Float32Array(vertices);
 let offset=0;
 for(let group=0;group<groups.length;group++){
  const end=offset+groups[group];
  if(group>=6&&group<=9){const expected=group<8?7:8;
   for(let k=offset;k<end;k++)if(v[ix[k]*16+11]!==expected)throw Error("Cockpit mesh skinned group contains incompatible vertices");
  }
  if(group===1)for(let k=offset;k<end;k++)if(v[ix[k]*16+11]===14)throw Error("Cockpit mesh body geometry entered the steering wheel");
  offset=end;
 }
 return {"cabin.raw":vertices,"indices.raw":indices,"cabin.json":groups}
}
function parseCockpitPack(buf){
 if(buf.byteLength<72)throw Error("Cockpit mesh size is invalid");
 const view=new DataView(buf),magic=String.fromCharCode(...new Uint8Array(buf,0,8));
 if(magic!=="FIRCOCK6"||view.getUint32(8,true)!==6||view.getUint32(20,true)!==12)throw Error("Cockpit mesh version is invalid");
 const nv=view.getUint32(12,true),ni=view.getUint32(16,true),vEnd=72+nv*64,end=vEnd+ni*4;
 if(end!==buf.byteLength)throw Error("Cockpit mesh size does not match header");
 const groups=Array.from({length:12},(_,i)=>view.getUint32(24+4*i,true));
 return checkCockpitMesh(buf.slice(72,vEnd),buf.slice(vEnd,end),groups);
}
async function loadCockpitPack(){
 const url="assets/REPLACE_PACK_NAME";
 const response=await fetch(url);if(!response.ok)throw Error("Cockpit mesh could not load");
 const compressed=await response.arrayBuffer();
 if(globalThis.crypto?.subtle){
  const digest=new Uint8Array(await crypto.subtle.digest("SHA-256",compressed));
  const actual=Array.from(digest,x=>x.toString(16).padStart(2,"0")).join("");
  if(actual!=="REPLACE_PACK_SHA")throw Error("Cockpit mesh file failed its integrity check");
 }
 const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream("gzip"));
 return parseCockpitPack(await new Response(stream).arrayBuffer());
}
async function Vs(r){
 let e=0,t={};
 if(globalThis.BUNDLE){
  await Promise.all(Ri.map(async n=>{t[n]=await kl(n);r(++e/Ri.length)}));
  checkCockpitMesh(t["cabin.raw"],t["indices.raw"],t["cabin.json"]);
 }else{
  const rest=Ri.filter(n=>!["cabin.raw","indices.raw","cabin.json"].includes(n)),total=rest.length+1;
  await Promise.all([loadCockpitPack().then(mesh=>{Object.assign(t,mesh);r(++e/total)}),...rest.map(async n=>{t[n]=await kl(n);r(++e/total)})]);
 }
 return t;
}'''.replace('REPLACE_PACK_NAME',name).replace('REPLACE_PACK_SHA',sha)
if old in s:s=s.replace(old,new)
else:
    # Repack after a later cabin edit, while preserving the loader code.
    s=re.sub(r'cockpit-[a-f0-9]{16}\.bin\.gz',name,s)
    s=re.sub(r'(if\(actual!==")[a-f0-9]{64}(")',lambda m:m[1]+sha+m[2],s)
p.write_text(s,encoding='utf-8',newline='\n')
# New immutable script URL; old filename stays for open tabs and older releases.
script='rally-'+hashlib.sha256(s.encode()).hexdigest()[:16]+'.js'
(root/script).write_text(s,encoding='utf-8',newline='\n')
html=root/'index.html';h=html.read_text()
assert re.search(r'<script src="rally(?:\.js\?b=\d+|-[a-f0-9]{16}\.js)">',h)
html.write_text(re.sub(r'<script src="rally(?:\.js\?b=\d+|-[a-f0-9]{16}\.js)">','<script src="'+script+'">',h),encoding='utf-8',newline='\n')
print('Runtime:',script,'mesh:',name)

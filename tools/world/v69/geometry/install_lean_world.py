"""V69: lean Open World vegetation and geometry submission. No stage/physics/camera edits.
Usage: python install_lean_world.py INPUT_RUNTIME OUTPUT_RUNTIME [--batch-only]
A startup GraphicsSettings.level() value of 0 enables the private Low profile.
Rebuild fingerprinted terrain worker from the final integrated runtime using the existing V66 script.
"""
from pathlib import Path
import argparse
P=argparse.ArgumentParser();P.add_argument('source',type=Path);P.add_argument('output',type=Path);P.add_argument('--batch-only',action='store_true');args=P.parse_args()
s=args.source.read_text()
if 'LOW_WORLD_PAGE_V69' in s:raise SystemExit('V69 world profile already installed')
def replace(a,b):
 global s
 n=s.count(a)
 if n!=1:raise RuntimeError(f'expect single marker, found {n}: {a[:100]}')
 s=s.replace(a,b,1)
# Packing is downstream of the unchanged vertex/index generation and exact facies assignment.
replace("function makeMesh(gl,data,skipAnalyticLake=false){","function makeMesh(gl,data,skipAnalyticLake=false,pageTarget=null){")
replace("hi=[-Infinity,-Infinity,-Infinity],vao=gl.createVertexArray(),vbo=gl.createBuffer(),ibo=gl.createBuffer(),weighted=data.transition", "hi=[-Infinity,-Infinity,-Infinity],vao=pageTarget?null:gl.createVertexArray(),vbo=pageTarget?null:gl.createBuffer(),ibo=pageTarget?null:gl.createBuffer(),weighted=data.transition")
replace("gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW);\n let off=0;", """if(pageTarget)return pageTarget(verts,indices,stride,n,[0,0,...lo,...hi]);
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW);
 let off=0;""")
replace(" // WORLD_RANGE_DIAGNOSTIC_V66: opt-in comparison only, no default change.", """ // LOW_WORLD_PAGE_V69: exact far terrain. A 4x4 page owns one bound VAO.
 // The individual tile bounds/indices and existing frustum/horizon decisions are retained.
 // Only already-visible contiguous index ranges share a draw; no invisible cells are submitted.
 const leanWorld=globalThis.GraphicsSettings?.level?.()===0;
 const pagesV69=new Map(),activePagesV69=[],otherMeshesV69=[];
 let allocV69=0,usedV69=0;
 function pageTerrainV69(ix,iz,verts,idx,stride,quads,bounds){
   const vertices=verts.length/stride,count=idx.length,slot=((iz%4+4)%4)*4+((ix%4+4)%4),
    key=Math.floor(ix/4)+':'+Math.floor(iz/4)+':'+stride+':'+vertices+':'+count;
   let a=pagesV69.get(key);
   if(!a){
    const short=vertices*16<=65536,indices=short?new Uint16Array(16*count):new Uint32Array(16*count);
    for(let b=0;b<16;b++)for(let k=0;k<count;k++)indices[b*count+k]=b*vertices+idx[k];
    a={key,vao:gl.createVertexArray(),vbo:gl.createBuffer(),ibo:gl.createBuffer(),live:0,visible:0,
       type:short?5123:5125,ibytes:short?2:4,count,bytes:16*verts.byteLength+indices.byteLength};
    gl.bindVertexArray(a.vao);gl.bindBuffer(gl.ARRAY_BUFFER,a.vbo);gl.bufferData(gl.ARRAY_BUFFER,verts.byteLength*16,gl.STATIC_DRAW);
    let off=0;for(const [i,len] of (stride===20?[3,3,2,3,1,1,4,3]:[3,3,2,3,1,1]).entries()){
     gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,len,gl.FLOAT,false,stride*4,off);off+=len*4;}
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,a.ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    allocV69+=a.bytes;pagesV69.set(key,a);
   }
   const bit=1<<slot;if(a.live&bit)throw Error("terrain slot already live");
   gl.bindBuffer(gl.ARRAY_BUFFER,a.vbo);gl.bufferSubData(gl.ARRAY_BUFFER,slot*verts.byteLength,verts);
   a.live|=bit;const bytes=verts.byteLength+count*a.ibytes;usedV69+=bytes;
   return {vao:a.vao,vbo:a.vbo,ibo:a.ibo,vertices,count,indexType:a.type,bytes,quads,bounds,page:a,slot};
 }
 function freePageTileV69(m){
   const p=m.page;p.live&=~(1<<m.slot);usedV69-=m.bytes;
   if(!p.live){pagesV69.delete(p.key);allocV69-=p.bytes;gl.deleteBuffer(p.vbo);gl.deleteBuffer(p.ibo);gl.deleteVertexArray(p.vao);}
 }
 function submitPagesV69(){
   let calls=0;
   for(const p of activePagesV69){
    const mask=p.visible&p.live;gl.bindVertexArray(p.vao);
    for(let i=0;i<16;){if(!(mask&(1<<i))){i++;continue;}const first=i++;while(i<16&&(mask&(1<<i)))i++;
     gl.drawElements(gl.TRIANGLES,(i-first)*p.count,p.type,first*p.count*p.ibytes);calls++;}
    p.visible=0;
   }
   activePagesV69.length=0;return calls;
 }
 // WORLD_RANGE_DIAGNOSTIC_V66: opt-in comparison only, no default change.""")
replace("mesh=makeMesh(gl,packWorldFaciesV65(world,base,i,j),!clip);","mesh=makeMesh(gl,packWorldFaciesV65(world,base,i,j),!clip,leanWorld&&detail===COARSE?(v,d,stride,n,bb)=>pageTerrainV69(i,j,v,d,stride,n,bb):null);")
replace("function drop(m){if(!m)return;if(m.horizonMinimum)horizonRevision++;gl.deleteBuffer(m.vbo);","function drop(m){if(!m)return;if(m.horizonMinimum)horizonRevision++;if(m.page){freePageTileV69(m);return;}gl.deleteBuffer(m.vbo);")
a="gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.count,m.indexType,0);stats.draws++;}}}"
b="""if(leanWorld){
  if(m.page){const p=m.page;if(!p.visible)activePagesV69.push(p);p.visible|=1<<m.slot;}
  else otherMeshesV69.push(m);
 }else {gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.count,m.indexType,0);stats.draws++;}}}
 if(leanWorld){
  const batches=submitPagesV69();stats.draws+=batches;
  for(const m of otherMeshesV69){gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.count,m.indexType,0);stats.draws++;}
  otherMeshesV69.length=0;
  (stats.lowPages??={}).allocated=allocV69;stats.lowPages.used=usedV69;stats.lowPages.count=pagesV69.size;
  if(pass===0)stats.lowPages.mainPageDraws=batches;
 }}"""
replace(a,b)
if not args.batch_only:
 # Keep the original two full photographic profiles for every tree out to the stock horizon.
 # Existing smooth blend routes from near authored mesh into its matching photographed shape.
 # Near foliage remains dense, far herbs fade at continuous radii; no frame/random-based thinning.
 replace("const {g,cs,sn,high,tint}=v,model=pass===3?1:pass===1?0:1-ease((d-(small?71:90))/(small?69:84));", """const {g,cs,sn,high,tint}=v,model=pass===3?1:pass===1?0:leanWorld?1-ease((d-31)/57):1-ease((d-(small?71:90))/(small?69:84));""")
 replace("0,i===0?(pass===0?(small?36:48):24):i===1?10:4,a.length/16)", "0,i===0?(leanWorld?12:pass===0?(small?36:48):24):i===1?10:4,a.length/16)")
 replace("const eligible=(pass===3?155:pass===1||pass===2?300:small?405:565)+.708*TILE;", "const eligible=(pass===3?155:leanWorld?190:pass===1||pass===2?300:small?405:565)+.708*TILE;")
 replace("if(bd>(pass===3?115:pass===1||pass===2?205:small?405:565)+23||","if(bd>(pass===3?115:leanWorld?190:pass===1||pass===2?205:small?405:565)+23||")
 replace("r=pass===3?108:pass===1||pass===2?Math.min(200,o.maxRange):o.maxRange;", "r=pass===3?108:leanWorld?Math.min(185,o.maxRange*(o.kind===1?.54:.65)):pass===1||pass===2?Math.min(200,o.maxRange):o.maxRange;")
 replace("const near=small?130:200,far=small?205:295;", "const near=leanWorld?60:small?130:200,far=leanWorld?123:small?205:295;")
 replace("const visibleRadius=(small?405:565)+.708*TILE,prewarm=small?170:218;", "const visibleRadius=(leanWorld?190:small?405:565)+.708*TILE,prewarm=small?170:218;")
args.output.write_text(s)
print('Installed V69 low open-world geometry & foliage' if not args.batch_only else 'Installed isolated exact terrain page renderer')


from pathlib import Path
import hashlib,re,sys
p=Path(sys.argv[1] if len(sys.argv)>1 else 'dist/rally.js')
s=p.read_text()
def rep(a,b):
 global s
 if s.count(a)!=1:raise ValueError(f'{s.count(a)} {a[:120]}')
 s=s.replace(a,b,1)
# Pack exactly the original renderer attributes in the worker; local source
# fallbacks retain the original makeMesh() path. Chunk only runtime GL copies.
fn="""function packObjectsPC(data){
 const vertices=data.length/13,n=vertices/4;if(!Number.isInteger(n))throw Error('bad object quad data');
 const verts=Float32Array.from(data),indices=vertices<65537?new Uint16Array(n*6):new Uint32Array(n*6);
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<data.length;i+=13){const x=data[i],y=data[i+1],z=data[i+2],dz=Math.abs(data[i+12]);lo[0]=Math.min(lo[0],x);hi[0]=Math.max(hi[0],x);lo[1]=Math.min(lo[1],y);hi[1]=Math.max(hi[1],y);lo[2]=Math.min(lo[2],z-dz);hi[2]=Math.max(hi[2],z+dz);}
 for(let i=0,k=0;i<vertices;i+=4){indices[k++]=i;indices[k++]=i+1;indices[k++]=i+2;indices[k++]=i;indices[k++]=i+2;indices[k++]=i+3;}
 return {verts,indices,vertices,n,bounds:[0,0,...lo,...hi]};
}
function* uploadObjectsPC(gl,pack,incremental){
 if(!pack.vertices)return null;
 const {verts,indices,vertices,n,bounds}=pack,vao=gl.createVertexArray(),vbo=gl.createBuffer(),ibo=gl.createBuffer();
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
 if(incremental){gl.bufferData(gl.ARRAY_BUFFER,verts.byteLength,gl.STATIC_DRAW);yield 'object buffer allocation';}
 else gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW);
 // VAO state can be rebound by the main renderer between these uploads.
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
 let off=0;for(const [i,len] of [3,3,2,3,1,1].entries()){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,len,gl.FLOAT,false,52,off);off+=len*4;}
 if(incremental)for(let i=0;i<verts.length;i+=131072){gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferSubData(gl.ARRAY_BUFFER,i*4,verts.subarray(i,Math.min(verts.length,i+131072)));yield 'object vertex chunk';}
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);
 if(incremental){gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices.byteLength,gl.STATIC_DRAW);yield 'object index allocation';
  const count=Math.floor(524288/indices.BYTES_PER_ELEMENT);for(let i=0;i<indices.length;i+=count){gl.bindVertexArray(vao);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER,i*indices.BYTES_PER_ELEMENT,indices.subarray(i,Math.min(indices.length,i+count)));yield 'object index chunk';}}
 else gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
 return {vao,vbo,ibo,vertices,count:indices.length,indexType:vertices<65537?5123:5125,bytes:verts.byteLength+indices.byteLength,quads:n,bounds};
}
"""
i=s.index('function makeMesh(gl,data,skipAnalyticLake=false,pageTarget=null)');s=s[:i]+fn+s[i:]
rep('if(compatible&&generated?.objects){o=generated.objects;yield \'worker props\';}\n   else o=yield* objectSteps(world,ix,iz,assets,tile.features,{small,full,fine});\n   tile.objects=makeMesh(gl,o);','if(compatible&&generated?.objectPack){tile.objects=yield* uploadObjectsPC(gl,generated.objectPack,tick>1);}\n   else {o=yield* objectSteps(world,ix,iz,assets,tile.features,{small,full,fine});tile.objects=makeMesh(gl,o);}')
rep('||!(msg.objects instanceof Float64Array)||msg.objects.length%52!==0','||!msg.objectPack||!(msg.objectPack.verts instanceof Float32Array)||!ArrayBuffer.isView(msg.objectPack.indices)||msg.objectPack.verts.length!==msg.objectPack.vertices*13||msg.objectPack.indices.length!==msg.objectPack.n*6')
rep('features:msg.features,objects:msg.objects,opts','features:msg.features,objectPack:msg.objectPack,opts')
rep('SHOULDER,objectData};','SHOULDER,objectData,packObjectsPC};')
# Rebuild worker from this exact main WorldRender module, keeping previous
# extracted dependencies and event initialization.
old=re.search(r"new root.URL\('(world-geometry-worker-[a-f0-9]{16}\.js)',base\)",s).group(1)
w=(p.parent/old).read_text()
a=w.index('(function(root,factory)',w.index('let Greenvale;'));b=w.index('\n});',a)+4
j=s.index('root.WorldRender=api;');sa=s.rfind('(function(root,factory)',0,j);sb=s.index('\n});',j)+4
w=w[:a]+s[sa:sb]+w[b:]
w=w.replace("objects=Float64Array.from(r.objectData(world,ix,iz,assets,features,opts)),","objectPack=r.packObjectsPC(r.objectData(world,ix,iz,assets,features,opts)),")
w=w.replace('features,objects},[a.buffer,f.buffer,b.buffer,c.buffer,objects.buffer]','features,objectPack},[a.buffer,f.buffer,b.buffer,c.buffer,objectPack.verts.buffer,objectPack.indices.buffer]')
oldfp=re.search(r"const fingerprint='([a-f0-9]{64})';",s).group(1)
fp=hashlib.sha256(w.replace(oldfp,'__FP__').encode()).hexdigest()
new='world-geometry-worker-'+fp[:16]+'.js'
s=s.replace(oldfp,fp,1).replace(old,new,1)
w=w.replace(oldfp,fp,1)
(p.parent/new).write_text(w)
# Old new-worker was never deployed; remove it, preserve V74 shipping workers.
(p.parent/old).unlink()
p.write_text(s)
print(new)

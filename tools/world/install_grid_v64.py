"""Open World only, indexed terrain grids with exact vertex values. No detail change.
Use after current V63/V64 source installers: python tools/world/install_grid_v64.py tools/world/render.js dist/rally.js
The six-triangle order, attribute values, current LOD geometry and original draw order are preserved.
"""
from pathlib import Path
import sys
HEAD='function makeTerrain(world,ix,iz,step){'
NEW='function makeTerrain(world,ix,iz,step,compact=false){'
loop=''' for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const v=[grid[j*N+i],grid[j*N+i+1],grid[(j+1)*N+i+1],grid[(j+1)*N+i]];const norms=v.map(p=>{const i=Math.round((p.x-x0)/step),j=Math.round((p.z-z0)/step),l=grid[j*N+Math.max(0,i-1)],r=grid[j*N+Math.min(N-1,i+1)],d=grid[Math.max(0,j-1)*N+i],u=grid[Math.min(N-1,j+1)*N+i],nx=(l.y-r.y)/Math.max(step,r.x-l.x),ny=(d.y-u.y)/Math.max(step,u.z-d.z),n=Math.hypot(nx,ny,1);return[nx/n,ny/n,1/n]});quad(out,v.map(p=>[p.x,p.z,p.y-.065]),v.map(p=>p.c),v.map(p=>p.u),2,v.map(p=>p.m),norms);}'''
nloop=''' // WORLD_GRID_V64. The original quad stream duplicated each terrain corner
 // up to four times although all fields are equal. Keep the precise sampled
 // normals/heights/colour/morph inputs, then index the one real grid corner.
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const p=grid[j*N+i],l=grid[j*N+Math.max(0,i-1)],r=grid[j*N+Math.min(N-1,i+1)],d=grid[Math.max(0,j-1)*N+i],u=grid[Math.min(N-1,j+1)*N+i],
   nx=(l.y-r.y)/Math.max(step,r.x-l.x),ny=(d.y-u.y)/Math.max(step,u.z-d.z),n=Math.hypot(nx,ny,1);p.normal=[nx/n,ny/n,1/n];
  if(compact)out.push(p.x,p.z,p.y-.065,...p.normal,...p.u,...p.c,2,p.m);
 }
 if(compact)out.gridN=N;
 else for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const v=[grid[j*N+i],grid[j*N+i+1],grid[(j+1)*N+i+1],grid[(j+1)*N+i]];
  quad(out,v.map(p=>[p.x,p.z,p.y-.065]),v.map(p=>p.c),v.map(p=>p.u),2,v.map(p=>p.m),v.map(p=>p.normal));}'''
meshstart='function makeMesh(gl,data){'
meshend='\nfunction create(gl,world,loaded,params={})'
newmesh='''function makeMesh(gl,data){
 if(!data.length)return null;const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity],vao=gl.createVertexArray(),vbo=gl.createBuffer(),ibo=gl.createBuffer(),weighted=data.transition?.length===data.length/13*7, stride=weighted?20:13,vertices=data.length/13,N=data.gridN||0,G=N*N,gq=N?(N-1)*(N-1):0,n=gq+(vertices-G)/4;
 if(!Number.isInteger(n))throw Error("incomplete terrain mesh");
 const verts=new Float32Array(vertices*stride),short=vertices<65537,indices=short?new Uint16Array(n*6):new Uint32Array(n*6);
 for(let i=0;i<data.length;i+=13){
  const dz=Math.abs(data[i+12]),x=data[i],y=data[i+1],z=data[i+2];
  if(x<lo[0])lo[0]=x;if(x>hi[0])hi[0]=x;if(y<lo[1])lo[1]=y;if(y>hi[1])hi[1]=y;
  if(z-dz<lo[2])lo[2]=z-dz;if(z+dz>hi[2])hi[2]=z+dz;
 }
 if(weighted){for(let i=0;i<vertices;i++){for(let j=0;j<13;j++)verts[i*stride+j]=data[i*13+j];for(let j=0;j<7;j++)verts[i*stride+13+j]=data.transition[i*7+j];}}
 else verts.set(data);
 let k=0;
 for(let z=0;z<N-1;z++)for(let x=0;x<N-1;x++){const a=z*N+x,b=a+1,d=a+N,c=d+1;indices[k++]=a;indices[k++]=b;indices[k++]=c;indices[k++]=a;indices[k++]=c;indices[k++]=d;}
 for(let i=G;i<vertices;i+=4){indices[k++]=i;indices[k++]=i+1;indices[k++]=i+2;indices[k++]=i;indices[k++]=i+2;indices[k++]=i+3;}
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW);
 let off=0;for(const [i,len] of (weighted?[3,3,2,3,1,1,4,3]:[3,3,2,3,1,1]).entries()){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,len,gl.FLOAT,false,stride*4,off);off+=len*4;}
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
 return {vao,vbo,ibo,vertices,count:indices.length,indexType:short?5123:5125,bytes:verts.byteLength+indices.byteLength,quads:n,bounds:[0,0,...lo,...hi]};
}'''
def swap(s,a,b):
 if b in s:return s
 if s.count(a)!=1:raise ValueError("Unknown anchor "+a[:70]+" count="+str(s.count(a)))
 return s.replace(a,b,1)
for name in sys.argv[1:]:
 p=Path(name);s=p.read_text();s=swap(s,HEAD,NEW);s=swap(s,loop,nloop)
 a=s.index(meshstart);b=s.index(meshend,a);s=s[:a]+newmesh+s[b:]
 s=s.replace('makeMesh(gl,makeTerrain(world,ix,iz,detail))','makeMesh(gl,makeTerrain(world,ix,iz,detail,true))')
 s=swap(s,'gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_INT,0);stats.draws++','gl.drawElements(gl.TRIANGLES,m.count,m.indexType,0);stats.draws++')
 p.write_text(s);print(p)

"""Second, measured Low option: attribute-safe far shoulder reduction + stable canopy sampling.
Run after install_lean_world.py. No new resources/assets, no changes to driveHeight/world data.
"""
from pathlib import Path
import argparse
p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('output',type=Path);q=p.parse_args();s=q.source.read_text()
def sub(a,b):
 global s
 if s.count(a)!=1:raise ValueError((a[:68],s.count(a)))
 s=s.replace(a,b,1)
sub("const pagesV69=new Map(),activePagesV69=[],otherMeshesV69=[];", """const pagesV69=new Map(),activePagesV69=[],otherMeshesV69=[];
 // LOW_WORLD_SHOULDERS_V69: full pavement, junctions & contact stay intact. At very
 // large distances contract only redundant intermediate transverse shoulder strips.
 // No tile load or geometry swap on approach: both IBOs are already resident.
 function roadMeshV69(gl,data){
   const m=makeMesh(gl,data);if(!m||!leanWorld)return m;
   const n=data.length/52,ids=[],tag=i=>Math.round(data[i*52+11]);
   const at=(v,j)=>data[v*13+j],quad=(a,b,c,d)=>ids.push(a,b,c,a,c,d),original=i=>quad(i*4,i*4+1,i*4+2,i*4+3);
   let reduced=0,maxErr=0;
   for(let q=0;q<n;){
    const t=tag(q);let fit=q+14<=n&&t>=50&&t<=56&&tag(q+1)===t;
    const shoulder=t===55||t===56?58:57;
    if(fit)for(let r=q+2;r<q+14;r++)if(tag(r)!==shoulder){fit=false;break;}
    if(!fit){original(q++);continue;}
    original(q);original(q+1);
    // Six strips on each side -> two contiguous three-strip bands where the existing
    // generated endpoints, shared vertices and height error certify it is safe.
    for(let side=0;side<2;side++)for(let j=0;j<6;j+=3){
     const v=[0,1,2].map(k=>(q+2+2*(j+k)+side)*4);
     const from=side?v[0]:v[2],to=side?v[2]:v[0],A=from,B=from+1,C=to+2,D=to+3;
     let good=true,err=0;
     // Match both stations in XY, raw height, morphed height, and transverse UV.
     // Prop/junction rings cannot pass this topology test by accidental material tag.
     for(let k=0;k<2;k++)for(const [c,d] of (side?[[v[k]+2,v[k+1]+1],[v[k]+3,v[k+1]]]:[[v[k],v[k+1]+3],[v[k]+1,v[k+1]+2]])){
      for(const t of [0,1,2,6,7,12])if(Math.abs(at(c,t)-at(d,t))>.001)good=false;
     }
     const h=(v,blend)=>at(v,2)+blend*at(v,12);
     for(const blend of [0,1]){
      const a=h(A,blend),b=h(B,blend),c=h(C,blend),d=h(D,blend);
      let residual=0;
      for(let k=0;k<3;k++)for(let u=0;u<4;u++){
       const x=v[k]+u,distU=(at(x,6)-at(A,6))/(at(D,6)-at(A,6));
       if(!Number.isFinite(distU)||distU<-.001||distU>1.001){good=false;continue;}
       const pred=u===0||u===3?a+distU*(d-a):b+distU*(c-b);
       residual=Math.max(residual,Math.abs(h(x,blend)-pred));
      }
      // Conservative bilinear-versus-planar twist allowance for both diagonals.
      err=Math.max(err,residual+Math.abs((d-a)-(c-b)));
     }
     if(good&&err<=.16){quad(A,B,C,D);reduced+=4;maxErr=Math.max(maxErr,err);}
     else for(const x of v)original(x/4);
    }
    q+=14;
   }
   if(reduced>0){const short=m.indexType===5123,d=short?new Uint16Array(ids):new Uint32Array(ids);
    m.lowFar=gl.createBuffer();m.lowVAO=gl.createVertexArray();m.lowCount=d.length;m.lowMaxError=maxErr;
    gl.bindVertexArray(m.lowVAO);gl.bindBuffer(gl.ARRAY_BUFFER,m.vbo);const w=data.transition?.length===data.length/13*7,stride=w?20:13;let off=0;
    for(const [i,len] of (w?[3,3,2,3,1,1,4,3]:[3,3,2,3,1,1]).entries()){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,len,gl.FLOAT,false,stride*4,off);off+=len*4;}
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.lowFar);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,d,gl.STATIC_DRAW);
    gl.bindVertexArray(m.vao);
   }
   return m;
 }
 function farShoulderSafeV69(m,x,y){const b=m.bounds,dx=Math.max(0,b[2]-x,x-b[5]),dy=Math.max(0,b[3]-y,y-b[6]);return dx*dx+dy*dy>=1200*1200;}
""")
sub('road:makeMesh(gl,generated?.road??makeRoad(world,ix,iz))','road:roadMeshV69(gl,generated?.road??makeRoad(world,ix,iz))')
sub("if(m.page){freePageTileV69(m);return;}gl.deleteBuffer(m.vbo);","if(m.page){freePageTileV69(m);return;}if(m.lowFar){gl.deleteBuffer(m.lowFar);gl.deleteVertexArray(m.lowVAO);}gl.deleteBuffer(m.vbo);")
sub("for(const m of otherMeshesV69){gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.count,m.indexType,0);stats.draws++;}", """let fcount=0,fsaved=0,ferr=0;for(const m of otherMeshesV69){
   if(pass===0&&m.lowFar&&farShoulderSafeV69(m,cx,cz)){
    gl.bindVertexArray(m.lowVAO);gl.drawElements(gl.TRIANGLES,m.lowCount,m.indexType,0);
    fcount++;fsaved+=(m.count-m.lowCount)/3;ferr=Math.max(ferr,m.lowMaxError);
   }else{gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.count,m.indexType,0);}stats.draws++;}
  if(pass===0)stats.lowShoulders={tiles:fcount,trianglesSaved:fsaved,conservativeHeightErrorMetres:ferr};""")
sub("rows.push({p,b,data:null});}", """const rec={p,b,data:null};if(leanWorld){
   // World-anchored, deterministic. Keep a permanent representative in EVERY
   // occupied 64m bin, preserving isolated landmark trees even in the far forest.
   const h=Math.sin(p.x*12.9898+p.z*78.233)*43758.5453;rec.rank=h-Math.floor(h);
   if(!b.keeper||rec.rank<b.keeper.rank)b.keeper=rec;
  }rows.push(rec);}""")
sub("const d=Math.hypot(dx,dz);if(d>treeLimit)continue;","""const d=Math.hypot(dx,dz);if(d>treeLimit)continue;let lowCover=1;
     if(leanWorld&&rec!==b.keeper&&rec.rank>.15){
      const a=(1-rec.rank)/.85,end=112+750*a*a;
      lowCover=1-ease((d-end)/155);if(lowCover<=.025)continue;
     }""")
sub("g+.25*cover);","g+.25*cover*lowCover);")
q.output.write_text(s);print('Installed measured distant-detail tradeoff, retained near pavement and silhouette.')


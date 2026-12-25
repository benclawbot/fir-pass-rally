#!/usr/bin/env python3
"""Exact selected-car frustum culling using existing triangle-index order.
Run against V68-derived dist/rally.js after independent graphics patches.
Does not rewrite or replace any asset, material, vertex, or shadow/probe draw.
"""
from pathlib import Path
import argparse
p=argparse.ArgumentParser()
p.add_argument('--bundle',required=True)
p.add_argument('--out')
a=p.parse_args()
f=Path(a.bundle)
s=f.read_text()
if 'RALLY_PLAYER_ROOF_FRUSTUM_V69' in s: raise SystemExit('already installed')
def replace_exact(old,new):
 global s
 if s.count(old)!=1: raise SystemExit('anchor changed: '+old[:180])
 s=s.replace(old,new)
insert=r"""
// RALLY_PLAYER_ROOF_FRUSTUM_V69
// Indexed source triangles remain byte-for-byte unchanged and in their original
// order. A group is omitted ONLY when every possible vertex is outside the
// same homogeneous clip-space plane, with a safe local-space margin. Axles
// have independent bounds so steering and spinning wheels never leave them.
// The full mesh remains in the caster/light path; the hood never loses the
// shadow or reflections of its invisible parts. This affects World roof only.
function roofCullRanges(buffers){
 const vertices=new DataView(buffers.vertices.buffer,buffers.vertices.byteOffset,buffers.vertices.byteLength);
 const pages=[];
 function make(start,end){
  const out=[];
  for(let first=start;first<end;first+=2304){
   const last=Math.min(first+2304,end),bounds=[];
   for(let k=first;k<last;k++){
    const off=buffers.index[k]*buffers.stride;
    const x=vertices.getFloat32(off,true),y=vertices.getFloat32(off+4,true),z=vertices.getFloat32(off+8,true);
    if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z))return null;
    const raw=vertices.getUint8(off+23)>>5,axle=raw<=4?raw:0;
    let b=bounds[axle];
    if(!b){b=[x,y,z,x,y,z];bounds[axle]=b;}
    else {b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.min(b[2],z);b[3]=Math.max(b[3],x);b[4]=Math.max(b[4],y);b[5]=Math.max(b[5],z);}
   }
   const active=[];
   for(let i=0;i<5;i++)if(bounds[i])active.push([i,bounds[i]]);
   out.push({first,last,active});
  }
  return out;
 }
 function batches(start,end){const p=make(start,end);pages.push(p);return p;}
 if(!batches(0,buffers.solid)||!batches(buffers.solid,buffers.index.length))return null;
 function frame(vp,tyres,which){
  const p=pages[which],start=which?buffers.solid:0,end=which?buffers.index.length:buffers.solid;
  const fallback=[[start,end]];
  if(!p||!vp||vp.length!==16||!vp.every(Number.isFinite)||tyres.length!==4||tyres.some(m=>m.length!==16||!m.every(Number.isFinite)))return fallback;
  // Use the same single-precision coefficients actually sent to WebGL.
  const a=Array.from(vp,Math.fround),local=[];
  for(let i=0;i<3;i++)for(const sign of [-1,1])local.push([a[3]+sign*a[i],a[7]+sign*a[i+4],a[11]+sign*a[i+8],a[15]+sign*a[i+12]]);
  // The homogeneous clip plane is invariant under the per-axle matrices;
  // transform it into each source wheel's coordinate system just once.
  const matrices=tyres.map(m=>Array.from(m,Math.fround));
  const planes=local.map(l=>[l,...matrices.map(m=>[0,4,8,12].map(j=>l[0]*m[j]+l[1]*m[j+1]+l[2]*m[j+2]+l[3]*m[j+3]))].map(q=>{
   const scale=Math.hypot(q[0],q[1],q[2]);
   // 2cm conservative expansion plus absolute float arithmetic guard.
   return [q[0],q[1],q[2],q[3],.02*scale+1e-5*Math.max(1,Math.abs(q[3]),scale)];
  }));
  const visible=[];
  for(const g of p){
   let outside=false;
   for(const ps of planes){
    let outsidePlane=true;
    for(const [axle,b] of g.active){
     const q=ps[axle],v=q[0]*b[q[0]>=0?3:0]+q[1]*b[q[1]>=0?4:1]+q[2]*b[q[2]>=0?5:2]+q[3];
     if(!(v< -q[4])){outsidePlane=false;break;}
    }
    if(outsidePlane){outside=true;break;}
   }
   if(outside)continue;
   if(visible.length&&visible[visible.length-1][1]===g.first)visible[visible.length-1][1]=g.last;
   else visible.push([g.first,g.last]);
  }
  // Cap CPU draw submission cost on slow mobile drivers. Reinsert the SMALLEST
  // culled gaps until at most 12 contiguous draws remain, keeping original
  // relative order. No hidden mesh simplification, new vertex/index uploads,
  // or extra draw pass. Avoid fragmentation when savings would be trivial.
  while(visible.length>12){
   let at=0,gap=Infinity;
   for(let i=0;i<visible.length-1;i++)if(visible[i+1][0]-visible[i][1]<gap){gap=visible[i+1][0]-visible[i][1];at=i;}
   visible[at][1]=visible[at+1][1];visible.splice(at+1,1);
  }
  const remaining=visible.reduce((n,b)=>n+b[1]-b[0],0);
  return remaining>=(end-start)*.91?fallback:visible;
 }
 return {frame};
}
"""
replace_exact('function makeVehicle(gl,mesh,stage,small,bind,compile){',insert+'\nfunction makeVehicle(gl,mesh,stage,small,bind,compile){')
replace_exact('const buffers=unpackSedan(mesh),vao=gl.createVertexArray();','const buffers=unpackSedan(mesh),vao=gl.createVertexArray();\n const roofCull=stage?.world?roofCullRanges(buffers):null;')
replace_exact('  for(let j=0;j<4;j++)gl.uniformMatrix4fv(u["wheel"+j],false,x.vehicle.tyre[j]);\n }','  for(let j=0;j<4;j++)gl.uniformMatrix4fv(u["wheel"+j],false,x.vehicle.tyre[j]);\n  return localVP.elements;\n }')
replace_exact('  pose(car,x,x.world);\n  const u=car.u,v=x.vehicle;', '''  const localVP=pose(car,x,x.world);
  const u=car.u,v=x.vehicle;
  const drawBody=(which)=>{
   const start=which?buffers.solid:0,end=which?buffers.index.length:buffers.solid;
   if(x.roof&&roofCull){for(const [first,last] of roofCull.frame(localVP,v.tyre,which))gl.drawElements(gl.TRIANGLES,last-first,gl.UNSIGNED_INT,first*4);}
   else gl.drawElements(gl.TRIANGLES,end-start,gl.UNSIGNED_INT,start*4);
  };''')
replace_exact('  gl.uniform4fv(u.soilState,v.soilState||[0,0,0,0]);\n  gl.drawElements(gl.TRIANGLES,buffers.solid,gl.UNSIGNED_INT,0);','  gl.uniform4fv(u.soilState,v.soilState||[0,0,0,0]);\n  drawBody(0);')
replace_exact('  gl.depthMask(false);\n  gl.drawElements(gl.TRIANGLES,buffers.index.length-buffers.solid,gl.UNSIGNED_INT,buffers.solid*4);','  gl.depthMask(false);\n  drawBody(1);')
Path(a.out or a.bundle).write_text(s)

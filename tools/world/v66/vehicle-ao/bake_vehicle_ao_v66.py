"""Blender background: deterministic finite-radius mesh ambient visibility.
Input active FIRCAR01 packed model; change ONLY signed-short AO channel.
Run: blender -b --threads 1 --python bake_vehicle_ao_v66.py -- --id works --input FILE --output DIR [--alpha ALPHA.npy]
"""
import argparse,gzip,hashlib,json,math,struct,sys,time
from pathlib import Path
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

p=argparse.ArgumentParser()
p.add_argument('--id',required=True,choices=['works','bmw','ferrari'])
p.add_argument('--input',type=Path,required=True);p.add_argument('--output',type=Path,required=True)
p.add_argument('--alpha',type=Path);p.add_argument('--samples',type=int,default=48);p.add_argument('--verify-samples',type=int,default=768)
a=p.parse_args(sys.argv[sys.argv.index('--')+1:]);start=time.perf_counter()
assert a.samples>=24
packed=a.input.read_bytes();raw=gzip.decompress(packed);magic,n,ni,solid,stride=struct.unpack_from('<8sIIII',raw,0)
assert magic==b'FIRCAR01' and stride in (24,32) and len(raw)==24+n*stride+4*ni and solid%3==0
pos=np.ndarray((n,3),dtype='<f4',buffer=raw,offset=24,strides=(stride,4)).astype(np.float64)
normalCode=np.ndarray((n,3),dtype='<i2',buffer=raw,offset=36,strides=(stride,2)).copy()
originalAO=np.ndarray((n,),dtype='<i2',buffer=raw,offset=42,strides=(stride,)).copy()
tags=np.ndarray((n,),dtype=np.uint8,buffer=raw,offset=47,strides=(stride,)).copy()
part,joint=tags%32,tags//32
tri=np.frombuffer(raw,dtype='<u4',offset=24+n*stride,count=ni).reshape(-1,3)
ti=tri[:solid//3];jointTri=joint[ti[:,0]];partTri=part[ti[:,0]]
assert np.all(joint[ti]==jointTri[:,None])
# Keep genuine transparent glass, lamp emitter/optics and the original plate.
eligible=~np.isin(part,[2,8,9,10,11,15,16,19,20])
# Zero imported normals are resolved only for bake rays, never edited in the asset.
N=normalCode.astype(float)/32767.;length=np.linalg.norm(N,axis=1);bad=length<1e-6
if bad.any():
  cp=np.cross(pos[ti[:,1]]-pos[ti[:,0]],pos[ti[:,2]]-pos[ti[:,0]])
  incident=np.zeros_like(N)
  for k in range(3):np.add.at(incident,ti[:,k],cp)
  N[bad]=incident[bad];length=np.linalg.norm(N,axis=1)
eligible&=length>1e-8
N/=np.maximum(length[:,None],1e-8)
verts=[Vector(v) for v in pos]
# Alpha-aware intersections for Subaru's original livery/grilles.
alpha=None;alphaMaybe=np.zeros(len(ti),bool);uv=None
if a.alpha:
  assert stride==32
  alpha=np.load(a.alpha);ah,aw=alpha.shape
  uv=np.ndarray((n,2),dtype='<f4',buffer=raw,offset=48,strides=(stride,4)).astype(float)
  cut=(alpha<123).astype('int32');integral=np.pad(cut.cumsum(0,dtype='int32').cumsum(1,dtype='int32'),((1,0),(1,0)))
  ii=np.flatnonzero(partTri==17);uvt=uv[ti[ii]]
  x0=np.clip(np.floor(uvt[:,:,0].min(1)*aw-1.5).astype(int),0,aw-1);x1=np.clip(np.ceil(uvt[:,:,0].max(1)*aw+1.5).astype(int),1,aw)
  y0=np.clip(np.floor(uvt[:,:,1].min(1)*ah-1.5).astype(int),0,ah-1);y1=np.clip(np.ceil(uvt[:,:,1].max(1)*ah+1.5).astype(int),1,ah)
  alphaMaybe[ii]=(integral[y1,x1]-integral[y0,x1]-integral[y1,x0]+integral[y0,x0])>0
  del integral,cut
  print('Alpha-aware occluder candidates',int(alphaMaybe.sum()),'of',len(ti),flush=True)
def opaque_at(index,location):
  if alpha is None or not alphaMaybe[index]:return True
  ids=ti[index];x0,x1,x2=verts[ids[0]],verts[ids[1]],verts[ids[2]]
  e0=x1-x0;e1=x2-x0;e2=location-x0;d00=e0.dot(e0);d01=e0.dot(e1);d11=e1.dot(e1);d20=e2.dot(e0);d21=e2.dot(e1)
  den=d00*d11-d01*d01
  if abs(den)<1e-20:return True
  b=(d11*d20-d01*d21)/den;c=(d00*d21-d01*d20)/den
  u,v=(1-b-c)*uv[ids[0]]+b*uv[ids[1]]+c*uv[ids[2]]
  px=max(0,min(aw-1,u*aw-.5));py=max(0,min(ah-1,v*ah-.5));ix=int(px);iy=int(py)
  fx,fy=px-ix,py-iy;ix2=min(aw-1,ix+1);iy2=min(ah-1,iy+1)
  val=(1-fy)*((1-fx)*float(alpha[iy,ix])+fx*float(alpha[iy,ix2]))+fy*((1-fx)*float(alpha[iy2,ix])+fx*float(alpha[iy2,ix2]))
  return val>=.48*255
# Body: rigid panels and the broad actual rubber tyres only (no rotating alloy
# spokes projected into static paint). Wheels: each self-occludes independently
# in its rigid local bind, so the baked crevice pattern rotates with that wheel.
def build_tree(j):
  mask=(jointTri==j) if j else ((jointTri==0)|((jointTri>0)&(partTri==4)))
  ids=np.flatnonzero(mask)
  return BVHTree.FromPolygons(verts,ti[ids].tolist(),all_triangles=True,epsilon=0.0),ids
trees={j:build_tree(j) for j in range(5)}
print('BVH trees ready',[(j,len(trees[j][1]))for j in trees],flush=True)

def radical(i):
  r=0.;f=.5
  while i:r+=f*(i&1);i>>=1;f*=.5
  return r
def rays(k):
  # Hammersley disk mapped onto cosine-weighted unit hemisphere.
  # Same orientation across welded UV seams; no per-vertex random noise.
  return [(math.sqrt((i+.5)/k)*math.cos(math.tau*radical(i)),
           math.sqrt((i+.5)/k)*math.sin(math.tau*radical(i)),
           math.sqrt(1-(i+.5)/k))for i in range(k)]
directions=rays(a.samples);hiDirections=rays(96)
alphaSkips=0
def visibility(index,seq):
  global alphaSkips
  j=int(joint[index]);tree,poly=trees[j];nn=Vector(N[index]);pp=verts[index]
  q=Vector((0.,0.,1.)) if abs(nn.z)<.90 else Vector((1.,0.,0.));t=q.cross(nn).normalized();b=nn.cross(t)
  radius=.50 if not j else .31;origin=pp+nn*.0026
  occlusion=0.
  for x,y,z in seq:
    dr=t*x+b*y+nn*z
    baseDist=0.;orig=origin
    # Skip actual transparent alpha holes, continuing along same ray. The
    # first valid opaque hit is the physically nearest occluder.
    for step in range(5):
      loc,no,h,d=tree.ray_cast(orig,dr,radius-baseDist)
      if h is None:break
      dist=baseDist+d
      if dist<.0011 or not opaque_at(poly[h],loc):
        if dist>=.0011:alphaSkips+=1
        baseDist=dist+.0016
        if baseDist>=radius:break
        orig=origin+dr*baseDist;continue
      f=min(1.,max(0.,dist/radius))
      occlusion+=1.-f*f*(3.-2.*f)
      break
  return occlusion/len(seq)

# Weld identical position/normal/joint samples without touching source mesh.
# 10 micrometre position tolerance is far smaller than the 2.6mm ray offset.
eligibleIds=np.flatnonzero(eligible)
key=np.concatenate([np.rint(pos[eligibleIds]*1e5).astype('int32'),normalCode[eligibleIds].astype('int32'),joint[eligibleIds,None].astype('int32')],axis=1)
_,keep,inverse=np.unique(key,axis=0,return_index=True,return_inverse=True)
reps=eligibleIds[keep]
print(a.id,'eligible',len(eligibleIds),'unique ray points',len(reps),'samples',a.samples,flush=True)
occl=np.empty(len(reps),dtype=np.float32)
for k,index in enumerate(reps):
  occl[k]=visibility(index,directions)
  if (k+1)%20000==0:print(a.id,k+1,'/',len(reps),'elapsed',round(time.perf_counter()-start,1),flush=True)
# Sample convergence independently (96 directions), including all regions:
# open sky-facing, intermediate recess and deep occluded. Preserve bounds.
sample=[]
rng=np.random.default_rng(630066)
for lo,hi in [(0.,.03),(.03,.45),(.45,1.001)]:
 ids=np.flatnonzero((occl>=lo)&(occl<hi));k=min(len(ids),a.verify_samples//3)
 if k:sample.extend(rng.choice(ids,k,replace=False).tolist())
err=[]
for k in sample:err.append(abs(visibility(reps[k],hiDirections)-float(occl[k])))
# Restrained distance-weighted ambient visibility into existing packed AO,
# old open surface code retained exactly. No vertex gets brighter.
occ=np.zeros(n,dtype=np.float32);occ[eligibleIds]=occl[inverse]
strength=.32
replacement=np.maximum(np.rint(.55*32767),originalAO.astype(np.int32)-np.rint(strength*occ*32767).astype(np.int32)).astype('<i2')
replacement[~eligible]=originalAO[~eligible]
assert np.all(replacement<=originalAO)
out=bytearray(raw);ao=np.ndarray((n,),dtype='<i2',buffer=out,offset=42,strides=(stride,));ao[:]=replacement
# Complete-byte safety contract: restoring two AO bytes per vertex must
# reconstruct original header, all vertex positions/normals/material/UVs,
# all colour/tags and every index exactly.
restored=bytearray(out);np.ndarray((n,),dtype='<i2',buffer=restored,offset=42,strides=(stride,))[:]=originalAO
assert bytes(restored)==raw
blob=gzip.compress(bytes(out),compresslevel=9,mtime=0);sha=hashlib.sha256(blob).hexdigest()
name=('subaru22b' if a.id=='works' else a.id)+'-ao-v66-'+sha[:16]+'.bin.gz'
a.output.mkdir(parents=True,exist_ok=True);(a.output/name).write_bytes(blob)
drop=(originalAO.astype(float)-replacement.astype(float))/32767.
openMask=(joint==0)&(pos[:,2]>.76*pos[:,2].max())&(N[:,2]>.92)&eligible
def region(mask):
 vals=drop[mask];return {'count':len(vals),'dropQuantiles':[round(float(v),5)for v in np.quantile(vals,[0,.1,.5,.9,.99,1])]} if len(vals) else {'count':0}
meta={'id':a.id,'inputName':a.input.name,'inputSha256':hashlib.sha256(packed).hexdigest(),'inputBytes':len(packed),
      'outputName':name,'outputSha256':sha,'outputBytes':len(blob),'vertices':n,'triangles':ni//3,'solidTriangles':solid//3,'stride':stride,
      'samples':a.samples,'radiusBodyMetres':.50,'radiusWheelMetres':.31,'surfaceOffsetMetres':.0026,'strength':strength,'alphaHoleSkips':alphaSkips,
      'eligibleVertices':len(eligibleIds),'uniqueRayPoints':len(reps),'invalidSourceNormals':int(bad.sum()),'changedVertices':int(np.count_nonzero(drop)),
      'all':region(eligible),'openPaint':region(openMask),'fixedBody':region(eligible&(joint==0)),'wheels':region(eligible&(joint>0)),
      'preexistingAOQuantiles':[round(float(x),5)for x in np.quantile(originalAO/32767.,[0,.1,.5,.9,1])],
      'newAOQuantiles':[round(float(x),5)for x in np.quantile(replacement/32767.,[0,.1,.5,.9,1])],
      'convergence96RayCheck':{'count':len(err),'meanAbsoluteOcclusion':round(float(np.mean(err)),5),'p95AbsoluteOcclusion':round(float(np.quantile(err,.95)),5),'maxAbsoluteOcclusion':round(float(max(err)),5)},
      'partRegions':{str(j):region(eligible&(part==j))for j in np.unique(part)},'elapsedSeconds':round(time.perf_counter()-start,2),'nonAOBytesExact':True}
(a.output/(a.id+'-ao-v66.json')).write_text(json.dumps(meta,indent=2)+'\n')
print(json.dumps(meta,indent=2),flush=True)

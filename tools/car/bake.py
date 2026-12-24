"""Run from repo root with numpy and embreex. Bake diffuse transfer into spare short."""
import gzip, hashlib, json, struct
from pathlib import Path
import numpy as np
from embreex import rtcore_scene
from embreex.mesh_construction import TriangleMesh
assets=Path('dist/assets')
raw=bytearray(gzip.decompress((assets/'works-a4ed85cb582106a7.bin.gz').read_bytes()))
n,count,solid=struct.unpack_from('<III',raw,8)
a=np.ndarray(n,dtype='3f4,3i2,i2,3u1,u1',buffer=raw,offset=24)
f=np.frombuffer(raw,'<u4',solid,24+24*n).reshape(-1,3)
p=a['f0']
x,y,z=p.copy().T
body=a['f4']<32
# Lower greenhouse, pull in roof rails, lengthen overhangs and shape quarter panels.
roof=np.clip((z-.93)/.55,0,1)
wing=(y<-1.71)&(z>.97)
p[:,2]-=.085*roof
p[wing,2]+=.13*np.clip((z[wing]-.97)/.29,0,1)
p[:,0]*=1-.072*roof+.024*np.exp(-((abs(y)-1.275)/.38)**2)*np.clip((z-.68)/.14,0,1)
p[wing,0]=x[wing]*1.069
p[:,1]+=.043*np.sign(y)*np.clip((abs(y)-1.66)/.49,0,1)-.072*roof*~wing
p[:,1]+=np.sign(y)*.048*np.clip((abs(y)-1.71)/.39,0,1)*(1-(abs(x)/.88)**2)
rgb=a['f3']
paint=body&(a['f4']==0)&(rgb[:,0]>rgb[:,2]*1.4)
rgb[paint]=rgb[paint,0,None]*[.055,.246,.99]
rim=(~body)&(a['f4']%32==3)
rgb[rim]=[212,149,53]
scene=rtcore_scene.EmbreeScene()
mesh=TriangleMesh(scene,vertices=p.copy(),indices=f.astype('i4'))
normal=a['f1'].astype('f')/32767
origin=p+.004*normal
rng=np.random.default_rng(22)
# Cosine hemisphere sampling and a second diffuse pass through the hit triangles.
hit=[]
light=np.zeros(n)
for i in range(96):
 d=rng.normal(size=(n,3)).astype('f')
 d/=np.linalg.norm(d,axis=1)[:,None]
 d+=normal
 h=scene.run(origin,d)
 hit.append(h)
 light+=(h<0)*np.where(d[:,2]>0,1,.34)/96
radiance=(light*(rgb@[.21,.72,.07])/255)[f].mean(axis=1)
transfer=light+sum(np.where(h<0,0,radiance[h]) for h in hit)/96
a['f2']=np.clip(transfer,0,1)*32767
print(np.percentile(transfer,[10,50,90]),paint.sum(),rim.sum())
data=gzip.compress(raw,mtime=0)
sha=hashlib.sha256(data).hexdigest()
name='works-'+sha[:16]+'.bin.gz'
(assets/name).write_bytes(data)
Path('tools/car/current.json').write_text(json.dumps(dict(file=name,vertices=n,triangles=count//3,bytes=len(data),sha256=sha),indent=2))

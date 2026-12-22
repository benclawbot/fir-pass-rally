"""Verify attachment, bounds and projected visibility with actual camera equations.
Uses the depth of the existing body/dash geometric triangles (no player/GPU).
"""
from pathlib import Path
import gzip, json, math, numpy as np
from PIL import Image
p=Path(__file__).resolve().parents[1]/'dist'/'assets'
v=np.frombuffer(gzip.decompress((p/'cabin.raw.gz').read_bytes()),dtype='<f4').reshape(-1,16)
ix=np.frombuffer(gzip.decompress((p/'indices.raw.gz').read_bytes()),dtype='<u4')
counts=json.loads((p/'cabin.json').read_text())
assert sum(counts)==len(ix) and ix.max()<len(v)
hood=v[:,11]==14
assert hood.sum()==3924
assert np.all(np.isfinite(v[hood]))
assert np.max(abs(np.linalg.norm(v[hood,3:6],axis=1)-1))<1e-5
assert np.all(v[hood,5]>.745) # normals slope at the lowered outer nose and still face up
groups=ix[:counts[0]].reshape(-1,3)
new=np.all(hood[groups],axis=1)
assert new.sum()==6792 and not hood[ix[counts[0]:]].any()
assert v[hood,1].min()>1.48 and v[hood,1].max()<2.65
assert v[hood,2].max()<-.27 and v[hood,2].min()>-.515
# The V6 profile keeps the centre of the cowl at exactly its original height,
# lowers the centre tip by 70 mm (10 mm below V5) and never folds back upwards. Duplicated
# vents/gap overlays retain their own colours and move with the base panel.
base=hood & (v[:,8]>.9)
assert base.sum()==57*49 and np.allclose(v[base,8:11],[.929,.916,.876],atol=1e-6)
assert np.array_equal(np.unique(v[hood & ~base,8:11],axis=0),np.asarray([[.022,.031,.036],[.035,.047,.054],[.04,.05,.055],[.15,.19,.22]],'<f4'))
middle=v[base & (v[:,6]==.5)]
assert len(middle)==49
middle=middle[np.argsort(middle[:,7])]
assert np.isclose(middle[0,2],-.317,atol=.0001) and np.isclose(middle[-1,2],-.490,atol=.0001)
assert np.all(np.diff(middle[:,2])<0)
def rot_x(a):
 c,s=math.cos(a),math.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def rot_z(a):
 c,s=math.cos(a),math.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def render(fp,aspect=2047/738):
 w=800;h=round(w/aspect)
 eye=np.array([-.518,.463,.026] if fp else [0,0,0])
 yaw=0 if fp else -.18
 pitch=-.179 if fp else -.124
 inverse=(rot_z(-yaw)@rot_x(math.pi/2+pitch)).T
 camera=(inverse@(v[:,:3]-eye).T).T
 depth=-camera[:,2];q=.51 if fp else .414
 if aspect<1.68:q*=min(1.68/aspect,1.53)
 # Reject fully behind camera and clip conservatively at the near plane.
 valid=np.all(depth[groups]>.043,axis=1)
 ids=np.flatnonzero(valid)
 g=groups[valid];z=depth[g]
 xy=camera[g,:2]/z[:,:,None]
 xy[:,:,0]=(1+xy[:,:,0]/(q*aspect))*w*.5
 xy[:,:,1]=(1-xy[:,:,1]/q)*h*.5
 zbuf=np.full((h,w),np.inf);mask=np.zeros((h,w),dtype=np.int8)
 for ti,a,d in zip(ids,xy,z):
  lo=np.maximum(np.floor(a.min(0)).astype(int),0);hi=np.minimum(np.ceil(a.max(0)).astype(int),[w-1,h-1])
  if np.any(hi<lo):continue
  x,y=np.meshgrid(np.arange(lo[0],hi[0]+1)+.5,np.arange(lo[1],hi[1]+1)+.5)
  v0=a[1]-a[0];v1=a[2]-a[0];det=v0[0]*v1[1]-v0[1]*v1[0]
  if abs(det)<1e-10:continue
  dx=x-a[0,0];dy=y-a[0,1]
  u=(dx*v1[1]-dy*v1[0])/det;b=(v0[0]*dy-v0[1]*dx)/det
  inside=(u>=0)&(b>=0)&(u+b<=1);zz=1/np.maximum(1e-7,(1-u-b)/d[0]+u/d[1]+b/d[2])
  cut=zbuf[lo[1]:hi[1]+1,lo[0]:hi[0]+1]; mm=mask[lo[1]:hi[1]+1,lo[0]:hi[0]+1]
  nearer=inside&(zz<cut);cut[nearer]=zz[nearer];mm[nearer]=2 if new[ti] else 1
 if not fp:
  # The center of the header arches upward and its upper opening is wider.
  def sky_top(x):return np.flatnonzero(mask[:,int(w*x)]==0)[0]/h
  center=sky_top(.55);edge=(sky_top(.32)+sky_top(.80))/2
  def opening_width(y):
   line=mask[int(h*y)];mid=w//2;left=mid;right=mid
   while left>0 and line[left]==0:left-=1
   while right<w-1 and line[right]==0:right+=1
   return right-left
  print('Arch centre/shoulders',round(center,3),round(edge,3),'upper/lower width',opening_width(.24),opening_width(.48))
  assert edge-center>.045 and opening_width(.24)>opening_width(.48)+35
 count=(mask==2).sum()
 ys,xs=np.where(mask==2)
 assert count>1000, (fp,count)
 # Keep a narrower but still visible strip: previous static depth pass gave
 # 2.21% behind and 4.45% driver at this same framing.
 assert (.010 < count/(w*h) < .018) if not fp else (.025 < count/(w*h) < .039)
 assert ys.min()>h*.45, (fp,ys.min()/h)
 assert ys.max()<h*.78, (fp,ys.max()/h)
 print('Driver' if fp else 'Behind', 'aspect',round(aspect,2),'hood pixels',count,'screen vertical range',round(ys.min()/h,3),round(ys.max()/h,3),'of total',round(count/w/h*100,2),'%')
 out=np.zeros((h,w,3),np.uint8);out[mask==0]=[101,129,107];out[mask==1]=[31,34,36];out[mask==2]=[114,152,173]
 Image.fromarray(out).save('/tmp/hood-projection-'+('driver' if fp else 'behind')+'.png')
render(False)
render(True)

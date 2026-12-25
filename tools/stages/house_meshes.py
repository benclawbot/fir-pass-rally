"""Regional Blender architecture kit. Load actual exported geometry, not game-side box approximations.
Meshes preserve existing world placement and body dimensions; all local trim/windows/roof are authored in metres.
This helper consumes no RNG, writes no collision data, and does not modify terrain, vegetation or route.
"""
from functools import lru_cache
from pathlib import Path
import numpy as np
import math,json
P=Path(__file__).resolve().parent
@lru_cache(maxsize=1)
def models():
 d=json.loads((P/'house-models.json').read_text());f=np.load(P/'house-models.npz',allow_pickle=False)
 return d['dimensions'],{k:f[k] for k in f.files}
def house_key(typ,s):
 if typ=='fin':return 'finland_yellow_farm' if s<800 else 'finland_falu_barn'
 if typ=='alp':return 'alpine_chalet'
 if typ=='wal':return 'welsh_stone_cottage'
 if typ=='sar':return 'sardinia_stazzo'
 if typ=='por':return 'portugal_minho_farm'
 if typ=='swe':return 'sweden_red_stuga'
 return 'german_half_timber'
def geometry(key,s,t,wid,deep,high,point,center):
 dims,all=models();q=all[key].copy()
 ratio=np.array([wid,deep,high],dtype=float)/np.asarray(dims[key],dtype=float)
 a=float(center(s)[3]);face=1 if t>=0 else -1
 T=np.array([[math.cos(a)*face, math.sin(a)*face,0],[-math.sin(a)*face,math.cos(a)*face,0],[0.,0.,1.]])
 p=np.asarray(point(s,t),dtype=float)
 q[:,:,:3]=(q[:,:,:3]*ratio)@T.T+p
 n=(q[:,:,3:6]/ratio)@T.T;n/=np.maximum(np.linalg.norm(n,axis=2,keepdims=True),1e-8);q[:,:,3:6]=n
 # Preserve real model UVs and colours; individually varied chalet timbers and
 # roof tint avoid a duplicated showroom look at all six historic anchors.
 if key=='alpine_chalet':
  f=.91+.15*(.5+.5*math.sin(float(s)*.089));mask=np.isin(q[:,0,11],[22,26,27])
  q[mask,:,8:11]=np.clip(q[mask,:,8:11]*f,0,1)
 return q.astype('<f4',copy=False)
def append_house(typ,s,t,wid,deep,high,point,center,buckets,cid,counts):
 key=house_key(typ,s);q=geometry(key,s,t,wid,deep,high,point,center)
 buckets[int(cid(s))].append(q);counts['buildings']+=1
def append_lookout(s,t,point,center,buckets,cid,counts):
 q=geometry('sardinia_lookout',s,t,4.12,4.12,5.78,point,center)
 buckets[int(cid(s))].append(q);counts['fire lookout']+=1

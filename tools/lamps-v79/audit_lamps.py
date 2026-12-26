#!/usr/bin/env python3
"""Reproducible V79 source lamp audit against original V78 pack bytes."""
from pathlib import Path
import gzip,struct,json,hashlib,sys
import numpy as np
base=Path(sys.argv[1] if len(sys.argv)>1 else str(Path(__file__).resolve().parents[2]/'dist/assets'))
files={'works':'works-wheel-roles-11621cdce8bed3bb.bin.gz','i20':'i20-wheel-roles-a7b51481986b500d.bin.gz','a3':'a3-wheel-roles-264d62db8917824e.bin.gz','gr':'gr-wheel-roles-95b898407b889955.bin.gz'}
npc={}
for id in ('bmw','ferrari'):
 d=json.loads((base/f'world-traffic/{id}.json').read_text());files[id]=d['file']
 for role in ('npc','npcFar','npcClose'):
  if role in d:npc[id+'-'+role]=d[role]['file']
def load(f):
 compressed=(base/f).read_bytes();digest=hashlib.sha256(compressed).hexdigest();assert digest[:12] in f
 raw=gzip.decompress(compressed);assert raw[:8]==b'FIRCAR01'
 n,ni,solid,stride=struct.unpack_from('<IIII',raw,8)
 p=np.ndarray((n,3),'<f4',buffer=raw,offset=24,strides=(stride,4))
 tag=np.ndarray(n,'u1',buffer=raw,offset=47,strides=(stride,))
 rgb=np.ndarray((n,3),'u1',buffer=raw,offset=44,strides=(stride,1))/255.
 uv=np.ndarray((n,2),'<f4',buffer=raw,offset=48,strides=(stride,4)) if stride==32 else None
 return p,tag,rgb,uv,digest
def bounds(p,q):
 assert q.any()
 return {'vertices':int(q.sum()),'bounds':np.round([p[q].min(0),p[q].max(0)],4).tolist()}
regions={'works':(1.80,.345,.575,.748),'i20':(1.40,.37,.555,.785),'a3':(1.56,.365,.486,.724),'gr':(1.19,.40,.49,.835),'bmw':(1.69,.365,.477,.68),'ferrari':(1.44,.70,.50,.83)}
report={'player':{},'NPC':{}}
for id,f in files.items():
 p,tag,rgb,uv,digest=load(f);y,x,z=regions[id][0],regions[id][1],regions[id][2]
 mask=(p[:,1]>=y)&(abs(p[:,0])>=x)&(p[:,2]>=z)&(p[:,2]<regions[id][3])
 if id=='works':
  q=mask&(tag==17)&(uv[:,0]>.004)&(uv[:,0]<.129)&(uv[:,1]>.260)&(uv[:,1]<.388)
  assert (q&(np.linalg.norm((uv-np.array([.06250,.36816]))*np.array([1,1.20]),axis=1)<.0115)).sum()>0
 elif id in ('i20','a3','gr'):q=mask&(tag==18)
 elif id=='bmw':q=mask&(tag==10)
 else:q=mask&(tag==1)&(rgb.min(1)>.86)
 assert (q&(p[:,0]<0)).sum()>0 and (q&(p[:,0]>0)).sum()>0
 assert not (q&(tag>=32)).any()
 cover=mask&(tag==2)
 assert cover.any()
 report['player'][id]={'asset':f,'SHA256':digest,'headOptic':bounds(p,q),'transparentCover':bounds(p,cover)}
for id,f in npc.items():
 p,tag,rgb,uv,digest=load(f)
 front=(tag==8)&(p[:,1]>0)
 rear=(tag==9)&(p[:,1]<0)
 assert (front&(p[:,0]<0)).any() and (front&(p[:,0]>0)).any() and rear.any()
 assert not ((front|rear)&(tag>=32)).any()
 report['NPC'][id]={'asset':f,'SHA256':digest,'headOptic':bounds(p,front),'rearOptic':bounds(p,rear),'rearWhiteExcluded':int(((tag==8)&(p[:,1]<0)).sum())}
print(json.dumps(report,indent=2))

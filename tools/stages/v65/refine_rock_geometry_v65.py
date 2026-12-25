#!/usr/bin/env python3
"""Surgical WRC pack refinement for the existing five-sided tag21 rocks.
Recognizes exact topology, then bevels inside the original rock hull.
No regenerated roads, foliage, house / barrier geometry or collision map.
"""
from pathlib import Path
import argparse,gzip,struct,json,hashlib
import numpy as np
p=argparse.ArgumentParser(description=__doc__);p.add_argument('--source',required=True,type=Path);p.add_argument('--target',required=True,type=Path);p.add_argument('--runtime',type=Path);a=p.parse_args()
a.target.mkdir(parents=True,exist_ok=True)
EXPECTED={'fafe':125,'monte-lerno':560}
def sha(b):return hashlib.sha256(b).hexdigest()
def eq(a,b):return np.array_equal(a[:3],b[:3])
def recognized(q):
 return len(q)==10 and np.all(q[:,:,11]==21) and all(eq(q[2*k+1,2],q[2*k+1,3]) and eq(q[2*k,3],q[2*k+1,0]) and eq(q[2*k,2],q[2*k+1,1]) and eq(q[2*k,1],q[(2*(k+1))%10,0]) and eq(q[2*k,2],q[(2*(k+1))%10,3]) and eq(q[2*k+1,2],q[1,2]) for k in range(5))
def make(points,col,tag=21):
 v=np.zeros((4,12),dtype='<f4');v[:,:3]=points;n=np.cross(points[1]-points[0],points[2]-points[0]);l=np.linalg.norm(n);assert l>1e-8
 v[:,3:6]=n/l;v[:,8:11]=np.clip(col,0,1);v[:,11]=tag;return v
def bevel(q):
 oldlo=np.array([q[i*2,0,:3] for i in range(5)],dtype='f8')
 oldhi=np.array([q[i*2,3,:3] for i in range(5)],dtype='f8')
 crown=q[1,2,:3].astype('f8');cen=oldlo.mean(axis=0);low=[];high=[];mid=[]
 # Each original hard corner gains a small bevel. Every new position is a
 # convex combination of existing vertices, never extending obstruction.
 for i in range(5):
  for j,d in [(i-1,.13),(i+1,.17)]:
   l=oldlo[i]*(1-d)+oldlo[j%5]*d;h=oldhi[i]*(1-d)+oldhi[j%5]*d
   low.append(l);high.append(h)
 for i,(l,h) in enumerate(zip(low,high)):
  t=.39+.15*(.5+.5*np.sin(cen[0]*.31+cen[1]*.47+i*1.73))
  m=l*(1-t)+h*t;indent=.025+.035*(.5+.5*np.sin(i*2.12+cen[0]*.17));m=m*(1-indent)+cen*indent;mid.append(m)
 out=[]
 for i in range(10):
  j=(i+1)%10;idx=(i//2)%5;side=q[idx*2,0,8:11].astype('f8');top=q[idx*2+1,0,8:11].astype('f8');shade=.97+.055*np.sin(i*1.3+cen[1]*.23)
  out.append(make(np.array([low[i],low[j],mid[j],mid[i]]),side*shade*.94))
  out.append(make(np.array([mid[i],mid[j],high[j],high[i]]),side*shade*1.025))
  out.append(make(np.array([high[i],high[j],crown,crown]),top*shade))
 out=np.stack(out);lo=q[:,:,:3].min(axis=(0,1));hi=q[:,:,:3].max(axis=(0,1))
 assert np.all(out[:,:,:3]>=lo-1e-5) and np.all(out[:,:,:3]<=hi+1e-5)
 assert np.isfinite(out).all() and np.allclose(np.linalg.norm(out[:,0,3:6],axis=1),1,atol=1e-5)
 return out
manifest=json.loads((a.source/'manifest.json').read_text());newmanifest=[];proof=[]
for item in manifest:
 if item['id'] not in EXPECTED:newmanifest.append(item);continue
 raw=gzip.decompress((a.source/item['pack']).read_bytes());assert raw[:8]==b'FIRTOUR1';h,g,f=struct.unpack_from('<III',raw,8);assert len(raw)==20+h+g+f
 meta=json.loads(raw[20:20+h]);oldcourse=json.dumps(meta['course'],separators=(',',':'),ensure_ascii=False).encode();foliage=raw[20+h+g:]
 geo=np.frombuffer(raw,dtype='<f4',offset=20+h,count=g//4).reshape(-1,4,12)
 new=[];ranges=[];offset=0;rocks=0;road_old=hashlib.sha256();road_new=hashlib.sha256();unchanged_old=hashlib.sha256();unchanged_new=hashlib.sha256()
 for r in meta['ranges']:
  station,start,roadn,n,*bounds=r;assert start%4==roadn%4==n%4==0
  chunk=geo[start//4:(start+n)//4];roads=chunk[:roadn//4];res=[roads];road_old.update(roads.tobytes());road_new.update(roads.tobytes());i=roadn//4
  while i<len(chunk):
   q=chunk[i:i+10]
   if recognized(q):res.append(bevel(q));rocks+=1;i+=10
   else:
    old=chunk[i:i+1];res.append(old);unchanged_old.update(old.tobytes());unchanged_new.update(res[-1].tobytes());i+=1
  joined=np.concatenate(res);count=len(joined)*4;ranges.append([station,offset,roadn,count,*bounds]);offset+=count;new.append(joined)
 assert rocks==EXPECTED[item['id']],(item['id'],rocks)
 assert road_old.digest()==road_new.digest() and unchanged_old.digest()==unchanged_new.digest()
 meta['ranges']=ranges;assert json.dumps(meta['course'],separators=(',',':'),ensure_ascii=False).encode()==oldcourse
 newgeo=np.concatenate(new).astype('<f4',copy=False);assert len(newgeo)==len(geo)+rocks*20
 mh=json.dumps(meta,separators=(',',':'),ensure_ascii=False).encode();geom=newgeo.tobytes()
 out=b'FIRTOUR1'+struct.pack('<III',len(mh),len(geom),len(foliage))+mh+geom+foliage
 blob=gzip.compress(out,compresslevel=5,mtime=0);digest=sha(blob);name=item['id']+'-'+digest[:14]+'.bin.gz';(a.target/name).write_bytes(blob)
 updated={**item,'pack':name,'sha':digest,'geometryVertices':len(newgeo)*4};newmanifest.append(updated)
 proof.append({'id':item['id'],'oldPack':item['pack'],'newPack':name,'sha256':digest,'recognizedRocks':rocks,'oldVertices':len(geo)*4,'newVertices':len(newgeo)*4,'extraQuads':rocks*20,'compressedBytes':len(blob),'roadBytesSHA256':road_old.hexdigest(),'nonRockBytesSHA256':unchanged_old.hexdigest(),'courseSHA256':sha(oldcourse),'foliageSHA256':sha(foliage),'collisionCount':len(meta['course']['solid']),'originalDescriptor':item,'updatedDescriptor':updated})
(a.target/'manifest.json').write_text(json.dumps(newmanifest,indent=2,ensure_ascii=False)+'\n');(a.target/'geology-v65-proof.json').write_text(json.dumps(proof,indent=2,ensure_ascii=False)+'\n')
if a.runtime:
 s=a.runtime.read_text()
 for v in proof:
  old=json.dumps(v['originalDescriptor'],separators=(',',':'),ensure_ascii=False);new=json.dumps(v['updatedDescriptor'],separators=(',',':'),ensure_ascii=False);assert s.count(old)==1;s=s.replace(old,new,1)
 a.runtime.write_text(s)
print(json.dumps([{k:v for k,v in x.items() if not k.endswith('Descriptor')} for x in proof],indent=2))

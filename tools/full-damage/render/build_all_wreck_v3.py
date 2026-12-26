#!/usr/bin/env python3
"""Calibrate normalized severe crumple fields for all six original packed player meshes.
Creates per-car compressed, checksummed sparse delta sidecars; only current car loaded at runtime.
"""
from pathlib import Path
import sys,gzip,hashlib,struct,json,itertools,re
import numpy as np
root=Path(__file__).resolve().parents[3]
base=root/'dist/assets'
source=(root/'dist/rally.js').read_text()
profiles=json.loads(source.split('const damageProfilesV2=',1)[1].split(';',1)[0])
# Exactly the evaluated + tuned Subaru spatial field from the first proof.
script=Path(__file__).with_name('build_wreck.py').read_text();start=script.index('def smooth(');end=script.index('def compute(',start);exec(script[start:end])
files={'works':'works-wheel-roles-11621cdce8bed3bb.bin.gz','i20':'i20-wheel-roles-a7b51481986b500d.bin.gz','a3':'a3-wheel-roles-264d62db8917824e.bin.gz','gr':'gr-wheel-roles-95b898407b889955.bin.gz','bmw':'world-traffic/bmw-author-player-487b9c0fb95a.bin.gz','ferrari':'world-traffic/ferrari-ao-v66-72a1c2bc0a5a28b0.bin.gz'}
out=Path('packs-v3');out.mkdir(exist_ok=True);allmeta={}
def cofactor(J,n0):
 return np.cross(J[:,:,1],J[:,:,2])*n0[:,0,None]+np.cross(J[:,:,2],J[:,:,0])*n0[:,1,None]+np.cross(J[:,:,0],J[:,:,1])*n0[:,2,None]
for car,rel in files.items():
 print('CAR',car,flush=True)
 packed=(base/rel).read_bytes();digest=hashlib.sha256(packed).hexdigest();assert digest==profiles[car]['sha']
 raw=gzip.decompress(packed);n,ni,solid,stride=struct.unpack_from('<IIII',raw,8);assert raw[:8]==b'FIRCAR01'
 p=np.ndarray((n,3),'<f4',buffer=raw,offset=24,strides=(stride,4)).astype('f8')
 normals=np.ndarray((n,3),'<i2',buffer=raw,offset=36,strides=(stride,2)).astype('f8')/32767
 roles=np.ndarray((n,), 'u1',buffer=raw,offset=47,strides=(stride,));axle=roles//32;body=axle==0
 tri=np.frombuffer(raw,'<u4',ni,offset=24+n*stride).reshape(-1,3);tri=tri[np.all(body[tri],axis=1)]
 old=p[tri];oldcross=np.cross(old[:,1]-old[:,0],old[:,2]-old[:,0]);area0=np.linalg.norm(oldcross,axis=1)
 S=np.asarray(profiles[car]['scale'])
 def physical(q,z,gain,strategy):
  scale=np.column_stack((np.full(len(q),S[0]),np.where(q[:,1]>=0,S[1],S[2]),np.full(len(q),S[3])))
  norm=q/scale
  if strategy=='normalized' or z>=2:
   d=field(norm,z,gain)*scale
   if z>=2 and car!='works':d[:,1]=0.0
   return d
  # Broad wheel-aware crumple alternative for cars whose arches, lens packs
  # and sparse bumper faces do not tolerate the Subaru's sharper cage.
  X,Y,Z=q.T;front=z==0;sign=1 if front else -1;L=Y*sign
  sy=S[1] if front else S[2];sx=S[0];sz=S[3]
  if strategy=='safeEnd':
   selected=[w for w in wheels if w[0][1]*sign>0]
   plane=max(sign*c[1]+r/.94 for c,h,r in selected)+.06
   top=max(c[2]+r/.94 for c,h,r in selected)
   distance=np.maximum(0.,L-plane)
   # Monotone arc-length collapse behind a conservative axle clearance
   # plane. Every end point stays on its original side of that plane.
   move=.82*gain*(distance-.052*(1-np.exp(-distance/.052)))
   y1=Y-sign*move
   # The already raised hood/trunk can buckle farther back without entering
   # the tyre envelope. Broad, low-curvature surface fold preserves coarse
   # source facets that would otherwise stretch into skinny creases.
   panelZ=smooth(Z,top+.07,top+.25)*(1-smooth(Z,1.10*sz,1.53*sz))
   forwardPanel=smooth(L,1.08*sy,1.42*sy)
   broad=bell(L-(.09 if front else -.07)*X,(1.59 if front else 1.76)*sy,.62*sy)
   rise=(.19 if front else .14)*sz*panelZ*forwardPanel*broad*(.68+.32*bell(X,.10*sx,1.10*sx))*gain
   # An off-centre folded ridge follows the original source positions.
   return np.column_stack((np.zeros_like(X),y1-Y,rise))
  edge=(2.18 if front else 2.24)*sy
  # Preserve the center shell: compress longitudinally about the crash-end
  # and bend the hood/trunk in the already compressed coordinates.
  nearAxle=[w for w in wheels if w[0][1]*sign>0]
  ysafe=max(sign*c[1]+r/0.94 for c,h,r in nearAxle)+.055
  xInner=min(abs(c[0])-h for c,h,r in nearAxle)
  wheelTop=max(c[2]+r/.94 for c,h,r in nearAxle)
  # Strict cap at the real measured tyre envelope. The outer corners are
  # protected before reaching the tyres, not by lowering the whole front's gain.
  guard=smooth(abs(X),max(.05,xInner-.31),max(.08,xInner-.035))*(1-smooth(Z,wheelTop,wheelTop+.28))
  start=(1.00 if front else 1.08)*sy
  zMask=smooth(Z,.08*sz,.30*sz)*(1-smooth(Z,.88*sz,1.45*sz))
  cross=.78+.22*bell(X,(.16 if front else -.15)*sx,1.35*sx)
  nominal=(.53 if front else .52)*sy*smooth(L,start,edge)*zMask*cross
  cap=np.maximum(0.,L-ysafe)*.90
  # Smooth min only in a small band around the intersection. Never exceed
  # either positive cap; smooth at zero to keep all unaffected points intact.
  radius=.035;gap=np.maximum(radius-abs(nominal-cap),0)/radius
  capped=np.maximum(0,np.minimum(nominal,cap)-radius*.25*gap*gap)
  move=(nominal*(1-guard)+capped*guard)*gain
  y1=Y-sign*move;l=y1*sign
  panelY=bell(l-(.09 if front else -.07)*X,(1.44 if front else 1.56)*sy,.54*sy)
  panelX=.68+.32*bell(X,.06*sx,1.08*sx)
  panelZ=smooth(Z,.37*sz,.69*sz)*(1-smooth(Z,1.01*sz,1.49*sz))
  rise=(.18 if front else .13)*sz*panelY*panelX*panelZ*smooth(L,start,start+.20)*(1-.86*guard)*gain
  down=.045*sz*bell(l,(1.82 if front else 1.86)*sy,.45*sy)*panelZ*(1-.86*guard)*gain
  d=np.column_stack((np.zeros_like(X),y1-Y,rise-down))
  return d
 def compute(z,gain,strategy):
  d=physical(p,z,gain,strategy);J=np.repeat(np.eye(3)[None,:,:],n,axis=0);eps=.00010
  for axis in range(3):
   pad=np.zeros(3);pad[axis]=eps
   J[:,:,axis]+=(physical(p+pad,z,gain,strategy)-physical(p-pad,z,gain,strategy))/(2*eps)
  d[~body]=0;J[~body]=np.eye(3);norm=cofactor(J,normals);L=np.linalg.norm(norm,axis=1)
  norm=np.divide(norm,L[:,None],out=normals.copy(),where=L[:,None]>1e-9)
  norm[np.linalg.norm(d,axis=1)<1e-7]=normals[np.linalg.norm(d,axis=1)<1e-7]
  qd=np.clip(np.rint(d*16383.5),-32767,32767).astype('<i2');qn=np.clip(np.rint((norm-normals)*16383.5),-32767,32767).astype('<i2')
  return qd.astype('f8')/16383.5,J,qd,qn
 wheels=[]
 for role in range(1,5):
  points=p[axle==role];lo=points.min(0);hi=points.max(0);wheels.append(((lo+hi)/2,(hi[0]-lo[0])*.48,min(hi[1]-lo[1],hi[2]-lo[2])*.47))
 def tyre(q):
  inside=np.zeros(len(q),bool)
  for c,h,r in wheels:
   v=q-c
   inside|=(abs(v[:,0])<h)&(v[:,1]**2+v[:,2]**2<r*r)
  return inside
 inside0=tyre(p)
 def check(d,J):
  shift=np.linalg.norm(d,axis=1);w=p+d;v=w[tri];c=np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0]);A=np.linalg.norm(c,axis=1)
  m=(area0>1e-10)&(shift[tri].max(1)>1e-7)
  pred=cofactor(J[tri[m]].mean(1),oldcross[m]);den=np.maximum(1e-30,A[m]*np.linalg.norm(pred,axis=1))
  dot=np.sum(c[m]*pred,axis=1)/den
  return {'maxDisplacement':float(shift.max()),'maxLongitudinal':float(abs(d[:,1]).max()),'maxVertical':float(abs(d[:,2]).max()),'maxLateral':float(abs(d[:,0]).max()),'minimumJacobian':float(np.linalg.det(J).min()),'inverted':int((dot<0).sum()),'collapse':int((A[m]<1e-11).sum()),'minAreaRatio':float((A[m]/area0[m]).min()) if m.any() else 1,'wheelChanged':int(((axle>0)&(shift>0)).sum()),'newWheelIntrusion':int((tyre(w)&~inside0&body).sum()),'affected':int((shift>1e-7).sum())}
 def safe(r):return r['inverted']==r['collapse']==r['wheelChanged']==r['newWheelIntrusion']==0 and r['minimumJacobian']>.06
 vals=[];gains=[];reports=[];strategies=[]
 for z in range(4):
  best=None
  variants=['normalized'] if car=='works' or z>=2 else ['safeEnd','longitudinal','normalized']
  for strategy in variants:
   for gain in [1,.96,.92,.88,.84,.80,.76,.72,.68,.64,.60,.56,.52,.48,.44,.4,.36,.32,.28,.24,.20]:
    if car=='works' and gain<1:break
    d,J,qd,qn=compute(z,gain,strategy);r=check(d,J)
    if safe(r):
     # True silhouette shortening and visible fold, not a bigger scalar.
     score=r['maxLongitudinal']+.38*r['maxVertical'] if z<2 else r['maxLateral']
     if best is None or score>best[0]:best=(score,gain,strategy,d,J,qd,qn,r)
     break
    if gain in (1,.8,.6,.4,.2):print('refine',strategy,z,gain,'invert',r['inverted'],'wheel',r['newWheelIntrusion'],'jac',round(r['minimumJacobian'],2),flush=True)
  if best is None:
   print('UNSUPPORTED',car,'zone',z,flush=True);break
  _,gain,strategy,d,J,qd,qn,r=best
  vals.append((d,J,qd,qn));reports.append(r);gains.append(gain);strategies.append(strategy);print('ZONE',z,gain,strategy,r,flush=True)
 if len(vals)!=4:
  allmeta[car]={'supported':False,'sourceSHA256':digest,'reason':'safe deformation gate unmet'};continue
 # Validate all 3^4-1 blends against quantized deltas, with source triangles.
 worst={'maxDisplacement':0,'minimumJacobian':1,'inverted':0,'collapse':0,'wheelChanged':0,'newWheelIntrusion':0,'minAreaRatio':1};failures=[]
 for weights in itertools.product((0,.5,1),repeat=4):
  if sum(weights)==0:continue
  d=np.sum([q[0]*w for q,w in zip(vals,weights)],axis=0)
  J=np.eye(3)[None,:,:]+np.sum([(q[1]-np.eye(3)[None,:,:])*w for q,w in zip(vals,weights)],axis=0)
  r=check(d,J)
  if not safe(r):failures.append((weights,r))
  for k in worst:
   worst[k]=min(worst[k],r[k]) if k in ('minimumJacobian','minAreaRatio') else max(worst[k],r[k])
 if failures:
  print('BLEND UNSAFE',car,len(failures),failures[0],flush=True)
  allmeta[car]={'supported':False,'sourceSHA256':digest,'reason':'mixed-zone gate unmet','failures':len(failures)};continue
 # Sparse binary records. Source index u32 permits every actual player asset.
 data=bytearray(b'RWRECK01'+struct.pack('<II',n,4));counts=[]
 for d,J,qd,qn in vals:
  affected=np.any(np.column_stack((qd,qn))!=0,axis=1);ids=np.flatnonzero(affected).astype('<u4')
  record=np.empty(len(ids),dtype=[('index','<u4'),('delta','<i2',(6,))]);record['index']=ids;record['delta']=np.column_stack((qd[affected],qn[affected]))
  data+=struct.pack('<I',len(ids))+record.tobytes();counts.append(len(ids))
 h=2166136261
 for b in data:h=((h^b)*16777619)&0xffffffff
 comp=gzip.compress(data,compresslevel=9,mtime=0);sha=hashlib.sha256(comp).hexdigest()
 file='vehicle-wreck/'+car+'-'+sha[:16]+'.bin.gz';(out/Path(file).name).write_bytes(comp)
 meta={'supported':True,'schema':1,'model':car,'sourceSHA256':digest,'sourceVertices':n,'sourceTriangles':ni//3,'sidecarSHA256':hashlib.sha256(data).hexdigest(),'file':file,'compressedSHA256':sha,'compressedBytes':len(comp),'decodedBytes':len(data),'fnv32':h,'recordsByZone':counts,'gpuBytes':n*48,'gains':gains,'strategies':strategies,'zones':reports,'worstBlends':worst}
 allmeta[car]=meta
 print('PACK',car,'gzip',len(comp),'GPU',n*48,'worst',worst,flush=True)
Path('all-wreck-manifest-v3.json').write_text(json.dumps(allmeta,indent=2))
print('TOTAL GZIP',sum(x.get('compressedBytes',0) for x in allmeta.values()),'supported',sum(x.get('supported',False) for x in allmeta.values()),flush=True)

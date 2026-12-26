#!/usr/bin/env python3
"""Offline, source-digest-gated crumple cage evaluation and packed sparse position/normal deltas.
No original assets are altered. Current proof uses Subaru; normalized dimensions expose a future rollout path."""
import sys, pathlib, gzip, hashlib, struct, json, base64, itertools
import numpy as np
root=pathlib.Path(__file__).resolve().parents[3]
path=root/'dist/assets/works-wheel-roles-11621cdce8bed3bb.bin.gz'
compressed=path.read_bytes();digest=hashlib.sha256(compressed).hexdigest()
assert digest=='11621cdce8bed3bb5522f788369986ee0fd2618645ae9d2a89a3c8892a8aebc2'
raw=gzip.decompress(compressed);n,ni,solid,stride=struct.unpack_from('<IIII',raw,8);assert raw[:8]==b'FIRCAR01'
p=np.ndarray((n,3),'<f4',buffer=raw,offset=24,strides=(stride,4)).astype('f8')
nor=np.ndarray((n,3),'<i2',buffer=raw,offset=36,strides=(stride,2)).astype('f8')/32767
partcode=np.ndarray((n,), 'u1',buffer=raw,offset=47,strides=(stride,));axle=partcode//32;part=partcode%32
tri=np.frombuffer(raw,'<u4',ni,offset=24+n*stride).reshape(-1,3);body_tri=tri[np.all(axle[tri]==0,axis=1)]
body=axle==0
def smooth(x,lo,hi):
 t=np.clip((x-lo)/(hi-lo),0,1);return t*t*(3-2*t)
def bell(x,center,width):
 a=np.clip(np.abs(x-center)/width,0,1);return 1-a*a*(3-2*a)
def field(q,zone,gain=1.):
 # Compose monotone shears/axis compressions rather than independently
 # summing steep displacement fields. This permits severe creasing with a
 # strictly positive local volume Jacobian even through a folded hood.
 X,Y,Z=q.T;d=np.zeros_like(q)
 if zone in (0,1):
  front=zone==0;side=1 if front else -1
  longitudinal=Y*side;ax=np.abs(X)
  # Protect the wheel openings by reducing longitudinal compression on
  # the outside lower corners. No steep longitudinal mask = no folds
  # in the longitudinal Jacobian.
  protection=(smooth(ax,.36,1.02)*(1-smooth(Z,.45,1.05)) if front else smooth(ax,.20,1.10)*(1-smooth(Z,.30,1.15)))
  width=(.24+.76*bell(X,.20,1.19)) if front else (.40+.60*bell(X,-.18,1.19))
  height=smooth(Z,.12,.32)*(1-smooth(Z,.96,1.43))
  crush=(.585 if front else .543)*smooth(longitudinal,1.02 if front else 1.09,2.17 if front else 2.22)*width*height*(1-(.90 if front else .92)*protection)
  y1=Y-side*crush
  # The hood/trunk bends in the already compressed coordinates, creating
  # a high broad buckle and a narrow adjacent depression.
  l=y1*side
  panelY=bell(l-(.15 if front else -.13)*X,1.41 if front else 1.51,.43 if front else .45)
  panelX=.31+.69*bell(X,.12 if front else -.15,.88)
  panelZ=smooth(Z,.38,.73)*(1-smooth(Z,1.03,1.48))
  panel=panelY*panelX*panelZ*smooth(longitudinal,1.02,1.22)*(1-.60*protection)
  fold=bell(l+(.10 if front else -.08)*X,1.76 if front else 1.80,.31)*bell(X,-.21 if front else .19,.88)*panelZ*smooth(longitudinal,1.02,1.22)*(1-.58*protection)
  z1=Z+(.244 if front else .183)*panel-(.065 if front else .085)*fold
  # A small lateral displacement moves the whole front/rear off centre,
  # keeping connected materials and seams together.
  bend=bell(l,1.60 if front else 1.76,.51)*smooth(Z,.15,.30)*(1-smooth(z1,.92,1.37))
  x1=X+(.040 if front else -.020)*bend
  d[:,0]=x1-X;d[:,1]=y1-Y;d[:,2]=z1-Z
 else:
  side=-1 if zone==2 else 1
  region=smooth(side*X,.38,.99)*bell(Y,-.05,.92)*smooth(Z,.24,.46)*(1-smooth(Z,.65,.80))
  x1=X-side*.305*region
  fold=smooth(side*x1,.42,.97)*bell(Y,.37,.33)*smooth(Z,.24,.44)*(1-smooth(Z,.62,.80))
  d[:,0]=x1-X;d[:,1]=.010*region;d[:,2]=-.038*region+.052*fold
 return d*gain
def compute(q,z,gain=1.):
 d=field(q,z,gain);J=np.repeat(np.eye(3)[None,:,:],len(q),axis=0)
 eps=1e-4
 for axis in range(3):
  off=np.zeros(3);off[axis]=eps
  J[:,:,axis]+=(field(q+off,z,gain)-field(q-off,z,gain))/(2*eps)
 return d,J
def deform_normals(n0,J):
 c=np.cross(J[:,:,1],J[:,:,2])*n0[:,0,None]+np.cross(J[:,:,2],J[:,:,0])*n0[:,1,None]+np.cross(J[:,:,0],J[:,:,1])*n0[:,2,None]
 length=np.linalg.norm(c,axis=1);return np.divide(c,length[:,None],out=n0.copy(),where=length[:,None]>1e-9)
old=p[body_tri];oldcross=np.cross(old[:,1]-old[:,0],old[:,2]-old[:,0]);area0=np.linalg.norm(oldcross,axis=1)
# Conservative tire-volume test; count only source shell vertices newly entering
# the approximated static tyre envelope (including original fitting overlaps).
wheel_centres=[]
for role in range(1,5):
 q=p[axle==role];lo=q.min(0);hi=q.max(0);center=(lo+hi)/2
 halfX=(hi[0]-lo[0])*.48;rad=min((hi[1]-lo[1]),(hi[2]-lo[2]))*.47
 wheel_centres.append((center,halfX,rad))
def wheel_inside(q):
 out=np.zeros(len(q),bool)
 for c,h,r in wheel_centres:
  v=q-c;out|=(np.abs(v[:,0])<h)&(v[:,1]*v[:,1]+v[:,2]*v[:,2]<r*r)
 return out
inside0=wheel_inside(p)
def geom_report(d,J):
 w=p+d;tri=w[body_tri]
 cross=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);area=np.linalg.norm(cross,axis=1)
 shift=np.linalg.norm(d,axis=1);m=(area0>1e-10)&(np.max(shift[body_tri],axis=1)>1e-7)
 # A severely buckled panel can legitimately rotate past its former face
 # normal without inversion. Compare with the cofactor-transported original
 # face direction at the averaged local Jacobian, not its former orientation.
 dots0=np.sum(cross[m]*oldcross[m],axis=1)/np.maximum(1e-30,area[m]*area0[m])
 faceJ=J[body_tri[m]].mean(axis=1);oc=oldcross[m]
 pred=oc[:,0,None]*np.cross(faceJ[:,:,1],faceJ[:,:,2])+oc[:,1,None]*np.cross(faceJ[:,:,2],faceJ[:,:,0])+oc[:,2,None]*np.cross(faceJ[:,:,0],faceJ[:,:,1])
 dots=np.sum(cross[m]*pred,axis=1)/np.maximum(1e-30,area[m]*np.linalg.norm(pred,axis=1))
 return {'affected':int((shift>1e-6).sum()),'maxDisplacement':float(shift.max()),'longitudinalCrush':float(abs(d[:,1]).max()),'verticalFold':float(abs(d[:,2]).max()),'sideCrush':float(abs(d[:,0]).max()),'minimumJacobian':float(np.linalg.det(J).min()),'flippedAgainstTransportedNormal':int((dots<0).sum()),'flipped':int((dots<0).sum()),'rotationOver90':int((dots0<0).sum()),'collapsed':int((area[m]<1e-11).sum()),'minAreaRatio':float((area[m]/area0[m]).min()) if m.any() else 1,'newWheelEnvelopeIntrusions':int((wheel_inside(w)&~inside0&body).sum()),'wheelChanged':int(((axle>0)&(shift>1e-9)).sum())}
gains=np.array([float(t) for t in (sys.argv[1].split(',') if len(sys.argv)>1 else ['1','1','1','1'])]);assert len(gains)==4
ds=[];js=[];normD=[];report=[]
for z,name in enumerate(['front','rear','left','right']):
 d,J=compute(p,z,gains[z]);d[~body]=0;J[~body]=np.eye(3)
 corrected=deform_normals(nor,J)
 shift=np.linalg.norm(d,axis=1);corrected[shift<1e-7]=nor[shift<1e-7]
 # Actual runtime quantization is validated, not an unquantized ideal.
 qd=np.clip(np.rint(d*16383.5),-32767,32767).astype('<i2')
 qn=np.clip(np.rint((corrected-nor)*16383.5),-32767,32767).astype('<i2')
 d=qd.astype('f8')/16383.5
 ds.append(d);js.append(J);normD.append(qn)
 r=geom_report(d,J);r['zone']=name;r['gain']=float(gains[z]);print(r,flush=True);report.append(r)
comb=geom_report(np.sum(ds,axis=0),np.eye(3)[None,:,:]+np.sum([j-np.eye(3)[None,:,:] for j in js],axis=0));print('combined',comb,flush=True)
# All sampled blends must remain safe, not merely the max endpoint.
blend_cases=[]
for weights in [(a,b,c,d) for a,b,c,d in itertools.product((0,.5,1),repeat=4) if sum(x>0 for x in (a,b,c,d))>=2]:
 delta=np.sum([x*w for x,w in zip(ds,weights)],axis=0)
 J=np.eye(3)[None,:,:]+np.sum([(j-np.eye(3)[None,:,:])*w for j,w in zip(js,weights)],axis=0)
 r=geom_report(delta,J);blend_cases.append((weights,r))
 print('',end='') if not r['flipped'] else print('blend flips',weights,r['flipped'],flush=True)
 if r['flipped'] or r['collapsed'] or r['minimumJacobian']<=0: pass
worst={k:(min(r[k] for _,r in blend_cases) if k in ('minimumJacobian','minAreaRatio') else max(r[k] for _,r in blend_cases)) for k in ['minimumJacobian','minAreaRatio','flipped','collapsed','newWheelEnvelopeIntrusions','wheelChanged','maxDisplacement']};print('blend worst',worst,flush=True)
if any(r['flipped'] or r['collapsed'] or r['minimumJacobian']<=0 or r['wheelChanged'] for r in report+[comb]) or worst['flipped'] or worst['collapsed'] or worst['minimumJacobian']<=0:
 print('CAGE FAILED: refine gains/field before packing');sys.exit(2)
# Compact record list. Each record contains source index + 6 signed16
# values; stable vertex order, checksum and decoded length. GPU stages one
# 48-byte/vertex buffer with 8 vec3 attributes before user gameplay.
data=bytearray(b'RWRECK01'+struct.pack('<II',n,4));counts=[]
for z,d in enumerate(ds):
 qd=np.rint(d*16383.5).astype('<i2');qn=normD[z];active=np.any(np.column_stack([qd,qn])!=0,axis=1);ids=np.flatnonzero(active).astype('<u4')
 record=np.empty((len(ids),),dtype=[('index','<u4'),('delta','<i2',(6,))]);record['index']=ids;record['delta']=np.column_stack([qd[active],qn[active]])
 data+=struct.pack('<I',len(ids))+record.tobytes();counts.append(len(ids))
checksum=2166136261
for b in data:checksum=((checksum^b)*16777619)&0xffffffff
manifest={'schema':1,'model':'works','sourceSHA256':digest,'sourceVertices':n,'sourceTriangles':ni//3,'sidecarSHA256':hashlib.sha256(data).hexdigest(),'decodedBytes':len(data),'fnv32':checksum,'recordsByZone':counts,'gpuBytes':n*48,'combined':comb,'worstBlends':worst,'zones':report,'b64':base64.b64encode(data).decode()}
pathlib.Path('wreck-sidecar.json').write_text(json.dumps(manifest,separators=(',',':')))
pathlib.Path('wreck-audit.json').write_text(json.dumps({k:v for k,v in manifest.items() if k!='b64'},indent=2))
print('packed',len(data),'bytes; immutable original',digest,'GPU bytes',n*48)

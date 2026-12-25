#!/usr/bin/env python3
"""Original, deterministic game-ready riparian dressing using existing material tags.
No external geometry, texture downloads or protected assets; positions in metres.
"""
import gzip,hashlib,json,math,random,struct
from pathlib import Path
import numpy as np
ROOT=Path(__file__).resolve().parents[3]
DEST=ROOT/'dist/assets/openworld/shore'
LAYOUT='quad-f32le-XYZ-normal-UV-RGB-tag'
rng=random.Random(63167); TAU=math.tau
ROCK=(.42,.405,.365); WET=(.30,.315,.29); MOSS=(.29,.32,.17); SAND=(.57,.325,.185); BARK=(.315,.246,.169); LEAF=(.265,.395,.145); STRAW=(.53,.425,.22)
def norm(v):
 v=np.asarray(v,dtype=float);return v/max(1e-9,np.linalg.norm(v))
class Mesh:
 def __init__(self):self.q=[]
 def qd(self,p,c,t=20,smooth=None,var=.045):
  p=np.asarray(p,float);n=norm(np.cross(p[1]-p[0],p[2]-p[0]))
  if np.linalg.norm(n)<.99:return
  ns=np.tile(n,(4,1)) if smooth is None else np.array([norm(v) for v in smooth(p,n)])
  if t==22: # metric timber scan along length via approximate projected UV
   u=p[:,1] if abs(n[0])>abs(n[1]) else p[:,0];v=p[:,2] if abs(n[2])<.8 else p[:,1];uv=np.c_[u,v]
  else:uv=np.array([[0,0],[np.linalg.norm(p[1]-p[0]),0],[np.linalg.norm(p[1]-p[0]),np.linalg.norm(p[3]-p[0])],[0,np.linalg.norm(p[3]-p[0])]])
  rgb=np.tile(np.clip(np.array(c)*rng.uniform(1-var,1+var),0,1),(4,1));self.q.append(np.c_[p,ns,uv,rgb,np.full(4,t)])
 def tri(self,a,b,c,col,t=20,smooth=None):self.qd([a,b,c,c],col,t,smooth)
 def tube(self,path,radii,col,t=20,sides=8,grain=.07):
  # Bent tapered continuous stem, branch or log, variable oval section.
  rings=[];c=np.asarray(col)
  for i,(p,r) in enumerate(zip(path,radii)):
   p=np.asarray(p,float);a=norm(np.asarray(path[min(i+1,len(path)-1)])-np.asarray(path[max(0,i-1)]))
   u=norm(np.cross(a,[0,0,1] if abs(a[2])<.92 else [1,0,0]));v=norm(np.cross(a,u))
   rings.append([p+r*(u*math.cos(j*TAU/sides)+v*math.sin(j*TAU/sides))*rng.uniform(.90,1.10) for j in range(sides)])
  for i in range(len(rings)-1):
   for j in range(sides):
    k=(j+1)%sides; cc=c*rng.uniform(1-grain,1+grain)
    self.qd([rings[i][j],rings[i][k],rings[i+1][k],rings[i+1][j]],cc,t)
  for j in range(sides):
   k=(j+1)%sides;self.tri(path[0],rings[0][k],rings[0][j],c,t);self.tri(path[-1],rings[-1][j],rings[-1][k],c,t)
 def rock(self,x,y,z,dx,dy,h,c=ROCK,kind='rock',sides=9):
  # Irregular rounded sedimentary stone, flattened base, damp foot, lichen faces.
  angle=rng.random()*TAU;angs=[angle+i*TAU/sides+rng.uniform(-.10,.10) for i in range(sides)]
  outline=[(math.cos(a)*rng.uniform(.82,1.15),math.sin(a)*rng.uniform(.82,1.15)) for a in angs]
  # low pebble has 3 smooth contours; boulder uses asymmetric 5 contours
  lev=[(.58,0),(.88,.12),(1,.34),(.92,.60),(.70,.83),(.38,.97)] if kind!='sandstone' else [(.65,0),(.90,.12),(1,.24),(.89,.37),(.94,.48),(.82,.62),(.89,.74),(.60,.88),(.34,1)]
  rings=[]
  for k,(rad,pz) in enumerate(lev):
   sx=rng.uniform(-.11,.11)*dx;sy=rng.uniform(-.105,.105)*dy
   rings.append([(x+u*dx*.5*rad*rng.uniform(.94,1.06)+sx,y+v*dy*.5*rad*rng.uniform(.94,1.06)+sy,z+h*(pz+rng.uniform(-.037,.037))) for u,v in outline])
  base=np.asarray(c)*rng.uniform(.82,1.15);center=np.array([x,y,z+h*.48])
  def sm(p,n):
   # Soft stone surface rather than mechanical hard fillet edges.
   return [norm(n*.22+norm((q-center)/np.array([dx*dx,dy*dy,max(.01,h*h)]))*.78) for q in p]
  # Continuous dampness/lichen gradients from the same metric vertex position
  # remove hard face-by-face color seams without adding texture bytes.
  phase=rng.random()*TAU
  def shade_last():
   q=self.q[-1]
   for i,(xx,yy,zz) in enumerate(q[:,:3]):
    f=max(0,min(1,(zz-z)/max(.1,h)))
    damp=.74+.26*min(1,f*3.05)
    pattern=.54+.22*math.sin((xx-x)*7.7+(yy-y)*2.6+phase)+.18*math.cos((yy-y)*9.4+(zz-z)*4.7-phase)
    moss=max(0,min(.40,(pattern-.55)*1.9)) if kind=='rock' else 0
    if kind=='sandstone':strata=.89+.11*math.sin(f*12.6+phase)
    else:strata=1
    col=base*(1-moss)+np.array(MOSS)*moss
    q[i,8:11]=np.clip(col*damp*strata,0,1)
  for k in range(len(rings)-1):
   for i in range(sides):
    j=(i+1)%sides
    self.qd([rings[k][i],rings[k][j],rings[k+1][j],rings[k+1][i]],base,21,sm,var=0);shade_last()
  for i in range(1,sides-1):
   self.tri(rings[0][0],rings[0][i+1],rings[0][i],base,21);shade_last()
   self.tri(rings[-1][0],rings[-1][i],rings[-1][i+1],base,21,sm);shade_last()
 def blade(self,base,a,length,width,c,up=.76):
  # Long lanceolate reed leaf with a fold along the mid-rib and curved drooping tip.
  a=np.asarray(a,float);x,y,z=base;d=np.array([math.cos(a),math.sin(a),0]);side=np.array([-d[1],d[0],0]);base=np.asarray(base,float);curve=[(0,0),(.24,.30),(.57,.50),(.83,.50),(1,.34)]
  pos=[base+length*(d*u+np.array([0,0,v*up])) for u,v in curve];ww=[.05,1,.79,.42,0]
  for i in range(4):
   A,B=pos[i],pos[i+1];w0=width*ww[i];w1=width*ww[i+1];ridge=np.array([0,0,.015])
   # Leaf panels have natural 3D twist; no crossing fake billboard.
   L0=A-side*w0;R0=A+side*w0;L1=B-side*w1;R1=B+side*w1;M0=A+ridge*ww[i];M1=B+ridge*ww[i+1]
   self.qd([L0,L1,M1,M0],c,20);self.qd([M0,M1,R1,R0],np.asarray(c)*.90,20)
   self.qd([M0,M1,L1,L0],np.asarray(c)*.87,20);self.qd([R0,R1,M1,M0],np.asarray(c)*.82,20)
 def arr(self):return np.asarray(self.q,dtype='<f4')
def pebble_patch():
 m=Mesh()
 for i in range(15):
  a=rng.random()*TAU;r=math.sqrt(rng.random())*.68
  x=math.cos(a)*r;y=math.sin(a)*r*.78;d=rng.uniform(.09,.30)
  m.rock(x,y,-.03,d,d*rng.uniform(.64,1.1),d*rng.uniform(.30,.70),np.asarray(WET)*rng.uniform(.84,1.3),kind='pebble',sides=9)
 return m
def cobbles():
 m=Mesh()
 # Distinct exposed stones with uneven planting, rather than uniform masonry.
 for i in range(9):
  a=rng.random()*TAU;r=math.sqrt(rng.random())*.63
  x=math.cos(a)*r;y=math.sin(a)*r*.8;d=rng.uniform(.26,.62)
  m.rock(x,y,-.06,d,d*rng.uniform(.66,1.10),d*rng.uniform(.42,.72),ROCK,sides=10)
 return m
def boulder():
 m=Mesh();m.rock(-.12,.02,-.18,1.46,1.13,.92,ROCK,sides=20)
 m.rock(.66,-.23,-.14,.49,.41,.35,WET,sides=9)
 m.rock(-.76,.22,-.10,.37,.33,.21,ROCK,sides=10)
 return m
def sandstone():
 m=Mesh()
 m.rock(-.12,.04,-.24,1.92,1.22,1.15,SAND,kind='sandstone',sides=18)
 m.rock(.82,.22,-.15,.74,.67,.39,SAND,kind='sandstone',sides=9)
 m.rock(-1.05,-.03,-.15,.56,.46,.31,SAND,kind='sandstone',sides=8)
 return m
def reeds():
 m=Mesh()
 # Mixed-age stems in a natural clump: quieter sheltered marsh margins.
 for i in range(11):
  a=rng.random()*TAU;r=math.sqrt(rng.random())*.42;x=math.cos(a)*r;y=math.sin(a)*r*.85
  ht=rng.uniform(.64,1.38);tilt=rng.uniform(.02,.17);d=np.array([math.cos(a),math.sin(a),0]);p=np.array([x,y,-.045]);q=p+.11*d+np.array([0,0,ht*.53]);tip=p+tilt*d+np.array([0,0,ht])
  c=np.asarray(LEAF)*rng.uniform(.72,1.2);m.tube([p,q,tip],[.012,.008,.005],c,20,sides=5)
  for j in range(2):
   base=p+np.array([0,0,ht*(.18+j*.27)]);m.blade(base,a+j*1.72+rng.uniform(-.7,.7),rng.uniform(.25,.51),rng.uniform(.021,.037),c)
  if i%3!=1:
   # Bulrush seed head, oblong dark brown with narrow taper.
   base=tip+np.array([0,0,-.075]);top=tip+np.array([0,0,.105]);mid=tip+np.array([0,0,.024]);m.tube([base,base+np.array([0,0,.028]),mid,top-np.array([0,0,.027]),top],[.010,.026,.032,.026,.010],(.315,.224,.112),20,sides=10)
 return m
def grass():
 m=Mesh()
 for i in range(16):
  a=rng.random()*TAU;r=math.sqrt(rng.random())*.21;p=np.array([math.cos(a)*r,math.sin(a)*r,-.025]);h=rng.uniform(.21,.57)
  m.blade(p,a,h,rng.uniform(.013,.022),np.asarray(STRAW)*rng.uniform(.76,1.14),up=rng.uniform(.7,1.5))
  if i%4==0:
   d=np.array([math.cos(a),math.sin(a),0]);tip=p+d*h*.28+np.array([0,0,h]);m.tube([p,p+d*h*.08+np.array([0,0,h*.55]),tip],[.008,.005,.002],STRAW,20,sides=5)
 return m
def driftwood():
 m=Mesh()
 # Water-worn branch with asymmetric bend and fork, eroded bark, paler snapped ends.
 path=[(-1.04,-.12,.04),(-.62,-.12,.13),(-.12,-.04,.16),(.28,.08,.20),(.83,.19,.19),(1.07,.26,.20)]
 m.tube(path,[.10,.155,.14,.128,.086,.046],BARK,22,10)
 forks=[([(-.34,-.07,.16),(-.22,-.28,.23),(.05,-.47,.28),(.36,-.58,.31)],[.095,.068,.032,.011]),([(.54,.15,.18),(.63,.34,.27),(.79,.55,.36)],[.067,.039,.014]),([(-.77,-.12,.14),(-.83,.09,.20),(-1.03,.23,.25)],[.053,.027,.013])]
 for p,r in forks:m.tube(p,r,np.asarray(BARK)*rng.uniform(.90,1.16),22,8)
 # Broken end rings and exposed longitudinal wood striation.
 for k in range(5):
  x=-.98+k*.18;y=-.13+rng.uniform(-.04,.04);z=.18+rng.uniform(-.015,.025)
  m.tube([(x,y,z),(x+.20,y+.035,z+.018)],[.012,.005],(.51,.43,.28),22,5)
 return m
def rock_bank():
 m=Mesh()
 # A small clump of exposed bedrock at a rising shore, no wall-like straight boundary.
 for x,y,z,dx,dy,h in [(-.68,.12,-.15,1.18,1.04,.66),(.18,.18,-.14,1.30,1.11,.77),(.85,.30,-.12,.80,.65,.48),(.13,-.44,-.09,.74,.54,.38),(-.73,-.48,-.10,.50,.39,.31)]:
  m.rock(x,y,z,dx,dy,h,ROCK,sides=16)
 return m
MODELS={'prop_shore_pebble_patch':pebble_patch,'prop_shore_cobbles':cobbles,'prop_shore_boulder':boulder,'prop_shore_sandstone':sandstone,'prop_shore_reeds':reeds,'prop_shore_dry_grass':grass,'prop_shore_driftwood':driftwood,'prop_shore_rock_bank':rock_bank}
def build():
 DEST.mkdir(parents=True,exist_ok=True);meta={};data=[];offset=0;arrays={}
 for k,fn in MODELS.items():
  rng.seed(63167+int(hashlib.sha256(k.encode()).hexdigest()[:8],16));a=fn().arr()
  assert a.shape[1:]==(4,12) and np.isfinite(a).all();assert np.allclose(np.linalg.norm(a[:,:,3:6],axis=-1),1,atol=2e-5)
  b=a.tobytes();xyz=a[:,:,:3].reshape(-1,3);meta[k]={'byteOffset':offset,'byteLength':len(b),'quads':len(a),'bounds':[xyz.min(0).tolist(),xyz.max(0).tolist()]};offset+=len(b);data.append(b);arrays[k]=a
 header=json.dumps({'schema':1,'layout':LAYOUT,'models':meta},separators=(',',':')).encode()
 raw=b'FIRASSET'+struct.pack('<II',len(header),offset)+header+b''.join(data)
 pack=gzip.compress(raw,compresslevel=9,mtime=0);digest=hashlib.sha256(pack).hexdigest();name='world-assets-'+digest[:14]+'.bin.gz'
 (DEST/name).write_bytes(pack);(DEST/'manifest.json').write_text(json.dumps({'schema':1,'layout':LAYOUT,'pack':name,'sha256':digest,'bytes':len(pack),'rawBytes':len(raw),'models':meta},indent=2)+'\n')
 qa=ROOT/'qa-shore';qa.mkdir(exist_ok=True);np.savez(qa/'shore-qa.npz',**arrays)
 print('Models',len(meta),'quads',sum(m['quads'] for m in meta.values()),'compressed',len(pack),name)
if __name__=='__main__':build()

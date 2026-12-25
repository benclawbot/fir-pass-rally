#!/usr/bin/env python3
"""Original deterministic desert architecture & plants; metre-scaled mesh kit.
Preserves the regional house source arrays byte-for-byte, uses no external assets.
"""
import gzip,hashlib,json,math,random,struct
from pathlib import Path
import numpy as np
ROOT=Path(__file__).resolve().parents[3]
SOURCE=ROOT/'tools/stages'
DEST=ROOT/'dist/assets/openworld'
rng=random.Random(61527)
LAYOUT='quad-f32le-XYZ-normal-UV-RGB-tag'
AD=(.73,.49,.30); CREAM=(.85,.76,.55); RED=(.65,.33,.20); STONE=(.55,.43,.32); DARK=(.24,.17,.11); WOOD=(.37,.24,.12); TRIM=(.77,.68,.49); GLASS=(.12,.19,.22); TEAL=(.12,.34,.39); ROOF=(.51,.25,.15)
class Mesh:
 def __init__(self): self.q=[]
 def quad(self,p,col,tag=20,n=None,variation=0.025):
  a=np.array(p,float)
  if n is None:n=np.cross(a[1]-a[0],a[2]-a[0])
  n=np.asarray(n,float); mag=np.linalg.norm(n)
  if mag<1e-8:return
  n=n/mag
  u=np.linalg.norm(a[1]-a[0]);v=np.linalg.norm(a[3]-a[0])
  c=np.clip(np.asarray(col)*(1+rng.uniform(-variation,variation)),0,1)
  self.q.append(np.c_[a,np.tile(n,(4,1)),[[0,0],[u,0],[u,v],[0,v]],np.tile(c,(4,1)),np.full(4,tag)])
 def box(self,x,y,z,dx,dy,dz,c,tag=20):
  a,b=x-dx/2,x+dx/2; d,e=y-dy/2,y+dy/2; f,g=z,z+dz
  pts=[(a,d,f),(b,d,f),(b,e,f),(a,e,f),(a,d,g),(b,d,g),(b,e,g),(a,e,g)]
  for inds in [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]:self.quad([pts[i] for i in inds],c,tag)
 def tube(self,a,b,r0,r1,c,tag=20,sides=10):
  a=np.array(a,float);b=np.array(b,float);axis=b-a;axis/=np.linalg.norm(axis)
  u=np.cross(axis,(0,0,1) if abs(axis[2])<.9 else (1,0,0));u/=np.linalg.norm(u);v=np.cross(axis,u)
  A=[];B=[]
  for i in range(sides):
   d=math.cos(i*math.tau/sides)*u+math.sin(i*math.tau/sides)*v;A.append(a+r0*d);B.append(b+r1*d)
  for i in range(sides):
   j=(i+1)%sides; self.quad([A[i],A[j],B[j],B[i]],c,tag)
   if r0>0:self.quad([a,A[j],A[i],a],c,tag,n=-axis)
   if r1>0:self.quad([b,B[i],B[j],b],c,tag,n=axis)
 def slab(self,x,y,z,dx,dy,c=STONE):self.box(x,y,z,dx,dy,.16,c,23)
 def wall(self,x,y,z,dx,dy,h,c=AD,parapet=True):
  self.box(x,y,z-.45,dx,dy,.65,STONE,28)
  self.box(x,y,z+.2,dx,dy,h-.2,c,31)
  self.box(x,y,z+h,dx+.25,dy+.25,.16,c,31)
  if parapet:
   for sx in (-1,1):self.box(x+sx*(dx/2-.11),y,z+h,.22,dy,.43,c,31)
   for sy in (-1,1):self.box(x,y+sy*(dy/2-.11),z+h,dx,.22,.43,c,31)
   for sx in (-1,1):self.box(x+sx*(dx/2-.11),y,z+h+.43,.30,dy+.05,.10,TRIM,23)
   for sy in (-1,1):self.box(x,y+sy*(dy/2-.11),z+h+.43,dx+.05,.30,.10,TRIM,23)
  # broken adobe at base, wall staining represented by actual irregular stone strips
  for k in range(int((dx+dy)*1.5)):
   face=rng.randrange(4); offs=rng.uniform(-.43,.43); hh=rng.uniform(.12,.45)
   if face<2:self.box(x+(dx/2+.012)*(-1 if face==0 else 1),y+dy*offs,z+.03,.035,rng.uniform(.12,.46),hh,tuple(v*.80 for v in c),31)
   else:self.box(x+dx*offs,y+(dy/2+.012)*(-1 if face==2 else 1),z+.03,rng.uniform(.15,.5),.035,hh,tuple(v*.77 for v in c),31)
 def window(self,x,y,z,w=.8,h=1.0,door=False,s=1,shutters=False):
  # +x elevation; glass/door inset in heavy frame
  self.box(x+s*.024,y,z,.065,w,h,DARK,22)
  self.box(x+s*.064,y,z+.09,.025,w-.13,h-.18,WOOD if door else GLASS,22 if door else 25)
  for sign in (-1,1):self.box(x+s*.12,y+sign*(w/2+.034),z-.015,.21,.11,h+.11,TRIM,26)
  for hz in [z-.06,z+h+.02]:self.box(x+s*.12,y,hz,.25,w+.23,.12,TRIM,23)
  if not door:
   self.box(x+s*.105,y,z,.045,.05,h,WOOD,26);self.box(x+s*.105,y,z+h/2,.045,w,.05,WOOD,26)
  else:self.box(x+s*.11,y+.23,z+.95,.07,.06,.08,(.64,.51,.21),26)
  if shutters and not door:
   for k in (-1,1):
    self.box(x+s*.10,y+k*(w*.78),z,.15,w*.4,h,TEAL,22)
    for i in range(6):self.box(x+s*.19,y+k*w*.78,z+.05+i*h/6,.025,w*.4,.026,WOOD,26)
 def facade(self,x,y,z,w,h,rows=1,shutters=False):
  self.window(x,y,z+.13,1,2.02,True)
  for off in (-w*.31,w*.31):
   self.window(x,y+off,z+.96,.82,1.0,shutters=shutters)
  if rows>1:
   for off in (-w*.30,0,w*.30):self.window(x,y+off,z+h-1.6,.78,1.05,shutters=shutters)
 def porch(self,x,y,z,w,deep=1.6,h=2.45,col=WOOD,pergola=False):
  self.slab(x+deep/2,y,z,deep,w)
  for j in range(3):
   yy=y+w*(j/2-.5);self.box(x+deep-.1,yy,z+.16,.19,.19,h,col,22)
   self.box(x+deep-.1,yy,z+.16,.36,.36,.31,STONE,23)
  self.box(x+deep-.1,y,z+h,.22,w+.28,.30,col,22)
  count=int(w/.38)+1
  for j in range(count):self.box(x+deep/2,y-w/2+w*j/max(1,count-1),z+h+.24,deep+.42,.13,.19,col,22)
  if not pergola:self.box(x+deep/2,y,z+h+.43,deep+.44,w+.35,.14,ROOF,47)
 def arch(self,x,y,z,w=1.4,h=2.5,d=.27,c=TRIM,tag=23):
  r=w/2; base=z+h-r-.22; n=13
  for yy in (y-r-.13,y+r+.13):self.box(x,yy,z,d,.26,base-z,c,tag)
  for i in range(n):
   a=i*math.pi/n;b=(i+1)*math.pi/n;R=r+.25
   P=lambda xx,t,rr:(xx,y+math.cos(t)*rr,base+math.sin(t)*rr)
   xa=x-d/2;xb=x+d/2
   pp=[P(xa,a,r),P(xa,b,r),P(xa,b,R),P(xa,a,R),P(xb,a,r),P(xb,b,r),P(xb,b,R),P(xb,a,R)]
   for inds in [(0,3,2,1),(4,5,6,7),(0,1,5,4),(3,7,6,2),(0,4,7,3),(1,2,6,5)]:self.quad([pp[j] for j in inds],c,tag,variation=.07)
 def roof(self,x,y,z,dx,dy,rise=.8,c=ROOF,tag=47):
  # gables along front and rear, standing seam detail running cross slope
  X=dx/2+.25;Y=dy/2+.28
  for s in (-1,1):
   yy=y+s*Y
   self.quad([(x-X,y,z+rise),(x+X,y,z+rise),(x+X,yy,z),(x-X,yy,z)],c,tag,n=(0,s,.95))
   for i in range(int(dx/.35)+1):
    xx=x-X+i*(2*X)/(int(dx/.35)+1)
    self.tube((xx,y,z+rise+.025),(xx,yy,z+.025),.026,.026,c,tag,5)
   for xx in (x-X,x+X):self.quad([(xx,y,z+rise),(xx,yy,z),(xx,y,z),(xx,y,z)],AD,31,n=(1 if xx> x else -1,0,0))
 def viga(self,x,y,z,w):
  for i in range(8):
   yy=y+w*(i/7-.5);self.tube((x-.03,yy,z),(x+.42,yy,z),.08,.08,WOOD,22,9)
 def rocks(self,x,y,z,length,rows=2):
  for j in range(rows):
   for k in range(int(length/.43)):
    yy=y-length/2+k*.43+.23*(j%2)+rng.uniform(-.045,.045)
    self.box(x+rng.uniform(-.035,.035),yy,z+j*.24,.43,rng.uniform(.39,.45),rng.uniform(.22,.27),STONE,23)
 def array(self):return np.array(self.q,dtype='<f4')
def adobe():
 m=Mesh();m.wall(-.65,0,0,6.6,7.8,3.25);m.facade(2.65,0,0,7.8,3.25,shutters=True);m.wall(.8,-3.15,0,4.8,2.85,2.7,CREAM);m.window(3.2,-3.15,.8,.8,.85,shutters=True);m.porch(2.65,1.1,0,3.6,1.45);m.viga(2.65,0,3.15,7.4)
 m.tube((-.7,-1.5,3.42),(-.7,-1.5,4.18),.47,.47,(.55,.49,.37),46);m.rocks(4.1,2.95,0,2.5)
 return m
def pueblo():
 m=Mesh();m.wall(-.5,0,0,7.5,8.3,3.1,RED);m.wall(-2,0,3.15,4.5,6.45,2.6,AD);m.wall(-3,0,5.75,2.5,3.45,2.1,CREAM);m.facade(3.25,0,0,8.3,3.1);m.window(.25,0,3.25,1.0,1.8,True);m.window(.25,2,4,.7,.8);m.window(-1.75,0,6.5,.8,.85)
 for i in range(12):m.box(3.0-i*.27,4.25,0,.55,1.05,.26*(i+1),STONE,23)
 m.porch(3.25,0,.05,7.8,1.5,2.3);m.viga(.25,0,5.5,5.8);return m
def riad():
 m=Mesh();m.wall(-1,0,0,6.5,8.8,4.0,CREAM);m.wall(-2.35,0,4.12,3.25,3.2,1.9,CREAM);m.roof(-2.35,0,6.02,3.35,3.3,.42,RED)
 for i,y in enumerate((-2.8,0,2.8)):
  m.arch(3.35,y,0,1.95,2.75,.34,TRIM);m.window(2.25,y,.1,.94,2.15,True)
 for i in range(42):m.box(2.29,-4.3+i*.205,3.01,.045,.18,.24,TEAL if i%2 else RED,24)
 m.box(2.9,0,2.81,1.4,8.9,.18,CREAM,31);m.box(3.0,0,3.2,1.7,8.95,.14,RED,47)
 for y in (-2.8,0,2.8):m.window(2.25,y,3.35,.68,.5)
 return m
def service():
 m=Mesh();m.wall(-1.65,0,0,4.6,6.4,2.9,CREAM,False);m.facade(.65,0,0,6.4,2.9);m.box(.7,0,2.78,.25,6.35,.28,RED,46)
 m.slab(3.1,0,.0,4.7,7.1)
 for y in (-2.75,2.75):
  for x in (1.5,5):m.box(x,y,.16,.2,.2,3.05,(.32,.34,.32),46)
 m.box(3.25,0,3.25,4.7,7.05,.18,CREAM,46);m.box(3.25,0,3.43,4.75,7.12,.24,TEAL,46)
 for y in (-1.6,1.6):
  m.box(3.0,y,.18,.55,.60,1.44,RED,46);m.box(3.3,y,.89,.04,.46,.44,DARK,25);m.box(3.34,y,1,.02,.28,.14,CREAM,31)
  m.tube((3.05,y+.35,1.23),(3.05,y+.55,.57),.035,.035,DARK,20);m.tube((3.05,y+.55,.57),(3.05,y+.31,.37),.035,.035,DARK,20)
 return m
def homestead():
 m=Mesh();m.wall(-.4,0,0,6.6,7.1,2.9,AD,False);m.roof(-.4,0,3.03,6.6,7.1,.95,(.47,.37,.27),46);m.facade(2.9,0,0,7.1,2.9,shutters=True);m.wall(.8,-3.2,0,4.5,2.9,2.25,STONE,False);m.roof(.8,-3.2,2.4,4.5,2.9,.46,(.42,.33,.25),46);m.window(3.1,-3.2,.74,.8,.9)
 m.porch(2.9,1.1,0,3.4,1.45);m.rocks(4.4,0,0,4.8,3);m.rocks(4.4,-3.5,0,1.3,2);return m
def villa():
 m=Mesh();m.wall(-.8,0,0,7,7.9,3.4,RED,False);m.roof(-.8,0,3.55,7,7.9,1.0,ROOF);m.wall(-2.0,1.5,3.5,3.5,4.4,2.1,CREAM,False);m.roof(-2,1.5,5.75,3.5,4.4,.65,ROOF)
 m.facade(2.7,0,0,7.9,3.4,shutters=True);m.window(-.25,1.5,4.17,.78,.8,shutters=True)
 for y in (-2.65,0):m.arch(3.95,y,.15,1.95,2.6,.35,CREAM)
 m.porch(2.7,1.8,.05,3.7,1.8,2.5,pergola=True);m.slab(3.5,-1.3,0,1.8,4.1,TRIM)
 return m
def saguaro(h,arms):
 m=Mesh(); c=(.26,.40,.21);r=h*.056
 m.tube((0,0,-.12),(0,0,h*.92),r,r*.75,c,20,16);m.tube((0,0,h*.92),(0,0,h),r*.75,0,c,20,16)
 for i in range(12):
  a=i*math.tau/12;m.tube((math.cos(a)*r*.87,math.sin(a)*r*.87,0),(math.cos(a)*r*.66,math.sin(a)*r*.66,h*.90),r*.12,r*.10,(.34,.48,.24),20,5)
 for i in range(arms):
  a=i*math.tau/arms+.7;v=np.array([math.cos(a),math.sin(a),0]);p=np.array([0,0,h*(.40+i*.105)]);q=p+v*r*2.45+np.array([0,0,r*.35]);end=q+np.array([0,0,h*.27])
  m.tube(p,q,r*.63,r*.58,c,20,12);m.tube(q,end,r*.58,r*.37,c,20,12);m.tube(end,end+np.array([0,0,r*.45]),r*.37,0,c,20,12)
 return m
def agave():
 m=Mesh()
 for i in range(25):
  t=i*2.39996; r=rng.uniform(.36,1.15);height=rng.uniform(.45,.95);w=rng.uniform(.07,.15);v=np.array([math.cos(t),math.sin(t),0]);n=np.array([-v[1],v[0],0])
  base=np.array([0,0,.06]);p=v*r*.40+np.array([0,0,height*.50]);q=v*r*.74+np.array([0,0,height*.86]);tip=v*r+np.array([0,0,height])
  c=(.29,.43,.30)
  for aa,bb,wa,wb in [(base,p,w*.35,w),(p,q,w,w*.55),(q,tip,w*.55,.003)]:
   m.quad([aa+n*wa,bb+n*wb,bb,aa],c,20);m.quad([aa,bb,bb-n*wb,aa-n*wa],(.37,.48,.31),20)
 return m
def scrub():
 m=Mesh()
 for i in range(22):
  a=rng.random()*math.tau;r=rng.uniform(.18,.6);p=np.array([math.cos(a)*r,math.sin(a)*r,rng.uniform(.22,.7)])
  m.tube((0,0,0),p,.018,.009,(.37,.28,.16),20,5)
  for j in range(3):
   q=p+np.array([rng.uniform(-.12,.12),rng.uniform(-.12,.12),rng.uniform(.03,.18)])
   m.tube(p,q,.038,.003,(.45,.42,.25),20,6)
 return m
def sandstone(h,r):
 m=Mesh();sides=13;levels=9
 base=[rng.uniform(.80,1.16) for _ in range(sides)]
 rings=[]
 for j in range(levels+1):
  f=j/levels;rr=r*(1-.44*f)*(1+.12*math.sin(j*1.9));zz=f*h
  rings.append([(math.cos(i*math.tau/sides)*base[i]*rr+.1*f,math.sin(i*math.tau/sides)*base[i]*rr,zz+rng.uniform(-.09,.09)*r) for i in range(sides)])
 for j in range(levels):
  c=[(.65,.41,.25),(.55,.32,.19),(.73,.49,.32),(.61,.38,.23)][j%4]
  for i in range(sides):k=(i+1)%sides;m.quad([rings[j][i],rings[j][k],rings[j+1][k],rings[j+1][i]],c,23,variation=.10)
 for i in range(sides):m.quad([rings[-1][i],rings[-1][(i+1)%sides],(0,0,h),(0,0,h)],(.67,.43,.25),23,n=(0,0,1))
 return m
def build():
 DEST.mkdir(parents=True,exist_ok=True)
 with np.load(SOURCE/'house-models.npz',allow_pickle=False) as old: all={k:old[k].astype('<f4',copy=False) for k in old.files}
 for k,f in [('adobe_courtyard',adobe),('stepped_pueblo',pueblo),('oasis_riad',riad),('roadside_service',service),('canyon_homestead',homestead),('terracotta_villa',villa),('saguaro_tall',lambda:saguaro(5.2,3)),('saguaro_small',lambda:saguaro(2.25,2)),('agave',agave),('dry_scrub',scrub),('sandstone_tower',lambda:sandstone(5.9,1.5)),('sandstone_boulder',lambda:sandstone(1.4,1.2))]:
  all['desert_'+k]=f().array()
 data=[];meta={};offset=0
 for key,a in all.items():
  assert a.shape[1:]==(4,12) and np.isfinite(a).all()
  b=a.tobytes();xyz=a[:,:,:3].reshape(-1,3)
  meta[key]={'byteOffset':offset,'byteLength':len(b),'quads':len(a),'bounds':[xyz.min(axis=0).tolist(),xyz.max(axis=0).tolist()]}
  offset+=len(b);data.append(b)
 header=json.dumps({'schema':1,'layout':LAYOUT,'models':meta},separators=(',',':')).encode()
 raw=b'FIRASSET'+struct.pack('<II',len(header),offset)+header+b''.join(data)
 pack=gzip.compress(raw,compresslevel=9,mtime=0);digest=hashlib.sha256(pack).hexdigest();name='world-assets-'+digest[:14]+'.bin.gz'
 (DEST/name).write_bytes(pack);(DEST/'world-assets.json').write_text(json.dumps({'schema':1,'layout':LAYOUT,'pack':name,'sha256':digest,'bytes':len(pack),'rawBytes':len(raw),'models':meta},indent=2)+'\n')
 print('Models',len(all),'quads',sum(len(a) for a in all.values()),'compressed',len(pack),name)
if __name__=='__main__':build()

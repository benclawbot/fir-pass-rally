#!/usr/bin/env python3
"""Small original roadside prop library, game-ready in FIRASSET format."""
import gzip,hashlib,json,math,random,struct
from pathlib import Path
import numpy as np
ROOT=Path(__file__).resolve().parents[3]
DEST=ROOT/'dist/assets/openworld/props'
LAYOUT='quad-f32le-XYZ-normal-UV-RGB-tag'
rng=random.Random(62047)
WOOD=(.32,.255,.176); WORN=(.44,.382,.284); PALE=(.75,.68,.53); BLACK=(.074,.064,.047); STONE=(.49,.46,.414); GREY=(.42,.43,.42); WHITE=(.85,.83,.72); METAL=(.26,.30,.29); TEAL=(.147,.30,.274); OXIDE=(.38,.21,.125); GLASS=(.26,.37,.37); RED=(.57,.14,.09); MOSS=(.24,.28,.127)
class Mesh:
 def __init__(self):self.q=[]
 def quad(self,p,c,t=20,variation=.03):
  q=np.asarray(p,float);n=np.cross(q[1]-q[0],q[2]-q[0]);mag=np.linalg.norm(n)
  if mag<1e-8:return
  n=n/mag;u=np.linalg.norm(q[1]-q[0]);v=np.linalg.norm(q[3]-q[0]);color=np.clip(np.asarray(c)*rng.uniform(1-variation,1+variation),0,1)
  # Vertical timber grain follows gravity; horizontal plank scans follow length.
  if t in (22,23,26,28,46):
   if abs(n[2])<.75: uu=q[:,1] if abs(n[0])>abs(n[1]) else q[:,0];vv=q[:,2]
   else: uu=q[:,0];vv=q[:,1]
   uv=np.c_[uu+.73,vv]
  else:uv=[[0,0],[u,0],[u,v],[0,v]]
  self.q.append(np.c_[q,np.tile(n,(4,1)),uv,np.tile(color,(4,1)),np.full(4,t)])
 def tri(self,a,b,c,col,t): self.quad([a,b,c,c],col,t)
 def box(self,x,y,z,dx,dy,dz,c,t=20):
  a,b=x-dx/2,x+dx/2; d,e=y-dy/2,y+dy/2; f,g=z,z+dz
  v=[(a,d,f),(b,d,f),(b,e,f),(a,e,f),(a,d,g),(b,d,g),(b,e,g),(a,e,g)]
  for ids in [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]:self.quad([v[i] for i in ids],c,t)
 def tube(self,a,b,r0,r1,c,t=20,sides=10):
  a=np.array(a,float);b=np.array(b,float);axis=b-a;axis/=np.linalg.norm(axis);u=np.cross(axis,(0,0,1) if abs(axis[2])<.9 else (1,0,0));u/=np.linalg.norm(u);v=np.cross(axis,u)
  A=[];B=[]
  for i in range(sides):
   d=math.cos(i*math.tau/sides)*u+math.sin(i*math.tau/sides)*v;A.append(a+r0*d);B.append(b+r1*d)
  for i in range(sides):
   j=(i+1)%sides
   self.quad([A[i],A[j],B[j],B[i]],c,t);self.tri(a,A[j],A[i],c,t);self.tri(b,B[i],B[j],c,t)
 def beam(self,a,b,w,h,c,t=22):
  A=np.asarray(a,float);B=np.asarray(b,float);axis=B-A;axis/=np.linalg.norm(axis);u=np.cross(axis,[0,0,1] if abs(axis[2])<.95 else [0,1,0]);u*=w/(2*np.linalg.norm(u));v=np.cross(axis,u)*h/w
  ring=lambda p:[p-u-v,p+u-v,p+u+v,p-u+v]
  p,q=ring(A),ring(B)
  self.quad(p[::-1],c,t);self.quad(q,c,t)
  for i in range(4):j=(i+1)%4;self.quad([p[i],p[j],q[j],q[i]],c,t)
 def prism(self,x0,x1,p,c,t=20):
  # p ordered CCW in y,z
  A=[(x0,y,z) for y,z in p];B=[(x1,y,z) for y,z in p]
  for i in range(1,len(p)-1):self.tri(A[0],A[i+1],A[i],c,t);self.tri(B[0],B[i],B[i+1],c,t)
  for i in range(len(p)):j=(i+1)%len(p);self.quad([A[i],A[j],B[j],B[i]],c,t)
 def stone(self,x,y,z,dx,dy,h,c=STONE):
  # Irregular broken sedimentary stones, not repeated masonry chamfers.
  n=rng.choice((8,9,10,11));angles=np.linspace(0,math.tau,n,endpoint=False)+rng.uniform(-.18,.18)
  rad=[rng.uniform(.76,1.10) for _ in angles]
  # Each stone's protrusions, lie and upper contour differ; slight centre shift by ring.
  ab=[(math.cos(a)*r*.53,math.sin(a)*r*.55) for a,r in zip(angles,rad)]
  rings=[]
  for ri,(scale,zz) in enumerate(((.67,.02),(1,.22),(.87,.67),(.50,1))):
   shx=rng.uniform(-.065,.065)*dx;shy=rng.uniform(-.07,.07)*dy
   rings.append([(x+aa*dx*scale*rng.uniform(.87,1.15)+shx,y+bb*dy*scale*rng.uniform(.85,1.13)+shy,z+h*(zz+rng.uniform(-.10,.095))) for aa,bb in ab])
  tint=np.asarray(c)*rng.uniform(.76,1.18);tint*=np.array([rng.uniform(.95,1.09),rng.uniform(.94,1.06),rng.uniform(.90,1.08)])
  center=np.array([x,y,z+h*.48])
  def face(points,col,tag=21,weather=True):
   self.quad(points,col,tag,variation=.06)
   q=self.q[-1];norm=q[:,3:6].copy();rad=q[:,:3]-center;rad/=np.maximum(np.linalg.norm(rad,axis=1,keepdims=True),1e-8)
   v=norm*.80+rad*.20; q[:,3:6]=v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-8)
  for k in range(3):
   for i in range(n):
    j=(i+1)%n;points=[rings[k][i],rings[k][j],rings[k+1][j],rings[k+1][i]]
    col=tint
    if k>0 and rng.random()<.16:col=tint*.59+np.array(MOSS)*.41
    elif k==0:col=tint*.80
    face(points,col)
  for i in range(1,n-1):
   self.tri(rings[0][0],rings[0][i+1],rings[0][i],tint*.79,21)
   self.tri(rings[-1][0],rings[-1][i],rings[-1][i+1],tint*1.06,21)
 def worn_panel(self,x,y,z,dx,dy,dz,c,t=22):
  # Individually faded boards, exposed sapwood flecks, dark end rot and bolt holes.
  var=rng.uniform(.78,1.17);col=np.asarray(c)*var
  self.box(x,y,z,dx,dy,dz,col,t)
  # sparse face flecks, geometry on the outward slab, never detached clutter
  if dx<dy and dx<dz:
   xx=x+dx*.5+.001
   for k in range(3):
    yy=y+rng.uniform(-.39,.39)*dy;zz=z+rng.uniform(.02,.91)*dz
    width=dy*rng.uniform(.04,.15);height=min(dz*.12,rng.uniform(.018,.095))
    patch=np.asarray(col)*(rng.uniform(.55,.79) if k==0 else rng.uniform(1.12,1.31))
    self.quad([(xx,yy-width,zz),(xx,yy+width,zz+.01),(xx,yy+width*.65,zz+height),(xx,yy-width*.6,zz+height*.8)],patch,22,variation=.10)
 def metal_chip(self,x,y,z,w,h,c=OXIDE):
  # Tiny tapered peeling paint patch, attached flush to face.
  self.quad([(x,y-w*.47,z),(x,y+w*.50,z+h*.11),(x,y+w*.18,z+h),(x,y-w*.35,z+h*.78)],c,46,variation=.12)
 def fruit(self,x,y,z,c):
  # Squashed fruit with a rounded silhouette, subtle skin variation and a small stem.
  rx,ry,rz=(rng.uniform(.052,.067),rng.uniform(.055,.065),rng.uniform(.055,.078));rings=[];n=10;start=len(self.q);c=np.asarray(c)*rng.uniform(.88,1.10)
  for theta in (-1.03,-.43,.32,1.01):
   rings.append([(x+rx*math.cos(theta)*math.cos(i*math.tau/n),y+ry*math.cos(theta)*math.sin(i*math.tau/n),z+rz+rz*math.sin(theta)) for i in range(n)])
  for k in range(len(rings)-1):
   for i in range(n):j=(i+1)%n;self.quad([rings[k][i],rings[k][j],rings[k+1][j],rings[k+1][i]],c,20,variation=.07)
  for i in range(n):j=(i+1)%n;self.tri((x,y,z),rings[0][j],rings[0][i],c,20);self.tri((x,y,z+2*rz),rings[-1][i],rings[-1][j],c,20)
  for q in self.q[start:]:
   nn=(q[:,:3]-np.array([x,y,z+rz]))/np.array([rx*rx,ry*ry,rz*rz]);q[:,3:6]=nn/np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-8)
  self.quad([(x-.008,y-.008,z+2*rz+.001),(x+.008,y-.008,z+2*rz+.001),(x+.008,y+.008,z+2*rz+.001),(x-.008,y+.008,z+2*rz+.001)],WOOD,20)
 def bolt(self,x,y,z,r=.022):self.tube((x-.009,y,z),(x+.015,y,z),r,r,METAL,46,6)
 def arr(self):return np.array(self.q,dtype='<f4')
# 5x7 deliberately small, original geometric lettering.
# Original near-monoline vector lettering (no typeface assets).
GLYPH={
 'A':[[(0,0),(.5,1),(1,0)],[(.2,.4),(.8,.4)]],
 'B':[[(0,0),(0,1),(.68,1),(.96,.84),(.96,.66),(.70,.52),(0,.52)],[(.70,.52),(1,.39),(1,.18),(.72,0),(0,0)]],
 'C':[[(1,.86),(.78,1),(.24,1),(0,.8),(0,.2),(.24,0),(.78,0),(1,.14)]],
 'D':[[(0,0),(0,1),(.64,1),(1,.75),(1,.25),(.64,0),(0,0)]],
 'E':[[(1,1),(0,1),(0,0),(1,0)],[(0,.53),(.81,.53)]],
 'F':[[(0,0),(0,1),(1,1)],[(0,.53),(.81,.53)]],
 'G':[[(1,.86),(.78,1),(.24,1),(0,.78),(0,.2),(.24,0),(.78,0),(1,.2),(1,.48),(.55,.48)]],
 'I':[[ (.5,0),(.5,1)]],
 'K':[[(0,0),(0,1)],[(1,1),(0,.45),(1,0)]],
 'L':[[(0,1),(0,0),(1,0)]],
 'M':[[(0,0),(0,1),(.5,.46),(1,1),(1,0)]],
 'N':[[(0,0),(0,1),(1,0),(1,1)]],
 'O':[[(.2,0),(0,.2),(0,.8),(.2,1),(.8,1),(1,.8),(1,.2),(.8,0),(.2,0)]],
 'P':[[(0,0),(0,1),(.75,1),(1,.82),(1,.64),(.75,.48),(0,.48)]],
 'R':[[(0,0),(0,1),(.75,1),(1,.82),(1,.64),(.75,.48),(0,.48)],[(.55,.48),(1,0)]],
 'S':[[(1,.87),(.76,1),(.25,1),(0,.82),(0,.65),(.24,.52),(.76,.48),(1,.34),(1,.17),(.76,0),(.23,0),(0,.14)]],
 'T':[[(0,1),(1,1)],[(.5,1),(.5,0)]],
 'U':[[(0,1),(0,.2),(.22,0),(.78,0),(1,.2),(1,1)]],
 'V':[[(0,1),(.5,0),(1,1)]],
 'Y':[[(0,1),(.5,.52),(1,1)],[(.5,.52),(.5,0)]]
}
def text(m,x,y,z,word,h,c=WHITE):
 width=h*.54;gap=h*.19;size=len(word)*(width+gap)-gap;pos=y-size/2;sw=h*.048
 for ch in word:
  for stroke in GLYPH.get(ch,[]):
   for (a,b),(d,e) in zip(stroke,stroke[1:]):
    y0=pos+a*width;z0=z+b*h;y1=pos+d*width;z1=z+e*h;length=math.hypot(y1-y0,z1-z0)
    if length<1e-8:continue
    dy=-(z1-z0)/length*sw;dz=(y1-y0)/length*sw
    m.quad([(x,y0+dy,z0+dz),(x,y0-dy,z0-dz),(x,y1-dy,z1-dz),(x,y1+dy,z1+dz)],c,20,variation=0)
  pos+=width+gap
def bench(m,x=0,y=0,z=0):
 for yy in (-.69,.69):
  m.beam((x-.21,y+yy,z+.05),(x-.12,y+yy,z+.78),.075,.065,METAL,46)
  m.beam((x+.21,y+yy,z+.05),(x-.02,y+yy,z+.43),.075,.065,METAL,46)
  m.beam((x-.22,y+yy,z+.39),(x+.29,y+yy,z+.39),.07,.065,METAL,46)
  m.box(x,y+yy,z,.67,.16,.06,STONE,23)
 for i in range(5):m.box(x-.23+i*.119,y,z+.43+rng.uniform(-.003,.002),.104,1.83,.049,np.asarray(WORN)*rng.uniform(.78,1.17),22)
 for i in range(3):m.worn_panel(x-.20,y,z+.58+i*.108,.06,1.83,.091,WOOD,22)
 for yy in (-.69,.69):
  for zz in (.61,.718,.826):m.bolt(x-.15,y+yy,z+zz,.014)
 return m
def bus():
 m=Mesh();m.box(0,0,-.05,2.3,4.24,.16,GREY,23);m.box(.86,0,-.02,.19,4.4,.11,PALE,23)
 for yy in (-1.92,1.92):
  for xx in (-.82,.82):
   m.box(xx,yy,.09,.105,.105,2.4,TEAL,46);m.box(xx,yy,.08,.24,.24,.16,OXIDE,46)
 for yy in (-1.92,1.92):
  m.box(-.09,yy,.13,1.45,.065,.69,TEAL,46)
  # opaque/slatted side, framed glazing
  m.box(-.31,yy,.84,1.14,.059,1.3,GLASS,25)
  for zz in (.82,2.15):m.box(-.31,yy,zz,1.25,.09,.055,TEAL,46)
 for i in range(14):m.worn_panel(-.81,-1.84+i*.28,.15,.07,.255,1.12,WORN if i%4 else WOOD,22)
 for yy in (-1.91,0,1.91):m.box(-.78,yy,.83,.11,.095,1.45,TEAL,46)
 for yy in (-.95,.95):m.box(-.81,yy,1.29,.055,1.76,.86,GLASS,25)
 # Curved steel canopy; complete underside and end caps with rib seams.
 profile=[(x,2.53+.255*max(0,1-((x+.04)/1.23)**2)) for x in np.linspace(-1.18,1.17,14)]
 for i in range(len(profile)-1):
  a,z=profile[i];b,w=profile[i+1]
  m.quad([(a,-2.22,z),(b,-2.22,w),(b,2.22,w),(a,2.22,z)],TEAL,46)
  m.quad([(a,2.22,z-.075),(b,2.22,w-.075),(b,-2.22,w-.075),(a,-2.22,z-.075)],GREY,46)
  for yy in (-2.22,2.22):m.quad([(a,yy,z-.075),(b,yy,w-.075),(b,yy,w),(a,yy,z)],TEAL,46)
 for xx,z in [profile[0],profile[-1]]:m.box(xx,0,z-.08,.105,4.48,.09,OXIDE,46)
 for y in (-2,-1,0,1,2):
  for i in range(len(profile)-1):
   a,z=profile[i];b,w=profile[i+1];m.beam((a,y,z+.012),(b,y,w+.012),.035,.035,GREY,46)
 m.box(.99,0,2.39,.09,2.0,.19,TEAL,46);text(m,1.04,0,2.427,'BUS STOP',.105)
 for yy in (-1.92,1.92):
  for zz in (.17,.33,1.12,2.36):m.metal_chip(.88,yy,zz,.055,.038)
  for zz in (.28,1.05):m.bolt(.88,yy,zz,.017)
 bench(m,-.37,0,.13)
 # timetable board and painted bus pictogram
 m.box(.74,1.52,1.08,.035,.38,.56,PALE,20)
 for j in range(8):m.box(.762,1.52,1.14+j*.045,.009,.28 if j%3 else .18,.01,BLACK,20)
 return m
def sign():
 m=Mesh();m.stone(0,0,-.08,.45,.43,.23);m.worn_panel(0,0,0,.13,.17,2.56,WOOD,22);m.box(0,0,2.55,.18,.22,.067,OXIDE,46)
 # Informational placard only: no directional arrows or route assertions.
 # Octagonal clipped corners on painted board, with weathered face and bolt details.
 y=.0;z=1.74;w=1.14;h=.52;c=TEAL;bevel=.055
 outline=[(-w/2+bevel,z), (w/2-bevel,z),(w/2,z+bevel),(w/2,z+h-bevel),(w/2-bevel,z+h),(-w/2+bevel,z+h),(-w/2,z+h-bevel),(-w/2,z+bevel)]
 m.prism(-.048,.076,outline,c,22)
 m.quad([(.078,-.48,z+.065),(.078,.48,z+.065),(.078,.48,z+.073),(.078,-.48,z+.073)],PALE,20)
 text(m,.079,0,z+.285,'LOCAL ROAD',.126,WHITE)
 text(m,.079,0,z+.130,'RURAL AREA',.101,PALE)
 for y in (-.51,.51):m.bolt(.079,y,z+h*.5,.016);m.metal_chip(.079,y,z+.025,.065,.04,WORN)
 # A small lower reflector plaque, neutral and non-directional.
 m.box(.056,0,1.38,.025,.34,.16,OXIDE,46);m.box(.073,0,1.405,.016,.25,.105,PALE,20)
 return m
def wall():
 m=Mesh()
 # Offset, overlapping courses with irregular lengths, varied thickness/height.
 for row in range(4):
  y=-2.48+(row%2)*.05
  while y < 2.45:
   w=rng.uniform(.24,.67);dy=min(w,2.5-y)
   if dy<.15:break
   if y<1.35-row*.06 or row<2:
    x=rng.uniform(-.065,.065);h=rng.uniform(.225,.30);base=row*.18+rng.uniform(-.035,.023)-.065
    m.stone(x,y+dy*.5,base,rng.uniform(.50,.65)-row*.048,dy*1.12,h,STONE)
   y+=dy*.97
 y=-2.33
 while y < 1.03:
  w=rng.uniform(.31,.58);m.stone(rng.uniform(-.06,.05),y,.68+rng.uniform(-.04,.025),rng.uniform(.43,.60),w,rng.uniform(.16,.24),GREY);y+=w*.85
 for x,y in [(0,1.82),(.32,1.98),(.2,2.42),(-.26,1.66),(.40,1.43),(.45,1.79),(-.38,2.1),(.19,2.2)]:
  m.stone(x,y,-.025,rng.uniform(.19,.45),rng.uniform(.18,.43),rng.uniform(.11,.23))
 return m
def drain():
 m=Mesh();m.box(-.36,0,-.13,.8,2.18,.17,STONE,23)
 for j,y in enumerate(np.arange(-.98,1.0,.27)):
  if abs(y)>.48:
   for k in range(3):m.stone(-.03+rng.uniform(-.035,.03),float(y)+rng.uniform(-.04,.04),-.09+k*.20,.69,.34,.28,STONE)
 r=.42;R=.58;base=.01
 for i in range(17):
  a=i*math.pi/17+.010;b=(i+1)*math.pi/17-.010
  profile=[(r*math.cos(a),base+r*math.sin(a)),(R*math.cos(a),base+R*math.sin(a)),(R*math.cos(b),base+R*math.sin(b)),(r*math.cos(b),base+r*math.sin(b))]
  m.prism(-.42,.40+rng.uniform(-.025,.025),profile,np.asarray(STONE)*rng.uniform(.8,1.17),21)
 # recess dark far end, avoid freestanding opaque disc
 prof=[(-r,base),(r,base)]+[(r*math.cos(i*math.pi/12),base+r*math.sin(i*math.pi/12)) for i in range(1,13)]
 m.prism(-.48,-.44,prof,BLACK,20)
 for y in (-1.1,1.1):m.box(.72,y,-.065,1.32,.13,.12,STONE,23)
 for x in (.10,1.33):m.box(x,0,-.05,.10,2.16,.12,STONE,23)
 for y in np.linspace(-.99,.99,14):m.box(.77,float(y),.005,1.1,.048,.046,METAL,46)
 for x in (.35,1.14):m.box(x,0,-.005,.05,2.03,.05,OXIDE,46)
 return m
def mailbox():
 m=Mesh();m.worn_panel(0,0,-.08,.17,.18,1.18,WORN,22);m.beam((-.20,0,.68),(.28,0,1.05),.10,.08,WOOD,22)
 p=[(-.19,1.04),(.19,1.04)]+[(.19*math.cos(a),1.21+.17*math.sin(a)) for a in np.linspace(0,math.pi,15)]
 m.prism(-.30,.36,p,TEAL,46);m.prism(.363,.384,[(y*.91,1.21+(z-1.21)*.91) for y,z in p],GREY,46)
 m.box(.394,0,1.247,.018,.235,.041,BLACK,20);m.box(.408,0,1.299,.035,.09,.03,METAL,46)
 m.box(.05,.205,1.17,.037,.025,.24,RED,46);m.box(.12,.205,1.39,.16,.025,.06,RED,46)
 for y in (-.14,.14):m.bolt(.398,y,1.1,.013);m.metal_chip(.399,y,1.075,.045,.022)
 return m
def crate(m,x,y,z,dx=.62,dy=.48,h=.33,fruit=None):
 for xx in (-1,1):
  for yy in (-1,1):m.box(x+xx*(dx/2-.035),y+yy*(dy/2-.035),z,.075,.075,h,WORN,22)
 for i in range(3):
  for xx in (-1,1):m.box(x+xx*(dx/2-.016),y,z+.04+i*h/3,.032,dy-.025,.077,WORN,22)
  for yy in (-1,1):m.box(x,y+yy*(dy/2-.016),z+.04+i*h/3,dx-.025,.032,.077,WOOD,22)
 for j in range(4):m.box(x,y+dy*(j/3-.5)*.8,z,dx,.087,.034,WOOD,22)
 if fruit:
  for i in range(3):
   for j in range(3):m.fruit(x+(j-1)*dx*.24+rng.uniform(-.015,.015),y+(i-1)*dy*.23+rng.uniform(-.012,.012),z+h-.11+rng.uniform(-.018,.02),fruit)
def crates():
 m=Mesh();crate(m,-.31,-.27,0,fruit=(.69,.29,.08));crate(m,.31,-.27,0,fruit=(.48,.56,.17));crate(m,-.31,.26,0);crate(m,.31,.26,0);crate(m,.29,.27,.34,.56,.42,.31,fruit=(.65,.15,.08));return m
def kiosk():
 m=Mesh();m.box(0,0,-.05,2.7,3.6,.15,STONE,23)
 for yy in (-1.59,1.59):
  for xx in (-.94,.94):m.box(xx,yy,.10,.15,.15,2.27,WOOD,22)
 for i in range(19):m.worn_panel(-.94,-1.56+i*.173,.12,.085,.163,2.07,WORN,22)
 for yy in (-1.59,1.59):
  for i in range(10):m.box(-.91+i*.18,yy,.12,.166,.081,.90,WORN,22)
 m.box(.77,0,.92,.64,3.27,.09,PALE,26)
 for y in (-1.34,1.34):m.box(.79,y,.12,.54,.19,.80,WOOD,22)
 # Real fabric awning, sagged canvas in sections with scalloped hem; timber roof underneath.
 for j in range(14):
  a=-1.80+j*.257;b=a+.257;c=np.asarray(WHITE if j%2 else RED)*rng.uniform(.83,1.06)
  profile=[(.23,2.49),(.53,2.43),(.84,2.35),(1.13,2.27),(1.45,2.21),(1.71,2.15)]
  for (x,z),(xx,zz) in zip(profile,profile[1:]):
   m.quad([(x,a,z),(xx,a,zz),(xx,b,zz-.012),(x,b,z-.012)],c,20)
   m.quad([(x,b,z-.025),(xx,b,zz-.025),(xx,a,zz-.025),(x,a,z-.025)],c*.88,20)
  for seg in range(4):
   ya=a+(b-a)*seg/4;yb=a+(b-a)*(seg+1)/4
   ha=.075+.055*math.sin(seg*math.pi/4);hb=.075+.055*math.sin((seg+1)*math.pi/4)
   m.quad([(1.71,ya,2.15),(1.71,yb,2.15),(1.73,yb,2.15-hb),(1.73,ya,2.15-ha)],c,20)
 # shed-type pitched corrugated back roof instead of featureless box slab.
 for j in range(19):
  y=-1.72+j*.19;col=np.asarray(GREY)*rng.uniform(.76,1.13)
  m.quad([(-1.19,y,2.53),(.26,y,2.39),(.26,y+.185,2.39),(-1.19,y+.185,2.53)],col,46)
  m.beam((-1.20,y,2.55),(.27,y,2.41),.026,.032,OXIDE if j%7==0 else GREY,46)
 m.box(.85,0,2.49,.06,2.57,.23,TEAL,22);text(m,.884,0,2.53,'FARM GOODS',.13,WHITE)
 for j,y in enumerate((-1.07,-.33,.44,1.10)):crate(m,.72,y,1.01,.53,.56,.23,[(.69,.30,.08),(.56,.63,.19),(.64,.12,.08),(.74,.55,.12)][j])
 for y in (-1.32,1.30):crate(m,1.33,y,.10,.55,.49,.30)
 return m
def shed():
 m=Mesh();m.box(0,0,-.12,3.05,4.12,.27,STONE,23)
 for y in (-1.93,1.93):
  for j in range(16):m.box(-1.46+j*.19,y,.15,.173,.085,2.21,WOOD,22)
 for x in (-1.47,1.47):
  for i in range(21):
   y=-1.91+i*.189
   if x>0 and abs(y)<.71:continue
   m.worn_panel(x,y,.15,.085,.171,2.20+rng.uniform(-.028,.022),WORN if i%3==0 else WOOD,22)
 # wide double barn door seam, battens, black hinge straps
 for s in (-1,1):
  for j in range(5):m.worn_panel(1.48,s*(.08+j*.132),.17+rng.uniform(-.012,.012),.10,.121,1.94,WORN,22)
  for z in (.40,1.82):m.box(1.54,s*.39,z,.03,.62,.12,METAL,46)
  m.beam((1.56,s*.10,.44),(1.56,s*.66,1.83),.09,.042,WOOD,22)
  m.box(1.56,s*.11,1.05,.08,.045,.13,METAL,46)
 # gables + seam tin roof, eaves and gutter
 for x in (-1.47,1.47):m.prism(x-.045,x+.045,[(-1.97,2.36),(1.97,2.36),(0,3.12)],WOOD,22)
 for s in (-1,1):
  y=s*2.19
  top=[(-1.77,0,3.16),(1.77,0,3.16),(1.77,y,2.36),(-1.77,y,2.36)];bottom=[(-1.77,y,2.32),(1.77,y,2.32),(1.77,0,3.12),(-1.77,0,3.12)]
  m.quad(bottom if s>0 else bottom[::-1],WOOD,22)
  for j in range(30):
   x=-1.77+j*3.54/30;xx=x+3.54/30;rngZ=rng.uniform(-.007,.009);col=np.asarray(GREY)*rng.uniform(.70,1.17)
   panel=[(x,0,3.16+rngZ),(xx,0,3.16+rngZ),(xx,y,2.36+rngZ),(x,y,2.36+rngZ)]
   m.quad(panel if s>0 else panel[::-1],col,46)
   m.beam((x,0,3.176+rngZ),(x,y,2.378+rngZ),.027,.033,OXIDE if j%8==0 else GREY,46)
  m.tube((-1.8,y,2.33),(1.8,y,2.33),.055,.055,OXIDE,46,8)
 m.tube((-1.77,0,3.17),(1.77,0,3.17),.065,.065,GREY,46,10)
 for y in (-1.65,1.65):m.box(1.51,y,.15,.15,.15,2.19,WOOD,22)
 return m
MODELS={'roadside_bus_shelter':bus,'roadside_direction_post':sign,'roadside_dry_stone_wall':wall,'roadside_culvert_grate':drain,'roadside_wooden_bench':lambda:bench(Mesh()),'roadside_mailbox':mailbox,'village_produce_kiosk':kiosk,'farm_timber_shed':shed,'farm_produce_crates':crates}
def build():
 DEST.mkdir(parents=True,exist_ok=True);data=[];meta={};offset=0
 for key,f in MODELS.items():
  rng.seed(62047+int(hashlib.sha256(key.encode()).hexdigest()[:8],16));a=f().arr();assert a.shape[1:]==(4,12) and np.isfinite(a).all()
  b=a.tobytes();xyz=a[:,:,:3].reshape(-1,3)
  meta[key]={'byteOffset':offset,'byteLength':len(b),'quads':len(a),'bounds':[xyz.min(axis=0).tolist(),xyz.max(axis=0).tolist()]}
  offset+=len(b);data.append(b)
 header=json.dumps({'schema':1,'layout':LAYOUT,'models':meta},separators=(',',':')).encode()
 raw=b'FIRASSET'+struct.pack('<II',len(header),offset)+header+b''.join(data)
 pack=gzip.compress(raw,compresslevel=9,mtime=0);digest=hashlib.sha256(pack).hexdigest();name='world-assets-'+digest[:14]+'.bin.gz'
 (DEST/name).write_bytes(pack);(DEST/'manifest.json').write_text(json.dumps({'schema':1,'layout':LAYOUT,'pack':name,'sha256':digest,'bytes':len(pack),'rawBytes':len(raw),'models':meta},indent=2)+'\n')
 np.savez(DEST/'props-qa.npz',**{k:np.frombuffer(b,dtype='<f4').reshape(-1,4,12) for k,b in zip(meta,data)})
 print('Models',len(meta),'quads',sum(m['quads'] for m in meta.values()),'compressed',len(pack),name)
if __name__=='__main__':build()

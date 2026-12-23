"""Build deterministic, original, individually downloaded stage packs. Requires scipy/numpy.
The course is the sole source of truth for rendered road, grip zones, crests, obstacles and preview.
Usage: python tools/stages/generate.py [slug ...]"""
from pathlib import Path
import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.spatial import cKDTree
import math,sys,json,struct,gzip,hashlib,collections
from definitions import stages,variants
from trackside import decorate,spectators_card
base=Path(__file__).resolve().parents[2];out=base/'dist/assets/stage-tour';out.mkdir(exist_ok=True,parents=True)
PI=np.pi
def smooth(x):
 x=np.clip(x,0,1);return x*x*(3-2*x)
def mn(v):return np.sqrt(np.sum(v*v,axis=-1))
def qmake(pos,color,tag,uv=None):
 pos=np.asarray(pos);sh=pos.shape[:-1];n=np.cross(pos[...,1,:]-pos[...,0,:],pos[...,2,:]-pos[...,0,:]);n/=np.maximum(mn(n)[...,None],.000001)
 q=np.zeros(sh+(12,),dtype='<f4');q[...,:3]=pos;q[...,3:6]=n[...,None,:];q[...,8:11]=color;q[...,11]=tag
 if uv is not None:q[...,6:8]=uv
 return q.reshape(-1,4,12)
def zones(s,k):
 v=np.zeros_like(s,dtype=float)
 for a,b,f in variants[k]:v=np.maximum(v,smooth((s-a)/f)*smooth((b-s)/f))
 return v
def build(spec):
 d=spec;typ=d['typ'];rng=np.random.default_rng(d['seed']);lg=d['length'];phase=d['seed']*.19
 ss=np.arange(-50,lg+172,dtype=float);w=d['width'];row=ss+50
 theta=np.zeros_like(ss)+.04*np.sin(phase)
 for center,duration,angle in d['turns']:theta+=math.radians(angle)*smooth((ss-center+duration/2)/duration)
 # Mild continuous curvature variation, independent of the major bends.
 theta+=.025*np.sin(ss/48+phase)+(.018 if typ!='ger' else .004)*np.sin(ss/22+phase)
 theta_mid=(theta[:-1]+theta[1:])*.5;x=np.concatenate(([0],np.cumsum(np.sin(theta_mid))));y=np.concatenate(([0],np.cumsum(np.cos(theta_mid))))
 x-=x[50];y-=y[50]
 heights=np.array(d['heights']);height=PchipInterpolator(heights[:,0],heights[:,1])(np.clip(ss,0,lg))
 grade0=(heights[1,1]-heights[0,1])/(heights[1,0]-heights[0,0]);grade1=(heights[-1,1]-heights[-2,1])/(heights[-1,0]-heights[-2,0]);height+=np.minimum(ss,0)*grade0+np.maximum(ss-lg,0)*grade1
 h=height+.47*np.sin(ss/31+phase)+.80*np.sin(ss/62+phase)
 for center,sd,ampl in d['crests']:h+=ampl*np.exp(-.5*((ss-center)/sd)**2)
 curv=np.gradient(theta);bank=np.clip(-curv*(1.12 if typ in ('ger','alp') else .62)+.014*np.sin(ss/43+phase),-.077,.077)
 width=w+.18*np.sin(ss/43+phase)+.12*np.sin(ss/101+phase)
 if typ=='fin':width-=.28*smooth((ss-1220)/65)
 if typ=='ger':width+=.50*np.maximum(0,1-np.abs(curv)*65)
 if typ=='por':width+=.32*zones(ss,typ)
 xy=np.stack([x,y],axis=1);index=cKDTree(xy)
 def center(s):
  s=np.asarray(s);return [np.interp(s,ss,k) for k in (x,y,h,theta,bank,width)]
 def roadxyz(s,t,z0=0):
  rx,ry,rh,hd,b,ww=center(s);return np.stack([rx+np.cos(hd)*t,ry-np.sin(hd)*t,rh+b*t+z0],axis=-1)
 def roadproj(xx,yy):
  xx,yy=np.broadcast_arrays(xx,yy);q=np.stack([xx,yy],axis=-1);shape=xx.shape
  _,idx=index.query(q.reshape(-1,2));idx=idx.reshape(shape);hd=theta[idx];dx=xx-x[idx];dy=yy-y[idx]
  s=np.clip(ss[idx]+np.sin(hd)*dx+np.cos(hd)*dy,ss[0],ss[-1]);t=dx*np.cos(hd)-dy*np.sin(hd)
  return s,t
 def biome(s,t,xx,yy):
  # Terrain relief follows each road cut, then becomes a continuous mixed-scale landscape.
  _,_,rh,hd,b,ww=center(s);off=np.maximum(0,abs(t)-ww);v=np.sign(t);swell=np.sin(s*.0108+phase);fft=np.sin(xx*.038+yy*.023)*np.sin(yy*.036-xx*.021)
  rough=np.sin(xx*.13+yy*.12)*.30+np.cos(yy*.24-xx*.16)*.17+.40*fft
  sway=.5+.5*np.sin(xx*.0072+yy*.0043+phase)
  if typ=='alp':slope=.37*v+.13*np.sin(s*.008)*v+.10*fft
  elif typ=='sar':slope=.16+.19*v*np.sin(s*.004+phase)+.17*fft
  elif typ=='por':slope=.14+.22*v*np.sin(s*.005+phase)+.15*fft
  elif typ=='wal':slope=.19+.18*fft+.14*v*np.sin(s*.0044)+.26*np.exp(-((s-808)/275)**2)
  elif typ=='swe':slope=.07+.13*fft+.08*swell
  elif typ=='fin':slope=.065+.17*fft+.10*swell
  else:slope=.04+.105*fft+.061*swell
  ht=rh+b*np.clip(t,-ww-6,ww+6)+smooth(off/7)*rough+off*slope*smooth(off/12)
  # Scalloped cut banks and ploughed snowbanks.
  if typ=='swe':
   drift=.70+.176*np.sin(s*.169+v*2)+.171*np.sin(s*.51+v)+.08*np.sin(s*2.33+v)+.056*np.sin(s*3.11+xx)
   ht+=drift*np.exp(-.5*((off-1.08-.14*np.sin(s*1.44))/.694)**2)*smooth(off/.629)
   ht+=.072*np.sin(s*2.69+t*1.26)*np.sin(t*2.76)*smooth(off/.465)*np.exp(-off*.275)
  elif typ=='alp':ht+=v*.90*smooth(off/2.4)
  elif typ=='sar':ht+=v*.3*smooth(off/3.8)
  return ht
 def terrain_at(s,t):
  p=roadxyz(s,t);return biome(s,t,p[...,0],p[...,1])
 def point(s,t,dz=0):
  q=roadxyz(s,t);q[...,2]=biome(s,t,q[...,0],q[...,1])+dz;return q
 # Static world-space triangulation with contoured overlaid road shoulders. Each cell belongs once,
 # even on hill-side switchbacks; no inverted giant corridor skirt or floating track during a turn.
 start=-40;end=lg+120;chunk=24;num=math.ceil((end-start)/chunk);buckets=[[] for _ in range(num)];asph=[[] for _ in range(num)]
 cid=lambda s:np.clip(((np.asarray(s)-start)//chunk).astype(int),0,num-1)
 def push(mat,buck,ss0):
  if len(mat)==0:return
  ii=cid(ss0)
  for k in np.unique(ii):buck[int(k)].append(mat[ii==k])
 axes0=np.arange(math.floor((min(x)-115)/4)*4,max(x)+116,4.);axes1=np.arange(math.floor((min(y)-115)/4)*4,max(y)+116,4.)
 xx,yy=np.meshgrid(axes0,axes1);sgrid,tgrid=roadproj(xx,yy);euc=index.query(np.stack([xx,yy],axis=-1).reshape(-1,2))[0].reshape(xx.shape)
 raw=biome(sgrid,tgrid,xx,yy);hc=.012+.78*(1-smooth((np.abs(tgrid)-width[np.clip(np.rint(sgrid+50).astype(int),0,len(ss)-1)]-1)/5))
 # Lower the underlay near the road. The shoulder ribbon intercepts at zero delta.
 zz=raw-hc
 shift=[(slice(None,-1),slice(None,-1)),(slice(None,-1),slice(1,None)),(slice(1,None),slice(1,None)),(slice(1,None),slice(None,-1))]
 keep=np.minimum.reduce([euc[i] for i in shift])<106
 world=np.stack([xx,yy,zz],axis=-1);ground=d['palette'][1]
 def tint(s,t,xx,yy):
  # Regional ground albedo; smooth multi-scale variation and elevation-dependent vegetation.
  field=.5+.23*np.sin(xx*.061+yy*.047)+.15*np.sin(xx*.15-yy*.035)+.14*np.cos(yy*.129+xx*.023)
  if typ=='swe': base=[np.array([.63,.72,.80]),np.array([.94,.96,.96])]
  elif typ=='alp':base=[np.array([.31,.30,.32]),np.array([.72,.76,.78])]
  elif typ=='sar':base=[np.array([.37,.37,.22]),np.array([.69,.53,.39])]
  elif typ=='wal':base=[np.array([.29,.37,.21]),np.array([.48,.42,.27])]
  elif typ=='por':base=[np.array([.34,.40,.19]),np.array([.65,.53,.31])]
  elif typ=='fin':base=[np.array([.26,.34,.19]),np.array([.53,.54,.29])]
  else:base=[np.array([.29,.35,.19]),np.array([.57,.53,.34])]
  blend=smooth(field)[...,None];return base[0]*(1-blend)+base[1]*blend
 cgrid=tint(sgrid,tgrid,xx,yy)
 gp=np.stack([world[i][keep] for i in shift],axis=1);gc=np.stack([cgrid[i][keep] for i in shift],axis=1);gs=np.mean([sgrid[i][keep]for i in shift],axis=0)
 # Distinguish the open hillside from the shoulder at an offset of zero.
 worlduv=np.stack([np.maximum(8.,np.abs(tgrid)),sgrid],axis=-1)
 push(qmake(gp,gc,2,np.stack([worlduv[i][keep] for i in shift],axis=1)),buckets,gs)
 # Road quads at one-metre stations: local uv and exported shoulder/grip blend all align in metres.
 st=np.arange(start,end,dtype=float);rw=center(st)[5];rw1=center(st+1)[5]
 for frac0,frac1 in [(-1,0),(0,1)]:
  S=np.stack([st,st,st+1,st+1],axis=1);F=np.broadcast_to(np.asarray([frac0,frac1,frac1,frac0]),S.shape)
  T=F*np.stack([rw,rw,rw1,rw1],axis=1);p=roadxyz(S,T);mix=zones(S,typ)
  col=np.stack([.94+.045*np.sin(S/14)+.03*np.sin(S/36),mix,.84+.075*np.cos(S*.09+phase)],axis=-1)
  push(qmake(p,col,1,np.stack([F,S],axis=-1)),asph,st)
 for side in [-1,1]:
  steps=[0,.29,.525,.78,1.05,1.357,1.7,2.145,2.69,4.65,7.7] if typ=='swe' else [0,.55,1.35,2.45,4.65,7.7]
  for a,b0 in zip(steps,steps[1:]):
   S=np.stack([st,st,st+1,st+1],axis=1);ds=np.broadcast_to([a,b0,b0,a],S.shape);T=side*(np.stack([rw,rw,rw1,rw1],axis=1)+ds)
   p=point(S,T);p[...,2]-=.40*smooth((ds-5.8)/1.9);tc=tint(S,T,p[...,0],p[...,1]);rd=np.array(d['palette'][0])*(.89+.045*np.sin(S*.15)[...,None])
   fade=smooth(ds/(1.4 if typ!='swe' else .58))[...,None];col=rd*(1-fade)+tc*fade
   shoulder=qmake(p,col,2,np.stack([ds,S],axis=-1))
   if typ=='swe':
    # Smooth ploughed snow without smoothing the road camber.
    lateral=point(S,T+.16)-point(S,T-.16)
    longitudinal=point(S+.53,T)-point(S-.53,T)
    norm=np.cross(lateral,longitudinal)
    shoulder[...,3:6]=(norm/np.maximum(.0001,mn(norm)[...,None])).round(3)
   push(shoulder,buckets,st)
 # Props are joined to culled, static terrain batches so crowds/rocks never cost one draw per prop.
 solids=[];counts=collections.Counter()
 def prop_quad(s,pts,col,tag=20,uv=None):
  q=qmake(np.asarray(pts,dtype=float)[None,...],np.asarray(col),tag,None if uv is None else np.asarray(uv)[None,...]);buckets[int(cid(s))].append(q)
 def box(s,t,dx,dy,dz,c,z0=0,angle=0):
  p=point(s,t,z0);a=center(s)[3]+angle;ex=np.array([np.cos(a),-np.sin(a),0])*dx*.5;ey=np.array([np.sin(a),np.cos(a),0])*dy*.5;up=np.array([0,0,dz]);b=[p-ex-ey,p+ex-ey,p+ex+ey,p-ex+ey]
  for i in range(4):prop_quad(s,[b[i],b[(i+1)%4],b[(i+1)%4]+up,b[i]+up],np.asarray(c)*[.87,.94,.82,1][i])
  prop_quad(s,[pi+up for pi in b],np.asarray(c)*1.07)
 def rock(s,t,large=False):
  p=point(s,t,-.08);a=rng.uniform(0,6.28);n=5
  r=rng.uniform(.34,.8) if not large else rng.uniform(.75,1.28);z=rng.uniform(.46,.96)*r+(0.3 if large else 0);verts=[]
  for i in range(n):
   q=a+2*PI*i/n;rr=r*rng.uniform(.82,1.17);verts.append(np.array([rr*np.sin(q),rr*np.cos(q),0.]))
  c=np.array(([.47,.43,.37] if typ in ('sar','por') else [.48,.48,.44]))*rng.uniform(.8,1.15)
  low=[p+v for v in verts];hi=[p+v*rng.uniform(.52,.77)+[.11*r,-.06*r,z*rng.uniform(.81,1.11)] for v in verts]
  if typ=='ger':
   # The range stones have a roughly level, broken top and a tapered foot.
   hi=[q.copy() for q in hi]
   for q in hi:q[2]=p[2]+r*.953+(q[2]-p[2]-z)*.193
   c*=np.array([.86,.872,.82])
  crown=p+[.11*r,-.06*r,r*.976 if typ=='ger' else z*1.12]
  for i in range(n):
   j=(i+1)%n;prop_quad(s,[low[i],low[j],hi[j],hi[i]],c*rng.uniform(.82,1.05),21);prop_quad(s,[hi[i],hi[j],crown,crown],c*rng.uniform(.95,1.08),21)
  if typ=='ger' and large and rng.random()<.32:
   # White survey mark on the roadside face; no embedded photo or borrowed signage.
   j=min(range(n),key=lambda i:np.linalg.norm((hi[i]+hi[(i+1)%n])*.5-point(s,0,.42)))
   lo=(low[j]+low[(j+1)%n])*.5;top=(hi[j]+hi[(j+1)%n])*.5;ac=(hi[(j+1)%n]-hi[j])*.25;offset=(lo-p)*.008
   mid=lo*.39+top*.61+offset;v=(top-lo)*.14;prop_quad(s,[mid-ac-v,mid+ac-v,mid+ac+v,mid-ac+v],[.79,.77,.68])
  if abs(t)<12:solids.append([round(float(s),2),round(float(t),2),round(float(r*.76),2)])
  counts['hinkelsteins' if typ=='ger' else 'boulders']+=1
 def house(s,t,wid,deep,high,wall,roof):
  # Building-specific materials and local metre-scale UVs, no RNG consumption.
  p=point(s,t);a=center(s)[3];ex=np.array([np.cos(a),-np.sin(a),0]);ey=np.array([np.sin(a),np.cos(a),0]);up=np.array([0.,0.,1.])
  W,D=wid/2,deep/2;ridge=high+wid*.31;walltag=22 if typ=='fin' else 23
  trim=np.array([.83,.80,.70] if typ=='fin' else [.43,.34,.25]);wall=np.array(wall);roof=np.array(roof)
  def world(v):return p+ex*v[0]+ey*v[1]+up*v[2]
  def quad(coords,col,tag,uv=None):
   pts=np.array([world(v) for v in coords]);loc=np.asarray(coords)
   if uv is None:
    A=loc[1]-loc[0];B=loc[-1]-loc[0];la=max(.001,np.linalg.norm(A));lb=max(.001,np.linalg.norm(B))
    uv=np.column_stack([(loc-loc[0])@(A/la),(loc-loc[0])@(B/lb)])
   prop_quad(s,pts,col,tag,uv)
  def face(which,u,z,o=0):
   if which==0:return (-W-o,u,z)
   if which==1:return (W+o,-u,z)
   if which==2:return (-u,-D-o,z)
   return (u,D+o,z)
  def panel(which,u0,u1,z0,z1,col,tag,o=0):
   quad([face(which,u0,z0,o),face(which,u1,z0,o),face(which,u1,z1,o),face(which,u0,z1,o)],col,tag,
        [[u0,z0],[u1,z0],[u1,z1],[u0,z1]])
  # Stone plinth anchors building to slopes. Real visible corner boards/eaves.
  for which in range(4):
   half=D if which<2 else W
   panel(which,-half,half,-1.45,.26,[.44,.425,.38],28,.025)
   panel(which,-half,half,.26,high,wall,walltag)
   for u in (-half,half-.13):panel(which,u,u+.13,.24,high,trim,26,.035)
   panel(which,-half,half,high-.12,high+.025,trim,26,.040)
  for which in (2,3):
   quad([face(which,-W,high),face(which,W,high),face(which,0,ridge),face(which,0,ridge)],wall,walltag,[[ -W,high],[W,high],[0,ridge],[0,ridge]])
  O=.31;G=.30;low=high-.16
  for sign in (-1,1):
   v0=(sign*(W+O),-D-G,low);v1=(sign*(W+O),D+G,low);v2=(0,D+G,ridge);v3=(0,-D-G,ridge);slant=np.hypot(W+O,ridge-low)
   quad([v0,v1,v2,v3],roof*(1 if sign<0 else .92),24,[[0,0],[deep+2*G,0],[deep+2*G,slant],[0,slant]])
   quad([(sign*W,-D-G,low-.03),(sign*(W+O),-D-G,low-.03),(sign*(W+O),D+G,low-.03),(sign*W,D+G,low-.03)],trim*.69,26)
   for back in (-1,1):quad([(0,back*(D+G),ridge),(sign*(W+O),back*(D+G),low),(sign*(W+O),back*(D+G),low-.14),(0,back*(D+G),ridge-.14)],trim*.88,26)
  quad([(-.085,-D-G,ridge-.008),(.085,-D-G,ridge-.008),(.085,D+G,ridge-.008),(-.085,D+G,ridge-.008)],roof*.78,24)
  def window(which,u,z,ww,hh):
   u0,u1=u-ww/2,u+ww/2;z0,z1=z-hh/2,z+hh/2
   panel(which,u0-.10,u1+.10,z0-.10,z1+.10,trim,26,.041)
   panel(which,u0,u1,z0,z1,[.11,.20,.26],25,.055)
   panel(which,u-.027,u+.027,z0,z1,trim,26,.069)
   panel(which,u0,u1,z-.023,z+.023,trim,26,.069)
   panel(which,u0-.12,u1+.12,z0-.115,z0-.035,trim*.82,26,.103)
   quad([face(which,u0-.12,z0-.035,.035),face(which,u1+.12,z0-.035,.035),face(which,u1+.12,z0-.035,.103),face(which,u0-.12,z0-.035,.103)],trim*.94,26)
  for which in (0,1):
   for frac in (-.59,0,.59):window(which,frac*D,high*.58,min(1.09,deep*.16),min(1.32,high*.31))
  for which in (2,3):
   if high>3:
    window(which,-W*.51,high*.60,.93,1.22);window(which,W*.51,high*.60,.93,1.22);window(which,0,high+(ridge-high)*.29,.69,.69)
   else:window(which,-W*.46,high*.61,.77,.83)
   panel(which,-.62,.62,.25,min(2.18,high*.86)+.08,trim,26,.045)
   panel(which,-.52,.52,.31,min(2.18,high*.86),[.29,.225,.16],27,.063)
   panel(which,-.17,.15,1.26,1.31,[.73,.62,.37],26,.079)
  # Brick chimney and cap.
  cx,cy=wid*.17,-deep*.23;ch=.39;zbase=ridge-(ridge-low)*(abs(cx)/(W+O))-.17;ztop=ridge+.48
  b=[(cx-ch,cy-ch),(cx+ch,cy-ch),(cx+ch,cy+ch),(cx-ch,cy+ch)]
  for i in range(4):
   x0,y0=b[i];x1,y1=b[(i+1)%4];quad([(x0,y0,zbase),(x1,y1,zbase),(x1,y1,ztop),(x0,y0,ztop)],[.54,.38,.31],23)
  ch+=.09;quad([(cx-ch,cy-ch,ztop),(cx+ch,cy-ch,ztop),(cx+ch,cy+ch,ztop),(cx-ch,cy+ch,ztop)],[.31,.31,.29],28)
  counts['buildings']+=1
 def spectators(s0,s1,side,n,startOffset=6.3):
  # Keep the original RNG draw order. Vegetation and physical obstacles
  # downstream must not move when the spectator rendering changes.
  for idx in range(n):
   s=rng.uniform(s0,s1);t=(startOffset+rng.uniform(0,4.8))*side;size=rng.uniform(.80,1.1)
   color=rng.integers(6);azimuth=rng.uniform(-.6,.6);variant=rng.integers(4)
   rng.uniform(.65,1.3);rng.uniform(.055,.19,2)
   number=(color+variant+idx)%7 if idx%23!=0 else 7
   card=spectators_card(s,t,size,azimuth,number,typ,point,qmake,counts)
   buckets[int(cid(s))].append(card)
  # Intermittent marshal tape with posts, a visible setback from the road.
  for s in np.arange(s0,s1,6):
   t=side*(startOffset-.55);p=point(s,t,.72);q=point(min(s+6,s1),t,.72);up=np.array([0,0,.038])
   box(s,t,.065,.065,.85,[.52,.43,.32]);prop_quad(s,[p,q,q+up,p+up],[.95,.18,.096],32,[[0,0],[6,0],[6,.038],[0,.038]])
 def flag(s,t,cs):
  p=point(s,t);box(s,t,.055,.055,4.0,[.54,.56,.52]);a=center(s)[3];ex=np.array([np.cos(a),-np.sin(a),0]);up=np.array([0,0,1.]);outv=np.array([np.sin(a),np.cos(a),0])
  def panel(x0,y0,x1,y1,c,lev=0):
   def v(x,y):return p+up*(3.02+.83*y-.085*x)+ex*(1.37*x)+outv*(.11*np.sin(x*2.9)+lev)
   prop_quad(s,[v(x0,y0),v(x1,y0),v(x1,y1),v(x0,y1)],c)
  if typ in ('fin','swe'):
   ground,cross=([.88,.91,.89],[.15,.28,.47]) if typ=='fin' else ([.17,.32,.49],[.86,.68,.25])
   for x0,x1 in [(0,.34),(.34,.51),(.51,1)]:
    for y0,y1 in [(0,.41),(.41,.64),(.64,1)]:panel(x0,y0,x1,y1,cross if x0==.34 or y0==.41 else ground)
  else:
   stripes=[(.0,.4,[.15,.36,.21]),(.4,1,[.72,.19,.13])] if typ=='por' else [(0,.333,[.16,.42,.23]),(.333,.666,[.84,.83,.74]),(.666,1,[.71,.21,.15])]
   for x0,x1,c in stripes:panel(x0,0,x1,1,c)
 def turbine(s,t,H):
  p=point(s,t);up=np.array([0,0,1.]);a=center(s)[3]+.16;ex=np.array([np.cos(a),-np.sin(a),0]);ey=np.array([np.sin(a),np.cos(a),0])
  n=8;radius=H*.021
  circle=[np.cos(2*PI*i/n)*ex+np.sin(2*PI*i/n)*ey for i in range(n)]
  for i in range(n):
   v=circle[i];w=circle[(i+1)%n];prop_quad(s,[p+radius*v,p+radius*w,p+radius*.45*w+up*H,p+radius*.45*v+up*H],[.74,.76,.73])
  hub=p+up*H+ey*.25
  box(s,t,1.472,2.328,1.224,[.78,.79,.754],H-.792)
  for n0 in range(3):
   th=2*PI*n0/3+s*.04
   blade=qmake(np.tile(hub,(4,1)),[.793,.818,.815],43)
   blade[0,:,3:6]=ex
   for j,(d0,x0) in enumerate([(0,.014),(.16,.024),(.465,-.005),(.14,-.012)]):
    blade[0,j,6:8]=[H*(x0*np.cos(th)+d0*np.sin(th)),H*(d0*np.cos(th)-x0*np.sin(th))]
   buckets[int(cid(s))].append(blade)
  counts['ridge turbines']+=1
 decorate(spec,center,point,prop_quad,box,turbine,flag,buckets,cid,qmake,counts)
 counts['gates']=2
 for station in [2,lg-2]:
  for side in [-1,1]:
   t=side*(d['width']+1.6);box(station,t,.12,.12,2.45,[.29,.29,.28]);p=point(station,t,1.60);a=center(station)[3];ex=np.array([np.cos(a),-np.sin(a),0]);up=np.array([0,0,1]);pts=[p-ex*.46,p+ex*.46,p+ex*.46+up*.72,p-ex*.46+up*.72]
   prop_quad(station,pts,[.9,.9,.9],6,[[0,0],[1,0],[1,1],[0,1]])
 if typ=='fin':
  house(550,13,6.7,9.2,4.2,[.76,.57,.24],[.40,.21,.15]);house(1185,-22,6,11,3.5,[.56,.21,.15],[.25,.27,.25])
  spectators(538,573,-1,19);flag(555,-8,[[.89,.91,.87],[.15,.33,.55],[.89,.91,.87]])
 if typ=='por':
  for s,t,hh in [(1630,76,17),(1705,81,21),(1770,67,22),(1835,73,18),(1875,87,19)]:turbine(s,t,hh)
  for s in [1629,1681,1722,1792]:flag(s,-9.7,[[.19,.41,.24],[.72,.20,.13]])
  spectators(1645,1814,-1,150,7.6);spectators(1712,1821,1,90,9.4);spectators(754,798,-1,34,7.1)
  for i in range(125):rock(rng.uniform(0,lg),rng.choice([-1,1])*rng.uniform(5.5,29))
 if typ=='sar':
  for i in range(560):rock(rng.uniform(-12,lg+9),rng.choice([-1,1])*rng.uniform(3.8,33),i%6==0)
  spectators(807,865,-1,37,9.1);flag(840,-10,[[.19,.43,.24],[.83,.81,.68],[.69,.17,.11]])
 if typ=='alp':
  for s in [312,530,742,1005,1470,1820]:
   house(s,19,6.2,8.2,4.1,[.46,.40,.34],[.28,.29,.30]);box(s+3,13,.13,.13,4.4,[.31,.30,.27]);box(s+3,13,.49,.41,.25,[1.0,.79,.42],4.1)
  for s in np.arange(12,lg,15):
   t=(d['width']+1.3)*(-1 if math.sin(s/241)<.4 else 1);box(s,t,.14,.15,.73,[.70,.68,.62]);box(s,t,.152,.152,.10,[.92,.72,.36],.56)
 if typ=='swe':
  spectators(955,1026,-1,79,8.2);flag(990,-10,[[.16,.33,.51],[.87,.73,.26],[.16,.33,.51]])
  for s in np.arange(22,lg,19):
   t=(d['width']+.9)*rng.choice([-1,1]);box(s,t,.042,.042,1.2,[.76,.23,.16])
 if typ=='ger':
  for s in np.arange(15,lg,8.7):
   side=-1 if int(s//155)%3==0 else 1;t=side*(d['width']+rng.uniform(.95,2.15));rock(s+rng.uniform(-1.3,1.3),t,True)
  for c0,_,_ in d['turns']:
   if c0<260:continue
   for g0 in range(3):box(c0-14-g0*4,-d['width']-1.5,.92,.80,.57,[.62,.58,.44])
 if typ=='wal':
  spectators(785,867,1,57,9.3);house(898,-25,4.0,6.2,2.3,[.47,.38,.27],[.28,.31,.32])
  for s in np.arange(542,1000,5.1):
   a=point(s,-10,.84);q=point(s+5.1,-10,.84);box(s,-10,.14,.14,1.13,[.35,.32,.23]);v=np.array([0,0,.033]);prop_quad(s,[a,q,q+v,a+v],[.38,.37,.33]);prop_quad(s,[a-v*10,q-v*10,q-v*9,a-v*9],[.38,.37,.33])
 # Region-specific plantation density, species mix, glades and occlusion, deterministic per seed.
 groups=[];groveCounts=[]
 for gi in range(19):
  tree=gi<10;conifer=gi<5;shrub=10<=gi<15;rate=(.35*d['trees'] if tree else (.55 if shrub else 2.15)*d['shrubs'])
  if conifer and typ in ('por','sar','wal'):rate*=.46
  if not conifer and tree and typ in ('fin','swe','alp'):rate*=.50 if typ=='fin' else .16
  n=int((lg+140)*rate);s=rng.uniform(start,end,n);side=rng.choice([-1,1],n)
  t=side*(width[np.rint(s+50).astype(int)]+(1.55 if tree else .65)+rng.random(n)**1.35*(55 if tree else (29 if shrub else 13)))
  p=point(s,t)
  sp,tp=roadproj(p[:,0],p[:,1]);ww=center(sp)[5]
  ok=(abs(tp)>ww+(1.3 if tree else .36)) & (np.abs(sp-s)<12)
  # Authentic viewing clearings and landscape breaks. Do not plant over roads, structures or crowds.
  if typ=='fin' and (tree or shrub):ok &= ~(((abs(s-550)<45)|(abs(s-1190)<45)) & (abs(t)<32))
  if typ=='por' and (tree or shrub):ok &= ~((s>1590)&(s<1850)&(abs(t)<40));ok &= ~((s>735)&(s<815)&(abs(t)<25))
  if typ=='sar':ok &= ~((s>781)&(s<876)&(abs(t)<24))
  if typ=='swe':ok &= ~((s>944)&(s<1046)&(abs(t)<20))
  if typ=='wal' and tree:ok &= ((s<408)|(s>1130)|(abs(t)>54))
  if typ=='alp':ok &= ~(np.minimum.reduce([abs(s-c) for c in [312,530,742,1005,1470,1820]])<17)
  p,s,t=p[ok],s[ok],t[ok];nn=len(s);a=rng.uniform(0,2*np.pi,nn);sz=rng.uniform(.70,1.24,nn)
  if typ in ('por','sar') and tree:sz*=.59
  if typ in ('por','wal','sar') and shrub:sz*=1.13
  if typ=='swe' and not tree:sz*=.58
  if not tree and not shrub and typ in ('fin','por'):
   glade=(((s>1590)&(s<1850))|((s>735)&(s<815))) if typ=='por' else ((abs(s-550)<45)|(abs(s-1190)<45))
   sz[glade]*=rng.uniform(.23,.49,count_nonzero) if (count_nonzero:=np.count_nonzero(glade)) else 1
  hgt=sz*rng.uniform(.85,1.20,nn);wide=sz*rng.uniform(.82,1.18,nn);wind=rng.uniform(.62,1.30,nn);c=np.ones((nn,3))*rng.uniform(.77,1.06,nn)[:,None]
  c*=dict(fin=[.96,1.08,.91],por=[1.18,1.04,.80],sar=[1.16,1.03,.77],swe=[1.04,1.10,1.14],ger=[1.01,1.03,.90],wal=[.97,.99,.88],alp=[.87,.91,.96])[typ]
  if tree and typ=='swe':c*=.94
  if tree:
   for st0,lat,scale in zip(s,t,sz):
    if abs(lat)<10.5:solids.append([round(st0,2),round(lat,2),round(.23*scale,2)])
  ins=np.column_stack([p,s,wide*np.cos(a),wide*np.sin(a),hgt,wind,c,np.ones(nn)]).astype('<f4')
  # Established tree lines and the distinctive lone tree at the jump.
  species={('sar',6):[(821,-12.55,.92,.768),(836,-14.27,.791,.752),(155,-7.12,.79,.855)],
           ('fin',5):[(547,7.94,.65,1.214),(543,8.9,.574,.99),(559,9.53,.605,1.103),(1194,-13,.61,1.061)],
           ('por',7):[(1691,14.91,.641,.768),(1723,-20.481,.673,.726),(1732,-21.735,.508,.628)],
           ('ger',5):[(362,14.881,.889,1.05),(802,-15.3,.744,.868)]}.get((typ,gi))
  if species:
   entries=[[ *point(a,b,-.146),a,r*np.cos(a),r*np.sin(a),z,.927,.945,1.007,.909,1.] for a,b,r,z in species]
   ins=np.vstack([ins,np.asarray(entries,dtype='<f4')])
  groups.append(ins[np.argsort(ins[:,3])]);groveCounts.append(len(ins))
 foliage=np.concatenate(groups);geo=[];ranges=[];nv=0
 for i in range(num):
  rq=np.concatenate(asph[i]) if asph[i] else np.empty((0,4,12),'<f4');gq=np.concatenate(buckets[i]) if buckets[i] else np.empty((0,4,12),'<f4');q=np.concatenate([rq,gq]).reshape(-1,12)
  if len(q):ranges.append([start+i*chunk+chunk*.5,nv,len(rq)*4,len(q),*q[:,:2].min(0).round().astype(int).tolist(),*q[:,:2].max(0).round().astype(int).tolist()]);geo.append(q);nv+=len(q)
 geom=np.concatenate(geo).astype('<f4');road=np.column_stack([x,y,h,theta,bank,width]).round(4)
 # Twenty-second preview follows the selected landmark, not the imported Fir Pass film's path.
 demo=[];s0=float(d['preview']);tt=0.
 for i in range(601):
  k=int(round(np.clip(s0+50,0,len(ss)-1)));sp=np.clip(24.5-225*np.abs(curv[k]),13,26);side=.19*np.sin(s0*.033+phase)
  demo.append([round(s0,4),round(sp,3),round(side,3),0,0,round(float(-curv[k]*sp*sp*.0025),4)]);s0+=sp/30
 lights=np.clip(.94+.044*np.sin(ss*.024+phase)+.035*np.cos(ss*.19+phase),.75,1.0)
 course={'road':road.tolist(),'length':lg,'demo':demo,'solid':solids,'lights':lights.round(3).tolist(),'stage':{'id':d['id'],'typ':typ,'grip':d['grip'],'rain':d['rain'],'zones':variants[typ],'marks':d['marks'],'palette':d['palette']}}
 meta=json.dumps({'course':course,'ranges':ranges,'groups':groveCounts},separators=(',',':'),ensure_ascii=False).encode()
 raw=b'FIRTOUR1'+struct.pack('<III',len(meta),geom.nbytes,foliage.nbytes)+meta+geom.tobytes()+foliage.tobytes()
 blob=gzip.compress(raw,compresslevel=5,mtime=0);digest=hashlib.sha256(blob).hexdigest();name=d['id']+'-'+digest[:14]+'.bin.gz';(out/name).write_bytes(blob)
 route=np.stack([x[50:lg+51:18],-y[50:lg+51:18]],axis=1);route-=route.min(0);span=route.max(0)
 # Preserve plan aspect with start/finish in a 120×58 view box.
 scale=min(102/max(1,span[0]),47/max(1,span[1]));route=route*scale+([60,29]-span*scale/2)
 item={k:d[k] for k in ['id','name','event','country','surface','condition','summary','length','typ','grip','rain','marks','preview','palette']};item.update(pack=name,sha=digest,path=' '.join(f'{x:.1f},{y:.1f}' for x,y in route),zones=variants[typ],geometryVertices=len(geom),instances=len(foliage),props=dict(counts))
 print(d['id'],round(len(blob)/1048576,2),'MiB',len(geom),'terrain/prop vertices',len(foliage),'instances',dict(counts),flush=True);return item
if __name__=='__main__':
 previous=out/'manifest.json';allitems={c['id']:c for c in json.loads(previous.read_text(encoding='utf-8'))} if previous.exists() else {}
 for stage in stages:
  if len(sys.argv)==1 or stage['id'] in sys.argv[1:]:allitems[stage['id']]=build(stage)
 previous.write_text(json.dumps([allitems[s['id']]for s in stages if s['id'] in allitems],indent=2,ensure_ascii=False)+'\n',encoding='utf-8',newline='\n')

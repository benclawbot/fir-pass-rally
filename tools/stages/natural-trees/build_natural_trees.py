#!/usr/bin/env python3
"""Authored offline botanical geometry for a 1 km global Rally World / WRC forest kit.
Original meshes; existing photographed bough atlas and bark tags. No new third-party assets.
Pack stores signed 16-bit metric vertices; runtime expands to original 12-float triangles.
"""
import numpy as np, math, random, base64, json, hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3]
OUT=ROOT/'tools/world/v65/trees'; QA=ROOT/'tools/stages/natural-trees'
TAU=math.tau
SCALE=np.array([1500,1500,1500,30000,30000,30000,1024,1024,24000,24000,24000,1],float)
def v(*a):return np.array(a,float)
def unit(a):return a/max(1e-9,np.linalg.norm(a))
def clamp(a,l,h):return max(l,min(h,a))
def mix(a,b,t):return a+(b-a)*t
def axis(a):return v(math.cos(a),math.sin(a),0)
class Tree:
 def __init__(self,seed,h,r,bark,wood,evergreen):
  self.rng=random.Random(seed);self.h=h;self.r=r;self.bark=bark;self.wood=np.array(wood);self.green=evergreen;self.leafTag=3;self.data=[]
 def uni(self,a,b):return self.rng.uniform(a,b)
 def vertex(self,p,n,uv,c,t):
  self.data.append([*p,*unit(n),*uv,*np.clip(c,0,1.30),t])
 def tri(self,points,norms,uvs,cols,t):
  for p,n,uv,c in zip(points,norms,uvs,cols):self.vertex(p,n,uv,c,t)
 def tube(self,path,rad,sides=6,tone=1.0,root=False):
  path=[np.array(p,float) for p in path];rings=[];ns=[];along=[0]
  if len(path)<2:return
  for i in range(1,len(path)):along.append(along[-1]+np.linalg.norm(path[i]-path[i-1]))
  phase=self.uni(0,TAU);circ=[self.uni(.94,1.07) for j in range(sides)]
  # Use consistent perpendicular axis around an actual curved limb, tapered
  # continuously, rather than disconnected cylinders.
  for i,(p,r) in enumerate(zip(path,rad)):
   direction=unit(path[min(i+1,len(path)-1)]-path[max(0,i-1)])
   a=unit(np.cross(direction,v(0,1,0) if abs(direction[2])>.91 else v(0,0,1)));b=unit(np.cross(direction,a))
   c=[];n=[]
   for j in range(sides+1):
    k=j%sides;ang=TAU*k/sides;out=a*math.cos(ang)+b*math.sin(ang)
    rr=r*circ[k]*(1+(.11 if root else .045)*math.sin(3*ang+phase))
    c.append(p+out*rr);n.append(unit(out+direction*((rad[max(0,i-1)]-rad[min(i+1,len(rad)-1)])/max(.1,along[min(i+1,len(along)-1)]-along[max(i-1,0)]))))
   rings.append(c);ns.append(n)
  col=self.wood*tone
  for i in range(len(path)-1):
   for j in range(sides):
    p=[rings[i][j],rings[i][j+1],rings[i+1][j+1],rings[i+1][j]]
    n=[ns[i][j],ns[i][j+1],ns[i+1][j+1],ns[i+1][j]]
    uv=[(j/sides,along[i]*.72),( (j+1)/sides,along[i]*.72),((j+1)/sides,along[i+1]*.72),(j/sides,along[i+1]*.72)]
    cs=[col*(.90+.10*math.cos(TAU*j/sides+phase)),col*(.9+.1*math.cos(TAU*(j+1)/sides+phase))]*2
    for idx in ((0,1,2),(0,2,3)):self.tri([p[k] for k in idx],[n[k] for k in idx],[uv[k] for k in idx],[cs[k] for k in idx],self.bark)
 def bough(self,a,b,width,cell,angle,shade=1.0,fold=.15,flat=False):
  """Tapered, slightly folded photographed foliage branchlet, at local scale."""
  d=unit(b-a);u=unit(np.cross(d,v(0,1,0) if abs(d[2])>.87 else v(0,0,1)));w=unit(np.cross(d,u));side=unit(u*math.cos(angle)+w*math.sin(angle))
  n=unit(np.cross(d,side));n=n if n[2]>=0 else -n
  # Broad interior leaf fan with tapered base and offset tip, photo alpha
  # reveals individual branchlets at the edges. Center ridge gives real depth.
  p=[a-side*width*.62,a+n*width*fold,a+side*width*.62,b-side*width*.93,b+n*width*.11,b+side*width*.93]
  def uv(x,y):return ((cell%4+.014+.972*x)/4,(cell//4+.014+.972*y)/4)
  tex=[uv(0,0),uv(.5,0),uv(1,0),uv(0,1),uv(.5,1),uv(1,1)]
  # Leaf tone keeps game atlas's real green, with slightly lighter exposed tips.
  main=np.array([.89,.93,.82] if self.green else [.94,.98,.87])*shade
  cs=[main*.78,main*.88,main*.82,main*1.03,main*1.07,main*.99]
  indices=((0,2,5),(0,5,3)) if flat else ((0,1,4),(0,4,3),(1,2,5),(1,5,4))
  for inds in indices:
   nn=unit(np.cross(p[inds[1]]-p[inds[0]],p[inds[2]]-p[inds[0]]));nn=nn if nn[2]>=0 else -nn
   # Modest normal spreading toward crown exterior for local foliage volume.
   for i in inds:self.vertex(p[i],nn,tex[i],cs[i],self.leafTag)
 def spray(self,a,b,w,cell,twist,shade=1.0):
  # Branchlets in three noncoplanar orientations, offset slightly along stem,
  # no giant horizontal flat bough/card. Hides vanishing edge-on profile.
  self.bough(a,b,w,cell,twist,shade)
  self.bough(mix(a,b,.13),b+v(0,0,w*.16),w*.86,cell,twist+1.14,shade*.94,flat=True)
 def clump(self,center,rad,cell,twist,shade=1.0,long=.95):
  # Three smaller photographed twig-layers arranged around an irregular
  # ellipsoid rather than crossed full-crown sheets. Real branch anchor.
  for j in range(3):
   a=twist+j*TAU/3+self.uni(-.23,.23);d=axis(a);u=v(0,0,1)
   root=center-d*rad*.49-u*rad*.60
   end=center+d*rad*.70+u*rad*long*1.18
   self.bough(root,end,rad*1.04,cell,twist+j*.87,shade*self.uni(.87,1.05),flat=(j!=0))
 def snow_patch(self,c,d,r):
  # Tiny low rounded accumulations nested in upward branchlets, not white
  # flat billboard shards. Distinct shallow surfaces are only used in cold trees.
  c=np.asarray(c,float);d=unit(d);side=v(-d[1],d[0],0);u=v(0,0,1)
  rim=[]
  for i in range(7):
   a=TAU*i/7
   rim.append(c+d*math.cos(a)*r*self.uni(.77,1.04)+side*math.sin(a)*r*.50*self.uni(.8,1.08)+u*self.uni(-.015,.012))
  cen=c+u*.055*r
  col=np.array([.83,.88,.91])*self.uni(.82,1.0)
  for i in range(7):
   j=(i+1)%7;nn=unit(np.cross(rim[j]-rim[i],cen-rim[i]));nn=nn if nn[2]>=0 else -nn
   self.tri([rim[i],rim[j],cen],[nn,nn,u],[(0,0),(1,0),(.5,.5)],[col*.86,col*.89,col],20)
 def finish(self):

  a=np.asarray(self.data,float)
  # Fit the exact legacy culling envelope; no changes to collision, far atlas,
  # roots or height bins used by the existing renderer.
  h=max(a[:,2]);r=max(np.hypot(a[:,0],a[:,1]))
  sx=min(1,self.r/r);sz=min(1,self.h/h)
  a[:,:3]*=[sx,sx,sz];a[:,3:6]/=[sx,sx,sz];a[:,3:6]/=np.linalg.norm(a[:,3:6],axis=1,keepdims=True)
  assert a.shape[1]==12 and len(a)%3==0 and np.isfinite(a).all()
  return a
def conifer(seed,kind,H=17.0,R=3.8,cold=False):
 T=Tree(seed,H,R,4,[.98,.90,.81],True);rng=T.rng;T.leafTag=48 if cold else 3
 phase=T.uni(0,TAU);lean=T.uni(.11,.59)
 def trunk(f):return v(lean*f*f*math.cos(phase)+.095*math.sin(f*9+phase)*f,lean*f*f*math.sin(phase)+.065*math.cos(f*6)*f,H*f)
 # Scots pine has pronounced upper crown, spruce layered full conical branches;
 # fir is compact dense needles with irregular gaps instead of rigid whorls.
 pine=kind=='pine';fir=kind=='fir'
 start=.36 if pine else .17 if fir else .13
 rr=.24 if not pine else .26
 f=[-.031,0,.055,.18,.37,.56,.76,.90,1]
 T.tube([trunk(x) for x in f],[rr*(1.4 if x<=0 else max(.09,(1-x)**.83*(1+.36*math.exp(-x*12)))) for x in f],7,root=True)
 tiers=7 if pine else 9
 for t in range(tiers):
  u=t/(tiers-.2);h=start+(.945-start)*u
  crown=R*((.67+.38*math.sin((u*.82+.02)*math.pi)) if pine else (.99-.74*u)**.82)
  count=3 if pine else 4
  for j in range(count):
   a=phase+t*2.399963+j*TAU/count+T.uni(-.29,.30);d=axis(a);side=v(-d[1],d[0],0)
   L=crown*T.uni(.68,1.06);z=h+T.uni(-.020,.016);p=trunk(z)
   # Branch starts angled, sweeps and rises at tip; minor droop from weight.
   lift= L*(T.uni(.08,.26) if pine else T.uni(-.12,.04) if not fir else T.uni(.015,.16))
   elbow=p+d*(L*.46)+side*T.uni(-.13,.13)*L+v(0,0,-L*.12 if not pine else L*.025)
   tip=p+d*L+side*T.uni(-.14,.14)*L+v(0,0,lift)
   rad=.06*(1-.66*u)*T.uni(.83,1.18)
   if (t+j)%3==0:T.tube([p,elbow,tip],[rad,rad*.50,.009],3,.86)
   else:T.tube([p,tip],[rad,.008],3,.86)
   cell=(j+t+seed)%4
   # Terminal branchlets and smaller inboard sprays, not enormous branch
   # discs. Staggered origin and curvature gives real overlaps/open spaces.
   w=L*(.37 if pine else .45)*T.uni(.90,1.14)
   T.spray(mix(p,elbow,.44),tip+v(0,0,.12),w,cell,T.uni(.91,1.43),T.uni(.88,1.03))
   for k in range(2):
    p2=mix(p if k==0 else elbow,elbow if k==0 else tip,.74)
    sign=(-1 if (j+k)%2 else 1);q=p2+d*L*T.uni(.22,.36)+side*sign*L*T.uni(.22,.39)+v(0,0,L*T.uni(.02,.15))
    if k==1 and (t+j)%7==0:T.tube([p2,q],[rad*.28,.004],3,.88)
    T.bough(mix(p2,p,.12),q+v(0,0,L*.15),w*T.uni(.87,1.09),(cell+k+1)%4,T.uni(.86,1.68),T.uni(.84,1.04),flat=True)
   if cold and (j+t)%3==0:T.snow_patch(mix(elbow,tip,.52)+v(0,0,.055),d,max(.14,L*.18))
  # Inner needle sprays grow over the scaffold and bridge the whorl gaps
  # so a distant view never presents a bare pole with floating green plates.
  for k in range(3):
   a=phase+t*2.399963+k*TAU/3+T.uni(-.38,.38)
   p=trunk(h-.055);q=trunk(h+.062)+axis(a)*crown*T.uni(.38,.65)
   T.bough(p,q,max(.26,crown*T.uni(.32,.44)),(seed+t+k+1)%4,T.uni(.61,1.45),T.uni(.80,.97),flat=True)
  if t<tiers-1 and t%3==0:
   # Broken lower hanging branch / needle cluster, asymmetry per tree.
   a=phase+t*2.3999+.48;p=trunk(h-.03);tip=p+axis(a)*crown*.48+v(0,0,-crown*.18)
   T.tube([p,tip],[.034*(1-u),.005],3,.79);T.bough(p,tip,crown*.17,(seed+t)%4,1.03,.76,flat=True)
 # Leader shoot is pointed, densely clothed; no bare pole sticking through.
 p=trunk(.865);tip=trunk(.995);T.spray(p,tip,R*.27,seed%4,.67,.91)
 baseCount=len(T.data)
 # Optional fine WRC winners retain additional very small branchlets, while
 # world's ordinary near LOD stays at the complete compact crown.
 for k in range(7):
  a=phase+k*2.39996;f=start+(.88-start)*(k+.3)/7;p=trunk(f);q=p+axis(a)*R*(.33+.15*(1-f))+v(0,0,H*.028)
  T.tube([p,q],[.021,.004],3,.83);T.bough(p,q,R*.14,(seed+k)%4,T.uni(.82,1.4),.87)
 return T.finish(),baseCount
def broadleaf(seed,kind,H=10.9,R=4.95):
 birch=kind=='birch';aspen=kind=='aspen';oak=kind=='oak';rowan=kind=='rowan'
 bark=44 if birch else 45 if aspen else 4
 wood=[.83,.82,.77] if birch else [.84,.83,.73] if aspen else [.94,.89,.79]
 T=Tree(seed,H,R,bark,wood,False);phase=T.uni(0,TAU);lean=T.uni(.22,.64)
 def trunk(f):return v(lean*f*f*math.cos(phase)+.09*math.sin(f*8.4+phase)*f,lean*f*f*math.sin(phase)+.10*math.cos(f*7)*f,H*f)
 rr=.235 if oak else .162 if birch else .19
 f=[-.04,0,.07,.23,.44,.65,.83,.99]
 T.tube([trunk(x) for x in f],[rr*(1.62 if x<=0 else max(.11,(1-x)**.73*(1+.46*math.exp(-x*9)))) for x in f],7,root=True)
 # Broadleaf branching is NOT a conifer whorl. Several smooth ascending
 # scaffold limbs divide into slimmer branchlets; crowns grow into lobes in
 # height and azimuth, leaving smaller asymmetric windows.
 n=8 if oak else 8
 for j in range(n):
  u=j/(n-1);a=phase+j*2.399963+T.uni(-.23,.19);d=axis(a);side=v(-d[1],d[0],0)
  f0=(.28 if oak else .33)+u*.37+T.uni(-.038,.038);p=trunk(f0)
  L=R*(.67+.29*math.sin(u*math.pi+.17))*T.uni(.81,1.06)
  rise=H*(.14+(.08 if oak else .13)*(1-u))*T.uni(.89,1.09)
  bend=p+d*L*.44+side*T.uni(-.12,.16)*L+v(0,0,rise*.51)
  tip=p+d*L*.83+side*T.uni(-.22,.18)*L+v(0,0,rise)
  rad=(.117 if oak else .080)*(1-.42*u)*T.uni(.87,1.08)
  T.tube([p,bend,tip],[rad,rad*.56,.014],4,.86)
  cell=10+j%2 if rowan else 4+(j+seed)%6
  # Branch fork clusters. Each stem reaches a crown lobe and branches again
  # into a short, visibly attached leaf spray.
  for k in range(3):
   origin=mix(bend,tip,.12+.27*k)
   sign=-1 if (j+k)%2 else 1
   q=origin+d*L*T.uni(.10,.27)+side*sign*L*T.uni(.24,.40)+v(0,0,rise*T.uni(.12,.49))
   if k==0 or (j+k)%3==0:T.tube([origin,q],[rad*.30,.005],3,.85)
   c=q+v(0,0,.05);w=L*T.uni(.30,.39)
   T.clump(c,w,cell,T.uni(0,TAU),T.uni(.86,1.03),.88 if birch else 1.0)
  # Tip crown lobe and inner clusters overlap gently; birch leaf sprays sag.
  T.clump(tip,L*T.uni(.31,.41),cell,T.uni(0,TAU),.96,1.06)
  if j%2==0:
   inner=mix(p,bend,.88)+v(0,0,L*.15);T.clump(inner,L*.29,cell,T.uni(0,TAU),.82,.77)
  if birch and j%2==1:
   q=tip+d*L*.19+v(0,0,-L*.22);T.tube([tip,q],[.012,.003],3,.82);T.spray(tip,q,L*.17,cell,.86,.88)
 # Inner crown lobes growing from short attached branches fill the centre,
 # creating continuous dappled foliage instead of visibly isolated pom-poms.
 for j in range(5):
  u=.55+j*.065;a=phase+j*2.3999;p=trunk(u);q=p+axis(a)*R*.22+v(0,0,H*.058)
  if j%2==0:T.tube([p,q],[.025,.006],3,.81)
  T.clump(q,R*T.uni(.24,.30),10+j%2 if rowan else 4+(j+seed)%6,a,.85,.95)
 # Taller central crown lobes conceal the scaffold leader and soften top.
 for k in range(4):
  u=.82+k*.043;a=phase+k*2.3999;p=trunk(u);q=p+axis(a)*R*.29+v(0,0,H*.046)
  T.tube([p,q],[.026,.006],3,.88);T.clump(q,R*T.uni(.17,.23),10+k%2 if rowan else 4+(k+seed)%6,a,.96,1)
 baseCount=len(T.data)
 for k in range(6):
  f=.58+k*.06;a=phase+k*2.3999;p=trunk(f);q=p+axis(a)*R*.28+v(0,0,H*.045)
  T.tube([p,q],[.015,.003],3,.82);T.spray(p,q,R*.13,10+k%2 if rowan else 4+(k+seed)%6,a,.94)
 return T.finish(),baseCount
def mediterranean(seed,kind,H,R):
 # Evergreen maritime/stone pine and holm/cork oak: wind-shaped branches,
 # broad dense dry crowns. Use existing atlas photographic needle/leaf groups.
 pine=kind in ('maritime_pine','umbrella_pine');olive=kind=='olive';cork=kind=='cork_oak'
 T=Tree(seed,H,R,4,[1.0,.91,.75] if pine else [.83,.78,.57],pine);phase=T.uni(0,TAU);lean=T.uni(.70,1.24) if olive else T.uni(.35,.86)
 def trunk(f):return v(lean*f*f*math.cos(phase)+.20*math.sin(f*6+phase)*f,lean*f*f*math.sin(phase)+.14*math.sin(f*9)*f,H*f)
 f=[-.035,0,.065,.20,.35,.52,.70,.85] if kind=='umbrella_pine' else [-.035,0,.065,.20,.35,.52,.70,.85,.97];rr=.34 if olive else .29 if cork else .25
 T.tube([trunk(x) for x in f],[rr*(1.55 if x<=0 else max(.09,(1-x)**.76*(1+.43*math.exp(-x*9)))) for x in f],8,root=True)
 low=.60 if kind=='umbrella_pine' else .44 if pine else .20 if olive else .25 if cork else .30
 for j in range(8):
  u=j/7;a=phase+j*2.39996+T.uni(-.27,.27);d=axis(a);side=v(-d[1],d[0],0)
  f0=low+u*((.76 if kind=='umbrella_pine' else .72)-low)+T.uni(-.024,.025);p=trunk(f0)
  L=R*(.65+.39*math.sin(u*math.pi*.85+.4))*T.uni(.80,1.04)
  rise=H*(.086 if kind=='umbrella_pine' else .13 if olive else .18)*(1-.36*u)*T.uni(.85,1.18)
  elbow=p+d*L*.50+side*T.uni(-.17,.18)*L+v(0,0,rise*.40);tip=p+d*L*.88+side*T.uni(-.14,.17)*L+v(0,0,rise)
  r=(.10 if pine else .126)*(1-.36*u);T.tube([p,elbow,tip],[r,r*.55,.013],4,.83)
  cell=(j+seed)%4 if pine else 4+(j+seed)%6
  for k in range(3):
   o=mix(elbow,tip,.15+k*.26);q=o+side*(1 if (k+j)%2 else -1)*L*T.uni(.19,.38)+d*L*.12+v(0,0,rise*T.uni(.14,.43))
   if k==0:T.tube([o,q],[r*.31,.004],3,.85)
   T.clump(q,L*T.uni(.32,.42),cell,T.uni(0,TAU),T.uni(.87,1.05),.46 if kind=='umbrella_pine' else .63 if olive else .95)
  T.clump(tip,L*.37,cell,a,.96,.46 if kind=='umbrella_pine' else .65 if olive else .91)
  if j%2==0:T.clump(elbow,L*.31,cell,a+.7,.87,.8)
 for k in range(4):
  f0=(.77+.022*k if kind=='umbrella_pine' else .71+.055*k);a=phase+k*2.3999;p=trunk(f0);q=p+axis(a)*R*.24+v(0,0,H*.045)
  cell=(k+seed)%4 if pine else 4+(k+seed)%6
  T.clump(q,R*.26,cell,a,.94,.48 if kind=='umbrella_pine' else .9)
 baseCount=len(T.data)
 for k in range(5):
  f0=.58+.07*k;a=phase+k*2.3999;p=trunk(f0);q=p+axis(a)*R*.33+v(0,0,H*.027)
  T.tube([p,q],[.017,.003],3,.86);T.spray(p,q,R*.14,(seed+k)%4 if pine else 4+(seed+k)%6,a,.89)
 arr=T.finish()
 if not pine:
  # Olive/holm leaves are less lush than a broad temperate crown.
  leaf=arr[:,11]==3;arr[leaf,8:11]*=[.91,1.00,.79] if olive else [.94,.94,.76]
 return arr,baseCount
families=[
 ('norway_spruce',lambda:conifer(1923,'spruce')),('scots_pine',lambda:conifer(1844,'pine')),('silver_fir',lambda:conifer(3451,'fir')),
 ('silver_birch',lambda:broadleaf(6147,'birch')),('woodland_aspen',lambda:broadleaf(7834,'aspen')),('woodland_oak',lambda:broadleaf(3168,'oak')),('autumn_rowan',lambda:broadleaf(5241,'rowan')),
 ('snow_spruce',lambda:conifer(2385,'spruce',cold=True)),('snow_pine',lambda:conifer(3473,'pine',cold=True)),
 ('maritime_pine',lambda:mediterranean(551,'maritime_pine',17,3.8)),('umbrella_pine',lambda:mediterranean(4171,'umbrella_pine',17,3.8)),
 ('cork_oak',lambda:mediterranean(8181,'cork_oak',10.9,4.95)),('holm_oak',lambda:mediterranean(2841,'holm_oak',10.9,4.95)),('olive',lambda:mediterranean(1731,'olive',10.9,4.95)),
 ('open_spruce',lambda:conifer(5179,'spruce')),('young_conifer',lambda:conifer(8704,'pine')),('downy_birch',lambda:broadleaf(9123,'birch'))
]
def build():
 data=[];meta=[];arrays={};offset=0
 for name,fn in families:
  a,compact=fn();assert compact%3==0 and len(a)%3==0 and compact<len(a) and compact<3600,(name,compact,len(a))
  arr=np.rint(a*SCALE).astype('<i2')
  assert np.max(np.abs(a*SCALE))<32767,(name,'range')
  meta.append({'name':name,'first':offset,'count':len(a),'compact':compact,'bounds':[a[:,:3].min(0).tolist(),a[:,:3].max(0).tolist()]})
  offset+=len(a);data.append(arr.tobytes());arrays[name]=a.astype('<f4')
  print(name,compact,'compact +',len(a)-compact,'fine vertices',len(a)//3,'triangles')
 b=b''.join(data);digest=hashlib.sha256(b).hexdigest();payload=base64.b64encode(b).decode()
 OUT.mkdir(exist_ok=True,parents=True);QA.mkdir(exist_ok=True,parents=True)
 (OUT/'natural-trees-data.js').write_text('/* Offline authored regional botanical kit; sha256 '+digest+' */\nconst NATURAL_TREE_DATA='+json.dumps(payload)+';\nconst NATURAL_TREE_META='+json.dumps({'schema':1,'vertices':offset,'sha256':digest,'scale':SCALE.tolist(),'models':meta},separators=(',',':'))+';\n')
 (QA/'natural-trees-meta.json').write_text(json.dumps({'schema':1,'vertices':offset,'sha256':digest,'scale':SCALE.tolist(),'models':meta},indent=2)+'\n')
 np.savez(QA/'native-preview.npz',**arrays)
 print('pack:',len(b),'bytes, sha256',digest)
if __name__=='__main__':build()

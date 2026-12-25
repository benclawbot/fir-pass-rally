"""Original regional architecture kit. Blender is canonical exporter: actual meshes, polygon-material tags and UVs.
All dimensions in metres. Main facade faces -X; +Y follows the course. Foundations extend below grade."""
import bpy,math,numpy as np,json,pathlib,sys,random
from mathutils import Vector
P=pathlib.Path(__file__).resolve().parent
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
rng=random.Random(619)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; sc.unit_settings.system='METRIC'
# sRGB-ish tint values expected by existing terrain material shader.
CREAM=(.88,.86,.78); WHITE=(.93,.92,.87); DARK=(.23,.20,.16); GLASS=(.095,.15,.19)
RED=(.55,.17,.095); STONE=(.48,.46,.41); GREY=(.27,.29,.30); TILE=(.49,.23,.145); OAK=(.38,.26,.16)
UP=np.array([0.,0.,1.])
def cscale(c,s):return tuple(np.clip(np.array(c)*s,.025,1.))
def norm(v):return v/max(1e-9,np.linalg.norm(v))
def uv_default(v):
 a=norm(v[1]-v[0]);b=np.cross(norm(np.cross(v[1]-v[0],v[2]-v[0])),a)
 return np.column_stack([(v-v[0])@a,(v-v[0])@b])
def material(color,tag):
 # Colors and surfaces carry their own tag into the real runtime. Blender renders
 # these same materials with metre-scale procedural grain / masonry / tile normals.
 color=tuple(round(float(v)*64)/64 for v in color)
 key=f'{tag} {color[0]:.3f} {color[1]:.3f} {color[2]:.3f}'
 if key in bpy.data.materials:return bpy.data.materials[key]
 m=bpy.data.materials.new(key);m['rally_tag']=int(tag);m['rally_rgb']=list(color)
 lin=tuple(float(x**2.2) for x in color);m.diffuse_color=(*lin,1);m.use_nodes=True
 n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF');p.inputs['Base Color'].default_value=(*lin,1);p.inputs['Roughness'].default_value=.75
 if tag==25:p.inputs['Roughness'].default_value=.12;p.inputs['Metallic'].default_value=.16;p.inputs['Coat Weight'].default_value=.32
 if tag in (31,46,20):p.inputs['Roughness'].default_value=.48;p.inputs['Metallic'].default_value=.2 if tag in (31,46) else 0.
 if tag in (22,27,26,23,28,24,44,36,31,46):
  uv=n.new('ShaderNodeUVMap');uv.uv_map='Metre UV';v=uv.outputs[0]
  def noise(vec,scale,detail=3,rough=.68):
   a=n.new('ShaderNodeTexNoise');a.inputs['Scale'].default_value=scale;a.inputs['Detail'].default_value=detail;a.inputs['Roughness'].default_value=rough;l.new(vec,a.inputs[0]);return a.outputs['Fac']
  def mth(op,x,y):
   a=n.new('ShaderNodeMath');a.operation=op
   for i,z in enumerate((x,y)):
    if isinstance(z,(int,float)):a.inputs[i].default_value=z
    else:l.new(z,a.inputs[i])
   return a.outputs[0]
  def mapr(x,a,b,c,d):
   q=n.new('ShaderNodeMapRange');q.clamp=True;l.new(x,q.inputs[0]);q.inputs['From Min'].default_value=a;q.inputs['From Max'].default_value=b;q.inputs['To Min'].default_value=c;q.inputs['To Max'].default_value=d;return q.outputs[0]
  def mix(f,x,y,m='MIX'):
   q=n.new('ShaderNodeMixRGB');q.blend_type=m
   for i,z in enumerate((f,x,y)):
    if isinstance(z,(int,float)):q.inputs[i].default_value=z
    elif isinstance(z,tuple):q.inputs[i].default_value=z
    else:l.new(z,q.inputs[i])
   return q.outputs[0]
  def vecscale(v,s):
   a=n.new('ShaderNodeVectorMath');a.operation='MULTIPLY';a.inputs[1].default_value=s;l.new(v,a.inputs[0]);return a.outputs[0]
  geo=n.new('ShaderNodeNewGeometry');world=geo.outputs['Position'];broad=noise(world,1.65,3);fine=noise(v,24,4)
  sep=n.new('ShaderNodeSeparateXYZ');l.new(v,sep.inputs[0]);bottom=mapr(sep.outputs['Y'],.22,1.25,.85,.1)
  col=(*lin,1);height=fine
  # Surface weathering follows metres, not screen pixels. Natural uneven hue,
  # dark vertical water stains, wear at footings/trim and moss at stone joints.
  if tag in (22,27,26):
   grain=noise(vecscale(v,(5.8,.26,1)),4.8,4,.79)
   streak=noise(vecscale(v,(8.,.22,1)),1.8,3)
   col=mix(.42,col,mapr(grain,.15,.88,.38,1.),'MULTIPLY') if False else mix(.36,col,grain,'MULTIPLY')
   wear=mth('MULTIPLY',mapr(streak,.48,.77,0,.60),mapr(broad,.26,.73,.35,1.))
   col=mix(wear,col,(*cscale(lin,.40),1));basewear=mth('MULTIPLY',bottom,mapr(broad,.28,.76,.12,.64));col=mix(basewear,col,(.13,.12,.071,1))
   chip=mth('MULTIPLY',mapr(noise(vecscale(v,(2.2,.65,1)),22,3),.53,.78,0,.70),mapr(broad,.26,.82,.28,.81))
   col=mix(chip,col,(.105,.083,.061,1))
   # Boards receive finer carved lip grain and natural tint variation.
   if tag in (22,27):
    w=n.new('ShaderNodeTexWave');w.wave_type='BANDS';w.bands_direction='X';w.inputs['Scale'].default_value=1./(.188*math.tau);l.new(v,w.inputs[0]);r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.045;r.color_ramp.elements[0].color=(.33,.33,.33,1);r.color_ramp.elements[1].position=.18;r.color_ramp.elements[1].color=(1,1,1,1);l.new(w.outputs['Color'],r.inputs[0]);col=mix(.48,col,r.outputs[0],'MULTIPLY')
    height=mth('ADD',mth('MULTIPLY',grain,.48),mth('MULTIPLY',w.outputs['Fac'],.40))
   else:height=grain
   l.new(mapr(grain,.1,.9,.50,.88),p.inputs['Roughness'])
  elif tag in (23,28,36,24):
   # Irregular historic masonry/roof tiles: warped joins, patchy stones,
   # matte weathering and organic grey-green moss/lichen, not a uniform grid.
   warp=n.new('ShaderNodeTexNoise');warp.inputs['Scale'].default_value=5.6;warp.inputs['Detail'].default_value=2.;l.new(v,warp.inputs[0]);vs=vecscale(warp.outputs['Color'],(.047,.055,0));va=n.new('ShaderNodeVectorMath');va.operation='ADD';l.new(v,va.inputs[0]);l.new(vs,va.inputs[1])
   brick=n.new('ShaderNodeTexBrick');brick.inputs['Scale'].default_value=1.;brick.inputs['Brick Width'].default_value=.43 if tag!=24 else .33;brick.inputs['Row Height'].default_value=.26;brick.inputs['Mortar Size'].default_value=.019 if tag!=24 else .008
   brick.inputs['Color1'].default_value=(*cscale(lin,.70),1);brick.inputs['Color2'].default_value=(*cscale(lin,1.20),1);brick.inputs['Mortar'].default_value=(.12,.11,.095,1);l.new(va.outputs[0],brick.inputs[0])
   col=mix(.33,brick.outputs[0],fine,'MULTIPLY')
   msk=mth('MULTIPLY',mapr(noise(world,4.9,4),.46,.75,0,.8),bottom if tag==28 else mapr(broad,.33,.72,.07,.48))
   col=mix(msk,col,(.088,.111,.041,1));height=mth('ADD',mth('MULTIPLY',brick.outputs['Fac'],.55),mth('MULTIPLY',fine,.45))
   l.new(mapr(broad,.1,.9,.55,.92),p.inputs['Roughness'])
  elif tag==44:
   rain=noise(vecscale(v,(8.,.22,1)),1.2,4);col=mix(.25,col,broad,'MULTIPLY');col=mix(mapr(rain,.52,.79,0,.5),col,(*cscale(lin,.54),1));moss=mth('MULTIPLY',bottom,mapr(broad,.4,.73,0,.72));col=mix(moss,col,(.12,.145,.067,1))
  elif tag in (31,46):
   streak=noise(vecscale(v,(9.,.2,1)),2.4,4);col=mix(.34,col,streak,'MULTIPLY');col=mix(mapr(broad,.46,.79,0,.62),col,(.10,.13,.075,1));p.inputs['Metallic'].default_value=.34;l.new(mapr(streak,.1,.9,.34,.75),p.inputs['Roughness'])
  l.new(col,p.inputs[0]);bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.42;bump.inputs['Distance'].default_value=.014 if tag in (23,28,36,24) else .006;l.new(height,bump.inputs['Height']);l.new(bump.outputs[0],p.inputs['Normal'])
 if tag==25:
  # Actual dark room behind inset glass; darkened outward reflection, soft dirty streak.
  p.inputs['Base Color'].default_value=(.013,.022,.028,1);p.inputs['Roughness'].default_value=.18;p.inputs['Metallic'].default_value=.06;p.inputs['Coat Weight'].default_value=.22
 return m
class House:
 def __init__(self,key,dim,style):
  self.key=key;self.w,self.d,self.h=dim;self.style=style;self.f=[];self.W=self.w/2;self.D=self.d/2
 def q(self,v,c,tag=20,uv=None,hint=None):
  v=np.asarray(v,dtype=float)
  if len(v)==3:v=np.vstack([v,v[-1]])
  if len(v)!=4:raise ValueError((self.key,len(v)))
  if hint is not None and np.dot(np.cross(v[1]-v[0],v[2]-v[0]),hint)<0:
   v=v[[0,3,2,1]]
   if uv is not None:uv=np.asarray(uv)[[0,3,2,1]]
  if np.linalg.norm(np.cross(v[1]-v[0],v[2]-v[0]))<1e-8: # triangular repeated corner can be inverted; reorder
   if np.linalg.norm(v[1]-v[0])<1e-8:v=v[[0,2,3,0]]
   elif np.linalg.norm(v[2]-v[1])<1e-8:v=v[[0,1,3,3]]
   if np.linalg.norm(np.cross(v[1]-v[0],v[2]-v[0]))<1e-8:return
   uv=None
  self.f.append((v,tuple(float(x) for x in c),tag,uv_default(v) if uv is None else np.asarray(uv)))
 def cube(self,center,size,c,tag=26,angle=0):
  center=np.asarray(center);X=np.array([math.cos(angle),math.sin(angle),0])*size[0]/2;Y=np.array([-math.sin(angle),math.cos(angle),0])*size[1]/2;Z=UP*size[2]/2
  b=[center-X-Y-Z,center+X-Y-Z,center+X+Y-Z,center-X+Y-Z];t=[i+2*Z for i in b]
  self.q(b,cscale(c,.78),tag,hint=-UP);self.q(t,cscale(c,1.03),tag,hint=UP)
  for i in range(4):j=(i+1)%4;self.q([b[i],b[j],t[j],t[i]],cscale(c,[.95,1.,.89,1.02][i]),tag,hint=(b[i]+b[j])/2-center)
 def basis(self,i):
  N=[[-1,0,0],[1,0,0],[0,-1,0],[0,1,0]][i];U=[[0,-1,0],[0,1,0],[1,0,0],[-1,0,0]][i]
  return np.array(N),np.array(U),self.W if i<2 else self.D,self.D if i<2 else self.W
 def fp(self,i,u,z,out=0):
  N,U,r,_=self.basis(i);return N*(r+out)+U*u+UP*z
 def panel(self,i,u0,u1,z0,z1,c,tag=26,out=0,depth=0):
  if u1-u0<.005 or z1-z0<.005:return
  a,b,c0,d=[self.fp(i,u,z,out) for u,z in [(u0,z0),(u1,z0),(u1,z1),(u0,z1)]]
  self.q([a,b,c0,d],c,tag,[[u0,z0],[u1,z0],[u1,z1],[u0,z1]],self.basis(i)[0])
  if depth:
   N=self.basis(i)[0];s=[a,b,c0,d];v=[x-N*depth for x in s]
   for j in range(4):k=(j+1)%4;self.q([s[j],v[j],v[k],s[k]],cscale(c,.85),tag)
 def beam(self,i,u0,z0,u1,z1,width,c,tag=26,out=.065):
  A=np.array([u0,z0]);B=np.array([u1,z1]);D=norm(B-A);N=np.array([-D[1],D[0]])*width*.5;pts=[A-N,B-N,B+N,A+N]
  self.q([self.fp(i,x,z,out) for x,z in pts],c,tag,hint=self.basis(i)[0])
 def shell(self,i,bottom,top,color,tag,openings):
  _,_,_,half=self.basis(i)
  # True wall cutouts segmented at window and door boundaries. A recessed pane
  # has side jambs, lintel, sill, no opaque facade behind the glass.
  uu=sorted(set([-half,half]+[p for a in openings for p in (a[0],a[1])]))
  cut=2.15 if self.key=='alpine_chalet' else None
  zz=sorted(set([bottom,top]+([cut] if cut and bottom<cut<top else [])+[p for a in openings for p in (a[2],a[3])]))
  for u0,u1 in zip(uu,uu[1:]):
   for z0,z1 in zip(zz,zz[1:]):
    if any(a[0]-.0001<(u0+u1)/2<a[1]+.0001 and a[2]-.0001<(z0+z1)/2<a[3]+.0001 for a in openings):continue
    self.panel(i,u0,u1,z0,z1,self.style['base'] if cut and (z0+z1)/2<cut else color,23 if cut and (z0+z1)/2<cut else tag)
  for u0,u1,z0,z1,*_ in openings:
   v=[self.fp(i,u,z,0) for u,z in [(u0,z0),(u1,z0),(u1,z1),(u0,z1)]]
   b=[self.fp(i,u,z,-.13) for u,z in [(u0,z0),(u1,z0),(u1,z1),(u0,z1)]]
   for j in range(4):k=(j+1)%4;self.q([v[j],v[k],b[k],b[j]],cscale(color,.75),tag)
 def window(self,i,win,trim,shutter=None,flower=False):
  u0,u1,z0,z1,kind=win;u=(u0+u1)/2;z=(z0+z1)/2;ww=u1-u0;hh=z1-z0
  # dark frame and genuine glass recess; actual frame trim bars in depth
  self.panel(i,u0,u1,z0,z1,DARK,26,-.125)
  self.panel(i,u0+.057,u1-.057,z0+.057,z1-.057,GLASS,25,-.109)
  for a,b in [(u0-.095,u0+.045),(u1-.045,u1+.095)]:self.panel(i,a,b,z0-.10,z1+.10,trim,26,.08,.11)
  for a,b in [(z0-.09,z0+.043),(z1-.043,z1+.10)]:self.panel(i,u0-.095,u1+.095,a,b,trim,26,.08,.11)
  self.panel(i,u-.028,u+.028,z0+.04,z1-.04,trim,26,-.052,.035)
  self.panel(i,u0+.04,u1-.04,z-.025,z+.025,trim,26,-.052,.035)
  if hh>1.15:
   zh=z0+hh*.74;self.panel(i,u0+.04,u1-.04,zh-.025,zh+.025,trim,26,-.052,.035)
  self.panel(i,u0-.145,u1+.145,z0-.135,z0-.065,cscale(trim,.93),26,.16,.18)
  self.panel(i,u0-.125,u1+.125,z1+.09,z1+.16,cscale(trim,.93),26,.11,.13)
  if shutter:
   for a,b in [(u0-.42,u0-.12),(u1+.12,u1+.42)]:
    self.panel(i,a,b,z0-.015,z1+.015,shutter,22,.10,.08)
    for zz in (z0+.16,z1-.16):self.panel(i,a+.015,b-.015,zz-.039,zz+.039,cscale(shutter,1.15),26,.116,.028)
  if flower:
   # window box, not flowers floating in thin air: terracotta volume and foliage lip
   self.panel(i,u0-.02,u1+.02,z0-.29,z0-.13,(.38,.19,.11),26,.22,.16)
   for j in range(5):
    x=u0+.07+(ww-.14)*j/4
    self.panel(i,x-.05,x+.05,z0-.115,z0-.025,(.19,.34,.13),20,.16)
 def door(self,i,win,trim,color,barn=False):
  u0,u1,z0,z1,kind=win;u=(u0+u1)/2
  self.panel(i,u0,u1,z0,z1,cscale(color,.66),26,-.12)
  self.panel(i,u0+.035,u1-.035,z0+.015,z1-.035,color,22,-.085)
  for a,b in [(u0-.11,u0+.04),(u1-.04,u1+.11)]:self.panel(i,a,b,z0-.01,z1+.10,trim,26,.085,.13)
  self.panel(i,u0-.11,u1+.11,z1-.05,z1+.11,trim,26,.085,.13)
  if barn:
   self.panel(i,u-.035,u+.035,z0,z1,cscale(trim,.75),26,-.032,.038)
   for a,b in [(u0,u),(u,u1)]:
    self.beam(i,a+.05,z0+.14,b-.05,z1-.15,.105,cscale(trim,.78),26,-.018)
    self.beam(i,b-.05,z0+.14,a+.05,z1-.15,.105,cscale(trim,.78),26,-.018)
  else:
   for zz in (z0+.28,z0+.90,z1-.48):
    self.panel(i,u0+.13,u1-.13,zz,zz+.15,cscale(color,.80),26,-.045,.03)
   self.panel(i,u1-.19,u1-.08,z0+1.02,z0+1.085,(.61,.47,.21),26,-.012,.04)
  for j in range(2):
   # low real stone steps with progressive depth; avoid enormous protrusions
   self.panel(i,u0-.15-j*.065,u1+.15+j*.065,max(-.03,z0-.26-j*.12),z0-.14-j*.06,STONE,28,.30+j*.19,.25)
 def porch(self,i,center,doorw,doorh,style):
  trim=style['trim'];roof=style['roof'];u0=center-doorw/2-.40;u1=center+doorw/2+.40;top=doorh+.26
  # compact projecting gabled timber canopy, visible from road.
  d=.91 if self.key in ('finland_yellow_farm','welsh_stone_cottage') else .73;h=top+.58;mid=(u0+u1)/2
  for s in (-1,1):
   u=u0-.12 if s<0 else u1+.12
   self.q([self.fp(i,u,top,.02),self.fp(i,u,top,d),self.fp(i,mid,h,d),self.fp(i,mid,h,.02)],roof,24,hint=UP)
   self.q([self.fp(i,u,top,d),self.fp(i,mid,h,d),self.fp(i,mid,h-.12,d+.015),self.fp(i,u,top-.12,d+.015)],trim,26,hint=self.basis(i)[0])
  self.q([self.fp(i,u0-.10,top,d),self.fp(i,u1+.10,top,d),self.fp(i,mid,h,d),self.fp(i,mid,h,d)],trim,22,hint=self.basis(i)[0])
  N,U,_,_=self.basis(i)
  for u in (u0+.10,u1-.10):
   c=self.fp(i,u,(top+.22)/2,d-.10);self.cube(c,(.13,.13,top-.22),trim,26,math.atan2(U[1],U[0]))
   self.beam(i,u-.09,top-.43,mid,top-.05,.10,trim,26,d-.08)
  self.panel(i,u0,u1,.13,.29,cscale(trim,.75),26,d,.39)
  if self.key in ('finland_yellow_farm','welsh_stone_cottage'):
   # Side plinth, substantial paired posts, slatted balustrades and tread.
   for u in (u0+.09,u1-.09):
    for z in (.41,.82):
     q=[self.fp(i,u,z,.09),self.fp(i,u,z,d-.10),self.fp(i,u,z+.075,d-.10),self.fp(i,u,z+.075,.09)]
     self.q(q,cscale(trim,.87),26,hint=self.basis(i)[1])
    for depth in (.28,.49,.70):
     N,U,_,_=self.basis(i);self.cube(self.fp(i,u,.64,depth),(.06,.06,.50),trim,26,math.atan2(U[1],U[0]))
   self.panel(i,u0-.12,u1+.12,.025,.13,STONE,28,d+.18,.16)

 def facade(self,i,opens,wall,walltag,trim,shutter=None,bottom=.35,top=None):
  top=self.h if top is None else top;_,_,_,half=self.basis(i)
  self.shell(i,bottom,top,wall,walltag,opens)
  # Weathered foundation with real protruding stone blocks at corners.
  self.panel(i,-half-.04,half+.04,-1.45,bottom,STONE,28,.05)
  self.panel(i,-half-.04,half+.04,bottom-.075,bottom+.05,cscale(STONE,.87),28,.10,.10)
  # Irregular exposed block courses, worn corners and low moss patches.
  # Only a few near-grade blocks per elevation; the real plinth stays solid.
  x=-half+.03;ii=0
  while x<half-.05:
   w=min(half-x,.35+.21*(.5+.5*math.sin(ii*4.73+i)));z=.075+.03*math.sin(ii*3.11+i)
   stone=cscale(STONE,.83+.20*(.5+.5*math.sin(ii*1.73+i*2.1)))
   self.panel(i,x,x+w-.028,z,z+.22,stone,28,.095+.024*math.sin(ii*6.17+i),.045)
   if (ii+i)%3==0:
    moss=(.20+.045*math.sin(ii*2),.245,.13)
    u=x+.06;v=x+w*.72;mid=(u+v)/2
    self.q([self.fp(i,u,z+.02,.122),self.fp(i,v,z+.017,.122),self.fp(i,v-.025,z+.05+.035*math.sin(ii*2.1),.122),self.fp(i,mid,z+.115,.122)],moss,20,hint=self.basis(i)[0])
   x+=w;ii+=1

  for u in (-half+.05,half-.05):
   self.panel(i,u-.075,u+.075,bottom,top,trim,26,.055,.07)
  self.panel(i,-half,half,top-.14,top+.02,cscale(trim,.92),26,.065,.07)
  for op in opens:
   if op[-1]=='window':self.window(i,op,trim,shutter,flower=(self.key in ('alpine_chalet','german_half_timber','finland_yellow_farm') and .8<op[2]<1.5 and i==0))
   elif op[-1]=='vent':self.window(i,op,trim,None)
   else:self.door(i,op,trim,self.style['door'],op[-1]=='barn')
  if walltag==44 and self.style.get('quoins'):
   for u in (-half+.12,half-.12):
    for zz in np.arange(bottom+.12,top-.12,.33):
     off=.21 if int(zz/.33)%2 else .15
     self.panel(i,u-off,u+off,zz-.135,zz+.135,cscale(STONE,1.18),28,.055,.045)
 def roof(self,ridge,over,roof,trim,hip=False,metal=False,snow=False):
  W,D=self.W,self.D;low=self.h-.11;R=ridge;O=over;G=over
  # Eave boards, true undersides, overlapping courses in slope direction.
  for sign in (-1,1):
   # segmented roof slates or standing seam rows. 12 courses of simple actual roofing geometry,
   # each tiled shader retains tiny individual patterns at distance.
   widths=9 if not metal else 12;rows=12 if not metal else 6
   def pt(u,t,dz=0):return np.array([sign*(W+O)*(1-t),u,low+(R-low)*t+dz])
   for j in range(rows):
    t0=j/rows;t1=min(1.,(j+1)/rows+.012)
    for k in range(widths):
     u0=-D-G+2*(D+G)*k/widths;u1=-D-G+2*(D+G)*(k+1)/widths
     # Overlapping thin courses and actual reveal; each panel separate tint
     color=cscale(roof,1+.07*math.sin(j*7+k*13.1)+.035*math.cos(k*2.13))
     dz=.009*(j%2)
     A=pt(u0,t0,dz);B=pt(u1,t0,dz);C=pt(u1,t1,dz);E=pt(u0,t1,dz)
     self.q([A,B,C,E],color,46 if metal else 24,hint=UP)
     # actual lower edge makes shallow shadow line, economical 2nd quad
     self.q([A-UP*.028,B-UP*.028,B,A],cscale(color,.74),26 if metal else 24,hint=np.array([sign,0,0]))
     if metal:
      self.q([pt(u0,t0,.025),pt(u0+.027,t0,.025),pt(u0+.027,t1,.025),pt(u0,t1,.025)],cscale(roof,1.15),26,hint=UP)
   # fascia & soffit at eaves; gutters dark narrow geometry
   self.q([pt(-D-G,0),pt(D+G,0),pt(D+G,0,-.16),pt(-D-G,0,-.16)],trim,26,hint=np.array([sign,0,0]))
   self.q([pt(-D-G,0,-.16),pt(D+G,0,-.16),np.array([sign*W,D+G,low-.16]),np.array([sign*W,-D-G,low-.16])],cscale(trim,.73),26,hint=-UP)
   self.cube((sign*(W+O+.04),0,low-.10),(.105,2*(D+G),.105),GREY,31)
   self.cube((sign*(W+O+.04),D-.18,low/2),(.082,.082,low+.09),GREY,31)
   for k in range(7):
    y=-D+(2*D)*(k+.5)/7;self.cube((sign*(W+O*.43),y,low-.16),(.33,.13,.15),cscale(trim,.72),26)
   for back in (-1,1):
    self.q([pt(back*(D+G),0),pt(back*(D+G),1),pt(back*(D+G),1,-.17),pt(back*(D+G),0,-.17)],trim,26,hint=np.array([0,back,0]))
  # ridge cap segmented individually for clay/slate.
  for u in np.linspace(-D-G,D+G,13)[:-1]:
   uu=u+2*(D+G)/12;self.q([(-.12,u,R-.015),(-.12,uu,R-.015),(0,uu,R+.07),(0,u,R+.07)],cscale(roof,.83),46 if metal else 24,hint=UP)
   self.q([(0,u,R+.07),(0,uu,R+.07),(.12,uu,R-.015),(.12,u,R-.015)],cscale(roof,.88),46 if metal else 24,hint=UP)
  if snow:
   for sign in (-1,1):
    # Continuous wind-scoured snow blanket; organic taper sharing endpoints
    # eliminates rectangular steps and avoids floating white patches.
    def edge(k):
     t=k/24;return .46+.07*math.sin(t*math.tau*2.1+sign*.4)+.043*math.sin(t*math.tau*5.2)+.013*math.cos(t*math.tau*11)
    for k in range(24):
     u=-D-G+2*(D+G)*k/24;v=u+2*(D+G)/24
     t0,t1=edge(k),edge(k+1)
     x0=sign*(W+O)*(1-t0);x1=sign*(W+O)*(1-t1)
     z0=low+(R-low)*t0+.027;z1=low+(R-low)*t1+.027
     self.q([(sign*(W+O),u,low+.048),(sign*(W+O),v,low+.048),(x1,v,z1),(x0,u,z0)],(.82,.87,.92),20,hint=UP)
     self.q([(x0,u,z0),(x1,v,z1),(x1,v,z1-.026),(x0,u,z0-.026)],(.67,.72,.79),20)
 def gable(self,i,ridge,wall,walltag,trim,window=True):
  N,U,_,half=self.basis(i);z0=self.h;top=ridge;g=top-z0
  if window and g>.85:
   # actual triangular gable wall divided around a small attic light.
   w=min(.78,self.w*.14);z=z0+g*.32;hh=min(.62,g*.3);u0,u1=-w/2,w/2;za,zb=z-hh/2,z+hh/2
   wa=half*(1-(za-z0)/g);wb=half*(1-(zb-z0)/g)
   # True triangular gable silhouette. Lower trapezoid, side reveals,
   # and upper triangle leave only the actual attic opening.
   self.q([self.fp(i,-half,z0),self.fp(i,half,z0),self.fp(i,wa,za),self.fp(i,-wa,za)],wall,walltag,hint=N)
   self.q([self.fp(i,-wa,za),self.fp(i,u0,za),self.fp(i,u0,zb),self.fp(i,-wb,zb)],wall,walltag,hint=N)
   self.q([self.fp(i,u1,za),self.fp(i,wa,za),self.fp(i,wb,zb),self.fp(i,u1,zb)],wall,walltag,hint=N)
   self.q([self.fp(i,-wb,zb),self.fp(i,wb,zb),self.fp(i,0,top),self.fp(i,0,top)],wall,walltag,hint=N)
   self.window(i,(u0,u1,za,zb,'window'),trim)
  else:self.q([self.fp(i,-half,z0),self.fp(i,half,z0),self.fp(i,0,top),self.fp(i,0,top)],wall,walltag,hint=N)
 def chimney(self,ridge,brick):
  x=self.W*.34;y=(-self.D*.79 if self.key=='welsh_stone_cottage' else -self.D*.38);z=self.h+(ridge-self.h)*.69;top=ridge+.62
  self.cube((x,y,(z+top)/2),(.59,.67,top-z),brick,23)
  self.cube((x,y,top+.055),(.76,.82,.14),cscale(brick,.78),28)
  self.cube((x,y,top+.19),(.44,.48,.15),DARK,26)
 def lean_to(self,i,u0,u1,height,depth,roof,trim):
  N,U,_,_=self.basis(i)
  a=self.fp(i,u0,height,.045);b=self.fp(i,u1,height,.045);c=self.fp(i,u1,height-.42,depth);d=self.fp(i,u0,height-.42,depth)
  self.q([a,b,c,d],roof,24,hint=UP)
  self.q([d,c,c-UP*.145,d-UP*.145],trim,26,hint=N)
  for u in (u0+.10,u1-.10):
   self.cube(self.fp(i,u,(height-.42+.12)/2,depth-.10),(.13,.13,height-.54),trim,26,math.atan2(U[1],U[0]))
  for z in np.linspace(u0+.12,u1-.12,4):
   self.q([self.fp(i,z-.05,height-.12,.07),self.fp(i,z+.05,height-.12,.07),self.fp(i,z+.05,height-.54,depth),self.fp(i,z-.05,height-.54,depth)],cscale(trim,.76),26,hint=-UP)
 def dormer(self,ridge):
  # Traditional Alpine gabled roof light. Local front wall above the actual
  # sloping roof, real cheeks and recessed panes, roof joins at upper slope.
  W,D=self.W,self.D;low=self.h-.11;O=self.style.get('over',.55)
  xf=-W*.76;xb=-W*.22;yc=-D*.24;hw=.73
  base=low+(ridge-low)*(1-abs(xf)/(W+O));z0=base+.035;z1=z0+.82;top=z1+.37
  backbase=low+(ridge-low)*(1-abs(xb)/(W+O));top=max(top,backbase+.46);z1=top-.36
  wall=self.style['wall'];trim=self.style['trim'];roof=self.style['roof'];u0=yc-hw;u1=yc+hw
  self.q([(xf,u0,z0),(xf,u1,z0),(xf,u1,z1),(xf,u0,z1)],wall,27,hint=np.array([-1,0,0]))
  self.q([(xf,u0,z1),(xf,u1,z1),(xf,yc,top),(xf,yc,top)],wall,27,hint=np.array([-1,0,0]))
  # dark sash pane behind projecting real white trim, dimensional sill
  wy0=yc-.32;wy1=yc+.32;wz0=z0+.15;wz1=z1-.13
  self.q([(xf-.009,wy0,wz0),(xf-.009,wy1,wz0),(xf-.009,wy1,wz1),(xf-.009,wy0,wz1)],GLASS,25,hint=np.array([-1,0,0]))
  for y in (wy0,wy1,yc):self.cube((xf-.035,y,(wz0+wz1)/2),(.075,.065,wz1-wz0+.10),trim,26)
  for z in (wz0,wz1,(wz0+wz1)/2):self.cube((xf-.04,yc,z),(.11,wy1-wy0+.12,.065),trim,26)
  self.cube((xf-.08,yc,wz0-.075),(.19,wy1-wy0+.20,.065),cscale(trim,.9),26)
  for sign in (-1,1):
   y=yc+sign*hw;self.q([(xf,y,z0),(xb,y,backbase),(xb,y,z1),(xf,y,z1)],wall,27,hint=np.array([0,sign,0]))
   self.q([(xf-.10,yc+sign*(hw+.13),z1-.08),(xb+.10,yc+sign*(hw+.13),z1-.08),(xb+.10,yc,top),(xf-.10,yc,top)],roof,24,hint=UP)
   self.q([(xf-.10,yc+sign*(hw+.13),z1-.08),(xf-.10,yc,top),(xf-.10,yc,top-.12),(xf-.10,yc+sign*(hw+.13),z1-.20)],trim,26,hint=np.array([-1,0,0]))
 def annex(self,i,u0,u1,depth,hh,wall,walltag,trim,roof,kind='gable',entry=False):
  # Real attached wing: main wall is behind projection; the annex has three
  # independent external walls, a cutout, its own plinth and roof silhouette.
  N,U,_,_=self.basis(i);center=(u0+u1)/2;W0=(u1-u0)/2
  def ap(u,z,off):return self.fp(i,u,z,off)
  def front(a,b,z0,z1,c,tag,out=0):
   self.q([ap(a,z0,depth+out),ap(b,z0,depth+out),ap(b,z1,depth+out),ap(a,z1,depth+out)],c,tag,[[a,z0],[b,z0],[b,z1],[a,z1]],hint=N)
  def side(u,z0,z1,c,tag):
   self.q([ap(u,z0,.01),ap(u,z0,depth),ap(u,z1,depth),ap(u,z1,.01)],c,tag,hint=U*(1 if u==u1 else -1))
  for u in (u0,u1):
   side(u,-.82,.35,STONE,28);side(u,.35,hh,wall,walltag)
   # Projected corner post, rough-cut stone quoin and upper wood beam.
   self.cube(ap(u,(hh+.35)/2,depth+.03),(.10,.10,hh-.35),trim,26)
   self.q([ap(u,hh-.13,.02),ap(u,hh-.13,depth),ap(u,hh,depth),ap(u,hh,.02)],trim,26,hint=U*(1 if u==u1 else -1))
  front(u0,u1,-.82,.35,STONE,28,.025)
  # Front opening proportions real door or 4-light sash. True opening: wall
  # segments surround inset frame at 0.10 m instead of painted black square.
  ww=min(.82,(u1-u0)*.52);a=center-ww/2;b=center+ww/2
  z0=.34 if entry else .90;z1=min(hh-.15,2.12) if entry else min(hh-.23,1.97)
  if z1-z0<.42:z0=max(.40,z1-.55)
  front(u0,a,.35,hh,wall,walltag);front(b,u1,.35,hh,wall,walltag);front(a,b,.35,z0,wall,walltag);front(a,b,z1,hh,wall,walltag)
  front(a,b,z0,z1,self.style['door'] if entry else GLASS,22 if entry else 25,-.11)
  for u in (a,b):
   front(u-.065,u+.065,z0-.04,z1+.075,trim,26,.025)
   # actual jamb reveal
   self.q([ap(u,z0,depth-.11),ap(u,z0,depth),ap(u,z1,depth),ap(u,z1,depth-.11)],cscale(trim,.72),26)
  for z in (z0,z1):front(a-.11,b+.11,z-.07,z+.065,trim,26,.03)
  if entry:
   front(b-.14,b-.065,z0+.90,z0+.97,(.55,.42,.22),26,-.035)
   for j in range(2):self.cube(ap(center,.26-j*.12,depth+.14+j*.13),(ww+.30,.32,.13),STONE,28,math.atan2(U[1],U[0]))
  else:
   front(center-.027,center+.027,z0,z1,trim,26,-.075)
   front(a,b,(z0+z1)/2-.024,(z0+z1)/2+.024,trim,26,-.075)
   self.cube(ap(center,z0-.055,depth+.075),(ww+.26,.24,.09),trim,26,math.atan2(U[1],U[0]))
  # Secondary roof is actual different ridge or asymmetric lean-to pitch.
  o=.20
  if kind=='gable':
   peak=hh+min(.91,W0*.78)
   self.q([ap(u0,hh,depth),ap(u1,hh,depth),ap(center,peak,depth),ap(center,peak,depth)],wall,walltag,hint=N)
   for sign in (-1,1):
    u=u0-o if sign<0 else u1+o
    for j in range(6):
     v0=u+(center-u)*j/6;v1=u+(center-u)*(j+1)/6
     h0=hh+(peak-hh)*j/6;h1=hh+(peak-hh)*(j+1)/6
     self.q([ap(v0,h0,-.30),ap(v0,h0,depth+o),ap(v1,h1,depth+o),ap(v1,h1,-.30)],cscale(roof,.92+.08*math.sin(j*2.3)),46 if self.style.get('metal') else 24,hint=UP)
    self.q([ap(u,hh,depth+o),ap(center,peak,depth+o),ap(center,peak-.13,depth+o),ap(u,hh-.13,depth+o)],trim,26,hint=N)
   self.cube(ap(center,peak+.015,(depth-.30)/2),(.11,depth+.55,.11),cscale(roof,.83),26,math.atan2(U[1],U[0]))
  else:
   high=hh+.54
   self.q([ap(u0-o,high,-.04),ap(u1+o,high,-.04),ap(u1+o,hh,depth+o),ap(u0-o,hh,depth+o)],roof,46 if self.style.get('metal') else 24,hint=UP)
   for u in (u0,u1):
    self.q([ap(u,hh,.01),ap(u,hh,depth),ap(u,high,.01),ap(u,high,.01)],wall,walltag,hint=U*(1 if u==u1 else -1))
   front(u0-o,u1+o,hh-.12,hh+.015,trim,26,o)
 def build(self,kind):
  st=self.style;w,d,h=self.w,self.d,self.h;wall=st['wall'];trim=st['trim'];roof=st['roof'];walltag=st['tag'];rise=st.get('rise',w*.31);ridge=h+rise
  barn=kind=='barn'
  for i in range(4):
   _,_,_,half=self.basis(i);opens=[]
   if i<2:
    if barn:
     if i==0:
      opens.append((-1.1,1.1,.34,min(h-.30,2.6),'barn'))
     for u in (-half*.58,half*.58):opens.append((u-.48,u+.48,h*.58,h*.58+.63,'window'))
    else:
     if i==0:
      dz=min(2.17,h-.19);opens.append((-.52,.52,.33,dz,'door'))
      for u in [-half*.64,half*.64]:
       ww=min(1.05,half*.42);z1=min(h-.20,2.46);z0=max(.68,z1-min(1.35,h*.46));opens.append((u-ww/2,u+ww/2,z0,z1,'window'))
     else:
      for u in [-half*.64,0,half*.64]:
       ww=min(.98,half*.37);z1=min(h-.25,2.47);z0=max(.67,z1-min(1.30,h*.43));opens.append((u-ww/2,u+ww/2,z0,z1,'window'))
     if h>3.7 and kind in ('farmhouse','alpine','german'):
      for u in (-half*.64,0,half*.64):
       ww=min(.76,half*.27);z1=h-.37;z0=max(2.77,z1-.68)
       if z1-z0>.35:opens.append((u-ww/2,u+ww/2,z0,z1,'window'))
   else:
    if barn:
     opens.append((-1.08,1.08,.34,min(2.77,h-.18),'barn')) if i==2 else None
     for u in (-half*.64,half*.64):opens.append((u-.34,u+.34,h*.57,h*.57+.47,'window'))
    else:
     for u in (-half*.54,half*.54):
      ww=min(.84,half*.43);z1=min(2.38,h-.22);z0=max(.68,z1-min(1.26,h*.42));opens.append((u-ww/2,u+ww/2,z0,z1,'window'))
   # keep openings inside physical walls and nonoverlapping exact.
   self.facade(i,opens,wall,walltag,trim,st.get('shutter'))
   if i>=2:self.gable(i,ridge,wall,walltag,trim,window=True)
   if i==0 and kind in ('portuguese','welsh'):
    door=next((o for o in opens if o[-1]=='door'),None)
    if door:self.porch(i,0,door[1]-door[0],door[3],st)
   if kind=='alpine':
    # Massive lower masonry storey and wood upper level. Separate projecting
    # balcony with beam supports, turned/simple vertical balusters, capped handrails.
    z=2.15 if h>3.7 else h*.42
    self.panel(i,-half,half,z-.075,z+.075,cscale(OAK,.7),26,.09,.08)
    if i in (0,2):
     u0,u1=-half*.79,half*.79;depth=.65
     self.panel(i,u0,u1,z-.09,z+.03,cscale(OAK,.8),26,depth,.48)
     self.panel(i,u0,u1,z+.72,z+.85,cscale(OAK,1.08),26,depth,.055)
     for u in np.arange(u0+.13,u1,.23):self.panel(i,u-.035,u+.035,z+.03,z+.74,cscale(OAK,.88),26,depth,.055)
     for u in (u0,u1):
      N,U,_,_=self.basis(i);self.cube(self.fp(i,u,z-.42,.32),(.17,.17,.84),OAK,26,math.atan2(U[1],U[0]));self.beam(i,u-.16,z-.55,u+.15,z+.04,.11,OAK,26,.4)
   if kind=='german':
    # Exposed half-timbering, historical structural grid and diagonal braces,
    # actual face geometry not decals (avoid covering windows).
    for z0 in (2.62,h-.17):self.panel(i,-half,half,z0-.055,z0+.055,DARK,27,.085,.055)
    for u in (-half,-half*.35,half*.35,half):self.panel(i,u-.06,u+.06,.35,h,DARK,27,.09,.065)
    for s in (-1,1):self.beam(i,s*half,.36,s*half*.35,1.0,.135,DARK,27,.095)
    if i>=2:self.beam(i,-half,h,0,ridge,.11,DARK,27,.085);self.beam(i,half,h,0,ridge,.11,DARK,27,.085)
  self.roof(ridge,st.get('over',.34),roof,trim,metal=barn or st.get('metal',False),snow=kind=='swedish')
  if kind=='farmhouse':
   self.annex(0,-.79,1.63,1.47,2.57,wall,walltag,trim,roof,'gable',True)
  if kind=='barn':
   self.annex(0,self.D*.26,self.D*.85,1.47,2.53,wall,walltag,trim,roof,'shed',False)
  if kind=='alpine':
   self.dormer(ridge)
   self.annex(2,-.25,self.W*.91,1.52,3.04,wall,walltag,trim,roof,'gable',False)
  if kind=='welsh':self.annex(2,-self.W*.82,self.W*.16,1.37,1.79,wall,walltag,trim,roof,'shed',False)
  if kind=='swedish':self.annex(0,-.65,1.38,1.26,2.35,wall,walltag,trim,roof,'gable',True)
  if kind=='portuguese':self.annex(2,-self.W*.93,.32,1.72,2.71,wall,walltag,trim,roof,'gable',True)
  if kind=='sardinia':self.annex(0,self.D*.20,self.D*.83,1.63,2.45,wall,walltag,trim,roof,'shed',False)
  if kind=='german':self.annex(2,-self.W*.90,.25,1.52,2.91,wall,walltag,trim,roof,'gable',False)
  self.chimney(ridge,st.get('brick',(.48,.31,.21))) if not barn else None
  return self
 def lookout(self):
  # Source Sardinian fire lookout footprint maintained: 4.12 m tower, 5.78m
  # eaves, 7.158m hipped roof. Window recesses on all sides, masonry/plaster.
  st=self.style
  for i in range(4):
   op=[(-1.19,-.35,3.33,4.69,'window'),(.35,1.19,3.33,4.69,'window')]
   if i==0:op.append((-.44,.44,.36,2.38,'door'))
   self.facade(i,op,st['wall'],44,st['trim'],st.get('shutter'))
   self.panel(i,-self.W,self.W,2.75,2.86,cscale(STONE,.92),28,.12,.12)
   for u in np.arange(-self.W+.25,self.W,.45):self.panel(i,u-.035,u+.035,5.55,5.78,st['trim'],26,.12,.08)
  r=2.369;H=7.158
  for side in range(4):
   N,U,_,_=self.basis(side)
   for k in range(10):
    t0=k/10;t1=(k+1)/10
    def pt(a,t):return N*r*(1-t)+U*a*r*(1-t)+UP*(self.h+.195+(H-self.h-.195)*t)
    for j in range(6):
     u=-1+2*j/6;v=-1+2*(j+1)/6
     self.q([pt(u,t0),pt(v,t0),pt(v,t1),pt(u,t1)],cscale(st['roof'],.87+.18*rng.random()),24,hint=UP)
   self.panel(side,-self.W-.28,self.W+.28,self.h-.02,self.h+.16,st['trim'],26,.24,.22)
  # Observation balcony on lateral face (not closer to roadway).
  i=2;u0,u1=-1.43,1.43;z=3.18
  self.q([self.fp(i,u0,z,.02),self.fp(i,u1,z,.02),self.fp(i,u1,z,.60),self.fp(i,u0,z,.60)],STONE,28,hint=UP)
  self.panel(i,u0,u1,z-.13,z+.025,STONE,28,.61,.16)
  self.panel(i,u0,u1,z+.72,z+.84,DARK,26,.60,.07)
  for u in np.arange(u0+.10,u1,.23):self.panel(i,u-.03,u+.03,z+.025,z+.75,DARK,26,.60,.055)
  for u in (u0+.20,u1-.20):self.cube(self.fp(i,u,z-.24,.24),(.22,.30,.45),STONE,28)
  self.cube((.54,-.94,6.92),(.44,.38,1.3),(.55,.34,.23),23);self.cube((.54,-.94,7.62),(.58,.53,.14),DARK,28)
  self.cube((0,0,7.94),(.05,.05,1.27),GREY,31)
  return self
# Distinct regional typologies, dimensions chosen to match original active placements for integrated houses.
specs={
 'finland_yellow_farm':((6.7,9.2,4.2),'farmhouse',dict(wall=(.80,.63,.31),trim=WHITE,roof=(.34,.36,.35),door=(.26,.34,.24),tag=22,brick=(.54,.30,.22),over=.38,metal=True)),
 'finland_falu_barn':((6,11,3.5),'barn',dict(wall=(.58,.18,.12),trim=(.9,.87,.78),roof=(.29,.31,.31),door=(.34,.15,.09),tag=22,over=.30)),
 'sweden_red_stuga':((5.9,7.8,3.3),'swedish',dict(wall=(.65,.21,.15),trim=WHITE,roof=(.28,.30,.31),door=(.39,.22,.13),tag=22,over=.35,rise=2.0)),
 'portugal_minho_farm':((6.3,8.3,3.1),'portuguese',dict(wall=(.88,.83,.70),trim=(.76,.76,.70),roof=(.63,.30,.17),door=(.18,.31,.37),shutter=(.17,.36,.41),tag=44,quoins=True,rise=1.65,over=.31)),
 'sardinia_stazzo':((6.4,8.4,3.2),'sardinia',dict(wall=(.79,.64,.43),trim=(.81,.74,.56),roof=(.57,.26,.125),door=(.31,.22,.13),shutter=(.27,.37,.23),tag=44,quoins=True,rise=1.52,over=.31)),
 'alpine_chalet':((6.2,8.2,4.1),'alpine',dict(wall=(.46,.29,.17),base=(.49,.48,.43),trim=(.42,.27,.15),roof=(.31,.30,.28),door=(.27,.18,.12),shutter=(.27,.35,.235),tag=27,over=.75,rise=1.92)),
 'welsh_stone_cottage':((4.0,6.2,2.3),'welsh',dict(wall=(.49,.47,.42),trim=(.86,.82,.73),roof=(.29,.32,.34),door=(.46,.18,.13),tag=23,over=.27,rise=1.32)),
 'german_half_timber':((6.1,8.1,4.0),'german',dict(wall=(.82,.77,.66),trim=(.45,.30,.19),roof=(.53,.24,.135),door=(.34,.20,.11),shutter=(.29,.35,.22),tag=44,over=.36,rise=1.83)),
 'sardinia_lookout':((4.12,4.12,5.78),'lookout',dict(wall=(.77,.60,.36),trim=(.83,.75,.60),roof=(.50,.245,.135),door=(.30,.24,.17),tag=44,shutter=(.37,.30,.18)))}
allmodels=[]
for key,(dim,kind,style) in specs.items():
 H=House(key,dim,style);H.lookout() if kind=='lookout' else H.build(kind);allmodels.append(H)
# Actual Blender mesh construction in one object per architectural template.
objs=[];meshdata={};dims={};report={}
for idx,H in enumerate(allmodels):
 verts=[];faces=[];colors=[];tags=[];uvs=[]
 for a,c,tag,uv in H.f:
  n=len(verts);tri=np.linalg.norm(a[2]-a[3])<1e-7
  verts.extend(a[:3] if tri else a);faces.append(tuple(range(n,n+(3 if tri else 4))));colors.append(c);tags.append(tag);uvs.append(uv[:3] if tri else uv)
 me=bpy.data.meshes.new(H.key);me.from_pydata(verts,[],faces);me.update()
 o=bpy.data.objects.new(H.key,me);sc.collection.objects.link(o);o['model_name']=H.key;o['target_dimensions']=list(specs[H.key][0]);maps={};uv=me.uv_layers.new(name='Metre UV')
 for j,poly in enumerate(me.polygons):
  m=material(colors[j],tags[j]);name=m.name
  if name not in maps:maps[name]=len(me.materials);me.materials.append(m)
  poly.material_index=maps[name]
  for k,n in enumerate(poly.loop_indices):uv.data[n].uv=uvs[j][k]
 # Export polygon positions, exact outward normals and UVs FROM BLENDER (not pseudo house).
 rows=[]
 for poly in me.polygons:
  ids=list(poly.vertices);us=[list(uv.data[k].uv) for k in poly.loop_indices]
  if len(ids)==3:ids.append(ids[-1]);us.append(us[-1])
  m=me.materials[poly.material_index];a=np.zeros((4,12),np.float32)
  a[:,:3]=[me.vertices[k].co[:] for k in ids];a[:,3:6]=poly.normal[:];a[:,6:8]=us;a[:,8:11]=m['rally_rgb'];a[:,11]=m['rally_tag'];rows.append(a)
 q=np.asarray(rows,np.float32);meshdata[H.key]=q;dims[H.key]=list(specs[H.key][0]);report[H.key]={'quads':len(q),'triangles':sum(1 if len(p.vertices)==3 else 2 for p in me.polygons),'bounds':[q[:,:,:3].min((0,1)).tolist(),q[:,:,:3].max((0,1)).tolist()],'materialTags':sorted(set(q[:,0,11].astype(int).tolist()))}
 o.location=((idx%3)*18,(idx//3)*18,0);objs.append(o)
np.savez_compressed(P/'house-models.npz',**meshdata);(P/'house-models.json').write_text(json.dumps({'schema':1,'dimensions':dims,'models':report,'source':'build_houses.py (Blender 4.3, original architecture)'},indent=2));print(json.dumps(report),flush=True)
# Studio model inspection: actual geometry in Blender, same building shader tags.
world=bpy.data.worlds.new('Neutral late afternoon sky');world.use_nodes=True;world.node_tree.nodes.get('Background').inputs[0].default_value=(.47,.56,.65,1);world.node_tree.nodes.get('Background').inputs[1].default_value=.50;sc.world=world
sun=bpy.data.lights.new('Broad warm sun','SUN');sun.energy=2.35;sun.angle=.14;sun.color=(1,.94,.84);so=bpy.data.objects.new('Broad sun',sun);sc.collection.objects.link(so);so.rotation_euler=Vector((.35,.48,-.82)).to_track_quat('-Z','Y').to_euler()
cd=bpy.data.cameras.new('Architectural three quarter');cam=bpy.data.objects.new('Model sheet camera',cd);sc.collection.objects.link(cam);sc.camera=cam;cd.type='ORTHO';cd.ortho_scale=17
sc.render.engine='CYCLES';sc.cycles.samples=48;sc.cycles.use_denoising=False;sc.cycles.adaptive_threshold=.045;sc.cycles.max_bounces=4;sc.render.threads_mode='FIXED';sc.render.threads=7;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.render.resolution_x=640;sc.render.resolution_y=500;sc.render.resolution_percentage=100
# Ground plane placed per template to show architectural form without exposing deep foundations.
me=bpy.data.meshes.new('Studio neutral base');me.from_pydata([(-11,-11,0),(49,-11,0),(49,49,0),(-11,49,0)],[],[(0,1,2,3)]);ob=bpy.data.objects.new('Model presentation ground',me);sc.collection.objects.link(ob);me.materials.append(material((.64,.63,.60),20))
# Save the actual model collection in an overview arrangement before isolating each render.
look=Vector((18,18,2));cam.location=look+Vector((-39,-53,50));cam.rotation_euler=(look-cam.location).to_track_quat('-Z','Y').to_euler();cd.ortho_scale=58
bpy.ops.wm.save_as_mainfile(filepath=str(P/'Fir-Pass-Regional-House-Kit.blend'))
if '--no-render' not in args:
 for idx,o in enumerate(objs):
  if '--model' in args and o.name!=args[args.index('--model')+1]:continue
  for q in objs:q.hide_render=q!=o
  ob.location=o.location.copy();target=o.location+Vector((0,0,2.6 if idx!=8 else 3.5));cam.location=target+Vector((-12,-15,9));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cd.ortho_scale=max(14.3,max(specs[o.name][0][:2])*1.52)
  sc.render.filepath=str(P/f'{idx:02d}-{o.name}.png');bpy.ops.render.render(write_still=True)

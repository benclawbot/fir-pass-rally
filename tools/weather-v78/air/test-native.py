"""Standalone real GLES3 test of old and new precipitation shaders and actual JS uniform submissions.
Not a whole-game render, browser GPU or FPS measure. Prints GL errors and pixel coverage.
Run test.cjs first to refresh shader-fixtures.json.
"""
import ctypes as C, ctypes.util, os, json, time
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
D=Path(__file__).parent;J=json.loads((D/'shader-fixtures.json').read_text());W,H=640,360
os.environ.setdefault('EGL_PLATFORM','surfaceless')
egl=C.CDLL(ctypes.util.find_library('EGL'));gl=C.CDLL(ctypes.util.find_library('GLESv2'))
I,U,P,B,F,L,S=C.c_int,C.c_uint,C.c_void_p,C.c_ubyte,C.c_float,C.c_ssize_t,C.c_char_p
types=dict(i=I,u=U,p=P,b=B,f=F,l=L,s=S)
def sig(lib,n,r,args):
 f=getattr(lib,n);f.restype=r;f.argtypes=[types[t] for t in args];return f
def eg(n,r,args):return sig(egl,'egl'+n,r,args)
def gf(n,args,r=None):return sig(gl,'gl'+n,r,args)
ints=lambda xs:(I*len(xs))(*xs)
d=eg('GetPlatformDisplay',P,'upp')(0x31DD,None,None);assert d
assert eg('Initialize',I,'ppp')(d,None,None);assert eg('BindAPI',I,'u')(0x30a0)
cfg=P();ct=I()
assert eg('ChooseConfig',I,'pppip')(d,ints([0x3033,1,0x3040,64,0x3024,8,0x3023,8,0x3022,8,0x3021,8,0x3025,24,0x3038]),C.byref(cfg),1,C.byref(ct)) and ct.value
surf=eg('CreatePbufferSurface',P,'ppp')(d,cfg,ints([0x3057,W,0x3056,H,0x3038]))
ctx=eg('CreateContext',P,'pppp')(d,cfg,None,ints([0x3098,3,0x3038]))
assert surf and ctx and eg('MakeCurrent',I,'pppp')(d,surf,surf,ctx)
err=gf('GetError','',U); renderer=gf('GetString','u',S)(0x1f01).decode()
def shader(kind,src):
 a=gf('CreateShader','u',U)(kind);s=S(src.encode());gf('ShaderSource','uipp')(a,1,C.byref(s),None);gf('CompileShader','u')(a)
 result=I();gf('GetShaderiv','uup')(a,0x8b81,C.byref(result));m=C.create_string_buffer(8192);gf('GetShaderInfoLog','uipp')(a,8192,None,C.addressof(m));assert result.value,m.value.decode()
 return a
def program(v,f):
 vs,fs=shader(35633,v),shader(35632,f);p=gf('CreateProgram','',U)()
 gf('AttachShader','uu')(p,vs);gf('AttachShader','uu')(p,fs);gf('LinkProgram','u')(p);r=I();gf('GetProgramiv','uup')(p,0x8b82,C.byref(r));log=C.create_string_buffer(8192);gf('GetProgramInfoLog','uipp')(p,8192,None,C.addressof(log));assert r.value,log.value
 return p
p=program(J['vs'],J['fs'])
old=program('#version 300 es\nout vec2 uv;void main(){uv=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));gl_Position=vec4(uv*2.-1.,0.,1.);}', '#version 300 es\nprecision highp float;in vec2 uv;uniform vec4 worldWeather,worldSky;out vec4 pixel;\n'+J['old']+'\nvoid main(){pixel=vec4(rwPrecip(vec3(.26,.34,.38),uv),1.);}')
vao=U();gf('GenVertexArrays','ip')(1,C.byref(vao));gf('BindVertexArray','u')(vao.value)
def loc(p,n):return gf('GetUniformLocation','us',I)(p,n.encode())
def pixels():
 a=np.empty((H,W,4),dtype='u1');gf('ReadPixels','iiiiuup')(0,0,W,H,0x1908,0x1401,a.ctypes.data);return a[::-1].copy()
gf('Viewport','iiii')(0,0,W,H);gf('ClearColor','ffff')(.26,.34,.38,1.);gf('ClearDepthf','f')(1.)
def clear():
 gf('DepthMask','b')(1);gf('Clear','u')(0x4000|0x100);gf('DepthMask','b')(0)
clear();ref=pixels()
gf('Enable','u')(0x0b71)
def render_old(snow=False):
 clear();gf('Disable','u')(0x0be2);gf('UseProgram','u')(old)
 gf('Uniform4f','iffff')(loc(old,'worldWeather'),0,0 if snow else 1,1 if snow else 0,0)
 gf('Uniform4f','iffff')(loc(old,'worldSky'),.8,0,0,3)
 gf('DrawArrays','uii')(5,0,4);gf('Finish','')();return pixels()
def render_new(s):
 clear();gf('Enable','u')(0x0be2);gf('BlendFunc','uu')(0x0302,0x0303);gf('UseProgram','u')(p)
 for name,value in s['u'].items():
  l=loc(p,name)
  if l<0:continue
  if len(value)==16:
   m=np.array(value,dtype='f4');gf('UniformMatrix4fv','iibp')(l,1,0,m.ctypes.data)
  elif len(value)==4:
   if name=='viewportTime':value=[W,H,*value[2:]]
   gf('Uniform4f','iffff')(l,*value)
  else:gf('Uniform2f','iff')(l,*value)
 gf('DrawArraysInstanced','uiii')(5,0,4,s['n']);gf('Finish','')();return pixels()
from scipy import ndimage as ndi
def metrics(a):
 # Connected streak geometry from visible pixel clusters. This excludes
 # nearly invisible low alpha fluctuations when testing length/orientation.
 d=np.max(np.abs(a[:,:,:3].astype('i4')-ref[:,:,:3].astype('i4')),axis=2);mask=d>=5
 labels,n=ndi.label(mask,structure=np.ones((3,3),dtype='int'));components=[];boxes=ndi.find_objects(labels)
 for i,b in enumerate(boxes):
  m=np.array(np.where(labels[b]==i+1)).T
  if len(m)<3:continue
  cov=np.cov(m.T);val,vec=np.linalg.eigh(cov);axis=vec[:,-1];ratio=(max(0,val[-1])+1e-5)/(max(0,val[0])+.15);slope=np.degrees(np.arctan2(abs(axis[1]),abs(axis[0])))
  components.append((len(m),float(ratio),float(slope)))
 elongated=[m for m in components if m[1]>2.8]
 return {'visiblePixels':int(mask.sum()),'components3px':len(components),'elongated':len(elongated),'medianAxisDegFromVertical':float(np.median([m[2] for m in elongated])) if elongated else None,'medianElongation':float(np.median([m[1] for m in components])) if components else None}
scenes=[('V77 flat-field rain',render_old()),('V78 parked',render_new(J['scenes']['parked-rain'])),('V78 driving ~130 km/h',render_new(J['scenes']['fast-rain'])),('V78 steering',render_new(J['scenes']['turning-rain'])),('V77 snow overlay',render_old(True)),('V78 slow-falling snow',render_new(J['scenes']['snow'])),('V78 drifting desert dust',render_new(J['scenes']['desert-dust']))]
sheet=Image.new('RGB',(W*2,(H+20)*4));draw=ImageDraw.Draw(sheet);results={}
for i,(name,a) in enumerate(scenes):
 x=(i%2)*W;y=(i//2)*(H+20);sheet.paste(Image.fromarray(a),(x,y+20));draw.text((x+8,y+3),name,fill='white');results[name]=metrics(a);assert err()==0
sheet.save(D/'weather-shader-native.png')
print(json.dumps({'renderer':renderer,'linked':True,'glErrors':0,'scenes':results,'scope':'Actual GLES shader output, controlled camera/airflow fixture; not gameplay or hardware FPS'},indent=2))

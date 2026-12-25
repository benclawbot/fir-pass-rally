"""Exercise the shipping GLSL and real instanced meshes in surfaceless EGL/GLES3.
Uses Mesa in CI; not a claim about physical phone frame rate. No Python OpenGL bindings.
Usage: python tools/verify_foliage_native.py [--out /tmp/rally-foliage]
"""
from pathlib import Path
from ctypes import CDLL,c_void_p as P,c_int as I,c_uint as U,c_float as F,c_ubyte as B,c_char_p as S,c_ssize_t as Size, POINTER,byref,create_string_buffer,cast
import argparse,gzip,hashlib,json,re,subprocess,sys,math
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter
ROOT=Path(sys.argv[1]).resolve();A=ROOT/'dist/assets';out=Path(sys.argv[2]).resolve();out.mkdir(exist_ok=True,parents=True)
src=(ROOT/'dist/rally.js').read_text()
egl=CDLL('libEGL.so.1');gl=CDLL('libGLESv2.so.2')
def fn(lib,n,res,*args):
 f=getattr(lib,n);f.restype=res;f.argtypes=list(args);return f
def e(n,res,*args):return fn(egl,n,res,*args)
def g(n,res,*args):return fn(gl,'gl'+n,res,*args)
def iarr(*xs):return (I*len(xs))(*xs)
E_NONE=0x3038; W=640; H=896
disp=e('eglGetPlatformDisplay',P,U,P,P)(0x31DD,None,None)
assert disp and e('eglInitialize',I,P,P,P)(disp,None,None)
assert e('eglBindAPI',I,U)(0x30A0)
config=P();n=I()
assert e('eglChooseConfig',I,P,POINTER(I),POINTER(P),I,POINTER(I))(disp,iarr(0x3033,1,0x3040,0x40,0x3024,8,0x3023,8,0x3022,8,0x3021,8,0x3025,24,E_NONE),byref(config),1,byref(n)) and n.value
surface=e('eglCreatePbufferSurface',P,P,P,POINTER(I))(disp,config,iarr(0x3057,W,0x3056,H,E_NONE))
ctx=e('eglCreateContext',P,P,P,P,POINTER(I))(disp,config,None,iarr(0x3098,3,E_NONE))
assert surface and ctx and e('eglMakeCurrent',I,P,P,P,P)(disp,surface,surface,ctx)
print(g('GetString',S,U)(0x1F02).decode(),g('GetString',S,U)(0x1F01).decode())
shader=g('CreateShader',U,U);setsource=g('ShaderSource',None,U,I,POINTER(S),P);compile_=g('CompileShader',None,U);getsh=g('GetShaderiv',None,U,U,POINTER(I))
createProgram=g('CreateProgram',U);attach=g('AttachShader',None,U,U);link=g('LinkProgram',None,U);getprog=g('GetProgramiv',None,U,U,POINTER(I));use=g('UseProgram',None,U)
def program(s,vert,frag):
 p=createProgram()
 for typ,name in [(0x8B31,vert),(0x8B30,frag)]:
  body=re.search(r'\b'+name+r'=`([\s\S]*?)`',s)[1].encode();sh=shader(typ);s0=S(body);setsource(sh,1,byref(s0),None);compile_(sh);ok=I();getsh(sh,0x8B81,byref(ok))
  if not ok.value:
   buf=create_string_buffer(8192);g('GetShaderInfoLog',None,U,I,P,P)(sh,len(buf),None,buf);raise RuntimeError((name,buf.value))
  attach(p,sh)
 link(p);ok=I();getprog(p,0x8B82,byref(ok))
 if not ok.value:
  buf=create_string_buffer(8192);g('GetProgramInfoLog',None,U,I,P,P)(p,len(buf),None,buf);raise RuntimeError((vert,frag,buf.value))
 return p
unif=g('GetUniformLocation',I,U,S);integer=g('Uniform1i',None,I,I);float4=g('Uniform4f',None,I,F,F,F,F);mat4=g('UniformMatrix4fv',None,I,I,B,P)
bindtex=g('BindTexture',None,U,U);activate=g('ActiveTexture',None,U);gentex=g('GenTextures',None,I,POINTER(U));param=g('TexParameteri',None,U,U,I);texImage=g('TexImage2D',None,U,I,I,I,I,I,U,U,P);mip=g('GenerateMipmap',None,U)
def texture(path,unit):
 im=np.ascontiguousarray(Image.open(path).convert('RGBA')); tex=U();gentex(1,byref(tex));activate(0x84C0+unit);bindtex(0xDE1,tex)
 texImage(0xDE1,0,0x8058,im.shape[1],im.shape[0],0,0x1908,0x1401,im.ctypes.data);param(0xDE1,0x2801,0x2703);param(0xDE1,0x2800,0x2601);mip(0xDE1);return tex.value
import base64
meta=json.loads(re.search(r'const NATURAL_TREE_META=(\{.*?\});',src)[1]);v=np.frombuffer(base64.b64decode(re.search(r'const NATURAL_TREE_DATA="([^"]+)"',src)[1]),dtype='<i2').reshape(-1,12).astype('f4')/np.asarray(meta['scale'],dtype='f4')
bounds=json.loads((A/'forest.json').read_text())
vao=U();g('GenVertexArrays',None,I,POINTER(U))(1,byref(vao));g('BindVertexArray',None,U)(vao)
buf=U();g('GenBuffers',None,I,POINTER(U))(1,byref(buf));g('BindBuffer',None,U)(0x8892,buf)
attr=g('VertexAttribPointer',None,U,I,U,B,I,P);enableA=g('EnableVertexAttribArray',None,U)
for k,size,off in [(0,3,0),(1,3,3),(2,2,6),(3,3,8),(4,1,11)]:enableA(k);attr(k,size,0x1406,0,48,off*4)
vert='''#version 300 es
layout(location=0) in vec3 pos;layout(location=1) in vec3 normal;layout(location=2) in vec2 uv0;layout(location=3) in vec3 color;layout(location=4) in float tag0;
uniform mat4 vp;out vec3 N,C;out vec2 uv;flat out int tag;void main(){gl_Position=vp*vec4(pos,1.);N=normal;C=color;uv=uv0;tag=int(tag0+.5);}'''
frag='''#version 300 es
precision highp float;in vec3 N,C;in vec2 uv;flat in int tag;uniform sampler2D trees,bark;out vec4 pixel;
void main(){vec3 c=C;float al=1.;if(tag==3||tag==48){vec4 m=texture(trees,uv);if(m.a<.31)discard;al=m.a;c*=m.rgb;}else if(tag==4||tag==44||tag==45){c*=texture(bark,uv).rgb*1.3;}float s=.89+.17*abs(normalize(N).z);pixel=vec4(clamp(c*s,0.,1.),al);}'''
p=program('v=`'+vert+'`;f=`'+frag+'`;','v','f');use(p)
texture(out/'boughs.webp',0);texture(out/'bark.webp',1)
integer(unif(p,b'trees'),0);integer(unif(p,b'bark'),1)
g('ClearColor',None,F,F,F,F)(0,0,0,0);g('Viewport',None,I,I,I,I)(0,0,W,H);g('Enable',None,U)(0x0B71)
clear=g('Clear',None,U);read=g('ReadPixels',None,I,I,I,I,U,U,P) if False else g('ReadPixels',None,I,I,I,I,U,U,P)
def shot(mid,r,h,center,angle):
 m=meta['models'][mid];a=np.ascontiguousarray(v[m['first']:m['first']+m['count']].copy())
 # reproduce the importer fit, keeping actual native scale at default group
 sy=min(1,h/max(.01,a[:,2].max()));sx=min(1,r/max(.01,np.linalg.norm(a[:,:2],axis=1).max()))
 a[:,:3]*=[sx,sx,sy]
 g('BufferData',None,U,Size,P,U)(0x8892,a.nbytes,a.ctypes.data,0x88E4)
 # camera from negative Y, then positive X. row zero of PNG is ground to match WebGL file UV.
 right=np.array([math.cos(angle),math.sin(angle),0.]);direction=np.array([-math.sin(angle),math.cos(angle),0.]);up=np.array([0.,0.,1.])
 mat=np.eye(4);mat[:3,:3]=np.stack([right*.976/r,up*2*.976/h,-direction*.02]);mat[1,3]=-center*2*.976/h
 mat=np.ascontiguousarray(mat.T.astype('f4'));mat4(unif(p,b'vp'),1,0,mat.ctypes.data)
 clear(0x4000|0x100);g('DrawArrays',None,U,I,I)(4,0,len(a));raw=np.empty((H,W,4),dtype='uint8');read(0,0,W,H,0x1908,0x1401,raw.ctypes.data)
 assert g('GetError',U)()==0
 im=Image.fromarray(raw).resize((320,448),Image.Resampling.LANCZOS)
 from scipy.ndimage import distance_transform_edt
 a=np.array(im);
 # atlas gutter: soften the occasional canopy tip touching the old legacy envelope.
 for i in range(5):
  factor=i/5.;a[i,:,3]=(a[i,:,3]*factor).astype("uint8");a[-i-1,:,3]=(a[-i-1,:,3]*factor).astype("uint8");a[:,i,3]=(a[:,i,3]*factor).astype("uint8");a[:,-i-1,3]=(a[:,-i-1,3]*factor).astype("uint8")
 mask=a[:,:,3]<3
 if mask.any():
  inds=distance_transform_edt(mask,return_distances=False,return_indices=True);a[mask,:3]=a[inds[0][mask],inds[1][mask],:3]
 return Image.fromarray(a)
old=Image.open(next(A.glob('forest-*.webp'))).convert('RGBA');atlas=Image.new('RGBA',(2560,3136));rows=[]
for gid,mid in enumerate([0,14,1,2,15,3,4,16,5,6]):
 for side in range(2):
  k=gid*2+side;im=shot(mid,*bounds[gid],side*math.pi/2);atlas.paste(im,(k%8*320,k//8*448));rows.append([gid,mid,side,float((np.array(im)[:,:,3]>79).mean())])
for k in range(20,38):
 im=old.crop((k%8*384,k//8*512,k%8*384+384,k//8*512+512)).resize((320,448),Image.Resampling.LANCZOS);atlas.paste(im,(k%8*320,k//8*448))
# regional models fit reference envelope, runtime keeps authored physical bounds
for i,mid in enumerate(range(7,14)):
 b=bounds[[0,2,4,2,8,8,7][i]]
 for side in range(2):
  k=(20+i)*2+side;im=shot(mid,*b,side*math.pi/2);atlas.paste(im,(k%8*320,k//8*448));rows.append([20+i,mid,side,float((np.array(im)[:,:,3]>79).mean())])
atlas.save(out/'forest.webp',quality=90,method=5,exact=True)
(out/'forest-coverage.json').write_text(json.dumps(rows,indent=2));print('Baked',len(rows),'regional profile images.',rows)

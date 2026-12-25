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
E_NONE=0x3038; W=440; H=500
disp=e('eglGetPlatformDisplay',P,U,P,P)(0x31DD,None,None)
assert disp and e('eglInitialize',I,P,P,P)(disp,None,None)
assert e('eglBindAPI',I,U)(0x30A0)
config=P();n=I()
assert e('eglChooseConfig',I,P,POINTER(I),POINTER(P),I,POINTER(I))(disp,iarr(0x3033,1,0x3040,0x40,0x3024,8,0x3023,8,0x3022,8,0x3025,24,E_NONE),byref(config),1,byref(n)) and n.value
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
vertices=np.frombuffer((out/'merged.raw').read_bytes(),'<f4').reshape(-1,12)
charts=json.loads((out/'merged.json').read_text())
vao=U();g('GenVertexArrays',None,I,POINTER(U))(1,byref(vao));g('BindVertexArray',None,U)(vao)
buf=U();g('GenBuffers',None,I,POINTER(U))(1,byref(buf));g('BindBuffer',None,U,U)(0x8892,buf);g('BufferData',None,U,Size,P,U)(0x8892,vertices.nbytes,vertices.ctypes.data,0x88E4)
attr=g('VertexAttribPointer',None,U,I,U,B,I,P);enableA=g('EnableVertexAttribArray',None,U);attr4=g('VertexAttrib4f',None,U,F,F,F,F)
for k,size,off in [(0,3,0),(1,3,3),(2,2,6),(3,3,8),(4,1,11)]:
 enableA(k);attr(k,size,0x1406,0,48,off*4)
draw=g('DrawArraysInstanced',None,U,I,I,I);clear=g('Clear',None,U);read=g('ReadPixels',None,I,I,I,I,U,U,P);err=g('GetError',U)
g('ClearColor',None,F,F,F,F)(.65,.70,.72,1);g('Viewport',None,I,I,I,I)(0,0,W,H);g('Enable',None,U)(0x0B71)
def actual(stem):
 hit=re.search(r'"'+stem+r'\.webp":"('+stem+r'-([\da-f]{16})\.webp)"',src)
 return A/hit[1] if hit else A/(stem+'.webp')
texture(actual('boughs'),0);texture(A/'bark.jpg',2);texture(A/'soil.jpg',3);texture(A/'grit.jpg',4)
# Same V64 shader and exact cold alpha path used by the production importer.
# For this isolated raw shader only, inject the identical frost material term
# before its legacy value/fog response (full WRC/world shader QA is separate).
v=re.search(r'\bIs=`([\s\S]*?)`',src)[1];f=re.search(r'\bPi=`([\s\S]*?)`',src)[1]
v=re.sub(r'\btag==3\b','(tag==3||tag==48)',v);f=re.sub(r'\btag==3\b','(tag==3||tag==48)',f)
f=f.replace('float value=dot(c,','if(tag==48){float sf=textureLod(grit,P.xy*.31+P.z*.083,1.).g;float z=smoothstep(.12,.49,dot(c,vec3(.26,.60,.14))+.17*max(n.z,0.)+.20*(sf-.5));c=mix(c,vec3(.76,.82,.88)*(.90+.17*sf),z*.77);}\n float value=dot(c,')
p=program('Is=`'+v+'`;Pi=`'+f+'`;','Is','Pi');use(p)
for name,slot in [('trees',0),('bark',2),('soil',3),('grit',4)]:integer(unif(p,name.encode()),slot)
def norm(a):return a/np.linalg.norm(a)
def shot(index,angle,reference=None):
 st,n,*_=charts[index];r=index if reference is None else reference;H0=charts[r][3];R0=charts[r][4]
 attr4(5,0,0,0,0);attr4(6,math.cos(angle),math.sin(angle),1,1);attr4(7,1,1,1,1)
 center=np.array([0,0,H0*.50]);direction=norm(np.array([.38,-.91,.075]))
 height=max(H0*1.12,2*R0/(W/H)*1.16);eye=center+direction*height*1.7
 vx=norm(np.cross([0,0,1],direction));vy=np.cross(direction,vx)
 view=np.eye(4);view[:3,:3]=np.stack([vx,vy,direction]);view[:3,3]=-view[:3,:3]@eye
 ortho=np.diag([2/(height*W/H),2/height,-2/(height*6),1]);ortho[2,3]=-1.
 mat=np.ascontiguousarray((ortho@view).T.astype('f4'));mat4(unif(p,b'vp'),1,0,mat.ctypes.data)
 float4(unif(p,b'eye'),*eye,1);float4(unif(p,b'info'),1.15,0,0,0);float4(unif(p,b'drive'),0,0,0,1);integer(unif(p,b'passKind'),0)
 clear(0x4000|0x100);draw(4,st,n,1)
 im=np.empty((H,W,4),dtype='uint8');read(0,0,W,H,0x1908,0x1401,im.ctypes.data)
 assert err()==0;return im[::-1,:,:3].copy()
families=[(0,19,'Spruce'),(2,20,'Pine'),(3,21,'Fir'),(5,22,'Birch'),(6,23,'Aspen'),(8,24,'Oak'),(9,25,'Rowan'),(0,26,'Snow spruce'),(2,27,'Snow pine'),(4,28,'Maritime pine'),(2,29,'Umbrella pine'),(8,30,'Cork oak'),(8,31,'Holm oak'),(7,32,'Olive')]
sheet=Image.new('RGB',(W*7,4*(H+25)+45),'#1c2527');wr=ImageDraw.Draw(sheet)
wr.text((12,10),'V64 REAL FOLIAGE SHADER / MATCHED MODEL COMPARISON',fill='white',font_size=22)
report=[]
for c,(a,b,label) in enumerate(families):
 imgs=[shot(a,.35,a),shot(b,.35,a)]; block=c//7;c=c%7
 for row,im in enumerate(imgs):
  y=45+(row+block*2)*(H+25);sheet.paste(Image.fromarray(im),(c*W,y+25));wr.text((c*W+7,y+4),label+('  |  V64 original' if row==0 else '  |  Regional near mesh'),fill='white',font_size=16)
 bg=imgs[0][0,0];before=(imgs[0]!=bg).any(-1).mean();after=(imgs[1]!=bg).any(-1).mean()
 assert before>.009 and after>.009,(label,before,after)
 report.append({'model':label,'originalVerts':charts[a][1],'newVerts':charts[b][1],'coverageBefore':round(100*before,2),'coverageAfter':round(100*after,2)})
sheet.save(out/'Global-natural-tree-native-model-compare.jpg',quality=92)
(out/'native-model-report.json').write_text(json.dumps(report,indent=2))
print(report)

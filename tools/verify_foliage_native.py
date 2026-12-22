"""Exercise the shipping GLSL and real instanced meshes in surfaceless EGL/GLES3.
Uses Mesa in CI; not a claim about physical phone frame rate. No Python OpenGL bindings.
Usage: python tools/verify_foliage_native.py [--out /tmp/rally-foliage]
"""
from pathlib import Path
from ctypes import CDLL,c_void_p as P,c_int as I,c_uint as U,c_float as F,c_ubyte as B,c_char_p as S,c_ssize_t as Size, POINTER,byref,create_string_buffer,cast
import argparse,gzip,hashlib,json,re,subprocess
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter
ROOT=Path(__file__).resolve().parents[1];A=ROOT/'dist/assets'
base='4bfd81bdfa6fd67a8cef3b92ed2dfc88b7866ef2'
src=(ROOT/'dist/rally.js').read_text();old=subprocess.check_output(['git','show',base+':dist/rally.js'],cwd=ROOT).decode()
args=argparse.ArgumentParser();args.add_argument('--out',default='/tmp/rally-foliage');out=Path(args.parse_args().out);out.mkdir(exist_ok=True,parents=True)
egl=CDLL('libEGL.so.1');gl=CDLL('libGLESv2.so.2')
def fn(lib,n,res,*args):
 f=getattr(lib,n);f.restype=res;f.argtypes=list(args);return f
def e(n,res,*args):return fn(egl,n,res,*args)
def g(n,res,*args):return fn(gl,'gl'+n,res,*args)
def iarr(*xs):return (I*len(xs))(*xs)
E_NONE=0x3038; W=416; H=384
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
vertices=np.frombuffer(gzip.open(A/'plants.raw.gz').read(),'<f4').reshape(-1,12)
grove=np.frombuffer(gzip.open(A/'grove.raw.gz').read(),'<f4').reshape(-1,12)
ranges=np.array(json.loads((A/'grove.json').read_text())); starts=np.r_[0,ranges.cumsum()]
charts=json.loads((A/'plants.json').read_text());bounds=json.loads((A/'forest.json').read_text())
vao=U();g('GenVertexArrays',None,I,POINTER(U))(1,byref(vao));g('BindVertexArray',None,U)(vao)
buf=U();g('GenBuffers',None,I,POINTER(U))(1,byref(buf));g('BindBuffer',None,U,U)(0x8892,buf);g('BufferData',None,U,Size,P,U)(0x8892,vertices.nbytes,vertices.ctypes.data,0x88E4)
attr=g('VertexAttribPointer',None,U,I,U,B,I,P);enableA=g('EnableVertexAttribArray',None,U);attr4=g('VertexAttrib4f',None,U,F,F,F,F)
for k,size,off in [(0,3,0),(1,3,3),(2,2,6),(3,3,8),(4,1,11)]:
 enableA(k);attr(k,size,0x1406,0,48,off*4)
draw=g('DrawArraysInstanced',None,U,I,I,I);clear=g('Clear',None,U);read=g('ReadPixels',None,I,I,I,I,U,U,P);err=g('GetError',U)
g('ClearColor',None,F,F,F,F)(.65,.70,.72,1);g('Viewport',None,I,I,I,I)(0,0,W,H);g('Enable',None,U)(0x0B71)
treesOld=texture(A/'boughs.webp',0);farOld=texture(A/'forest.webp',1)
def actual(stem):
 hit=re.search(r'"'+stem+r'\.webp":"('+stem+r'-([\da-f]{16})\.webp)"',src)
 assert hit and hashlib.sha256((A/hit[1]).read_bytes()).hexdigest().startswith(hit[2])
 return A/hit[1]
treesNew=texture(actual('boughs'),0);farNew=texture(actual('forest'),1)
texture(A/'bark.jpg',2);texture(A/'soil.jpg',3);texture(A/'grit.jpg',4)
PSET=[(program(text,'Is','Pi'),program(text,'Rs','Cs'),program(text,'Ci','Pi')) for text in (old,src)]
def normalize(x):return x/np.linalg.norm(x)
def shot(index,far,variant):
 p=PSET[variant][int(far)];use(p)
 for name,slot in [('trees',0),('forestMap',1),('bark',2),('soil',3),('grit',4)]:
  integer(unif(p,name.encode()),slot)
 for slot,t in [(0,(treesOld,treesNew)[variant]),(1,(farOld,farNew)[variant])]:
  activate(0x84C0+slot);bindtex(0xDE1,t)
 inst=grove[starts[index]+47]
 for j in range(3): attr4(5+j,*inst[j*4:j*4+4])
 box=bounds[index];attr4(8,*box,index)
 root=inst[:3].astype(float);scaleXY=np.linalg.norm(inst[4:6]);radius=box[0]*scaleXY;height=box[1]*inst[6];center=root.copy();center[2]+=box[2]*inst[6]
 # Off-axis native capture of the shipped mesh/LOD, with the same root, tint,
 # dimensional instance scale and orientation that actually occurs in the course.
 direction=normalize(np.array([.32,-.947,.042]))
 span=max(2*radius/(W/H),height)*1.12; eye=center+direction*max(3.4,span*1.62)
 vx=normalize(np.cross([0,0,1],direction));vy=np.cross(direction,vx)
 view=np.eye(4);view[:3,:3]=np.stack([vx,vy,direction]);view[:3,3]=-view[:3,:3]@eye
 ortho=np.diag([2/(span*W/H),2/span,-2/(span*6),1]);ortho[2,3]=-1.
 mat=np.ascontiguousarray((ortho@view).T.astype('f4'));mat4(unif(p,b'vp'),1,0,mat.ctypes.data)
 float4(unif(p,b'eye'),*eye,1);float4(unif(p,b'info'),1.15,0,0,0);float4(unif(p,b'drive'),0,0,0,1);integer(unif(p,b'passKind'),0)
 clear(0x4000|0x100)
 if far: draw(5,0,4,1)
 else:
  st,n0,n1=charts[index][:3];draw(4,st,n0,1);draw(4,st+n0,n1,1)
 im=np.empty((H,W,4),dtype='uint8');read(0,0,W,H,0x1908,0x1401,im.ctypes.data)
 assert err()==0;return im[::-1,:,:3].copy()
indices=[0,6,11,15,17];labels=['silver fir','birch crown','roadside shrub','bracken','seeding grass']
sheet=Image.new('RGB',(len(indices)*W,4*(H+18)),'#1c2527');writer=ImageDraw.Draw(sheet)
report=[]
for col,(index,label) in enumerate(zip(indices,labels)):
 for far in [False,True]:
  b=shot(index,far,0);a=shot(index,far,1)
  for v,im in enumerate((b,a)):
   row=int(far)*2+v;y=row*(H+18);sheet.paste(Image.fromarray(im),(col*W,y+18))
   writer.text((col*W+4,y+2),f'{label} | {"billboard" if far else "instanced mesh"} | V{5+v}',fill='white')
  mask=(a!=a[0,0]).any(-1)|(b!=b[0,0]).any(-1)
  assert mask.mean()>.025, (label,'empty render')
  errpx=np.abs(a.astype(float)-b).max(-1)
  changed=(errpx[mask]>=3).mean()
  assert changed>.07, (label,'no real visible change',changed)
  def energy(s):
   intensity=np.mean(s,axis=2);return float(np.mean(np.abs(intensity-gaussian_filter(intensity,1.4))[mask]))
  report.append({'plant':label,'LOD':('billboard' if far else 'mesh'),'plant_pixels':int(mask.sum()),'changed_pct':round(100*changed,1),'edge_energy':[round(energy(im),2) for im in (b,a)]})
sheet.save(out/'foliage-geometry-comparison.jpg',quality=92)
(out/'foliage-report.json').write_text(json.dumps(report,indent=2));print('6 programs linked (V5+V6): Is/Pi, Rs/Cs, Ci/Pi; 20 native GPU images verified.');print(json.dumps(report));print('Proof:',out)

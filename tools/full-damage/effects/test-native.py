"""Standalone real GLES3 test of the exact particle shader + JS-authored instance data.
Not a whole-game render, browser GPU or FPS measure. Prints GL errors and pixel coverage.
Run test.cjs first to refresh shader-fixtures.json.
"""
import ctypes as C, ctypes.util, os, json, time
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
D=Path(__file__).parent;J=json.loads((D/'shader-fixtures.json').read_text());W,H=384,216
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
vs,fs=shader(35633,J['vs']),shader(35632,J['fs'])
p=gf('CreateProgram','',U)();gf('AttachShader','uu')(p,vs);gf('AttachShader','uu')(p,fs);gf('LinkProgram','u')(p);v=I();gf('GetProgramiv','uup')(p,0x8b82,C.byref(v));assert v.value
vao=U();vbo=U();gf('GenVertexArrays','ip')(1,C.byref(vao));gf('BindVertexArray','u')(vao.value);gf('GenBuffers','ip')(1,C.byref(vbo));gf('BindBuffer','uu')(0x8892,vbo.value);gf('BufferData','ulpu')(0x8892,36*12*4,None,0x88E8)
for a in range(3):
 gf('EnableVertexAttribArray','u')(a);gf('VertexAttribPointer','uiubip')(a,4,0x1406,0,48,P(a*16));gf('VertexAttribDivisor','uu')(a,1)
def camera(eye,target):
 eye=np.array(eye);aim=np.array(target)-eye;aim/=np.linalg.norm(aim);right=np.cross(aim,[0,0,1]);right/=np.linalg.norm(right);up=np.cross(right,aim)
 V=np.eye(4);V[:3,:3]=[right,up,-aim];V[:3,3]=-V[:3,:3]@eye
 n=.04;f=75.;s=1/(np.tan(.5));Pj=np.zeros((4,4));Pj[0,0]=s*H/W;Pj[1,1]=s;Pj[2,2]=-(f+n)/(f-n);Pj[2,3]=-2*f*n/(f-n);Pj[3,2]=-1
 vp=Pj@V
 return vp.T.astype('f4').copy(),np.linalg.inv(vp).T.astype('f4').copy()
def pixels():
 a=np.empty((H,W,4),dtype='u1');gf('ReadPixels','iiiiuup')(0,0,W,H,0x1908,0x1401,a.ctypes.data);return a[::-1].copy()
gf('Viewport','iiii')(0,0,W,H);gf('UseProgram','u')(p);gf('Enable','u')(0x0be2);gf('Enable','u')(0x0b71);gf('DepthMask','b')(0)
gf('BlendFunc','uu')(0x0302,0x0303);gf('ClearColor','ffff')(.53,.61,.65,1.);gf('DepthMask','b')(1);gf('Clear','u')(0x4000|0x100);gf('DepthMask','b')(0);ref=pixels();results={};sheet=Image.new('RGBA',(W*3,H+22))
for i,(k,eye,target) in enumerate([('chase',[0,-4,3],[0,1,1.1]),('driver',[-.3,0,1.49],[0,4,1.15]),('impact',[0,-4,3],[0,1,1.1])]):
 vs,iv=camera(eye,target)
 for name,m in [(b'vp',vs),(b'inv',iv)]:loc=gf('GetUniformLocation','us',I)(p,name);assert loc>=0;gf('UniformMatrix4fv','iibp')(loc,1,0,m.ctypes.data)
 values=np.array(J[k]['instances'],dtype='f4');gf('BufferSubData','ullp')(0x8892,0,values.nbytes,values.ctypes.data);gf('Clear','u')(0x4000|0x100)
 gf('DrawArraysInstanced','uiii')(5,0,4,values.size//12);gf('Finish','')();a=pixels();assert err()==0
 changed=np.any(a[:,:,:3]!=ref[:,:,:3],axis=2);assert changed.sum()>10,k
 results[k]=dict(instances=values.size//12,changedPixels=int(changed.sum()),fraction=float(changed.mean()),maxPixelDelta=int(np.max(np.abs(a.astype('i4')-ref.astype('i4')))),glError=0)
 sheet.paste(Image.fromarray(a),(i*W,22));ImageDraw.Draw(sheet).text((i*W+8,4),k,fill='white')
sheet.save(D/'shader-fixtures-native.png')
print(json.dumps(dict(renderer=renderer,linked=True,scenes=results,note='isolated actual GLES particle shader, not game rendering benchmark'),indent=2))

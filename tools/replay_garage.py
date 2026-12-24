"""Execute the exact garage draw stream on Mesa native EGL ES3, RGBA8 pbuffer."""
import os, sys, json, mmap, ctypes as C, ctypes.util
from pathlib import Path
import numpy as np
from PIL import Image
base=sys.argv[1];trace=json.loads(Path(base+'.json').read_text());W,H=trace['width'],trace['height']
os.environ.setdefault('EGL_PLATFORM','surfaceless')
os.environ.setdefault('MESA_SHADER_CACHE_DISABLE','true')
egl=C.CDLL(ctypes.util.find_library('EGL'));gl=C.CDLL(ctypes.util.find_library('GLESv2'))
I=C.c_int;U=C.c_uint;P=C.c_void_p;S=C.c_char_p;B=C.c_ubyte;F=C.c_float;L=C.c_ssize_t
types={'i':I,'u':U,'p':P,'s':S,'b':B,'f':F,'l':L}
def sig(lib,name,ret,args):
 fn=getattr(lib,name);fn.restype=ret;fn.argtypes=[types[x] for x in args];return fn
def eg(name,ret,args):return sig(egl,'egl'+name,ret,args)
def gf(name,args,ret=None):return sig(gl,'gl'+name,ret,args)
def ints(values):return (I*len(values))(*values)
display=eg('GetPlatformDisplay',P,'upp')(0x31DD,None,None);assert display
assert eg('Initialize',I,'ppp')(display,None,None);assert eg('BindAPI',I,'u')(0x30a0)
cfg=P();count=I()
base_config=[0x3033,1,0x3040,64,0x3024,8,0x3023,8,0x3022,8,0x3021,8,0x3025,24]
choose=eg('ChooseConfig',I,'pppip')
assert choose(display,ints(base_config+[0x3032,0,0x3038]),C.byref(cfg),1,C.byref(count)) and count.value
surf=eg('CreatePbufferSurface',P,'ppp')(display,cfg,ints([0x3057,W,0x3056,H,0x3038]))
ctx=eg('CreateContext',P,'pppp')(display,cfg,None,ints([0x3098,3,0x3038]))
assert surf and ctx and eg('MakeCurrent',I,'pppp')(display,surf,surf,ctx)
print('Native GLES:',gf('GetString','u',S)(0x1f01).decode(),flush=True)
commands={'AttachShader':'uu','DeleteShader':'u','BindVertexArray':'u','BindBuffer':'uu','BindFramebuffer':'uu','BindTexture':'uu','ActiveTexture':'u','Clear':'u','ClearColor':'ffff','Enable':'u','Disable':'u','DepthMask':'b','BlendFuncSeparate':'uuuu','DrawArrays':'uii','DrawElements':'uiup','Viewport':'iiii','EnableVertexAttribArray':'u','DisableVertexAttribArray':'u','VertexAttribPointer':'uiubip','UseProgram':'u','Uniform1i':'ii','Uniform4f':'iffff','TexImage2D':'uiiiiiuup','TexParameteri':'uui','GenerateMipmap':'u','FramebufferTexture2D':'uuuui','ReadBuffer':'u','DrawBuffers':'ip','BufferData':'ulpu','BufferSubData':'ullp','CompileShader':'u','LinkProgram':'u'}
funcs={n[0].lower()+n[1:]:gf(n,t) for n,t in commands.items()}
handles={};locs={};generators={k:gf('Gen'+k+'s','ip') for k in ['Texture','Buffer','VertexArray','Framebuffer']}
geterr=gf('GetError','',U);getloc=gf('GetUniformLocation','us',I);source=gf('ShaderSource','uipp')
handle_data=open(base+'.bin','rb');stream=mmap.mmap(handle_data.fileno(),0,access=mmap.ACCESS_COPY)
def ptr(ref):return P(C.addressof(C.c_char.from_buffer(stream,ref['offset'])))
def unwrap(x):
 if x is None:return 0
 if isinstance(x,dict):
  if 'handle' in x:return handles[x['handle']]
  if 'uniform' in x:
   key=x['program'],x['uniform']
   if key not in locs:locs[key]=getloc(handles[key[0]],key[1].encode())
   return locs[key]
 return x
links=0
for i,(name,*args) in enumerate(trace['commands']):
 a=[unwrap(x) for x in args]
 if name.startswith('create'):
  kind=name[6:];key=a.pop(0)
  if kind=='Shader':h=gf('CreateShader','u',U)(a[0])
  elif kind=='Program':h=gf('CreateProgram','',U)()
  else:v=U();generators[kind](1,C.byref(v));h=v.value
  handles[key]=h;continue
 if name=='shaderSource':
  p=S(a[1].encode());source(a[0],1,C.byref(p),None);continue
 if name in ['compileShader','linkProgram']:
  funcs[name](*a);typ='Shader' if name=='compileShader' else 'Program';ok=I()
  gf('Get'+typ+'iv','uup')(a[0],0x8b81 if typ=='Shader' else 0x8b82,C.byref(ok))
  if not ok.value:
   msg=C.create_string_buffer(8192);gf('Get'+typ+'InfoLog','uipp')(a[0],8192,None,msg);raise RuntimeError((name,msg.value))
  if typ=='Program':links+=1
  continue
 if name=='bufferData':target,ref,usage=a;a=[target,ref['n'],ptr(ref),usage]
 if name=='bufferSubData':target,offset,ref=a;a=[target,offset,ref['n'],ptr(ref)]
 if name=='texImage2D':
  if len(a)==6:
   target,level,internal,fmt,typ,ref=a
   img=np.ascontiguousarray(np.array(Image.open(Path('dist/assets')/ref['asset']).convert('RGBA')))
   a=[target,level,internal,img.shape[1],img.shape[0],0,fmt,typ,img.ctypes.data]
  elif isinstance(a[-1],dict):a[-1]=ptr(a[-1])
 if name=='drawBuffers':
  values=np.asarray(a[0],'<u4');a=[len(values),values.ctypes.data]
 funcs[name](*a)
 if name=='framebufferTexture2D':assert gf('CheckFramebufferStatus','u',U)(0x8d40) in (0x8cd5,0x8cdb,0x8cdc)
 err=geterr();assert not err,(name,i,hex(err))
# The public context requests premultipliedAlpha. Convert readback to straight
# alpha for PNG/WebP so the exact browser composition survives on any page.
pixels=np.empty((H,W,4),'u1');gf('ReadPixels','iiiiuup')(0,0,W,H,0x1908,0x1401,pixels.ctypes.data);assert not geterr()
p=pixels[::-1].copy();rgb=p[:,:,:3].astype(np.float32);alpha=p[:,:,3:4].astype(np.float32)
p[:,:,:3]=np.clip(np.round(rgb*255/np.maximum(alpha,1)),0,255).astype(np.uint8)
Image.fromarray(p).save(base+'.png')
opaque=p[:,:,3]>245
assert np.count_nonzero(opaque)>W*H*.12
yy,xx=np.where(opaque);assert xx.min()>2 and yy.min()>2 and xx.max()<W-3 and yy.max()<H-3,'Car silhouette crops outside the frame'
assert np.count_nonzero(p[opaque,:3].max(axis=1)>=253)<opaque.sum()*.001,'Paint highlight clipping regression'
print(trace['id'],links,'native linked programs,',len(trace['commands']),'commands; actual RGBA render',W,H,flush=True)

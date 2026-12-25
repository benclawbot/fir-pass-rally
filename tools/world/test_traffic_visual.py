"""Native GLES3 review fixture. Draw the actual production NPC shader and
binary mesh at 14m, 35m, and 80m (real far LOD) in exactly the same camera/lighting. No browser
or mock geometry; flat backdrop intentionally isolates silhouette/materials."""
from pathlib import Path
import ctypes as C,re,math,json,gzip,struct,sys,subprocess
import numpy as np
from PIL import Image
ROOT=Path(__file__).resolve().parents[2]
exec((ROOT/'tools/verify_shaders.py').read_text().split('dist=Path')[0])
def gl(name,rest,args,*v):return sig(G,'gl'+name,rest,args)(*v)
def test(variant='v62'):
 def old(path):return subprocess.check_output(['git','show','9365ae9:'+str(path)],cwd=ROOT)
 source=(ROOT/'tools/world/traffic-render.js').read_text() if variant=='v62' else old('tools/world/traffic-render.js').decode()
 prog=gl('CreateProgram',U,[])
 for var,typ in [('vs',0x8b31),('fs',0x8b30)]:
  src=re.search(r'\b'+var+r'=`(#version 300 es[^`]+)`',source).group(1).replace("${'HDR_REPLACE'}",'rgb=pow(max(rgb,vec3(0)),vec3(1./2.2));')
  sh=gl('CreateShader',U,[U],typ);ptr=C.c_char_p(src.encode());gl('ShaderSource',None,[U,I,C.POINTER(C.c_char_p),C.POINTER(I)],sh,1,C.byref(ptr),None);gl('CompileShader',None,[U],sh)
  ok=I();gl('GetShaderiv',None,[U,U,C.POINTER(I)],sh,0x8b81,C.byref(ok));assert ok.value,var
  gl('AttachShader',None,[U,U],prog,sh)
 gl('LinkProgram',None,[U],prog);ok=I();gl('GetProgramiv',None,[U,U,C.POINTER(I)],prog,0x8b82,C.byref(ok));assert ok.value
 def un(name,n,*values):gl('Uniform'+str(n)+'f',None,[I]+[C.c_float]*n,gl('GetUniformLocation',I,[U,C.c_char_p],prog,name.encode()),*values)
 def one(fname):
  v=U();gl(fname,None,[I,C.POINTER(U)],1,C.byref(v));return v.value
 W,H=640,300;fbo=one('GenFramebuffers');gl('BindFramebuffer',None,[U,U],0x8d40,fbo)
 tex=one('GenTextures');gl('BindTexture',None,[U,U],0xde1,tex);gl('TexImage2D',None,[U,I,I,I,I,I,U,U,P],0xde1,0,0x8058,W,H,0,0x1908,0x1401,None)
 gl('FramebufferTexture2D',None,[U,U,U,U,I],0x8d40,0x8ce0,0xde1,tex,0)
 rb=one('GenRenderbuffers');gl('BindRenderbuffer',None,[U,U],0x8d41,rb);gl('RenderbufferStorage',None,[U,U,I,I],0x8d41,0x81a6,W,H);gl('FramebufferRenderbuffer',None,[U,U,U,U],0x8d40,0x8d00,0x8d41,rb)
 assert gl('CheckFramebufferStatus',U,[U],0x8d40)==0x8cd5
 gl('Viewport',None,[I,I,I,I],0,0,W,H);gl('Enable',None,[U],0xb71);gl('UseProgram',None,[U],prog)
 def normalize(v):return v/np.linalg.norm(v)
 def vp(eye,aim):
  f=normalize(aim-eye);r=normalize(np.cross(f,[0,0,1]));u=np.cross(r,f);view=np.eye(4);view[:3,:3]=[r,u,-f];view[:3,3]=-view[:3,:3]@eye
  f=1/math.tan(math.radians(42)/2);p=np.zeros((4,4));p[0,0]=f/(W/H);p[1,1]=f;p[2,2]=-(200+.1)/(200-.1);p[2,3]=-2*200*.1/(200-.1);p[3,2]=-1
  return (p@view).T.astype(np.float32).copy()
 tile=Image.new('RGB',(W*3,H*2))
 dist=ROOT/'dist/assets'
 for row,k in enumerate(['bmw','ferrari']):
  path=Path('dist/assets/world-traffic')/f'{k}.json'
  meta=json.loads((ROOT/path).read_text() if variant=='v62' else old(path).decode())
  def bind_model(m):
   raw=(dist/m['file']).read_bytes() if variant=='v62' else old(Path('dist/assets')/m['file'])
   b=gzip.decompress(raw);_,nv,ni,ns,stride=struct.unpack_from('<8s4I',b)
   vao=one('GenVertexArrays');gl('BindVertexArray',None,[U],vao)
   for target,buf in [(0x8892,b[24:24+nv*stride]),(0x8893,b[24+nv*stride:])]:
    bo=one('GenBuffers');gl('BindBuffer',None,[U,U],target,bo);p=C.create_string_buffer(buf);gl('BufferData',None,[U,C.c_size_t,P,U],target,len(buf),p,0x88e4)
   for i,size,type_,offset in [(0,3,0x1406,0),(1,4,0x1402,12),(2,4,0x1401,20)]:gl('EnableVertexAttribArray',None,[U],i);gl('VertexAttribPointer',None,[U,I,U,C.c_ubyte,I,P],i,size,type_,i!=0,stride,offset)
   return ni
  for c,distance in enumerate([14,35,80]):
   m=meta['npcFar'] if variant=='v62' and distance>68 and 'npcFar' in meta else meta.get('npc',meta);ni=bind_model(m)
   gl('ClearColor',None,[C.c_float]*4,.43,.47,.48,1);gl('Clear',None,[U],0x4100)
   eye=np.array([distance*.58,-distance*.815,2.1 if k!='bus' else 3.4]);mvp=vp(eye,np.array([0,0,meta['height']*.45]));loc=gl('GetUniformLocation',I,[U,C.c_char_p],prog,b'vp')
   gl('UniformMatrix4fv',None,[I,I,C.c_ubyte,P],loc,1,0,mvp.ctypes.data)
   un('pose',4,0,0,0,0);un('hubs',4,meta['track'],meta['half'],meta['radius'],0);un('motion',3,0,0,0);un('eye',3,*eye);un('sun',3,-.5,.45,.74);un('ambient',3,.43,.49,.55);un('key',3,1.04,.96,.86);un('air',3,.59,.68,.77);un('weather',4,0,0,0,0);un('paintTint',3,*((.20,.40,.69),(.69,.72,.75),(.52,.12,.15))[c] if k=='bmw' else ((.78,.035,.04),(.88,.65,.08),(.18,.30,.53))[c])
   gl('DrawElements',None,[U,I,U,P],4,ni,0x1405,None)
   buf=np.empty((H,W,4),np.uint8);gl('ReadPixels',None,[I,I,I,I,U,U,P],0,0,W,H,0x1908,0x1401,buf.ctypes.data)
   assert gl('GetError',U,[])==0
   tile.paste(Image.fromarray(buf[::-1,:,:3].copy()),(c*W,row*H))
 tile.save('/tmp/traffic-'+variant+'-npc.jpg',quality=92)
test(sys.argv[1] if len(sys.argv)>1 else 'v62')

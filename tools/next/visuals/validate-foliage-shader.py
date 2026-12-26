#!/usr/bin/env python3
"""Tiny GLES mask test of the two exact patched discard blocks, not gameplay/FPS."""
import ctypes as C, ctypes.util, os
from pathlib import Path
import numpy as np
os.environ.setdefault('EGL_PLATFORM','surfaceless')
os.environ.setdefault('MESA_SHADER_CACHE_DISABLE','true')
os.environ.setdefault('LP_NUM_THREADS','1')
egl=C.CDLL(ctypes.util.find_library('EGL'));gl=C.CDLL(ctypes.util.find_library('GLESv2'))
I=C.c_int;U=C.c_uint;P=C.c_void_p;F=C.c_float;S=C.c_char_p
types={'i':I,'u':U,'p':P,'f':F,'s':S}
def sig(lib,name,ret,t):
 fn=getattr(lib,name);fn.restype=ret;fn.argtypes=[types[c] for c in t];return fn
def eg(n,r,t):return sig(egl,'egl'+n,r,t)
def gf(n,t,r=None):return sig(gl,'gl'+n,r,t)
ints=lambda xs:(I*len(xs))(*xs)
display=eg('GetPlatformDisplay',P,'upp')(0x31DD,None,None)
assert display and eg('Initialize',I,'ppp')(display,None,None) and eg('BindAPI',I,'u')(0x30a0)
cfg=P();count=I()
assert eg('ChooseConfig',I,'pppip')(display,ints([0x3033,1,0x3040,64,0x3024,8,0x3023,8,0x3022,8,0x3038]),C.byref(cfg),1,C.byref(count)) and count.value
W,H=32,32
surf=eg('CreatePbufferSurface',P,'ppp')(display,cfg,ints([0x3057,W,0x3056,H,0x3038]))
context=eg('CreateContext',P,'pppp')(display,cfg,None,ints([0x3098,3,0x3038]))
assert context and eg('MakeCurrent',I,'pppp')(display,surf,surf,context)
print('Renderer:',gf('GetString','u',S)(0x1f01).decode())
def shader(kind,s):
 h=gf('CreateShader','u',U)(kind);rv=S(s.encode())
 gf('ShaderSource','uipp')(h,1,C.byref(rv),None);gf('CompileShader','u')(h)
 ok=I();gf('GetShaderiv','uup')(h,0x8b81,C.byref(ok))
 if not ok.value:
  log=C.create_string_buffer(4096);gf('GetShaderInfoLog','uipp')(h,4096,None,log);raise RuntimeError(log.value.decode())
 return h
vertex=shader(0x8b31,'#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}')
src=(Path(__file__).parent/'snapshot/dist/rally.js').read_text()
def program(alpha):
 a=src.index('if('+alpha+'<.9999){')
 b=src.index('discard;',a)+len('discard;')
 code=src[a:b]+'}'
 fragment=shader(0x8b30,'#version 300 es\nprecision highp float;uniform float '+alpha+';out vec4 pixel;void main(){'+code+'pixel=vec4(1.);}')
 p=gf('CreateProgram','',U)()
 for sh in [vertex,fragment]:gf('AttachShader','uu')(p,sh)
 gf('LinkProgram','u')(p);ok=I();gf('GetProgramiv','uup')(p,0x8b82,C.byref(ok));assert ok.value
 return p,gf('GetUniformLocation','us',I)(p,alpha.encode())
programs=[program('coverAlpha'),program('ecoCoverage')]
vao=U();gf('GenVertexArrays','ip')(1,C.byref(vao));gf('BindVertexArray','u')(vao)
gf('Viewport','iiii')(0,0,W,H)
y,x=np.indices((H,W),dtype=np.int32)
phase=((((x>>2)*13)^((y>>2)*7))*17>>3)&15
rank=(4*(2*((x^y)&1)+(y&1))+2*(((x^y)>>1)&1)+((y>>1)&1))^phase
threshold=(rank+.5)/16
def draw(i,alpha):
 p,u=programs[i];gf('UseProgram','u')(p);gf('Uniform1f','if')(u,alpha)
 gf('ClearColor','ffff')(0,0,0,0);gf('Clear','u')(0x4000);gf('DrawArrays','uii')(4,0,3)
 buf=(C.c_ubyte*(W*H*4))()
 gf('ReadPixels','iiiiuup')(0,0,W,H,0x1908,0x1401,buf)
 assert gf('GetError','',U)()==0
 return np.ctypeslib.as_array(buf).reshape(H,W,4)[:,:,0].copy()>0
for f in np.linspace(0,1,65):
 card,mesh=draw(0,f),draw(1,1-f)
 assert np.array_equal(card,threshold<f),(f,'profile')
 assert np.array_equal(mesh,threshold>=f),(f,'mesh')
 assert np.all(card^mesh)
print('PASS 65 complementary transitions and 133,120 actual tiny-mask pixel comparisons; both exact integrated GLSL discard blocks compiled and rendered.')

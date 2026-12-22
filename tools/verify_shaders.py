"""Compile/link the exact production shaders with a headless native EGL ES3 context."""
from pathlib import Path
import ctypes as C,re
E=C.CDLL('libEGL.so.1');G=C.CDLL('libGLESv2.so.2')
def sig(lib,name,rest,args):f=getattr(lib,name);f.restype=rest;f.argtypes=args;return f
P=C.c_void_p;I=C.c_int;U=C.c_uint
d=sig(E,'eglGetPlatformDisplay',P,[U,P,P])(0x31DD,None,None)
a,b=I(),I();assert sig(E,'eglInitialize',U,[P,C.POINTER(I),C.POINTER(I)])(d,C.byref(a),C.byref(b))
assert sig(E,'eglBindAPI',U,[U])(0x30A0)
conf=P();num=I();assert sig(E,'eglChooseConfig',U,[P,C.POINTER(I),C.POINTER(P),I,C.POINTER(I)])(d,(I*5)(0x3040,0x40,0x3033,1,0x3038),C.byref(conf),1,C.byref(num)) and num.value
ctx=sig(E,'eglCreateContext',P,[P,P,P,C.POINTER(I)])(d,conf,None,(I*3)(0x3098,3,0x3038));assert ctx
assert sig(E,'eglMakeCurrent',U,[P,P,P,P])(d,None,None,ctx)
dist=Path(__file__).resolve().parents[1]/'dist'
html=(dist/'index.html').read_text();script=re.search(r'<script src="(rally-[a-f0-9]+\.js)"',html).group(1)
s=(dist/script).read_text()
def shader(var,typ):
 # Some adjacent template declarations share a comma rather than semicolon; no
 # internal backticks occur in any of these GLSL strings.
 find=re.search(r'(?:var |,)'+var+r'=`(#version 300 es[^`]+)`',s)
 assert find,var
 src=find.group(1)
 sh=sig(G,'glCreateShader',U,[U])(typ);ptr=C.c_char_p(src.encode())
 sig(G,'glShaderSource',None,[U,I,C.POINTER(C.c_char_p),C.POINTER(I)])(sh,1,C.byref(ptr),None)
 sig(G,'glCompileShader',None,[U])(sh);ok=I();sig(G,'glGetShaderiv',None,[U,U,C.POINTER(I)])(sh,0x8b81,C.byref(ok))
 msg=C.create_string_buffer(16384);sig(G,'glGetShaderInfoLog',None,[U,I,C.POINTER(I),C.c_char_p])(sh,len(msg),None,msg)
 assert ok.value,(var,msg.value.decode());return sh
def program(name,v,f):
 a=shader(v,0x8b31);b=shader(f,0x8b30)
 p=sig(G,'glCreateProgram',U,[])()
 for sh in (a,b):sig(G,'glAttachShader',None,[U,U])(p,sh)
 sig(G,'glLinkProgram',None,[U])(p)
 ok=I();sig(G,'glGetProgramiv',None,[U,U,C.POINTER(I)])(p,0x8b82,C.byref(ok))
 msg=C.create_string_buffer(16384);sig(G,'glGetProgramInfoLog',None,[U,I,C.POINTER(I),C.c_char_p])(p,len(msg),None,msg)
 assert ok.value,(name,msg.value.decode());print('linked:',name)
pairs=re.findall(r'h\("([^"]+)",(\w+),(\w+)\)',s)
assert len(pairs)>=9
for name,v,f in pairs:program(name,v,f)

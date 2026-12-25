"""Native EGL ES3 link check for exact dynamic traffic and ground-contact shaders."""
from pathlib import Path
import ctypes as C,re
root=Path(__file__).resolve().parents[2]
init=(root/'tools/verify_shaders.py').read_text().split('dist=Path')[0]
exec(init)
source=(root/'tools/world/traffic-render.js').read_text()
def compile(var,typ, hdr):
 src=re.search(r'\b'+var+r'=`(#version 300 es[^`]+)`',source).group(1).replace("${'HDR_REPLACE'}", '' if hdr else 'rgb=pow(max(rgb,vec3(0)),vec3(1./2.2));')
 sh=sig(G,'glCreateShader',U,[U])(typ);ptr=C.c_char_p(src.encode())
 sig(G,'glShaderSource',None,[U,I,C.POINTER(C.c_char_p),C.POINTER(I)])(sh,1,C.byref(ptr),None)
 sig(G,'glCompileShader',None,[U])(sh);ok=I();sig(G,'glGetShaderiv',None,[U,U,C.POINTER(I)])(sh,0x8b81,C.byref(ok))
 msg=C.create_string_buffer(16384);sig(G,'glGetShaderInfoLog',None,[U,I,C.POINTER(I),C.c_char_p])(sh,len(msg),None,msg)
 assert ok.value,(var,msg.value.decode());return sh
for pair,hdr in [(('vs','fs'),False),(('vs','fs'),True),(('shadowVS','shadowFS'),False)]:
 p=sig(G,'glCreateProgram',U,[])()
 for name,typ in zip(pair,(0x8b31,0x8b30)):sig(G,'glAttachShader',None,[U,U])(p,compile(name,typ,hdr))
 sig(G,'glLinkProgram',None,[U])(p);ok=I();sig(G,'glGetProgramiv',None,[U,U,C.POINTER(I)])(p,0x8b82,C.byref(ok))
 msg=C.create_string_buffer(16384);sig(G,'glGetProgramInfoLog',None,[U,I,C.POINTER(I),C.c_char_p])(p,len(msg),None,msg);assert ok.value,(pair,msg.value.decode());print('Linked',pair,'HDR',hdr)

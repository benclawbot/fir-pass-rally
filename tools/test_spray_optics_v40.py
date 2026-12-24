"""Run the actual production tyre shaders in a controlled Mesa/EGL optical bench.
A matched manufactured cloud is NOT an in-game screenshot. It isolates direction,
occlusion and light source position that would otherwise change with the camera.
Usage: LP_NUM_THREADS=2 python tools/test_spray_optics_v40.py [rally.js] [evidence_dir]
Requires the repository's native replay dependencies (numpy/Pillow, GLES3).
"""
import json, os, struct, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image

src=Path(sys.argv[1] if len(sys.argv)>1 else "dist/rally.js").resolve()
stages={"dust":"monte-lerno","snow":"vargasen","night":"turini-entrevaux","rain":"fir-pass"}
box=112
labels=["lit away","lit toward","shelter","lamp on","lamp away"]
def run(out):
 out.mkdir(parents=True,exist_ok=True)
 sources={}
 for key,stage in stages.items():
  cap=out/("source-"+key)
  subprocess.run(["node","tools/trace_stage.cjs","704",str(cap),str(src),stage],check=True,
    stdout=subprocess.DEVNULL,env={**os.environ,"RALLY_WIDTH":"160","RALLY_HEIGHT":"90","RALLY_SEAT":"chase"})
  shaders=[row[-1] for row in json.loads(cap.with_suffix(".json").read_text())["commands"] if row[0]=="shaderSource"]
  sources[key]=[next(s for s in shaders if t in s) for t in ("out vec3 lightField;","in vec3 lightField;")]
  cap.with_suffix(".json").unlink();cap.with_suffix(".bin").unlink()
 assert "vec3 headlamps" in sources["night"][0] and "localLight=headlamps(" in sources["night"][0]
 cmds=[]; buf=bytearray(); uid=0
 def cmd(op,*p):cmds.append([op,*p])
 def create(what,*args):
  nonlocal uid
  uid+=1;cmd("create"+what,uid,*args);return {"i":uid}
 def program(vs,fs):
  prog=create("Program")
  for stage,s in zip((0x8B31,0x8B30),(vs,fs)):
   sh=create("Shader",stage);cmd("shaderSource",sh,s);cmd("compileShader",sh);cmd("attachShader",prog,sh)
  cmd("linkProgram",prog);return prog
 def loc(p,s):return {"loc":p['i'],"s":s}
 def data(v):
  off=len(buf);raw=struct.pack("<"+"f"*len(v),*v);buf.extend(raw);return {"b":off,"n":len(raw)}
 def ident():return [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]
 # A 4x4 guarded depth map containing a real occluder at depth 0.125.
 tex=create("Texture");cmd("activeTexture",0x84C1);cmd("bindTexture",0x0DE1,tex)
 cmd("texImage2D",0x0DE1,0,0x81A6,4,4,0,0x1902,0x1405,None)
 for param,val in ((0x2800,0x2601),(0x2801,0x2601),(0x884C,0x884E),(0x884D,0x0203)):
  cmd("texParameteri",0x0DE1,param,val)
 fbo=create("Framebuffer");cmd("bindFramebuffer",0x8D40,fbo);cmd("framebufferTexture2D",0x8D40,0x8D00,0x0DE1,tex,0)
 cmd("drawBuffers",[0]);cmd("readBuffer",0);cmd("viewport",0,0,4,4);cmd("enable",0x0B71);cmd("clear",0x0100)
 sky=program("#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.,-.75,1.);}",
     "#version 300 es\nprecision highp float;out vec4 c;void main(){c=vec4(1.);}")
 cmd("useProgram",sky)
 vao=create("VertexArray");cmd("bindVertexArray",vao);cmd("drawArrays",5,0,4)
 cmd("bindFramebuffer",0x8D40,None);cmd("disable",0x0B71);cmd("clearColor",0,0,0,1);cmd("clear",0x4000)
 cmd("enable",0x0BE2);cmd("blendFunc",0x0302,0x0303)
 g=create("Texture");cmd("activeTexture",0x84C0);cmd("bindTexture",0x0DE1,g)
 cmd("texImage2D",0x0DE1,0,0x1908,0x1908,0x1401,{"image":"grit.jpg"})
 for p in (0x2800,0x2801):cmd("texParameteri",0x0DE1,p,0x2601)
 vbo=create("Buffer");cmd("bindBuffer",0x8892,vbo)
 for j in range(3):
  cmd("enableVertexAttribArray",j);cmd("vertexAttribPointer",j,4,0x1406,False,48,j*16);cmd("vertexAttribDivisor",j,1)
 for i,(key,(vs,fs)) in enumerate(sources.items()):
  pr=program(vs,fs);cmd("useProgram",pr)
  cmd("uniform1i",loc(pr,"grit"),0);cmd("uniform1i",loc(pr,"sunDepth"),1)
  pos=[0,0,.80,.84];ty={"dust":0,"snow":1,"night":1,"rain":2}[key]
  tint=([.77,.61,.42] if key=="dust" else [.70,.81,.87] if key=="rain" else [.92,.96,1.0])+[.8]
  cmd("bufferData",0x8892,data(pos+tint+[ty+.36,0,0,16*128+.9]),0x88E8)
  vp=ident();vp[10]=0;cmd("uniformMatrix4fv",loc(pr,"vp"),False,vp)
  cmd("uniformMatrix4fv",loc(pr,"worldFromView"),False,ident())
  cmd("uniform4f",loc(pr,"groundPlane"),0,0,0,0)
  cmd("uniform4f",loc(pr,"beamOrigin"),-.71,-7,.85,1)
  axis=(-.87,.04,.536) if key=="dust" else (-.88,.25,.41)
  for j,label in enumerate(labels):
   # Keep physical size, opacity, material + turbulence absolutely fixed.
   # sun coordinates 2.5 -> out of map (direct); 0.5 -> covered depth compare.
   sun=[0.]*16;sun[12]=0 if label=="shelter" else 4;sun[15]=1
   cmd("uniformMatrix4fv",loc(pr,"vSun"),False,sun)
   sig=-1 if label=="lit toward" else 1
   cam=[pos[t]+sig*axis[t]*30 for t in range(3)]
   cmd("uniform4f",loc(pr,"sprayEye"),*cam,1)
   cmd("uniform4f",loc(pr,"stageAim"),*( [0,1,0,1] if label=="lamp on" else [1,0,0,1] ))
   cmd("viewport",j*box,(len(stages)-1-i)*box,box,box);cmd("drawArraysInstanced",5,0,4,1)
 pref=out/"optics";pref.with_suffix(".bin").write_bytes(buf)
 pref.with_suffix(".json").write_text(json.dumps({"commands":cmds,"width":len(labels)*box,"height":len(stages)*box}))
 subprocess.run([sys.executable,"tools/replay_stage.py",str(pref),"normal"],check=True)
 arr=np.asarray(Image.open(str(pref)+"-normal-scene.png"),dtype=float)[:,:,:3]
 report={}
 for i,name in enumerate(stages):
  values=[arr[i*box:(i+1)*box,j*box:(j+1)*box].mean((0,1)) for j in range(len(labels))]
  report[name]={label:np.round(v,3).tolist() for label,v in zip(labels,values)}
  if name in ("dust","snow","rain"):
   front,back,shade=values[:3]
   assert back.mean()>1.12*front.mean(),(name,front,back)
   # Open skylight remains a large fraction of the high-albedo powder response.
   assert front.mean()>(1.07 if name=="snow" else 1.15)*shade.mean(),(name,front,shade)
   assert back.mean()>1.22*shade.mean(),(name,back,shade)
  if name=="snow":assert shade[2]>shade[0]*1.22,(name,shade)
  if name=="dust":assert back[0]>back[2]*1.32,(name,back)
  if name=="night":
   on,off=values[3:]
   assert on.mean()>10*max(.1,off.mean()) and on.mean()>8,(name,on,off)
 (out/"report.json").write_text(json.dumps(report,indent=2))
 print(json.dumps(report));print("PASS same physical particle: forward scatter, cast shadow, cool powder and vehicle-bound night beam")
if len(sys.argv)>2:run(Path(sys.argv[2]))
else:
 with tempfile.TemporaryDirectory() as tmp:run(Path(tmp))

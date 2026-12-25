"""Private close-only material atlas; one padded immutable texture, one
coherent per-draw near flag, one sample only on mapped original UV/optics.
No new draw, reflection pass, far texture lookup or geometry triangle."""
from pathlib import Path
import sys,json
p=Path(sys.argv[1]);s=p.read_text();manifest=json.loads(Path(__file__).with_name('atlas-manifest.json').read_text())
file=manifest['file'];sha=manifest['sha256']
A=s.index('globalThis.RallyWorldTrafficRender=');B=s.index('return {load,create};',A);pre=s[:A];frag=s[A:B];post=s[B:]
def rep(a,b):
 global frag
 assert frag.count(a)==1,(a,frag.count(a));frag=frag.replace(a,b)
rep('layout(location=2) in vec4 col;', 'layout(location=2) in vec4 col;layout(location=3) in vec2 tc;')
rep('out vec3 P,N,C,rest;flat out int part;out float ao;', 'out vec3 P,N,C,rest;flat out int part;out float ao;out vec2 detailUV;')
rep('C=col.rgb;ao=n.w;gl_Position=vp*vec4(P,1.);','C=col.rgb;ao=n.w;detailUV=tc;gl_Position=vp*vec4(P,1.);')
rep('in vec3 P,N,C,rest;flat in int part;in float ao;', 'in vec3 P,N,C,rest;flat in int part;in float ao;in vec2 detailUV;uniform sampler2D npcAtlas;uniform int npcAtlasNear;')
rep('bool painted=part==0,glass=part==2,metal=part==3||part==10,blackCoat=part==6,optic=part==8||part==9||part==11||part==13;', '''// Uniform near flag is zero for the entire far draw. No atlas lookup
 // on far or untextured faces. Source atlas stores premultiplied decals
 // and opaque lamp RGB + authentic source emitter coverage.
 bool hasDetail=npcAtlasNear!=0&&detailUV.x>.0001;vec4 detail=vec4(0.);
 if(npcAtlasNear!=0){vec2 ux=dFdx(detailUV),uy=dFdy(detailUV);if(hasDetail){detail=textureGrad(npcAtlas,detailUV,ux,uy);pigment=part==11?detail.rgb:pigment*(1.-detail.a)+detail.rgb;}}
 bool painted=part==0,glass=part==2,metal=part==3||part==10,blackCoat=part==6,optic=part==8||part==9||part==11||part==13;''')
rep('if(part==11&&ndv>.24)discard;','if(part==11&&!hasDetail&&ndv>.24)discard;')
rep('float rough=(painted||blackCoat)?mix(.175,.125,wet)+grit*.62:glass?.14:metal?(part==10?.18:.24):optic?.20:part==4?.84:.68;', '''float rough=(painted||blackCoat)?mix(.175,.125,wet)+grit*.62:glass?.14:metal?(part==10?.18:.24):optic?.20:part==4?.84:.68; if(hasDetail&&part==11)rough=.16;''')
rep('if(part==11){base=env*.04;coat*=.7;}', '''if(part==11){
  if(hasDetail){
   // Actual source shell's projected internal lamp pigments, no fake
   // screen-space headlight marks or another transparent geometry pass.
   base=color*(.74*fill+.88*sunKey)*(.84+.16*ao)*(1.-F);
   vec3 emit=rest.y>0.?vec3(.79,.83,.89)*(.23+weather.x*.88):vec3(.64,.011,.008)*(.16+.52*weather.x+1.54*weather.w);
   base+=clamp((detail.a-128./255.)*(255./127.),0.,1.)*emit;coat*=.58;
  }else{base=env*.04;coat*=.7;}
 }''')
rep("async function load(){const ids=Object.keys(RallyWorldTraffic.byType);return Object.fromEntries(await Promise.all(ids.map(async id=>{","async function load(){const ids=Object.keys(RallyWorldTraffic.byType);const data=Object.fromEntries(await Promise.all(ids.map(async id=>{")
rep("  })));}\n function create",f'''  }})));
  const ar=await fetch('assets/{file}');if(!ar.ok)throw Error('traffic optics atlas');
  const ab=await ar.arrayBuffer();
  if(globalThis.crypto?.subtle){{const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',ab)),v=>v.toString(16).padStart(2,'0')).join('');if(digest!=='{sha}')throw Error('traffic atlas integrity');}}
  const bitmap=await createImageBitmap(new Blob([ab],{{type:'image/png'}}),{{premultiplyAlpha:'none',colorSpaceConversion:'none'}});
  Object.defineProperty(data,'atlas',{{value:bitmap,enumerable:false}});return data;
 }}
 function create''')
rep("'npcProbeOrigin'].map", "'npcProbeOrigin','npcAtlas','npcAtlasNear'].map")
rep("  function upload(id,bytes,meta,expected){","""  // Use the otherwise unused 31st combined texture unit, only in World.
  // No change to the selected car's livery binding. WebGL2 guarantees
  // at least 32 combined units; legacy fixtures may omit the atlas.
  const withAtlas=!!data.atlas&&opts.atlasUnit>=0&&opts.atlasUnit<32;let atlasTexture=null;
  if(withAtlas){atlasTexture=gl.createTexture();gl.activeTexture(gl.TEXTURE0+opts.atlasUnit);gl.bindTexture(gl.TEXTURE_2D,atlasTexture);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,data.atlas);gl.generateMipmap(gl.TEXTURE_2D);data.atlas.close?.();
  }
  function upload(id,bytes,meta,expected){""")
rep("||stride!==24||nv!==expected.vertices", "||(stride!==24&&stride!==28)||nv!==expected.vertices")
rep("gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(bytes,24+nv*stride,n),gl.STATIC_DRAW);return {vao,count:n,meta};","""if(stride===28){gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.SHORT,true,stride,24);}
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(bytes,24+nv*stride,n),gl.STATIC_DRAW);return {vao,count:n,meta,textured:stride===28};""")
rep("gl.uniform4f(u.npcProbe,capture?.pixels||0,capture?.blend||0,opts.hdr?1:0,Math.min(1,w?.cover||0));","gl.uniform4f(u.npcProbe,capture?.pixels||0,capture?.blend||0,opts.hdr?1:0,Math.min(1,w?.cover||0));gl.uniform1i(u.npcAtlas,withAtlas?opts.atlasUnit:opts.probeUnit);")
rep("const m=pair.far&&d2>limit*limit?pair.far:pair.near;","const m=pair.far&&d2>limit*limit?pair.far:pair.near;gl.uniform1i(u.npcAtlasNear,withAtlas&&m.textured?1:0);")
s=pre+frag+post
# Only bundled Hs renderer; source modular traffic above works independently.
if "function Hs(r,e)" in s:
 a='"sceneDepth","livery"],h=(x,L,E)=>';b='"sceneDepth","livery",...(worldMode?["npcAtlas"]:[])],h=(x,L,E)=>'
 assert s.count(a)==1;s=s.replace(a,b)
 a='shadowUnit:c.indexOf("sunDepth"),probeUnit:c.indexOf("probe")}):null;';b='shadowUnit:c.indexOf("sunDepth"),probeUnit:c.indexOf("probe"),atlasUnit:c.indexOf("npcAtlas")}):null;'
 assert s.count(a)==1;s=s.replace(a,b)
p.write_text(s)

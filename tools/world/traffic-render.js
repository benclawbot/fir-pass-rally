/* NPC mesh GPU renderer: one immutable indexed VAO per model with rigid wheel pivots. */
globalThis.RallyWorldTrafficRender=(()=>{
 const vs=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 p;layout(location=1) in vec4 n;layout(location=2) in vec4 col;layout(location=3) in vec2 tc;
 uniform mat4 vp;uniform vec4 pose;uniform vec4 hubs;uniform vec3 motion;
 out vec3 P,N,C,rest;flat out int part;out float ao;out vec2 detailUV;
 vec3 rotZ(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(c*v.x-s*v.y,s*v.x+c*v.y,v.z);}
 void main(){int code=int(col.a*255.+.5),joint=code/32;part=code%32;vec3 v=p,nn=n.xyz;
 if(joint>0){vec3 pivot=vec3((joint%2==1?-1.:1.)*hubs.x,(joint<3?-1.:1.)*hubs.y,hubs.z);v-=pivot;
 float c=cos(motion.x),s=sin(motion.x);v.yz=mat2(c,s,-s,c)*v.yz;nn.yz=mat2(c,s,-s,c)*nn.yz;
 if(joint>2){v=rotZ(v,motion.y);nn=rotZ(nn,motion.y);}v+=pivot;}
 rest=p;float cp=cos(motion.z),sp=sin(motion.z);v.yz=mat2(cp,sp,-sp,cp)*v.yz;nn.yz=mat2(cp,sp,-sp,cp)*nn.yz;
 P=rotZ(v,-pose.w)+pose.xyz;N=rotZ(nn,-pose.w);C=col.rgb;ao=n.w;detailUV=tc;gl_Position=vp*vec4(P,1.);}
 `;
 const fs=`#version 300 es
 precision highp float;
 in vec3 P,N,C,rest;flat in int part;in float ao;in vec2 detailUV;uniform sampler2D npcAtlas;uniform int npcAtlasNear;uniform vec3 eye,sun,ambient,key,air,paintTint;uniform vec4 weather;
 // Reuse the stage's actual triple-buffered six-face sky/terrain/trees; no new capture.
 uniform sampler2D npcLive,npcPrevious;
 uniform highp sampler2DShadow npcSun;uniform mat4 npcSunVP;
 uniform vec4 npcProbe,npcFinish; // face pixels, blend, HDR, rain/cloud shadow radius; wet, dust, snow, daylight
 uniform vec3 npcProbeOrigin;
 out vec4 outColor;
 vec2 atlas(vec3 d,float lod){
  vec3 a=abs(d);float f,m;vec2 p;
  if(a.z>max(a.x,a.y)){m=a.z;if(d.z>0.){f=4.;p=vec2(d.x,-d.y);}else{f=5.;p=d.xy;}}
  else if(a.x>a.y){m=a.x;if(d.x>0.){f=1.;p=vec2(-d.y,d.z);}else{f=3.;p=vec2(d.y,d.z);}}
  else {m=a.y;f=d.y>0.?0.:2.;p=vec2(d.x,d.z);}
  float pad=(.5*exp2(ceil(lod))+.5)/max(npcProbe.x,32.);
  vec2 q=clamp(.5+.471698*p/max(.00001,m),vec2(pad),vec2(1.-pad));
  return vec2((f+q.x)/6.,q.y);
 }
 vec3 environment(vec3 dir,float rough,vec3 fallback){
  if(npcProbe.x<1.)return fallback;
  float px=max(length(dFdx(dir)),length(dFdy(dir)))*npcProbe.x*.28;
  float lod=clamp(max(.45+rough*2.6,log2(max(1.,px))),.45,4.);
  vec2 q=atlas(dir,lod);
  vec3 scene=mix(textureLod(npcPrevious,q,lod).rgb,textureLod(npcLive,q,lod).rgb,npcProbe.y);
  if(npcProbe.z<.5)scene=pow(max(scene,vec3(0.)),vec3(2.2));
  // The capture is centered on the player, not on the NPC. Near lane mates
  // share the treeline; fade to broad low-frequency environment for far traffic.
  float validity=1.-smoothstep(24.,95.,length(P-npcProbeOrigin));
  return mix(fallback,scene,validity);
 }
 float directVisible(vec3 n){
  if(npcProbe.x<1.)return 1.;
  vec3 q=(npcSunVP*vec4(P+n*.048,1.)).xyz*.5+.5;
  float edge=max(max(abs(q.x-.5),abs(q.y-.5)),abs(q.z-.5));
  if(edge>.487)return 1.;
  float nd=abs(dot(n,sun));
  q.z-=min(.0026,.00048+.0005*(1.-nd)/max(.2,nd));
  vec2 o=vec2(.87+2.10*npcProbe.w)/vec2(textureSize(npcSun,0));
  float light=.25*(texture(npcSun,q+vec3(o*vec2(-.79,.26),0.))+
                   texture(npcSun,q+vec3(o*vec2(.26,.79),0.))+
                   texture(npcSun,q+vec3(o*vec2(-.26,-.79),0.))+
                   texture(npcSun,q+vec3(o*vec2(.79,-.26),0.)));
  return mix(light,1.,smoothstep(.42,.487,edge));
 }
 float specular(float nv,float nl,float nh,float vh,float rough,float f0){
  float a=rough*rough,a2=a*a,t=nh*nh*(a2-1.)+1.;
  float k=(rough+1.)*(rough+1.)*.125;
  float D=a2/(3.141593*t*t),F=f0+(1.-f0)*pow(1.-vh,5.);
  return D*F*.25/(max(.06,nv*(1.-k)+k)*max(.06,nl*(1.-k)+k));
 }

 void main(){vec3 v=normalize(eye-P),n=dot(N,N)>1e-14?normalize(N):v;if(dot(n,v)<0.)n=-n;
 vec3 hs=sun+v,h=dot(hs,hs)>1e-12?normalize(hs):n;
 float ndl=clamp(dot(sun,n),0.,1.),ndv=clamp(dot(n,v),0.,1.),spec=clamp(dot(n,h),0.,1.);
 vec3 pigment=C;
 // Only the actual painted body material is recoloured, preserving original
 // lamps, trim, windows, wheels and fixed surface detail.
 if(part==0&&dot(paintTint,vec3(1.))>.001){
   float lightness=clamp(dot(C,vec3(.213,.715,.072))/.40,.92,1.13);
   pigment=clamp(paintTint*lightness,vec3(.015),vec3(.95));
 }
 // Uniform near flag is zero for the entire far draw. No atlas lookup
 // on far or untextured faces. Source atlas stores premultiplied decals
 // and opaque lamp RGB + authentic source emitter coverage.
 bool hasDetail=npcAtlasNear!=0&&detailUV.x>.0001;vec4 detail=vec4(0.);
 if(npcAtlasNear!=0){vec2 ux=dFdx(detailUV),uy=dFdy(detailUV);if(hasDetail){detail=textureGrad(npcAtlas,detailUV,ux,uy);pigment=part==11?detail.rgb:pigment*(1.-detail.a)+detail.rgb;}}
 bool painted=part==0,glass=part==2,metal=part==3||part==10,blackCoat=part==6,optic=part==8||part==9||part==11||part==13;
 // Original source optical cover: single-draw engine cannot correctly
 // composite clear refractive plastic. Reveal authored lamp assembly
 // head-on; retain thin grazing cover reflections and silhouette.
 if(part==11&&!hasDetail&&ndv>.24)discard;
 float low=1.-smoothstep(.27,1.02,rest.z);
 float wake=clamp(.28+.55*abs(rest.x)+.09*abs(rest.y),0.,1.);
 float grit=npcFinish.y*low*wake*(painted?.68:glass?.19:.30);
 float wet=npcFinish.x*(1.-grit)*(.49+.51*smoothstep(-.3,.7,n.z));
 vec3 soil=mix(vec3(.31,.255,.181),vec3(.68,.74,.78),npcFinish.z);
 vec3 color=pow(max(mix(pigment,soil,grit),vec3(.005)),vec3(2.2));
 vec3 dir=reflect(-v,n);float sky=smoothstep(-.22,.35,dir.z),g=pow(1.-ndv,5.);
 vec3 fallback=mix(ambient*.14,pow(air,vec3(2.2))*.88,sky);
 float rough=(painted||blackCoat)?mix(.175,.125,wet)+grit*.62:glass?.14:metal?(part==10?.18:.24):optic?.20:part==4?.84:.68; if(hasDetail&&part==11)rough=.16;
 float spread=min(.09,.16*(dot(dFdx(n),dFdx(n))+dot(dFdy(n),dFdy(n))));
 rough=clamp(sqrt(rough*rough+spread),.12,.91);
 vec3 env=(painted||glass||metal||blackCoat||optic)?environment(dir,rough,fallback):fallback;
 float vis=directVisible(n);vec3 sunKey=key*vis*ndl;
 vec3 fill=ambient*(.42+.45*(.5+.5*n.z))*(.82+.18*vis);
 float F=(painted||blackCoat)?min(.47,.041+.959*g):glass?min(.86,.042+.958*g):metal?(.38+.42*g):optic?min(.73,.052+.948*g):.018+.035*g;
 float mask=painted?1.-grit*.88:1.;F*=mask;
 float ground=mix(.73,1.,smoothstep(.045,.49,rest.z));
 vec3 base=color*(fill+sunKey*.98)*(1.-F)*ao*ground*(1.-(painted?.055:0.)*wet);
 if(metal)base*=.61;
 float vh=clamp(dot(v,h),.04,1.);
 float dielectric=specular(max(.04,ndv),ndl,spec,vh,clamp(max(.195,rough)+npcProbe.w*.085,.195,.91),.039);
 vec3 coat=env*F*(.72+.28*ao)+min(dielectric,1.75)*sunKey*((painted||blackCoat)?.78:glass?.65:metal?.60:optic?.49:.045)*mask;
 if(painted||blackCoat){ // Bound broad sky energy while retaining a finite bright glint.
  float yl=dot(env*F,vec3(.213,.715,.072)),budget=max(.080,dot(base,vec3(.213,.715,.072))*.98)*(.93+.92*g);
  coat-=env*F*max(0.,1.-budget/max(.0002,yl))*(.73+.27*ao);
 }
 if(glass){base=vec3(.0032)+env*(.14+.12*g);coat*=.74;}
 if(part==11){
  if(hasDetail){
   // Actual source shell's projected internal lamp pigments, no fake
   // screen-space headlight marks or another transparent geometry pass.
   base=color*(.74*fill+.88*sunKey)*(.84+.16*ao)*(1.-F);
   vec3 emit=rest.y>0.?vec3(.79,.83,.89)*(.23+weather.x*.88):vec3(.64,.011,.008)*(.16+.52*weather.x+1.54*weather.w);
   base+=clamp((detail.a-128./255.)*(255./127.),0.,1.)*emit;coat*=.58;
  }else{base=env*.04;coat*=.7;}
 }
 if(part==9)base+=vec3(.50,.012,.005)*(weather.w>.5?2.1:.20+weather.x*.62);
 if(part==8)base+=vec3(.78,.82,.86)*(.085+weather.x*.79);
 vec3 rgb=base+coat;float fog=1.-exp(-(0.0004+.009*weather.y)*length(P-eye));rgb=mix(rgb,pow(air,vec3(2.2)),fog);
 ${'HDR_REPLACE'}outColor=vec4(rgb,0.);}
 `;
 async function load(){const ids=Object.keys(RallyWorldTraffic.byType);const data=Object.fromEntries(await Promise.all(ids.map(async id=>{
   const res=await fetch('assets/world-traffic/'+id+'.json');if(!res.ok)throw Error('traffic manifest '+id);const meta=await res.json();
   async function pack(m){const packed=await fetch('assets/'+m.file);if(!packed.ok)throw Error('traffic model '+id);const raw=await packed.arrayBuffer();if(globalThis.crypto?.subtle){const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),v=>v.toString(16).padStart(2,'0')).join('');if(digest!==m.sha256)throw Error('traffic asset integrity '+id);}const blob=new Blob([raw]);return await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();}
   const [bytes,far]=await Promise.all([pack(meta.npc||meta),meta.npcFar?pack(meta.npcFar):null]);return [id,{meta,bytes,far}];
  })));
  const ar=await fetch('assets/world-traffic/npc-optics-atlas-710ecc26b373.png');if(!ar.ok)throw Error('traffic optics atlas');
  const ab=await ar.arrayBuffer();
  if(globalThis.crypto?.subtle){const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',ab)),v=>v.toString(16).padStart(2,'0')).join('');if(digest!=='710ecc26b3730bf5343d7a7b445588a58f57046e77e7aa9fad32c5a2ea673bb9')throw Error('traffic atlas integrity');}
  const bitmap=await createImageBitmap(new Blob([ab],{type:'image/png'}),{premultiplyAlpha:'none',colorSpaceConversion:'none'});
  Object.defineProperty(data,'atlas',{value:bitmap,enumerable:false});return data;
 }
 function create(gl,world,data,opts={}){
  const traffic=RallyWorldTraffic.active(world),models=new Map(),program=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs.replace('HDR_REPLACE',opts.hdr?'':'rgb=pow(max(rgb,vec3(0)),vec3(1./2.2));')]]){
   const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  const u=Object.fromEntries(['vp','pose','hubs','motion','eye','sun','ambient','key','air','paintTint','weather','npcLive','npcPrevious','npcSun','npcSunVP','npcProbe','npcFinish','npcProbeOrigin','npcAtlas','npcAtlasNear'].map(n=>[n,gl.getUniformLocation(program,n)]));
  // Use the otherwise unused 31st combined texture unit, only in World.
  // No change to the selected car's livery binding. WebGL2 guarantees
  // at least 32 combined units; legacy fixtures may omit the atlas.
  const withAtlas=!!data.atlas&&opts.atlasUnit>=0&&opts.atlasUnit<32;let atlasTexture=null;
  if(withAtlas){atlasTexture=gl.createTexture();gl.activeTexture(gl.TEXTURE0+opts.atlasUnit);gl.bindTexture(gl.TEXTURE_2D,atlasTexture);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,data.atlas);gl.generateMipmap(gl.TEXTURE_2D);data.atlas.close?.();
  }
  function upload(id,bytes,meta,expected){
   const v=new DataView(bytes),nv=v.getUint32(8,true),n=v.getUint32(12,true),stride=v.getUint32(20,true);
   if(String.fromCharCode(...new Uint8Array(bytes,0,8))!=='FIRCAR01'||(stride!==24&&stride!==28)||nv!==expected.vertices||n!==expected.triangles*3||bytes.byteLength!==24+nv*stride+n*4)throw Error('invalid traffic mesh '+id);
   const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(bytes,24,nv*stride),gl.STATIC_DRAW);
   for(const [i,size,type,offset] of [[0,3,gl.FLOAT,0],[1,4,gl.SHORT,12],[2,4,gl.UNSIGNED_BYTE,20]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,type,i!==0,stride,offset);}
   if(stride===28){gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.SHORT,true,stride,24);}
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(bytes,24+nv*stride,n),gl.STATIC_DRAW);return {vao,count:n,meta,textured:stride===28};
  }
  for(const [id,{meta,bytes,far}] of Object.entries(data)){
   // Previous trace fixtures supply only the close mesh; production always
   // supplies both verified LODs whenever the manifest names a far file.
   models.set(id,{near:upload(id,bytes,meta,meta.npc||meta),far:far?upload(id,far,meta,meta.npcFar):null});
  }
  gl.bindVertexArray(null);
  // One inexpensive soft ground contact per visible car, aligned to road
  // grade, with separate wheel patches; no added shadow-map pass.
  const sp=gl.createProgram();
  const shadowVS=`#version 300 es
  precision highp float;
  uniform mat4 vp;uniform vec4 pose;uniform vec4 extent;out vec2 uv;
  void main(){uv=vec2(float(gl_VertexID&1),float((gl_VertexID>>1)&1))*2.-1.;vec2 local=uv*extent.xy;float c=cos(pose.w),s=sin(pose.w);vec3 p=pose.xyz+vec3(c*local.x+s*local.y,-s*local.x+c*local.y,extent.z*local.y+.065);gl_Position=vp*vec4(p,1.);}`;
  const shadowFS=`#version 300 es
  precision highp float;in vec2 uv;out vec4 color;uniform vec4 extent;
  void main(){float body=exp(-pow(abs(uv.x)*2.1,4.)-pow(abs(uv.y)*1.45,4.)),w=exp(-pow((abs(uv.x)-.53)*9.,2.)-pow((abs(uv.y)-.58)*8.,2.));float a=(.42*body+.25*w)*(1.-smoothstep(.75,1.,max(abs(uv.x),abs(uv.y))));color=vec4(0.,0.,0.,a*extent.w);}`;
  for(const [kind,source] of [[gl.VERTEX_SHADER,shadowVS],[gl.FRAGMENT_SHADER,shadowFS]]){const shader=gl.createShader(kind);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));gl.attachShader(sp,shader);gl.deleteShader(shader);}
  gl.linkProgram(sp);if(!gl.getProgramParameter(sp,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(sp));
  const su={vp:gl.getUniformLocation(sp,'vp'),pose:gl.getUniformLocation(sp,'pose'),extent:gl.getUniformLocation(sp,'extent')};
  let capture=null;
  function setProbe(live,previous,blend,pixels,origin,shadow,shadowVP){capture={live,previous,blend,pixels,origin,shadow,shadowVP};}
  function draw(frame,vp,pass){
   if(pass!==0)return;
   const eye=frame.eye||[0,0,0],w=frame.weather||frame.worldWeather||null,cars=traffic.visible(eye[0],eye[1],opts.small?180:280,opts.small?6:12);
   if(!cars.length)return;
   gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
   gl.useProgram(sp);gl.bindVertexArray(null);gl.enable(gl.BLEND);gl.blendFunc(gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniformMatrix4fv(su.vp,false,vp);
   for(const c of cars){gl.uniform4f(su.pose,c.x,c.z,world.terrainHeight(c.x,c.z),c.heading);gl.uniform4f(su.extent,c.width*.88,c.length*.64,Math.tan(c.pitch),w?(.50+.50*w.daylight):1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
   gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(program);gl.depthMask(true);gl.disable(gl.BLEND);gl.uniformMatrix4fv(u.vp,false,vp);
   gl.uniform3fv(u.eye,eye.slice(0,3));gl.uniform3fv(u.sun,w?.lightDir||[-.5,.45,.74]);gl.uniform3fv(u.ambient,w?.ambient||[.43,.49,.55]);gl.uniform3fv(u.key,w?.key||[1.04,.96,.86]);gl.uniform3fv(u.air,w?.air||[.59,.68,.77]);
   if(capture){gl.uniform1i(u.npcLive,capture.live);gl.uniform1i(u.npcPrevious,capture.previous);gl.uniform1i(u.npcSun,capture.shadow);gl.uniform3fv(u.npcProbeOrigin,capture.origin);gl.uniformMatrix4fv(u.npcSunVP,false,capture.shadowVP);}
   else {gl.uniform1i(u.npcSun,opts.shadowUnit);gl.uniform1i(u.npcLive,opts.probeUnit);gl.uniform1i(u.npcPrevious,opts.probeUnit);}
   gl.uniform4f(u.npcProbe,capture?.pixels||0,capture?.blend||0,opts.hdr?1:0,Math.min(1,w?.cover||0));gl.uniform1i(u.npcAtlas,withAtlas?opts.atlasUnit:opts.probeUnit);
   for(const c of cars){
    const surface=c.edge.surface,loose=surface==='sand'?.37:surface==='gravel'||surface==='dirt'?.25:surface==='snow'?.23:.035;
    const cover=Math.max(w?.snowCover||0,surface==='snow'?.75:0);
    gl.uniform4f(u.npcFinish,Math.min(1,Math.max(w?.wetness||0,(w?.rain||0)*.85)),Math.min(.48,loose*(.73+.27*Math.min(1,c.speed/15))+.2*(w?.extreme?.sandstorm?.local||0)),cover,w?.daylight??1);
    const pair=models.get(c.kind);if(!pair)continue;const d2=(c.x-eye[0])**2+(c.z-eye[1])**2,limit=opts.small?55:68;const m=pair.far&&d2>limit*limit?pair.far:pair.near;gl.uniform1i(u.npcAtlasNear,withAtlas&&m.textured?1:0);
    gl.uniform4f(u.pose,c.x,c.z,world.terrainHeight(c.x,c.z)+.035,c.heading);gl.uniform4f(u.hubs,m.meta.track,m.meta.half,m.meta.radius,0);gl.uniform3f(u.motion,c.roll%(2*Math.PI),-c.turn,c.pitch);
    gl.uniform3fv(u.paintTint,c.tint||RallyWorldTraffic.paintFor(c.kind,c.id));gl.uniform4f(u.weather,w?.lamps||0,w?.fog||0,w?.rain||0,c.brake?1:0);gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_INT,0);
   }
   gl.bindVertexArray(null);
  }
  return {draw,traffic,setProbe};
 }
 return {load,create};
})();

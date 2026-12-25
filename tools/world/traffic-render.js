/* NPC mesh GPU renderer: one immutable indexed VAO per model with rigid wheel pivots. */
globalThis.RallyWorldTrafficRender=(()=>{
 const vs=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 p;layout(location=1) in vec4 n;layout(location=2) in vec4 col;
 uniform mat4 vp;uniform vec4 pose;uniform vec4 hubs;uniform vec3 motion;
 out vec3 P,N,C;flat out int part;out float ao;
 vec3 rotZ(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(c*v.x-s*v.y,s*v.x+c*v.y,v.z);}
 void main(){int code=int(col.a*255.+.5),joint=code/32;part=code%32;vec3 v=p,nn=n.xyz;
 if(joint>0){vec3 pivot=vec3((joint%2==1?-1.:1.)*hubs.x,(joint<3?-1.:1.)*hubs.y,hubs.z);v-=pivot;
 float c=cos(motion.x),s=sin(motion.x);v.yz=mat2(c,s,-s,c)*v.yz;nn.yz=mat2(c,s,-s,c)*nn.yz;
 if(joint>2){v=rotZ(v,motion.y);nn=rotZ(nn,motion.y);}v+=pivot;}
 float cp=cos(motion.z),sp=sin(motion.z);v.yz=mat2(cp,sp,-sp,cp)*v.yz;nn.yz=mat2(cp,sp,-sp,cp)*nn.yz;
 P=rotZ(v,-pose.w)+pose.xyz;N=rotZ(nn,-pose.w);C=col.rgb;ao=n.w;gl_Position=vp*vec4(P,1.);}
 `;
 const fs=`#version 300 es
 precision highp float;
 in vec3 P,N,C;flat in int part;in float ao;uniform vec3 eye,sun,ambient,key,air,paintTint;uniform vec4 weather;
 out vec4 outColor;
 void main(){vec3 v=normalize(eye-P),n=normalize(N);if(dot(n,v)<0.)n=-n;
 float ndl=max(0.,dot(sun,n)),ndv=max(0.,dot(n,v)),spec=max(0.,dot(n,normalize(sun+v)));
 vec3 pigment=C;
 // Only the actual painted body material is recoloured, preserving original
 // lamps, trim, windows, wheels and fixed surface detail.
 if(part==0&&dot(paintTint,vec3(1.))>.001){
   float lightness=clamp(dot(C,vec3(.213,.715,.072))/.40,.74,1.22);
   pigment=clamp(paintTint*lightness,vec3(.015),vec3(.95));
 }
 vec3 color=pow(max(pigment,vec3(.005)),vec3(2.2));
 // Split painted pigment and dielectric clearcoat. A coherent sky/ground
 // gradient follows curved panels instead of a flat grey highlight.
 float skyFacing=.52+.48*n.z;vec3 base=color*(ambient*(.43+.57*skyFacing)+key*ndl*.82)*ao;
 vec3 r=reflect(-v,n);float sky=smoothstep(-.22,.35,r.z),fres=pow(1.-ndv,5.);
 bool painted=part==0,glass=part==2,metal=part==3;
 float exponent=glass?100.:metal?36.:painted?56.:12.;
 vec3 env=mix(ambient*.16,pow(air,vec3(2.2))*.92,sky);
 float reflectance=painted?(.035+.20*fres):glass?(.10+.54*fres):metal?(.24+.26*fres):(.018+.045*fres);
 vec3 coat=env*reflectance+(key*pow(spec,exponent))*(painted?.24:glass?.45:metal?.32:.025);
 if(glass)base=mix(base*.72,env*.10,.38);
 if(part==9)base+=vec3(.47,.008,.003)*(weather.w>.5?2.1:.38+weather.x*.72);
 if(part==8)base+=vec3(.8,.88,1.)*weather.x*.49;
 vec3 rgb=base+coat;float fog=1.-exp(-(0.0004+.009*weather.y)*length(P-eye));rgb=mix(rgb,pow(air,vec3(2.2)),fog);
 ${'HDR_REPLACE'}outColor=vec4(rgb,1.);}
 `;
 async function load(){const ids=Object.keys(RallyWorldTraffic.byType);return Object.fromEntries(await Promise.all(ids.map(async id=>{
   const res=await fetch('assets/world-traffic/'+id+'.json');if(!res.ok)throw Error('traffic manifest '+id);const meta=await res.json();
   async function pack(m){const packed=await fetch('assets/'+m.file);if(!packed.ok)throw Error('traffic model '+id);const raw=await packed.arrayBuffer();if(globalThis.crypto?.subtle){const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),v=>v.toString(16).padStart(2,'0')).join('');if(digest!==m.sha256)throw Error('traffic asset integrity '+id);}const blob=new Blob([raw]);return await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();}
   const [bytes,far]=await Promise.all([pack(meta.npc||meta),meta.npcFar?pack(meta.npcFar):null]);return [id,{meta,bytes,far}];
  })));}
 function create(gl,world,data,opts={}){
  const traffic=RallyWorldTraffic.active(world),models=new Map(),program=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs.replace('HDR_REPLACE',opts.hdr?'':'rgb=pow(max(rgb,vec3(0)),vec3(1./2.2));')]]){
   const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  const u=Object.fromEntries(['vp','pose','hubs','motion','eye','sun','ambient','key','air','paintTint','weather'].map(n=>[n,gl.getUniformLocation(program,n)]));
  function upload(id,bytes,meta,expected){
   const v=new DataView(bytes),nv=v.getUint32(8,true),n=v.getUint32(12,true),stride=v.getUint32(20,true);
   if(String.fromCharCode(...new Uint8Array(bytes,0,8))!=='FIRCAR01'||stride!==24||nv!==expected.vertices||n!==expected.triangles*3||bytes.byteLength!==24+nv*stride+n*4)throw Error('invalid traffic mesh '+id);
   const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(bytes,24,nv*stride),gl.STATIC_DRAW);
   for(const [i,size,type,offset] of [[0,3,gl.FLOAT,0],[1,4,gl.SHORT,12],[2,4,gl.UNSIGNED_BYTE,20]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,type,i!==0,stride,offset);}
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(bytes,24+nv*stride,n),gl.STATIC_DRAW);return {vao,count:n,meta};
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
  function draw(frame,vp,pass){
   if(pass!==0)return;
   const eye=frame.eye||[0,0,0],w=frame.weather||frame.worldWeather||null,cars=traffic.visible(eye[0],eye[1],opts.small?180:280,opts.small?6:12);
   if(!cars.length)return;
   gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
   gl.useProgram(sp);gl.bindVertexArray(null);gl.enable(gl.BLEND);gl.blendFunc(gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniformMatrix4fv(su.vp,false,vp);
   for(const c of cars){gl.uniform4f(su.pose,c.x,c.z,world.terrainHeight(c.x,c.z),c.heading);gl.uniform4f(su.extent,c.width*.88,c.length*.64,Math.tan(c.pitch),w?(.50+.50*w.daylight):1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
   gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(program);gl.depthMask(true);gl.disable(gl.BLEND);gl.uniformMatrix4fv(u.vp,false,vp);
   gl.uniform3fv(u.eye,eye.slice(0,3));gl.uniform3fv(u.sun,w?.lightDir||[-.5,.45,.74]);gl.uniform3fv(u.ambient,w?.ambient||[.43,.49,.55]);gl.uniform3fv(u.key,w?.key||[1.04,.96,.86]);gl.uniform3fv(u.air,w?.air||[.59,.68,.77]);
   for(const c of cars){
    const pair=models.get(c.kind);if(!pair)continue;const d2=(c.x-eye[0])**2+(c.z-eye[1])**2,limit=opts.small?55:68;const m=pair.far&&d2>limit*limit?pair.far:pair.near;
    gl.uniform4f(u.pose,c.x,c.z,world.terrainHeight(c.x,c.z)+.035,c.heading);gl.uniform4f(u.hubs,m.meta.track,m.meta.half,m.meta.radius,0);gl.uniform3f(u.motion,c.roll%(2*Math.PI),-c.turn,c.pitch);
    gl.uniform3fv(u.paintTint,c.tint||RallyWorldTraffic.paintFor(c.kind,c.id));gl.uniform4f(u.weather,w?.lamps||0,w?.fog||0,w?.rain||0,c.brake?1:0);gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_INT,0);
   }
   gl.bindVertexArray(null);
  }
  return {draw,traffic};
 }
 return {load,create};
})();

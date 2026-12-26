/* RALLY_WORLD_AIR_V78: real world-space precipitation. Camera translation and
 * rotation are measured from two actual presented view projections, not a
 * guessed screen direction; no extra fullscreen pass, textures or GL uploads.
 */
function rallyWeatherWind(frame,out){
 const w=frame.weather,t=w?.elapsed??frame.t??0,extreme=w?.extreme?.wind,normal=w?.wind;
 out[0]=(Number(normal?.[0])||0)+(Number(extreme?.[0])||0)+.28+.32*Math.sin(t*.023);
 out[1]=(Number(normal?.[1])||0)+(Number(extreme?.[1])||0)-.18+.28*Math.cos(t*.017);
 return out;
}
function rallyAirWeather(gl,stage,small){
 const stats={draws:0,rain:0,snow:0,dust:0,instances:0,peak:0,uploadedBytes:0};
 const vs=`#version 300 es
 precision highp float;
 uniform mat4 vp,prevVP;
 uniform vec4 eyeTime,windOffset,airCounts,viewportTime;
 uniform vec2 ambientWind;
 out vec2 uv;
 flat out vec4 look;
 uint mixBits(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}
 float seed(uint n,uint k){return float(mixBits(n*747796405u+k*2891336453u)&0xffffffu)/16777216.;}
 vec2 pixels(vec4 p){return p.xy/max(.002,p.w)*viewportTime.xy*.5;}
 void main(){
  uint id=uint(gl_InstanceID);
  int kind=float(gl_InstanceID)<airCounts.x?0:(float(gl_InstanceID)<airCounts.x+airCounts.y?1:2);
  float a=seed(id,1u),b=seed(id,2u),c=seed(id,3u),d=seed(id,4u);
  // Two local volumes. Wrap occurs outside the visible near field, so a
  // passing vehicle actually crosses the particles instead of dragging them.
  float span=a<.47?19.:49.;
  float high=a<.47?7.5:17.;
  float terminal=kind==0?mix(7.3,9.2,d):kind==1?mix(.48,1.3,d):mix(.08,.34,d);
  float t=eyeTime.w;
  vec3 cell=vec3(b*span,c*span,d*high);
  if(kind>0){cell.xy+=vec2(sin(t*.80+idToFloat),cos(t*.67+d*25.))*(kind==1?.29:.16);}
  // Positions are independent of eye location inside the periodic world box.
  vec3 drift=vec3(windOffset.xy,-terminal*t);
  vec3 extent=vec3(span,span,high);
  vec3 volumeCenter=eyeTime.xyz+vec3(0.,0.,high*.17);
  vec3 pos=volumeCenter+mod(cell+drift-volumeCenter+extent*.5,extent)-extent*.5;
  vec3 relative=pos-eyeTime.xyz;
  float distance=length(relative);
  float volumeFade=smoothstep(1.2,2.3,distance)*(1.-smoothstep(span*.41,span*.52,length(relative.xy)));
  vec4 here=vp*vec4(pos,1.);
  vec3 v=vec3(ambientWind,-terminal);
  if(kind>0)v.xy+=vec2(.19*cos(t*.80+a*29.),-.17*sin(t*.67+d*25.));
  float dt=viewportTime.z;
  vec4 old=prevVP*vec4(pos-v*dt,1.);
  vec2 center=pixels(here);
  vec3 relativeVelocity=v-vec3(windOffset.zw,0.);
  // The translational airflow is physically projected at the current pose.
  // Blend the measured rotation only at the short effective shutter; a
  // sudden camera orbit must not smear all drops into horizontal noodles.
  vec2 physical=pixels(vp*vec4(pos-relativeVelocity*.031,1.))-center;
  vec2 measured=(pixels(old)-center)*(.031/max(dt,.006));
  vec2 residual=measured-physical;
  float limit=max(2.,length(physical)*1.1);
  if(length(residual)>limit)residual*=limit/length(residual);
  vec2 motion=physical+(old.w>=.10?residual*.26:vec2(0.));
  float travel=length(motion);
  vec2 axis=travel>.001?motion/travel:vec2(0.,1.);
  vec2 quad=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;
  float ambient=airCounts.w;
  float opacity;
  vec2 delta;
  if(kind==0){
   // Physical shutter trail. Width is subpixel-to-one pixel independent of
   // screen aspect; projected fall length increases naturally near the eye.
   float unit=clamp(viewportTime.y/720.,.72,1.35);
   float lengthPx=clamp(travel,5.0*unit,viewportTime.y*.105);
   float widthPx=max(.62,unit*mix(.53,1.02,d));
   delta=vec2(axis.y,-axis.x)*quad.x*widthPx+axis*(quad.y+.72)*lengthPx*.5;
   opacity=volumeFade*mix(.28,.59,c)*mix(.45,1.,ambient);
  }else{
   // Snow and airborne dust are gently drifting volumes, never long rain
   // needles. A flake gets modest depth-scaled diameter and soft irregular rim.
   float size=kind==1?clamp(viewportTime.y*(.024+.028*d)/max(1.7,here.w),.85,4.8):clamp(viewportTime.y*.037/max(2.5,here.w),.85,2.7);
   delta=quad*size;
   opacity=volumeFade*(kind==1?mix(.42,.81,c):mix(.12,.26,c))*mix(.48,1.,ambient);
  }
  if(here.w<.14||distance<1.1||volumeFade<.001){gl_Position=vec4(2.,2.,2.,1.);look=vec4(0.);uv=quad;return;}
  gl_Position=vec4(here.xy+delta*(2./viewportTime.xy)*here.w,here.z,here.w);
  uv=quad;look=vec4(float(kind),opacity,d,ambient);
 }`.replace('idToFloat','(a*31.+d*17.)');
 const fs=`#version 300 es
 precision highp float;in vec2 uv;flat in vec4 look;out vec4 pixel;
 void main(){
  float k=look.x,a;
  vec3 c;
  if(k<.5){
   float profile=1.-smoothstep(.08,1.,abs(uv.x));
   float tip=smoothstep(-1.,-.48,uv.y)*(1.-smoothstep(.44,1.,uv.y));
   a=look.y*profile*tip;c=vec3(.68,.76,.84)*(.62+.38*look.w);
  }else if(k<1.5){
   float petal=.07*sin(atan(uv.y,uv.x)*5.+look.z*17.);
   float r=length(uv);
   a=look.y*(1.-smoothstep(.12,.98,r+petal));
   c=vec3(.88,.93,.97)*(.64+.36*look.w);
  }else{
   a=look.y*(1.-smoothstep(.05,1.,length(uv)));
   c=vec3(.69,.52,.34)*(.48+.52*look.w);
  }
  if(a<.008)discard;pixel=vec4(c,a);
 }`;
 let program=null,vao=null,ready=false,last=-Infinity,windX=0,windY=0;
 const wind=new Float64Array(2),prev=new Float32Array(16),prevEye=new Float64Array(2),uniforms={};
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 function shader(k,s){const a=gl.createShader(k);gl.shaderSource(a,s);gl.compileShader(a);
  if(!gl.getShaderParameter(a,gl.COMPILE_STATUS)){const e=gl.getShaderInfoLog(a);gl.deleteShader(a);throw Error(e);}return a;}
 try{const a=shader(gl.VERTEX_SHADER,vs),b=shader(gl.FRAGMENT_SHADER,fs);program=gl.createProgram();gl.attachShader(program,a);gl.attachShader(program,b);gl.linkProgram(program);gl.deleteShader(a);gl.deleteShader(b);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  for(const n of ['vp','prevVP','eyeTime','windOffset','airCounts','viewportTime','ambientWind'])uniforms[n]=gl.getUniformLocation(program,n);
  vao=gl.createVertexArray();ready=true;
 }catch(err){if(program)gl.deleteProgram(program);if(vao)gl.deleteVertexArray(vao);console.warn('Airborne weather renderer unavailable',err);}
 function draw(frame,cut,width,height){
  if(!ready)return;
  const w=frame.weather,typ=stage?.typ,ow=!!w;
  const rain=clamp(ow?w.rain||0:((typ!=='swe'&&(stage?.rain||typ==='fir'||!stage)) ? .68 : 0)),
        snow=clamp(ow?w.snow||0:((typ==='swe'&&stage?.rain) ? .64 : 0)),
        dust=clamp(w?.extreme?.sandstorm?.local||0);
  stats.rain=rain;stats.snow=snow;stats.dust=dust;
  // Completely dry views submit no GPU commands and no new allocations.
  if(Math.max(rain,snow,dust)<.015){stats.instances=0;last=-Infinity;return;}
  if(!frame.world||!frame.eye||!(width>0&&height>0))return;
  const t=w?.elapsed??frame.t??0,dt=frame.t-last,reset=cut||dt<=0||dt>.28||!Number.isFinite(dt);
  rallyWeatherWind(frame,wind);
  if(reset){prev.set(frame.world);if(!Number.isFinite(last)||dt<0){windX=t*wind[0];windY=t*wind[1];}}
  else {windX+=dt*wind[0];windY+=dt*wind[1];}
  // Keep long sessions numerically precise. The two periods (19,49) share
  // the 931m repeat, making this modulo invisible to the particle field.
  windX%=931;windY%=931;
  // Snow belongs to the same pool, not an extra full-screen pass. In extreme
  // mixed weather the finite cap is apportioned, preserving density balance.
  const max=small?512:1152;
  let nr=Math.round(max*rain),ns=Math.round((small?310:730)*snow),nd=Math.round((small?130:270)*dust);
  const factor=Math.min(1,max/Math.max(1,nr+ns+nd));
  nr=Math.floor(nr*factor);ns=Math.floor(ns*factor);nd=Math.floor(nd*factor);
  const total=nr+ns+nd;if(!total)return;
  stats.instances=total;stats.peak=Math.max(stats.peak,total);
  const light=clamp(w?.daylight??frame.ambient??.85,.08,1);
  gl.useProgram(program);gl.bindVertexArray(vao);
  gl.uniformMatrix4fv(uniforms.vp,false,frame.world);gl.uniformMatrix4fv(uniforms.prevVP,false,prev);
  gl.uniform4f(uniforms.eyeTime,frame.eye[0],frame.eye[1],frame.eye[2],t%16384);
  let cvx=0,cvy=0;
  if(reset){const m=frame.vehicle?.model||frame.chassis,vel=frame.vehicle?.velocity??((frame.gear<0?-1:1)*(frame.vel||0));if(m){cvx=m[4]*vel+m[0]*(frame.vehicle?.side||0);cvy=m[5]*vel+m[1]*(frame.vehicle?.side||0);}}
  else {cvx=clamp((frame.eye[0]-prevEye[0])/dt,-85,85);cvy=clamp((frame.eye[1]-prevEye[1])/dt,-85,85);}
  gl.uniform4f(uniforms.windOffset,windX,windY,cvx,cvy);
  gl.uniform2f(uniforms.ambientWind,wind[0],wind[1]);
  gl.uniform4f(uniforms.airCounts,nr,ns,nd,light);
  gl.uniform4f(uniforms.viewportTime,width,height,reset?.030:dt,0);
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,total);stats.draws++;
  gl.depthMask(true);gl.disable(gl.BLEND);prev.set(frame.world);prevEye[0]=frame.eye[0];prevEye[1]=frame.eye[1];last=frame.t;
 }
 return {draw,stats};
}

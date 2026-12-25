// Edge-aware spatial AA and short shutter streaks in chase mode. The frame
// alpha is coverage of scenery, so motion does not drag the car across pixels.
// Screen-space contact shading uses a symmetric depth test, rejecting planar
// slopes and large discontinuities at skyline and treetop silhouettes.
const chaseLens=`#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D frameTex;
uniform highp sampler2D sceneDepth;
uniform vec4 info,eye,drive;
uniform int cinematic;
uniform vec4 photoOptics; // exposure gain, night flag, camera-space focal distance, max blur px
out vec4 pixel;
// Small camera exposure correction in display space, followed by a hue-preserving
// highlight shoulder. The actual geometry/material lighting is upstream.
vec3 photoGrade(vec3 rgb,float gain){
 vec3 c=max(rgb,vec3(0.))*gain;
 float peak=max(c.r,max(c.g,c.b));
 if(peak>.94){
  float shoulder=.94+.06*(1.-exp(-(peak-.94)/.06));
  c*=shoulder/max(peak,.001);
 }
 return c;
}

float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
float metres(vec2 p){float near=cinematic==2?.035:.086;return near/(1.-texture(sceneDepth,p).r*(1.-near/4096.));}
float lum(vec3 rgb){return dot(rgb,vec3(.256,.657,.087));}
float contact(vec2 offset,float z){
 float a=z-metres(uv+offset),b=z-metres(uv-offset);
 float v=min(.07*z,.38);
 float bias=abs(a-b)*.19+.006;
 float horizon=clamp((a+b-bias)/(v+.00001),.0,1.);
 return horizon*(1.-smoothstep(v,3.*v,max(abs(a),abs(b))));
}
void main(){
 vec2 texel=1./vec2(textureSize(frameTex,0));
 vec4 frame=texture(frameTex,uv);
 vec3 c=frame.rgb;
 vec3 nw=texture(frameTex,uv-.71*texel).rgb;
 vec3 se=texture(frameTex,uv+.71*texel).rgb;
 vec3 sw=texture(frameTex,uv+vec2(-.71,.71)*texel).rgb;
 vec3 ne=texture(frameTex,uv+vec2(.71,-.71)*texel).rgb;
 float a=lum(nw),b=lum(ne),d=lum(sw),e=lum(se),l=lum(c);
 float hi=max(l,max(max(a,b),max(d,e))),lo=min(l,min(min(a,b),min(d,e)));
 float edge=smoothstep(.031,.163,hi-lo);
 vec2 dir=vec2(d+e-a-b,a+d-b-e);
 dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+.037+.035*(a+b+d+e)),vec2(-3.),vec2(3.))*texel;
 vec3 blend=.5*(texture(frameTex,uv-dir*.235).rgb+texture(frameTex,uv+dir*.235).rgb);
 c=mix(.72*c+.07*(nw+sw+ne+se),.674*blend+.0815*(nw+sw+ne+se),edge);
 float z=metres(uv);
 if(cinematic==1 && frame.a>.94 && photoOptics.z>1.0){
  // A shallow optical focus effect only in broadcast replays. Keep the
  // recorded car and its nearby plane sharp. Depth/coverage rejection
  // prevents the car's silhouette bleeding into the blurred background.
  float coc=smoothstep(.16,.95,abs(z-photoOptics.z)/max(z,1.));
  if(coc>.02){
   float radius=photoOptics.w*coc;
   vec3 accum=c;float sum=1.;
   for(int j=0;j<4;j++){
    vec2 axis=j==0?vec2(1.,.35):j==1?vec2(-.35,1.):j==2?vec2(-1.,-.35):vec2(.35,-1.);
    vec2 q=uv+texel*axis*radius;float nz=metres(q);
    vec4 other=texture(frameTex,q);
    float w=step(.94,other.a)*(1.-smoothstep(.06,.17,abs(nz-z)/max(z,1.)));
    accum+=other.rgb*w;sum+=w;
   }
   c=mix(c,accum/sum,coc*.88);
  }
 }
 if(z<31.){
  float span=clamp(72./z,1.5,16.);
  vec2 off=texel*span;
  float ao=contact(off*vec2(.36,.0),z)+contact(off*vec2(.0,.36),z)+
           contact(off*vec2(.738,.646),z)+contact(off*vec2(-.646,.738),z);
  c*=1.-.076*ao;
 }
 vec2 away=uv-vec2(.5,.57);
 float periphery=cinematic==2?smoothstep(.22,.48,abs(away.x)):1.;
 float shutter=clamp(abs(eye.w)*.0031/max(z,2.8),0.,.027);
 if(cinematic==2)shutter=min(.018,shutter*.72)*periphery;
 vec2 delta=away*shutter;
 if(cinematic!=1&&abs(eye.w)>9.&&shutter>.003&&frame.a>.83){
   vec4 a1=texture(frameTex,uv-delta*.53),b1=texture(frameTex,uv-delta*.242);
   vec4 a2=texture(frameTex,uv+delta*.45),b2=texture(frameTex,uv+delta*.246);
   vec3 v=(a1.rgb+b1.rgb+a2.rgb+b2.rgb)*.25;
   c=mix(c,v,.44*min(min(a1.a,b1.a),min(a2.a,b2.a))*smoothstep(.002,.012,length(delta))*smoothstep(9.,29.,abs(eye.w))*periphery);
 }
 vec3 glow=textureLod(frameTex,uv,3.65).rgb;
 vec3 wide=textureLod(frameTex,uv,5.14).rgb;
 c+=(photoOptics.y>.5?.10:.054)*max(glow-.715,0.)+.042*max(wide-.738,0.);
 vec2 r=uv-.5;
 c*=1.026-.257*dot(r,r);
 c=mix(c,vec3(lum(c)),.012);
 c=photoGrade(c,photoOptics.x);
 c+=(hash(gl_FragCoord.xy+fract(info.x)*187.)-.5)*.01;
 pixel=vec4(c,1.);
}`;

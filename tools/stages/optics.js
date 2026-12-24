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
out vec4 pixel;
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
float metres(vec2 p){return .086/(1.-texture(sceneDepth,p).r*(1.-.086/4096.));}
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
 if(z<31.){
  float span=clamp(72./z,1.5,16.);
  vec2 off=texel*span;
  float ao=contact(off*vec2(.36,.0),z)+contact(off*vec2(.0,.36),z)+
           contact(off*vec2(.738,.646),z)+contact(off*vec2(-.646,.738),z);
  c*=1.-.076*ao;
 }
 vec2 away=uv-vec2(.5,.57);
 float shutter=clamp(eye.w*.0054/max(z,2.8),0.,.038);
 vec2 delta=away*shutter;
 if(cinematic==0&&shutter>.003&&frame.a>.83){
   vec4 a1=texture(frameTex,uv-delta*.53),b1=texture(frameTex,uv-delta*.242);
   vec4 a2=texture(frameTex,uv+delta*.45),b2=texture(frameTex,uv+delta*.246);
   vec3 v=(a1.rgb+b1.rgb+a2.rgb+b2.rgb)*.25;
   c=mix(c,v,.566*min(min(a1.a,b1.a),min(a2.a,b2.a))*smoothstep(.002,.01,length(delta)));
 }
 vec3 glow=textureLod(frameTex,uv,3.65).rgb;
 vec3 wide=textureLod(frameTex,uv,5.14).rgb;
 c+=.096*max(glow-.544,0.)+.059*max(wide-.537,0.);
 vec2 r=uv-.5;
 c*=1.026-.257*dot(r,r);
 c=mix(c,vec3(lum(c)),.049);
 c=c*.986+vec3(.004,.006,.009);
 c+=(hash(gl_FragCoord.xy+fract(info.x)*187.)-.5)*.01;
 pixel=vec4(c,1.);
}`;

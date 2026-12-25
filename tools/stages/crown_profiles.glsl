#version 300 es
precision highp float;
layout(location=5) in vec4 placement;
layout(location=6) in vec4 scaleRot;
layout(location=7) in vec4 tint;
layout(location=8) in vec4 bounds;
uniform mat4 vp;
uniform vec4 eye,info;
out vec3 P,C,leafNormal;
out vec2 uv;
flat out int tuft;
flat out float coverAlpha,crownRepeat,profileFade;
void main(){
 int index=int(bounds.w);
 int id=gl_VertexID,corner=id<4?id:(id==4?3:(id<7?0:id-6));
 int panel=0;
 // A large crown is drawn as small independent triangles. Two photographed
 // silhouettes retain the trunk and branches; additional inclined real-bough
 // layers occupy its interior volume instead of exposing a bare cross above.
 if(index<10){
   panel=id/6;int k=id%6;
   corner=k==0?0:k==1||k==4?1:k==2||k==3?2:3;
 }
 vec2 v=vec2(float(corner&1),float(corner>>1));
 float scale=length(scaleRot.xy);
 vec2 rootAxis=scaleRot.xy/max(scale,.001);
 vec2 delta=placement.xy-eye.xy;
 vec2 right=vec2(delta.y,-delta.x)/max(.01,length(delta));
 coverAlpha=4.*fract(bounds.w);
 leafNormal=vec3(0.,0.,1.);crownRepeat=1.;profileFade=1.;
 tuft=index==19?1:0;
 if(tuft==1){
   float z=scaleRot.z*v.y;
   // Fixed, slightly rotated clumps: the base never follows the wind.
   vec2 lean=vec2(scaleRot.y,-scaleRot.x)/max(.01,scale);
   vec2 axis=lean;
   P=placement.xyz+vec3(axis*(v.x-.5)*scale,z);
   P.xy+=vec2(1.,.32)*z*z*.044*sin(dot(placement.xy,vec2(.654,.26))+info.x*1.84+scaleRot.w);
   C=tint.rgb*(.44+.66*v.y);
   int cell=int(tint.w);
   if(scaleRot.x<.0)v.x=1.-v.x;
   uv=(vec2(cell%4,cell/4)+mix(vec2(.028,.022),vec2(.972,.978),vec2(v.x,1.-v.y)))*.25;
   gl_Position=vp*vec4(P,1.);
   return;
 }
 // A fixed layered crown fills the overhead gaps using actual alpha-cut
 // bough photographs already in the foliage atlas. The tiers and angles
 // belong to the individual root, never the viewer or a changing LOD.
 if(index<10&&panel>=2){
   tuft=2;
   float seed=fract(sin(dot(placement.xy,vec2(12.9898,78.233)))*43758.5453);
   float tier=float(panel-2), conifer=index<5?1.:0.;
   // Small branch clusters orbit around several different heights. The
   // individual leaf cards no longer span the whole crown like a pancake:
   // each represents only a local bough, leaving natural gaps and depth.
   float h=panel==2?.62:panel==3?.76:panel==4?.87:panel==5?.55:panel==6?.71:panel==7?.89:panel==8?.63:.81;
   h+=.024*sin(seed*19.7+tier*8.1);
   float spread=mix(.61+.32*sin((h-.35)*4.9),1.18-.87*h,conifer);
   spread*=.89+.18*fract(seed*7.63+tier*.374);
   float turn=tier*2.39996+seed*1.38;
   vec2 ax=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*rootAxis;
   vec2 ay=vec2(-ax.y,ax.x),q=v*2.-1.;
   float envelope=bounds.x*scale*spread;
   float radius=envelope*(.34+.09*fract(seed*13.2+tier*.59));
   vec2 shift=envelope*(.38+.08*sin(tier*3.44+seed*8.))*ax;
   float tilt=clamp((.40+.19*(1.-conifer))+.13*sin(tier*2.3),.10,
    max(.12,.80*min(h,1.-h)*bounds.y*scaleRot.z/max(.1,radius)))*(panel%2==0?1.:-1.);
   float z=(bounds.z+(h-.5)*bounds.y)*scaleRot.z;
   P=placement.xyz+vec3(shift+radius*(ax*q.x+ay*q.y*.82),z+tilt*radius*q.y);
   P.xy+=vec2(1.,.34)*.011*clamp(z,0.,7.)*sin(placement.x*.7+info.x*1.96)*scaleRot.w;
   leafNormal=normalize(vec3(-ay*tilt/.82,1.));
   // The same bough photographs used by the detailed 3-D tree meshes.
   int cell=index<5?(index+panel)%4:index==9?10+panel%2:4+(index+panel)%6;
   uv=(vec2(cell%4,cell/4)+mix(vec2(.025),vec2(.975),vec2(v.x,1.-v.y)))*.25;
   // Match the metre-scale leaf/bough size on the existing detailed
   // tree mesh instead of stretching a huge leaf across an entire crown.
   crownRepeat=clamp(radius*1.64,1.5,3.8);
   C=tint.rgb*(.51+.18*h+.07*seed);
   gl_Position=vp*vec4(P,1.);return;
 }
 // Photographic side profiles and smaller crossed plants remain fixed
 // in world space. No view-facing trunk or tree LOD transition.
 float parity=(abs(scaleRot.x)>abs(scaleRot.y))?0.:1.;
 if(index<19){
   parity=index<10?float(panel):id>=5?1.:0.;
   right=parity<.5?rootAxis:vec2(-rootAxis.y,rootAxis.x);
 }
 if(index<10){
   vec3 toEye=eye.xyz-(placement.xyz+vec3(0.,0.,bounds.z*scaleRot.z));
   float elevated=max(0.,toEye.z/max(.001,length(toEye)));
   // Edge-on sheets should become invisible before they draw a razor
   // silhouette. Facing weight is continuous, with the orthogonal profile
   // and stable spatial boughs covering the same living crown throughout.
   float facing=abs(dot(toEye.xy/max(.001,length(toEye.xy)),vec2(-right.y,right.x)));
   profileFade=(1.-.73*smoothstep(.54,.99,elevated))*smoothstep(.045,.30,facing);
 }
 // A low-cost smooth crown normal in the planted local frame, independent
 // of eye yaw or LOD. The captured side of a whole tree is not a flat
 // upward-facing piece of paper. The two crossed profiles share the zenith.
 float radial=v.x*2.-1.;
 leafNormal=normalize(vec3(right*radial*.85,.34+.86*v.y));
 index=index*2+int(parity);
 float z=(bounds.z+(v.y-.5)*bounds.y)*scaleRot.z;
 vec2 xy=right*(v.x*2.-1.)*bounds.x*scale;
 P=placement.xyz+vec3(xy,z);
 float sway=.012*sin(P.x*.7+info.x*1.96)*scaleRot.w;
 P.xy+=vec2(1.,.34)*sway*clamp(z,0.,7.);
 // Fixed to the planted root, identical across passes/LODs; never time- or camera-driven.
 float seed=fract(dot(fract(placement.xy*.071),vec2(.82317,.67423))*19.873);
 C=tint.rgb*(vec3(1.)+(seed-.5)*vec3(.166,.041,-.174));
 if((scaleRot.x+scaleRot.y<0.)!=(seed>.61))v.x=1.-v.x;
 // Insets prevent neighbouring atlas cells from bleeding into long
 // straight edges at coarser mips.
 uv=(vec2(float(index%8),float(index/8))+mix(vec2(.012),vec2(.988),v))/vec2(8.,5.);
 gl_Position=vp*vec4(P,1.);
}

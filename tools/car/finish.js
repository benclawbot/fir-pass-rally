// The vertex stream comes directly from the evaluated Blender objects. Normals
// use the same rigid knuckle transform as positions. No screen-space car cards.
const vehicleVS=`#version 300 es
precision highp float;
layout(location=0) in vec3 vertex;
layout(location=1) in vec4 normal;
out float irradiance;
layout(location=2) in vec4 paint;
uniform mat4 vp,body,wheel0,wheel1,wheel2,wheel3;
out vec3 P,N,C,rest;
flat out int part;
void main(){
 int code=int(paint.a*255.+.5);
 int axle=code/32;
 part=code-axle*32;
 mat4 model=mat4(1.);
 if(axle==1)model*=wheel0;
 if(axle==2)model*=wheel1;
 if(axle==3)model*=wheel2;
 if(axle==4)model*=wheel3;
 vec4 local=model*vec4(vertex,1.);
 P=(body*local).xyz;
 N=mat3(body)*mat3(model)*normal.xyz;
 irradiance=normal.w;
 C=paint.rgb;rest=vertex;
 gl_Position=vp*local;
}`;
function vehicleFS(k){
 const snow=k==="swe",night=k==="alp",wet=k==="fir"||k==="wal"||night;
 const splatter={fir:[.21,.197,.169],fin:[.49,.402,.299],por:[.516,.367,.207],sar:[.524,.362,.212],
  alp:[.37,.387,.372],ger:[.38,.362,.311],wal:[.252,.191,.138],swe:[.744,.795,.827]}[k];
 return `#version 300 es
precision highp float;
in float irradiance;
in vec3 P,N,C,rest;
flat in int part;
uniform vec4 eye,info,state;
uniform sampler2D grit;
out vec4 pixel;
${sceneryLight(k)}
${carShadowGLSL}
void main(){
 vec3 V=normalize(eye.xyz-P);
 vec3 n=normalize(N);
 if(dot(n,V)<.0)n=-n;
 float view=clamp(dot(n,V),.0,1.);
 float facing=pow(1.-view,4.);
 vec3 R=reflect(-V,n);
 float shade=shelter(P,n);
 shade*=carOcclusion(P+n*.008,.0026);
 float sun=max(dot(n,sunlight),0.)*shade;
 float specular=clamp(dot(reflect(-V,n),sunlight),.0,1.);
 float sky=smoothstep(-.32,.32,R.z);
 vec3 env=tourLandscape(R);
 vec3 bounce=${vec(splatter)}*(.30+.48*state.z);
 vec3 reflected=mix(bounce,env,sky)*(.51+.49*state.z);
 vec3 key=keyLight*sun;
 vec3 fill=ambientLight*(.682+.36*max(n.z,.0))*(.74+.26*state.z);
 if(part==14||part==7||part==6){fill*=.62;key*=.53;}
 fill*=.28+.86*irradiance;
 fill+=bounce*(.24*irradiance*(1.-n.z));
 vec3 tint=C;
 float alpha=0.;
 vec2 st=vec2(rest.x+rest.y*.884,rest.z+rest.y*.37);
 vec3 cloud=texture(grit,st*.97).rgb;
 vec3 fine=texture(grit,st*4.1+cloud.rb*.078).rgb;
 float spots=.48*cloud.g+.19*fine.b+.33*fine.g;
 float grime=smoothstep(.481,.603,spots+(.428-rest.z)*.313+state.w*.042);
 float apron=1.-smoothstep(.135,.913,rest.z);
 float mud=clamp(apron*(.12+.11*state.w)+grime*.82,0.,.95);
 vec3 muck=${vec(splatter)}*(.64+.74*fine.r);
 ${wet?`mud*=.71;`:snow?`mud*=.80;`:k==="ger"?`mud*=.41;`:""}
 bool lacquer=part==0||part==12||part==13;
 bool chrome=part==3||part==14;
 bool lens=(part>=8&&part<=11)||part==15||part==16;
 float coat=part==0?.146:part==12?.087:part==1?.076:lens?.171:chrome?.49:.029;
 float smoothness=part==0?.86:lens?.92:chrome?.73:part==1?.42:.18;
 float occlusion=.635+.365*smoothstep(.076,.601,rest.z);
 if(part==6||part==7){mud=0.;coat=.0;tint*=.53;}
 if(part==4||part==5){mud=.61*mud+.17;occlusion*=.816;}
 if(chrome||lens)mud*=.49;
 vec3 base=mix(tint,muck,mud);
 vec3 col=base*(fill+key*1.12+vec3(.056))*occlusion;
 if(part==6)col*=.40;
 float flash=pow(specular,mix(23.,310.,smoothness))*smoothness;
 float lobe=pow(specular,16.)*.137;
 vec3 glint=(flash*1.81+lobe)*keyLight*shade*(.37+smoothness);
 float fres=coat+(1.-coat)*facing*.723;
 col=mix(col,reflected,fres*(1.-mud*.85)*smoothstep(.007,.065,coat));
 col+=glint*(1.-mud*.78);
 if(lacquer){
   col+=.044*fill*(.46+.54*n.z)*(1.-mud);
   col+=max(vec3(0.),env-.51)*smoothstep(.16,.71,R.z)*(.063+.16*facing)*(1.-mud);
   col*=vec3(1.035,.936,.911);
   col+=.048*C*shade;
   ${wet?`col+=reflected*smoothstep(.64,.77,fine.b)*.158;`:""}
 }
 if(part==2){
   // Back and side glass are drawn after opaque hardware, with depth test
   // still enabled. The roll cage and crew remain visible through the tint.
   col=reflected*(.372+.52*facing)+vec3(.019,.032,.047)+glint;
   alpha=.53+.35*facing+.095*sky;
   ${wet?`col+=.115*env*smoothstep(.68,.76,fine.r);`:""}
 }else if(lens){
   float brake=part==9?1.:part==8?.31:.0;
   float activeLight=${night?".48":wet?".25":".05"}+state.x*1.26;
   col+=vec3(1.,.078,.016)*brake*activeLight;
   if(part==10)col+=state.y*vec3(.84,.89,.93);
   if(part==16)col+=vec3(${night?"1.5":wet?".571":".063"});
   float fluting=smoothstep(.55,.93,sin(rest.x*470.))*(1.-smoothstep(.004,.022,fwidth(rest.x)));
   col+=fluting*.073*reflected+glint*.53;
 }else if(part==13){
   col+=C*${night?".37":".09"};
 }
 ${night?`col+=vec3(.064,.072,.098)*C+vec3(.048,.017,.015)*max(.0,-n.y);`:""}
 pixel=vec4(col,alpha);
}`;
}

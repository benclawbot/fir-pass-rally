// The vertex stream comes directly from the evaluated Blender objects. Normals
// use the same rigid knuckle transform as positions. No screen-space car cards.
const vehicleVS=`#version 300 es
precision highp float;
layout(location=0) in vec3 vertex;
layout(location=1) in vec4 normal;
out float irradiance;
layout(location=3) in vec2 liveryUV;
out vec2 paintUV;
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
 irradiance=normal.w;paintUV=liveryUV;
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
in vec2 paintUV;
uniform sampler2D livery;
uniform sampler2D probe,oldProbe;
uniform vec4 probeBlend,previousOrigin,currentOrigin;
in vec3 P,N,C,rest;
flat in int part;
uniform vec4 eye,info,state;
uniform sampler2D grit;
out vec4 pixel;
${sceneryLight(k)}
${carShadowGLSL}
const float pi=3.14159265;
vec3 linearColour(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
vec3 displayColour(vec3 c){
 // Preserve luminance in saturated liveries and shoulder only the hot highlights.
 c=max(c,vec3(0.));
 float high=max(c.r,max(c.g,c.b));
 c/=1.+.22*max(high-1.,0.);
 return pow(c,vec3(1./2.2));
}
vec3 fresnel(vec3 f0,float v){return f0+(1.-f0)*pow(1.-clamp(v,0.,1.),5.);}
float ggx(float nH,float rough){
 float a=max(.055,rough*rough),a2=a*a;
 float d=nH*nH*(a2-1.)+1.;
 return a2/(pi*d*d);
}
float smith(float nV,float nL,float rough){
 float a=rough*rough,k=(a+1.)*(a+1.)*.125;
 return (nV/(nV*(1.-k)+k))*(nL/(nL*(1.-k)+k));
}
vec3 directBRDF(vec3 f0,float rough,float nV,float nL,float nH,float vH){
 return fresnel(f0,vH)*ggx(nH,rough)*smith(nV,nL,rough)/max(.06,4.*nV*nL);
}
// Project into an immutable cubemap atlas. A 6% gutter prevents face seams;
// parallax uses the encoded distance of the real nearby tree, road or wall.
vec2 garageProbeCoord(vec3 r,float level,float facePx){
 vec3 a=abs(r);float face,major;vec2 p;
 if(a.z>max(a.x,a.y)){major=a.z;if(r.z>0.){face=4.;p=vec2(r.x,-r.y);}else{face=5.;p=r.xy;}}
 else if(a.x>a.y){major=a.x;if(r.x>0.){face=1.;p=vec2(-r.y,r.z);}else{face=3.;p=vec2(r.y,r.z);}}
 else{major=a.y;if(r.y>0.){face=0.;p=vec2(r.x,r.z);}else{face=2.;p=vec2(r.x,r.z);}}
 float pad=(.5*exp2(ceil(level))+.5)/facePx;
 vec2 uv=clamp(.5+p*(.471698/max(.0001,major)),vec2(pad),vec2(1.-pad));
 return vec2((face+uv.x)/6.,uv.y);
}
vec3 garageSample(sampler2D tex,vec3 centre,vec3 dir,float level){
 vec3 off=P-centre;
 float a=textureLod(tex,garageProbeCoord(dir,level,probeBlend.y),level).a;
 float radius=clamp(6.*a/max(.012,1.-a),.7,400.);
 float d=dot(off,dir);
 float travel=max(.15,sqrt(max(.04,radius*radius-dot(off,off)+d*d))-d);
 return textureLod(tex,garageProbeCoord(off+dir*travel,level,probeBlend.y),level).rgb;
}
vec3 localIBL(vec3 dir,float rough){
 if(probeBlend.y<1.)return tourLandscape(dir);
 float level=.45+rough*3.25+probeBlend.w;
 level=min(level,4.);
 vec3 a=garageSample(oldProbe,previousOrigin.xyz,dir,level);
 vec3 b=garageSample(probe,currentOrigin.xyz,dir,level);
 return mix(a,b,probeBlend.x);
}
void main(){
 vec3 V=normalize(eye.xyz-P),n=normalize(N);
 if(dot(n,V)<0.)n=-n;
 float nV=max(.035,dot(n,V));
 vec3 R=reflect(-V,n),H=normalize(V+sunlight);
 float nL=max(dot(n,sunlight),0.),nH=max(dot(n,H),0.),vH=max(dot(V,H),.02);
 float sunShadow=shelter(P,n),selfShadow=carOcclusion(P+n*.008,.0026);
 float shade=sunShadow*selfShadow;
 float sky=smoothstep(-.32,.32,R.z);
 vec3 tint=part==17?texture(livery,paintUV).rgb:C;
 vec2 st=vec2(rest.x+rest.y*.884,rest.z+rest.y*.37);
 vec3 cloud=texture(grit,st*.97).rgb;
 vec3 fine=texture(grit,st*4.1+cloud.rb*.078).rgb;
 float spots=.48*cloud.g+.19*fine.b+.33*fine.g;
 float apron=1.-smoothstep(.12,.91,rest.z);
 float grime=smoothstep(.49,.61,spots+(.36-rest.z)*.30+state.w*.038);
 float mud=clamp(apron*(.06+.125*state.w)+grime*.74,0.,.92);
 ${wet?`mud*=.74;`:snow?`mud*=.80;`:k==="ger"?`mud*=.42;`:""}
 bool paint=part==17||part==0||part==12||part==13;
 bool metal=part==3||part==14;
 bool lens=(part>=8&&part<=11)||part==15||part==16;
 bool glass=part==2;
 bool rubber=part==4||part==5;
 if(part==6||part==7){mud=0.;tint*=.55;}
 if(rubber)mud=.65*mud+.14;
 if(metal||lens||glass)mud*=.35;
 // Texture-varying roughness preserves matte carbon, tyre and decal detail.
 float tone=max(tint.r,max(tint.g,tint.b));
 // Very dark regions in the GLB authoring atlas include uncoated carbon
 // and plastic appendages, not a second glossy coat of body paint.
 float gloss=part==17?smoothstep(.06,.34,tone):1.;
 float paintGloss=mix(.62,.245,gloss);
 float rough=paint?paintGloss:metal?.29:lens?.21:glass?.16:rubber?.88:part==1?.62:.73;
 rough=clamp(rough+mud*.37+(fine.r-.5)*.055,.15,.98);
 float metalness=metal?.84:part==18?.16:0.;
 vec3 dirt=${vec(splatter)}*(.64+.74*fine.r);
 vec3 albedo=linearColour(mix(tint,dirt,mud));
 float localAO=clamp(.18+.94*irradiance,.23,1.);
 float groundAO=.75+.25*smoothstep(.03,.48,rest.z);
 float ao=localAO*groundAO;
 if(part==6||part==7)ao*=.52;
 // Keep diffuse/coat energies distinct: diffuse uses both sky and floor
 // bounce, whereas the glossy coat mirrors the REAL local scenery.
 vec3 env=linearColour(localIBL(R,rough));
 vec3 bounce=linearColour(${vec(splatter)});
 vec3 fill=ambientLight*(.30+.49*smoothstep(-.15,.97,n.z))*(.78+.22*state.z)+bounce*.17*(1.-max(0.,n.z));
 fill*=.70+.30*sunShadow;
 vec3 key=keyLight*nL*shade;
 vec3 f0=mix(vec3(.040),albedo,metalness);
 vec3 F=fresnel(f0,nV);
 vec3 diffuse=albedo*(1.-metalness)*(1.-F)*(fill+key*1.20)*ao;
 vec3 envSpec=env*F*(.60+.40*ao)*(1.-.64*rough);
 vec3 spec=directBRDF(f0,rough,nV,nL,nH,vH)*key*1.18;
 // Vehicle paint has a thin clear coat over the actual livery; a gentle
 // orange-peel modulation breaks perfect toy-like plastic highlights.
 float clear=paint?(1.-mud*.87)*mix(.28,.91,gloss):0.;
 float clearRough=clamp(.19+.12*mud+(fine.b-.5)*.037,.15,.36);
 vec3 Fcoat=fresnel(vec3(.042),nV)*clear;
 vec3 coated=env*Fcoat*(.83+.17*ao)*1.07;
 vec3 coatSun=directBRDF(vec3(.04),clearRough,nV,nL,nH,vH)*key*clear*.92;
 vec3 col=(diffuse+envSpec*(1.-.43*clear)+spec*(1.-.28*clear))*(1.-Fcoat)+coated+coatSun;
 if(part==14)col+=env*.08*(.4+.6*ao);
 float alpha=0.;
 if(glass){
   // Tinted transparency, grazing reflectance and front/rear scene detail,
   // with the original mesh/cage still visible through the pane.
   vec3 fg=fresnel(vec3(.041),nV);
   col=env*(.24+.75*fg)+vec3(.004,.006,.009)+spec;
   alpha=.65+.23*pow(1.-nV,3.)+.065*sky;
 }
 if(part==18&&rest.y<-.9&&C.r>C.g*1.35)col+=state.x*linearColour(C)*1.75;
 if(lens){
   float brake=part==9?1.:part==8?.31:0.;
   float activeLight=${night?".48":wet?".25":".05"}+state.x*1.26;
   col+=vec3(.88,.027,.009)*brake*activeLight;
   if(part==10)col+=state.y*vec3(.80,.84,.90);
   if(part==16)col+=vec3(${night?"1.5":wet?".27":".016"});
   float fluting=smoothstep(.55,.93,sin(rest.x*470.))*(1.-smoothstep(.004,.022,fwidth(rest.x)));
   col+=fluting*.052*env;
 }else if(part==13)col+=albedo*${night?".23":".045"};
 ${night?`col+=vec3(.008,.014,.038)*albedo+vec3(.010,.003,.002)*max(0.,-n.y);`:""}
 pixel=vec4(displayColour(col),alpha);
}`;
}

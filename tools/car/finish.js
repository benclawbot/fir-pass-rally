// The vertex stream comes directly from the evaluated Blender objects. Normals
// use the same rigid knuckle transform as positions. No screen-space car cards.
const vehicleVS=`#version 300 es
precision highp float;
layout(location=0) in vec3 vertex;
layout(location=1) in vec4 normal;
centroid out float irradiance;
layout(location=3) in vec2 liveryUV;
centroid out vec2 paintUV;
layout(location=2) in vec4 paint;
uniform mat4 vp,body,wheel0,wheel1,wheel2,wheel3;
out vec3 P,N;centroid out vec3 C,rest;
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
 const snow=k==="swe",night=k==="alp",wet=k==="fir"||k==="wal"||night,rain=k==="fir"||k==="wal";
 const splatter={fir:[.21,.197,.169],fin:[.49,.402,.299],por:[.516,.367,.207],sar:[.524,.362,.212],
  alp:[.37,.387,.372],ger:[.38,.362,.311],wal:[.252,.191,.138],swe:[.744,.795,.827]}[k];
 // Real rear light meshes in the imported liveries are material 18 lenses
 // beneath clear/smoked material-2 covers. Restrict the emissive mask to each
 // model's measured lamp clusters; no paint, decals, bumper reflectors or
 // windscreen can become a stop lamp.
 const id=sedan.id||"works";
 const brakeLayout=id==="i20"?`
  float outer=smoothstep(.48,.57,abs(rest.x))*smoothstep(1.49,1.57,-rest.y);
  vec2 uv=vec2(abs(rest.x),rest.z);
  float rUpper=length((uv-vec2(.687,.889))/vec2(.106,.073));
  float rLower=length((uv-vec2(.642,.751))/vec2(.114,.057));
  float upper=(1.-smoothstep(.75,1.05,rUpper))*(.20+.80*(1.-smoothstep(.10,.44,abs(rUpper-.50))));
  float lower=(1.-smoothstep(.79,1.08,rLower))*(.23+.77*(1.-smoothstep(.11,.44,abs(rLower-.48))));
  float high=(1.-smoothstep(.31,.35,abs(rest.x)))*smoothstep(1.285,1.302,rest.z)*smoothstep(1.43,1.48,-rest.y);
  emissive=part==18?redLens*max(outer*max(upper,lower),high):part==2?.92*outer*max(upper,lower):0.;
 `:id==="a3"?`
  float main=smoothstep(.285,.335,abs(rest.x))*smoothstep(1.58,1.74,-rest.y)
       *smoothstep(.715,.751,rest.z)*(1.-smoothstep(.852,.905,rest.z));
  // The lens surface tapers from the inner boot point to the outer
  // housing. Keep its dark smoked surround and illuminate two narrow
  // curved red light guides on the actual rear lamp cover. The small
  // LED pitch is filtered at a distance instead of flickering.
  float lx=abs(rest.x);
  float topZ=.846+.025*smoothstep(.32,.74,lx);
  float bottomZ=.817-.066*smoothstep(.38,.73,lx);
  float upper=(1.-smoothstep(.009,.022,abs(rest.z-topZ)))*smoothstep(.32,.36,lx);
  float lower=(1.-smoothstep(.007,.018,abs(rest.z-bottomZ)))*smoothstep(.36,.43,lx);
  float tip=(1.-smoothstep(.011,.032,abs(lx-.75)))*smoothstep(.762,.79,rest.z)*(1.-smoothstep(.854,.878,rest.z));
  float guide=max(upper,max(.76*lower,.75*tip));
  float dashes=mix(.80,1.,smoothstep(.18,.68,fract(lx*48.))*(1.-smoothstep(.010,.027,fwidth(lx))));
  float litMask=main*(.035+.91*guide*dashes);
  emissive=part==18?redLens*litMask:part==2?.98*litMask:0.;
 `:id==="gr"?`
  float outer=smoothstep(.48,.55,abs(rest.x))*smoothstep(1.30,1.40,-rest.y)
       *smoothstep(.85,.907,rest.z)*(1.-smoothstep(1.08,1.13,rest.z));
  float high=(1.-smoothstep(.11,.17,abs(rest.x)))*smoothstep(1.245,1.272,rest.z)*smoothstep(1.34,1.38,-rest.y);
  emissive=part==18?redLens*max(outer,high):0.;
 `:"";
 return `#version 300 es
precision highp float;
centroid in float irradiance;
centroid in vec2 paintUV;
uniform sampler2D livery;
uniform sampler2D probe,oldProbe;
uniform vec4 probeBlend,previousOrigin,currentOrigin;
in vec3 P,N;centroid in vec3 C,rest;
flat in int part;
uniform vec4 eye,info,state,soilState;
uniform sampler2D grit;
out vec4 pixel;
${sceneryLight(k)}
${carShadowGLSL}
const float pi=3.14159265;
vec3 linearColour(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
vec3 displayColour(vec3 c){
 // Preserve luminance in saturated liveries and shoulder only the hot highlights.
 c=max(c,vec3(0.));
 #ifndef RALLY_HDR
 float high=max(c.r,max(c.g,c.b));
 c/=1.+.22*max(high-1.,0.);
 #endif
 return pow(c,vec3(1./2.2));
}
vec3 fresnel(vec3 f0,float v){return f0+(1.-f0)*pow(1.-clamp(v,0.,1.),5.);}
float ggx(float nH,float rough){
 float a=max(.032,rough*rough),a2=a*a;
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
vec3 localIBL(vec3 dir,float rough,float pixelMip){
 if(probeBlend.y<1.)return tourLandscape(dir);
 float level=max(.45+rough*3.25+probeBlend.w,pixelMip);
 level=min(level,4.);
 vec3 a=garageSample(oldProbe,previousOrigin.xyz,dir,level);
 vec3 b=garageSample(probe,currentOrigin.xyz,dir,level);
 return mix(a,b,probeBlend.x);
}
// V40: local diffuse irradiance, not another reflection pass. Broad rays reuse
// the existing complete filtered stage probes. No readback, random rays or
// geometry rendered for lighting. Each face stays inside its atlas gutter.
vec3 bodyHemisphere(vec3 dir){
 if(probeBlend.y<1.)return linearColour(tourLandscape(dir));
 vec2 coord=garageProbeCoord(dir,4.,probeBlend.y);
 return linearColour(mix(textureLod(oldProbe,coord,4.).rgb,textureLod(probe,coord,4.).rgb,probeBlend.x));
}
float filteredLobe(float base,vec3 n){
 // Widen only unresolved normal footprints. Resolved curved panels keep a
 // concentrated moving sun glint while sub-pixel edges don't flicker.
 vec3 nx=dFdx(n),ny=dFdy(n);
 return sqrt(base*base+clamp(.20*(dot(nx,nx)+dot(ny,ny)),0.,.075));
}
void main(){
 vec3 V=normalize(eye.xyz-P),n=normalize(N);
 if(dot(n,V)<0.)n=-n;
 float nV=max(.035,dot(n,V));
 vec3 R=reflect(-V,n),H=normalize(V+sunlight);
 // Match the filtered world-probe footprint to the pixel's reflection ray.
 // Keep resolved paint highlights, but avoid sparkling at a curved seam.
 float reflectedFootprint=max(length(dFdx(R)),length(dFdy(R)))*probeBlend.y*.30;
 float reflectionMip=max(0.,log2(max(1.,reflectedFootprint)));
 float nL=max(dot(n,sunlight),0.),nH=max(dot(n,H),0.),vH=max(dot(V,H),.02);
 float sunShadow=shelter(P,n),selfShadow=carOcclusion(P+n*.008,.0026);
 float shade=sunShadow*selfShadow;
 float sky=smoothstep(-.32,.32,R.z);
 vec4 sampledPaint=(part==17${id==="works"?"||part==9||part==19||part==20":""})?texture(livery,paintUV):vec4(C,1.);
 if(part==17&&sampledPaint.a<.48)discard;
 vec3 tint=sampledPaint.rgb;
 ${id==="works"?`float blueBody=(part==17&&paintUV.x>.00390625&&paintUV.x<.25390625&&paintUV.y>.00390625&&paintUV.y<.25390625)?smoothstep(.07,.18,tint.b-tint.r)*smoothstep(.035,.13,tint.b-tint.g):0.;
 tint=mix(tint,clamp(vec3(tint.r+0.142*tint.b,tint.g*0.420,tint.b*0.650),0.,1.),blueBody);
 `:"float blueBody=0.;"}
 ${id==="works"?`bool tailOptic=rest.y<-1.75&&abs(rest.x)>.34&&rest.z>.64&&rest.z<.94&&(part==9||part==19||part==2);
 vec2 chrom=rest.xz*vec2(83.,112.);
 vec2 footprint=max(fwidth(chrom),vec2(.0001));
 float resolved=1.-smoothstep(.42,1.15,max(footprint.x,footprint.y));
 vec2 cell=fract(chrom);
 float ribs=.5+.5*cos(chrom.x*6.2831853);
 float facets=1.-smoothstep(.19,.48,length((cell-.5)*vec2(.92,1.15)));
 float seam=smoothstep(.40,.49,max(abs(cell.x-.5),abs(cell.y-.5)));
 float prism=mix(.65,.33+.42*ribs+.44*facets-.19*seam,resolved);
 if(tailOptic&&part!=2)tint*=.61+.66*prism;
 if(part==9)tint=max(tint,vec3(.175,.008,.004));`:""}

 vec2 st=vec2(rest.x+rest.y*.884,rest.z+rest.y*.37);
 vec3 cloud=texture(grit,st*.97).rgb;
 vec3 fine=texture(grit,st*4.1+cloud.rb*.078).rgb;
 float spots=.48*cloud.g+.19*fine.b+.33*fine.g;
 // Each tyre throws a fan behind and above its own contact patch.
 // Project the two axle plumes onto the sills/arches and rear pressure wake;
 // only a trace of fine dust reaches upper panels. Rest coordinates make
 // the deposits follow the actual vehicle, not the screen or camera.
 float sideWall=smoothstep(.43,.77,abs(rest.x)),low=1.-smoothstep(.36,.98,rest.z);
 float fArc=exp(-pow((rest.y-(${(sedan.half??1.275).toFixed(4)}-.43))/.62,2.));
 float rArc=exp(-pow((rest.y+(${(sedan.half??1.275).toFixed(4)}+.20))/.66,2.));
 float sill=sideWall*exp(-pow((rest.z-.28)/.23,2.))*smoothstep(-.12,.50,${(sedan.half??1.275).toFixed(4)}-rest.y);
 float wake=smoothstep(.96,1.78,-rest.y)*(1.-smoothstep(.59,1.21,rest.z));
 float density=sideWall*low*(soilState.x*fArc*.58+soilState.y*rArc*.77)+sill*(.17*soilState.x+.18*soilState.y)
      +wake*soilState.z*.64;
 float driftTrace=sideWall*exp(-pow((rest.z-.52-.09*sin(rest.y*3.))/.23,2.))*(fArc*.09*soilState.x+rArc*.19*soilState.y);
 density+=driftTrace+.021*soilState.z*(1.-smoothstep(1.03,1.46,rest.z));
 // Wet grit stays at the contact region and streaks backward/up the tail;
 // deposited material remains in the original tyre-transport state.
 ${rain?`float runnel=smoothstep(.48,.77,texture(grit,vec2(rest.x*11.2+rest.y*.21,rest.z*1.15+rest.y*.29)).g);
 float rake=sideWall*low*(fArc+rArc*.82)*(.06+.12*spots);
 float tailStreak=wake*runnel*(.15+.16*soilState.z);
 density+=rake+tailStreak;`:""}
 float flecks=smoothstep(.51,.70,spots+density*.32);
 float mud=clamp(${rain?".063":".018"}*low+density*(.18+.82*flecks),0.,${snow?".53":wet?".44":".43"});
 ${k==="ger"?"mud*=.73;":""}
 ${id==="works"?"if(part==20)mud*=.38;":""}
 bool paint=part==17||part==0||part==12||part==13;
 bool metal=part==3||part==14;
 bool lens=(part>=8&&part<=11)||part==15||part==16${id==="works"?"||part==19":""};
 bool glass=part==2;
 bool rubber=part==4||part==5;
 if(part==6||part==7){mud=0.;tint*=.55;}
 if(rubber)mud=.65*mud+.14;
 if(metal||lens||glass)mud*=.35;
 ${rain?`
 // Fine heightfield normal in world-space. Project derivatives into the
 // local tangent plane, clamped to physically modest slopes. Mud thickness
 // ~0.15–0.7 mm; water beads <0.5 mm. Mip-fade unresolved detail.
 vec2 grainUV=st*vec2(34.,39.);
 vec2 beadCell=floor(grainUV),q=fract(grainUV)-.5;
 vec3 h=fract(vec3(beadCell.xyx)*vec3(.1031,.1030,.0973));
 h+=dot(h,h.yxz+33.33);
 h=fract((h.xxy+h.yzz)*h.zyx);
 vec2 dq=q-(h.xy-.5)*.22;
 dq.y*=1.18;
 float beadResolved=1.-smoothstep(.43,1.05,max(length(dFdx(grainUV)),length(dFdy(grainUV))));
 float bead=pow(max(0.,1.-dot(dq,dq)/(.042+.081*h.z)),1.9)*smoothstep(.46,.70,h.x);
 float rainMask=(paint||glass)?(.34+.66*smoothstep(.55,1.25,rest.z))*(1.-.77*mud):0.;
 float stream=(paint||glass)?smoothstep(.65,.92,texture(grit,vec2(rest.x*17.5+rest.y*5.8,rest.z*1.65)).r)*smoothstep(.42,1.4,rest.z)*.1:0.;
 float height=beadResolved*(bead*rainMask*.00035+mud*(fine.g-.5)*.00115+stream*.00025);
 vec3 dx=dFdx(P),dy=dFdy(P),r1=cross(dy,n),r2=cross(n,dx);
 float det=dot(dx,r1);
 vec3 slope=sign(det)*(dFdx(height)*r1+dFdy(height)*r2)/max(abs(det),.0000001);
 n=normalize(n-slope*min(1.,.225/max(length(slope),.00001)));
 // Re-evaluate physically coherent direct and reflected rays after normal
 // perturbation. No changes to geometry or the shadow-casting surface.
 nV=max(.035,dot(n,V));R=reflect(-V,n);nL=max(dot(n,sunlight),0.);nH=max(dot(n,H),0.);
 reflectedFootprint=max(length(dFdx(R)),length(dFdy(R)))*probeBlend.y*.30;
 reflectionMip=max(0.,log2(max(1.,reflectedFootprint)));
 sky=smoothstep(-.32,.32,R.z);`:""}
 ${id==="works"?"if(part==20)mud*=.55;":""}
 // Texture-varying roughness preserves matte carbon, tyre and decal detail.
 float tone=max(tint.r,max(tint.g,tint.b));
 // Very dark regions in the GLB authoring atlas include uncoated carbon
 // and plastic appendages, not a second glossy coat of body paint.
 float chroma=tone-min(tint.r,min(tint.g,tint.b));
 // Saturated dark blue paint is not unpainted black carbon. Keep genuinely
 // neutral dark livery regions low-gloss.
 float gloss=part==17?max(smoothstep(.07,.32,tone),smoothstep(.045,.22,chroma)):1.;
 float paintGloss=mix(mix(.68,.33,gloss),0.320,blueBody*gloss);
 float rough=paint?paintGloss:metal?.29:lens?.21:glass?.16:rubber?.88:part==1?.62:.73;
 ${rain?`rough=paint?mix(rough,.35,mud*.7):glass?.20:rough;`:""}
 rough=clamp(rough+mud*.53+(fine.r-.5)*.055,.15,.98);
 float metalness=metal?.84:part==18?.16:0.;
 vec3 dirt=mix(${vec(splatter)},vec3(.76,.82,.87),soilState.w)*(.78+.42*fine.r);
 vec3 albedo=linearColour(mix(tint,dirt,mud));
 float localAO=clamp(.13+.99*irradiance,.17,1.);
 // Real vertex occlusion and wheel-arch height, not a screen-space vignette.
 float groundAO=mix(.61,1.,smoothstep(.025,.61,rest.z));
 float ao=localAO*groundAO;
 if(part==6||part==7)ao*=.52;
 // Keep diffuse/coat energies distinct: diffuse uses both sky and floor
 // bounce, whereas the glossy coat mirrors the REAL local scenery.
 vec3 env=linearColour(localIBL(R,filteredLobe(rough,n),reflectionMip));
 vec3 skyIrradiance=bodyHemisphere(normalize(vec3(.60*n.xy,.87+.06*n.z)));
 vec3 roadIrradiance=bodyHemisphere(normalize(vec3(.46*n.xy,-.82)));
 float skySide=smoothstep(-.79,.93,n.z);
 // A shaded fir canopy and a sky over white snow are not the same fill.
 // Mean the hemispheres in linear light; the belly can receive road bounce
 // but the enclosed arches and tyre footprint remain dark.
 vec3 sampled=mix(roadIrradiance,skyIrradiance,.16+.70*skySide);
 vec3 fill=ambientLight*(.17+.42*skySide)*(.75+.25*state.z)
    +sampled*(.34+.21*skySide);
 fill*=(.76+.24*sunShadow)*mix(1.,${rain?".88":"0.720"},blueBody);
 vec3 key=keyLight*nL*shade;
 vec3 f0=mix(vec3(.040),albedo,metalness);
 vec3 F=fresnel(f0,nV);
 // Dielectric body paint is not metal. Its buried color layer keeps the
 // diffuse pigment; the top clearcoat owns most grazing reflectance.
 if(paint)F=min(F,vec3(.25));
 vec3 diffuse=albedo*(1.-metalness)*(1.-F)*(fill+key*1.20)*ao;
 vec3 envSpec=env*F*(.60+.40*ao)*(1.-.64*rough)*(paint?.58:1.);
 vec3 spec=directBRDF(f0,filteredLobe(rough,n),nV,nL,nH,vH)*key*1.18;
 ${rain?`// Overcast sky has broad highlights rather than a pinhole light.
 spec=mix(spec,directBRDF(f0,filteredLobe(max(.28,rough),n),nV,nL,nH,vH)*key*.62,(paint||glass)?1.:0.);`:""}
 // Vehicle paint has a thin clear coat over the actual livery; a gentle
 // orange-peel modulation breaks perfect toy-like plastic highlights.
 float clear=paint?pow(1.-mud,2.35)*mix(.14,.79,gloss)*mix(1.,${rain?"1.00":"0.820"},blueBody):0.;
 float clearRough=filteredLobe(clamp(mix(${wet?".147":".183"},0.105,blueBody)+.48*mud+.24*(1.-gloss)+(fine.b-.5)*.030,.125,.68),n);
 vec3 Fcoat=min(fresnel(vec3(${rain?".046":".036"}),nV)*clear,vec3(.40));
 vec3 coated=vec3(0.);
 if(paint){
   // The base layer and smooth clearcoat need different filter footprints.
   // Use the same complete, parallax-corrected world probes at a finer mip
   // for the coat. Restore the compressed bright-sky range, without adding
   // a fixed color or a screen-space highlight to the livery.
   vec3 coatEnv=linearColour(localIBL(R,clearRough*mix(.64,0.600,blueBody),reflectionMip));
   if(blueBody>.01){
      vec3 broad=linearColour(localIBL(R,.58,max(1.,reflectionMip)));
      float sharpY=dot(coatEnv,vec3(.2126,.7152,.0722));
      float broadY=dot(broad,vec3(.2126,.7152,.0722));
      float detail=clamp((sharpY-broadY)/(broadY+.10),-.35,1.2);
      coatEnv*=max(.65,1.+0.240*detail*blueBody);
   }
   // HDR probes already contain real radiance. Never amplify a bright
   // gravel/sky probe into a second light source on the dielectric panel.
   // Bound broad reflection energy relative to the resolved pigment light;
   // leave direct specular sun glints as a separate, localized lobe.
   #ifdef RALLY_HDR
   float radiance=.91;
   #else
   float radiance=1.08;
   #endif
    ${rain?`// Subtle coherent broad overcast lobe sourced from local sky
   // irradiance (real probe), blended below the sharper local reflection.
   float upperRay=smoothstep(.10,.64,R.z);
   coatEnv=mix(coatEnv,max(coatEnv,skyIrradiance*.82),.33*upperRay*(1.-mud));`:""}
 coated=coatEnv*Fcoat*(.73+.27*ao)*radiance;
   float reflected=dot(coated,vec3(.2126,.7152,.0722));
   float budget=max(.080,dot(diffuse,vec3(.2126,.7152,.0722))*.98)*(.86+.64*pow(1.-nV,3.));
    ${rain?`float skyGrazing=smoothstep(.02,.36,R.z)*pow(1.-nV,1.5);
 budget+=.105*skyGrazing*(1.-mud);`:""}
 coated*=min(1.,budget*mix(1.,${rain?".96":"0.760"},blueBody)/max(.0001,reflected));
 }
 vec3 coatSun=directBRDF(vec3(.036),clearRough,nV,nL,nH,vH)*key*clear*.65*mix(1.,1.360,blueBody);
 ${!rain&&!night?`float peakSun=max(max(coatSun.r,coatSun.g),coatSun.b);
 coatSun/=1.+blueBody*max(0.,peakSun-.90)*.46;
 float peakBase=max(max(spec.r,spec.g),spec.b);
 spec/=1.+blueBody*max(0.,peakBase-1.05)*.28;`:""}
 ${rain?`coatSun=directBRDF(vec3(.036),max(.24,clearRough),nV,nL,nH,vH)*key*clear*.37;`:""}
 vec3 col=(diffuse+envSpec*(1.-.43*clear)+spec*(1.-.28*clear))*(1.-Fcoat)+coated+coatSun;
 if(part==14)col+=env*.08*(.4+.6*ao);
 float alpha=0.;
 if(glass){
   // Tinted transparency, grazing reflectance and front/rear scene detail,
   // with the original mesh/cage still visible through the pane.
   vec3 fg=fresnel(vec3(.041),nV);
   // The neutral laminated pane has a strong sky-facing reflection, but
   // a frontal view still transmits the actual cage/cabin. Sharper direct
   // sunlight travels with the real world sun rather than a painted streak.
   col=env*(.29+.86*fg)+vec3(.0033)+spec;
   ${rain?`vec3 dampWorld=linearColour(localIBL(R,.14,reflectionMip));
   col=mix(col,dampWorld*(.20+1.12*fg)+vec3(.0024)+spec,.58);
   col*=1.-.18*mud;`:""}
   alpha=.65+.23*pow(1.-nV,3.)+.065*sky;
   ${rain&&id==="works"?`float windshield=smoothstep(.12,.50,rest.y)*smoothstep(.95,1.12,rest.z)*(1.-smoothstep(.68,.81,abs(rest.x)));
   float transmit=windshield*(1.-pow(1.-nV,3.));
   // Actual cabin visible through a laminated front pane while retaining
   // genuine bright tree/sky reflections at its oblique edges.
   alpha*=1.-.33*transmit;
   col*=1.-.13*transmit;`:""}
   ${id==="works"?`// The stock STI's transparent lens shell must reveal its real lamp
   // reflector and emitter; keep the cabin windows laminated/tinted.
   float lampCover=smoothstep(1.47,1.73,abs(rest.y))*(1.-smoothstep(.99,1.06,rest.z));
   alpha=mix(alpha,.24,lampCover);
   if(tailOptic){col=col*(.50+.55*prism)+env*.075*prism;alpha=mix(alpha,.11+.12*prism,lampCover);}`:""}
 }
 // Analogue pedal pressure controls only real stop emitters. Keep the
 // existing red running lights, lens reflections, and unbraked livery.
 float stop=smoothstep(.015,.76,clamp(state.x,0.,1.));
 ${id==="gr"?"stop*=stop;":""}
 float redLens=smoothstep(.035,.19,C.r)*smoothstep(.02,.20,C.r-max(C.g,C.b));
 float emissive=0.;
 ${brakeLayout}
 if(emissive>.0){
   float lit=emissive*stop;
   // Bright scarlet emitting core with enough underlying lens reflections
   // to retain real material detail at partial pressure and the dark edges.
   col*=1.-${id==="gr"?".08":".34"}*lit;
   col+=${id==="gr"?"vec3(3.40,.068,.020)":"vec3(2.45,.029,.011)"}*lit*(.88+.12*clamp(C.r*2.,0.,1.));
   if(glass)alpha=max(alpha,.88*lit);
 }
 if(lens){
   float brake=part==9?1.:part==8?.31:0.;
   float activeLight=${night?".48":wet?".25":".05"};
   col+=vec3(.88,.027,.009)*brake*activeLight${id==="works"?"*(tailOptic?(.29+.82*prism):.82)":""};
   float stopCell=part==9?1.:part==8?.44*smoothstep(.49,.57,rest.z):0.;
   col+=vec3(2.85,.062,.019)*stopCell*stop${id==="works"?"*(tailOptic?(.14+.48*prism):.60)":""};
   if(part==10)col+=state.y*vec3(.80,.84,.90);
   if(part==16)col+=vec3(${night?"1.5":wet?".27":".016"});
   float fluting=smoothstep(.55,.93,sin(rest.x*470.))*(1.-smoothstep(.0015,.008,fwidth(rest.x)));
   col+=fluting*.052*env;
   ${id==="works"?"if(tailOptic&&part>1)col=col*(.75+.36*prism)+env*.09*prism*resolved;":""}
 }else if(part==13)col+=albedo*${night?".23":".045"};
 // No camera-facing blue or amber night rim. A rim must come from a real
 // reflecting sky/tree/road, an actual lamp, or the resolved stage key.
 pixel=vec4(displayColour(col),alpha);
}`;
}

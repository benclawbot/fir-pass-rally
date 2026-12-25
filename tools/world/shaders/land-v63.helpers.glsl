// LAND_SURFACE_V63: the scan numbers match the existing WRC source atlas.
// Colour scans: snow 03 (5), aerial grass/rock (6), leaf litter (7), arid
// ground (8), stone (9), shingle (12). Packed scans 2/4/10/13 use G relief
// only: their normal channels must never be interpreted as surface colour.
// Runtime layer state consumed by the existing WRC direct and ambient lights.
// Roughness is authored per material; normal and diffuse/AO data are measured.
float landRoughness=.87,landCavity=1.,landWetness=0.,landSeal=.45;
vec2 landTangentSlope(vec3 triplet){return clamp((triplet.rb-.5)*2.,vec2(-.60),vec2(.60));}
vec3 landNormal(vec3 n,vec2 slope,float strength){
 vec3 t=normalize(vec3(n.z,0.,-n.x)+vec3(1e-6));vec3 b=normalize(cross(n,t));
 return normalize(n+(t*slope.x+b*slope.y)*strength);
}
vec3 landResponse(vec3 encoded,vec3 n,vec3 v,float visibility){
 // Isotropic GGX NDF, correlated Smith masking and Schlick dielectric
 // Fresnel. The diffuse stage returns sqrt(linear); combine in linear light.
 float wet=clamp(landWetness*landSeal,0.,1.);
 float r=clamp(mix(landRoughness,max(.25,landRoughness*.59),wet),.25,.97);
 float nv=clamp(dot(n,v),.007,1.),nl=max(0.,dot(n,sunlight));
 vec3 halfVec=normalize(sunlight+v+vec3(.00001));float nh=max(0.,dot(n,halfVec)),vh=max(0.,dot(v,halfVec));
 float a=r*r,a2=a*a,den=nh*nh*(a2-1.)+1.;
 float distribution=a2/(3.141593*den*den);
 float smith=.5/max(.015,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
 float f0=mix(.029,.020,wet),fres=f0+(1.-f0)*pow(1.-vh,5.);
 float skyF=f0+(max(1.-r,f0)-f0)*pow(1.-nv,5.);
 vec3 highlight=keyLight*(distribution*smith*fres*nl*visibility);
 vec3 bounce=ambientLight*skyF*(.064+.13*(1.-r))*landCavity;
 vec3 linear=encoded*encoded*(1.-f0*.49)+min(highlight,vec3(.19+.17*(1.-r)))+bounce;
 return sqrt(max(vec3(0.),linear));
}
const mat2 landTurn=mat2(.782,.623,-.623,.782);
const mat2 landCross=mat2(.457,-.890,.890,.457);
float landLuma(vec3 c){return dot(c,vec3(.299,.587,.114));}
float landCover(float x,float lo,float hi,float aa){
 return smoothstep(lo-aa,hi+aa,x);
}
// A continuous, aperiodic, world-space field at three geological scales.
// Shortest scale is pixel-filtered. No camera-dependent random or tile ID.
vec4 landFields(vec2 q,vec2 warp,float footprint){
 vec2 r=landTurn*(q+warp*65.);
 float broad=worldNoise(r*.0057+vec2(16.3,-4.8));
 float groups=worldNoise(landCross*r*.0211+vec2(-28.7,18.4));
 float patches=worldNoise(landTurn*r*.061+vec2(9.2,13.1));
 float local=worldNoise(landCross*q*.195+warp*1.3-19.6);
 local=mix(local,.5,smoothstep(.64,3.8,footprint));
 return vec4(broad,groups,patches,local);
}

// Dynamic snow is not a uniform RGB glaze. Wind strips steep/exposed faces,
// leaves underlying dark aggregate readable, and settles in the low areas.
vec3 landDepositedSnow(vec3 base,vec3 normal,vec3 position,float cover,float already){
 vec2 p=position.xy;
 float broad=worldNoise(landTurn*p*.023+vec2(1.27,-9.3));
 float narrow=worldNoise(landCross*p*vec2(.025,.097)+vec2(broad,-broad));
 float slope=length(normal.xy)/max(.24,abs(normal.z));
 float windward=dot(normal.xy,vec2(.90,-.44));
 float site=clamp(.38+.30*broad+.27*narrow-.52*slope-.32*windward,0.,1.);
 float amount=smoothstep(.04,.82,cover)*(1.-.58*already)*smoothstep(.16,.66,site+.26*cover);
 float luminance=landLuma(base),speck=landLuma(worldScan(p*.282+vec2(.31*broad,.37*narrow),5));
 vec3 snow=mix(vec3(.686,.771,.833),vec3(.929,.962,.974),clamp(.25+.48*site+.55*(speck-.60),0.,1.));
 return mix(base,snow*(.88+.20*luminance),amount*.85);
}

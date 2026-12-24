// CABIN_MATERIAL_WEAR_V37 — physical scales in cabin-local metres.
// Stable on the surface even when the camera, steering or reflections move.
// Use nearest face plane on beveled hard surfaces; no screen-space wear.
vec2 cabinMaterialUV(vec3 point,vec3 normal){
 vec3 a=abs(normal);return a.y>=a.x&&a.y>=a.z?point.xz:(a.z>=a.x?point.xy:point.yz);
}
float cabinMono(vec3 v){return dot(v,vec3(.2126,.7152,.0722));}
float cabinWearMark(vec2 p,vec2 cell,float probability,float widthM){
 vec2 id=floor(p/cell),q=(fract(p/cell)-.5)*cell;
 float a=enamelSeed(id+vec2(12.1,8.3)),b=enamelSeed(id+vec2(3.7,19.4));
 q-=(vec2(a,b)-.5)*cell*.38;
 vec2 axis=normalize(vec2(.28+1.18*(a-.5),1.));
 vec2 crossAxis=vec2(-axis.y,axis.x);
 float along=dot(q,axis), across=abs(dot(q,crossAxis)+along*along*(b-.5)*3.);
 float len=min(cell.x,cell.y)*(.13+.21*b);
 float taper=1.-smoothstep(.46,1.,abs(along)/len);
 float aa=max(.00009,.65*dot(abs(crossAxis),fwidth(p)));
 float radius=widthM*(.48+.52*taper)*(.65+.68*a);
 float coverage=(1.-smoothstep(max(0.,radius-aa),radius+aa,across))*min(1.,radius/aa);
 return coverage*taper*step(1.-probability,enamelSeed(id+vec2(43.6,5.1)));
}
vec3 cabinFinish(vec2 p){
 // Actual existing fibre/grit maps sampled at two object-space scales.
 // Low-amplitude rubbed patches are distinct from the fine texture.
 float coarse=cabinMono(texture(fibre,p*1.73+vec2(.21,.31)).rgb)-.5;
 float fine=cabinMono(texture(fibre,p*5.9+vec2(.62,.19)).rgb)-.5;
 float rubbed=smoothstep(.49,.64,cabinMono(texture(grit,p*2.3+vec2(.14,.72)).rgb));
 return vec3(coarse,fine,rubbed);
}
float cabinCarbon(vec2 p){
 // Real 2x2 twill: two over, two under. 3.7 mm tow width, with sub-tow
 // highlights attenuated in the pixel footprint; no moire at wide FOV.
 vec2 q=mat2(.96,-.28,.28,.96)*p*270.;
 vec2 cell=floor(q),f=fract(q);
 float over=1.-step(2.,mod(cell.x+cell.y,4.));
 vec2 w=max(fwidth(q),vec2(.0001));
 float resolved=1.-smoothstep(.40,1.22,max(w.x,w.y));
 float crossRidge=mix(.5+.5*cos(6.2831853*(f.y-.5)),.5+.5*cos(6.2831853*(f.x-.5)),over);
 float longitudinal=mix(.5+.5*cos(6.2831853*f.x*3.),.5+.5*cos(6.2831853*f.y*3.),over);
 float strips=1.-smoothstep(.11,.39,max(w.x,w.y));
 float pattern=.31+.28*over+.28*crossRidge+.13*longitudinal*strips;
 return mix(.54,pattern,resolved);
}
// END_CABIN_MATERIAL_WEAR_V37

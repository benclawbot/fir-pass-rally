const houseMaterials=`__BUILDINGS__`;
function terrainMaterial(k){
 const turf={
  fir:[[.115,.181,.072],[.30,.324,.145]],fin:[[.163,.274,.091],[.492,.617,.228]],
  por:[[.22,.32,.089],[.58,.58,.228]],sar:[[.20,.252,.114],[.61,.498,.32]],
  wal:[[.14,.259,.099],[.47,.5,.208]],ger:[[.191,.31,.095],[.56,.553,.27]],
  swe:[[.66,.738,.817],[.946,.972,.99]],alp:[[.28,.248,.179],[.522,.494,.462]]
 }[k];
 const dirt={fin:[.632,.573,.486],por:[.682,.539,.383],sar:[.679,.538,.411],
  wal:[.347,.303,.256],fir:[.244,.197,.144],ger:[.467,.438,.365],swe:[.513,.527,.531],alp:[.375,.372,.362]}[k];
 return `
  vec3 landSample=texture(groundMap,P.xy*${k==="fir"?".46":k==="sar"?".236":k==="swe"?".282":".086"}).rgb;
  vec3 gr=texture(grit,P.xy*.046).rgb;
  vec3 clods=texture(shingleMap,P.xy*.369+.069*gr.rg).rgb;
  vec3 grain=texture(grit,P.xy*1.36).rgb;
  // Actual scan detail at a second rotated scale; break the huge repeated
  // landscape texel into metre-sized soil, leaf litter and rock mottling.
  vec2 diagonal=mat2(.782,.623,-.623,.782)*P.xy;
  vec3 detail=texture(groundMap,diagonal*${k==="fir"?".68":k==="swe"?".94":k==="alp"?".72":".49"}+.116*gr.rb).rgb;
  vec3 soilDetail=texture(soil,P.xy*.71+.078*gr.gb).rgb;
  float coarse=luminance(landSample),detailLum=luminance(detail);
  float soilLum=luminance(soilDetail);
  float ground=clamp(.53+1.15*(gr.g-.5)+.66*(gr.r-.5)+.42*(grain.g-.5),.035,.972);
  float turfMask=smoothstep(.03,.912,ground+.77*(coarse-.37));
  float steep=1.-smoothstep(.58,.96,abs(n.z));
  float path=uv.x+(grain.g-.49)*.32+(gr.g-.47)*.81;
  float erosion=clamp(steep*.92+.40*smoothstep(.53,.91,gr.b)+.19*ground,0.,1.);
  float exposed=max(erosion,1.-smoothstep(.0,${k==="wal"?".68":k==="sar"?"1.236":".468"},path));
  vec3 base=mix(${vec(turf[0])},${vec(turf[1])},turfMask);
  vec3 earth=${vec(dirt)}*(.63+.868*luminance(clods)+.31*(grain.g-.5));
  c=base*(.584+.942*coarse+.404*(grain.r-.5));
  c=mix(c,earth,exposed);
  ${k==="swe"?`
   float plough=smoothstep(.031,1.06,path+.48*(grain.g-.5));
   float dirty=(.33+.56*smoothstep(.33,.79,gr.g))*(1.-plough);
   c=mix(vec3(.875,.92,.965)*(.82+.192*coarse+.141*(grain.r-.5)),earth,dirty*.81);
   c*=.852+.153*smoothstep(.0,1.23,uv.x)+.074*(gr.r-.5);
  `:k==="fir"?`
   c=mix(c,landSample*(.54+.31*ground),.51+.43*(1.-smoothstep(.035,.571,path)));
   c*=.772+.198*C.r;
  `:k==="alp"?`
   float crust=smoothstep(.44,.763,gr.b+.24*(grain.g-.51)+.21*(1.-steep));
   c=mix(c,vec3(.76,.826,.879)*(.78+.34*grain.g),crust);
  `:k==="wal"?`
   c*=vec3(.968,.952,.91);
   float pool=smoothstep(829.,833.,uv.y)*(1.-smoothstep(844.,849.,uv.y));
   c=mix(c,vec3(.57,.522,.432)+.107*(grain.g-.46),pool*(1.-smoothstep(.18,1.4,path)));
  `:k==="sar"?`
   c=mix(c,landSample*vec3(1.225,1.29,1.334),.25+.31*turfMask);
  `:""}
  if(steep>.035${k==="swe"?"&&path>4.65":""}){
   vec3 stone=tourTri(rockMap,P,n,.32);
   c=mix(c,stone*vec3(1.086,1.01,.96)*(.87+.237*grain.r),steep*.82);
  }
  c*=.903+.176*(gr.r-.5)+.081*abs(n.z);
  // Mineral/organic colour variation follows world-space exposure rather
  // than the viewer, and remains identical in the local car probe/mirror.
  float broad=.51+.19*sin(P.x*.113+P.y*.177)+.20*sin(P.x*.031-P.y*.051+1.7);
  float duff=smoothstep(.47,.81,gr.r*.45+gr.g*.32+.31*broad+.18*(soilLum-.5));
  ${k==="swe"?`
   vec3 crystals=mix(vec3(.67,.734,.79),vec3(.99,.997,1.),smoothstep(.34,.76,detailLum));
   c=mix(c,c*crystals*(1.14+.10*grain.b),.41);
   c*=.91+.15*smoothstep(.14,.84,broad);
  `:k==="alp"?`
   c=mix(c,c*(.81+.42*detailLum),.54);
   float scree=smoothstep(.42,.78,gr.g+.24*steep);
   c=mix(c,detail*vec3(1.03,1.0,.93)*.87,scree*steep*.38);
  `:k==="sar"||k==="por"?`
   vec3 dry=mix(vec3(.31,.265,.172),vec3(.66,.555,.36),soilLum);
   c=mix(c,dry*(.77+.32*detailLum),duff*(.28+.23*exposed));
   c*=.82+.38*detailLum+.13*broad;
  `:k==="fir"?`
   // Damp leaf litter and roots alternate with moss between forest trees.
   vec3 litter=mix(vec3(.12,.101,.066),vec3(.34,.24,.129),smoothstep(.18,.73,detailLum));
   c=mix(c,litter,duff*.44);
   c*=.79+.39*detailLum+.10*soilLum;
  `:`
   vec3 humus=mix(vec3(.15,.105,.058),vec3(.36,.281,.124),soilLum);
   c=mix(c,humus,duff*(.24+.24*exposed));
   c*=.80+.35*detailLum+.17*broad;
   c=mix(c,landSample*vec3(.91,1.13,.88)*(.68+.28*detailLum),.24*turfMask*(1.-steep));
  `}
  // Preserve individual leaf edges, mineral clusters and clumps at the near
  // verge, where the earlier wide colour blends lost their local contrast.
  // Reuse the two independently oriented scans above. No screen-space noise,
  // negative mip bias, or additional fragment fetch is involved.
  vec2 grdX=dFdx(P.xy),grdY=dFdy(P.xy);
  float bankCoverage=1.-smoothstep(.030,.162,max(length(grdX),length(grdY)));
  float mineral=luminance(clods);
  float actualEdge=clamp((detailLum-coarse)*1.17+(mineral-.37)*(.24+.32*exposed),-.28,.38);
  c*=1.+bankCoverage*actualEdge*${k==="swe"?".29":k==="fir"?".91":k==="alp"?".54":".72"};
  // POLYHAVEN_STAGE_TERRAIN_V63: additional measured detail only on
  // off-road ground, never the stage-specific roadway material. Existing
  // stage colors, snowline, erosion masks and sun remain authoritative.
  float phRockCover=smoothstep(.10,.73,steep)*smoothstep(.35,1.65,abs(path));
  if(phRockCover>.004){
   vec2 phFace=vec2(dot(P.xy,vec2(.859,.512)),P.z)*vec2(.095,.115)+.19*gr.rb;
   vec4 phRock=houseDetail4(phFace,9);
   c*=1.+(phRock.g-.5)*phRockCover*.61;
   if(passKind==0&&d<100.)n=houseRelief(n,P,phFace,phRock.rgb,.28*phRockCover);
   phMaterialRoughness=phRock.a;phMaterialWeight=phRockCover*.43;
  }
  ${k==="sar"||k==="por"?`
   float phSandCover=clamp(exposed*(1.-steep)*smoothstep(.40,2.10,abs(path)),0.,1.);
   vec2 phSandUV=diagonal*.28+.12*gr.rb;
   vec4 phSand=houseDetail4(phSandUV,10);
   c*=1.+(phSand.g-.5)*phSandCover*.43;
   if(passKind==0&&d<90.)n=houseRelief(n,P,phSandUV,phSand.rgb,.22*phSandCover);
   phMaterialRoughness=mix(phMaterialRoughness,phSand.a,phSandCover);
   phMaterialWeight=max(phMaterialWeight,phSandCover*.35);
  `:k==="swe"?`
   float phSnowCover=(1.-steep)*smoothstep(.35,2.00,abs(path));
   vec2 phSnowUV=diagonal*.32+.10*gr.rb;
   vec4 phSnow=houseDetail4(phSnowUV,11);
   c*=1.+(phSnow.g-.5)*phSnowCover*.27;
   if(passKind==0&&d<90.)n=houseRelief(n,P,phSnowUV,phSnow.rgb,.18*phSnowCover);
   phMaterialRoughness=mix(phMaterialRoughness,phSnow.a,phSnowCover);
   phMaterialWeight=max(phMaterialWeight,phSnowCover*.32);
  `:""}

  // Relief from the actual filtered scan height response, evaluated in the
  // surface tangent plane. Smooth shoulder with distance; no displaced road,
  // new collision or noisy screen-space normals. Near per-pixel rock/soil
  // gradients help the existing sun reveal material relief on shallow banks.
  if(passKind==0&&d<70.){
   float height=(detailLum-.5)*${k==="swe"?".034":k==="sar"||k==="alp"?".082":".057"}+(soilLum-.5)*.025+(grain.r-.5)*.013;
   vec3 dx=dFdx(P),dy=dFdy(P),r1=cross(dy,n),r2=cross(n,dx);
   float determinant=dot(dx,r1);
   vec3 grad=sign(determinant)*(dFdx(height)*r1+dFdy(height)*r2)/max(abs(determinant),.00035);
   float weight=1.-smoothstep(30.,70.,d);
   n=normalize(n-clamp(grad,vec3(-.38),vec3(.38))*weight);
  }
 `;
}
function foliageColour(k){
 const tint={fir:[.77,.86,.79],fin:[.98,1.108,.88],por:[1.105,1.072,.816],
  sar:[1.12,1.04,.827],wal:[.99,1.092,.832],ger:[.994,1.069,.838],
  swe:[.728,.773,.754],alp:[.82,.844,.765]}[k];
 return `
  c*=${vec(tint)};
  float brightness=luminance(c);
  // Rich needle greens, subtler silver-green leaf tops: a more botanical
  // response without increasing global saturation or flattening the crown.
  c=mix(c,vec3(brightness)*vec3(.83,1.04,.84),.13);
  c=mix(vec3(brightness),c,.89);
  // Leaf interiors are cooler, sunlit tips warm, and the world-space
  // root-scale mosaic avoids a forest of identical green silhouettes.
  float tintPatch=textureLod(grit,P.xy*.034+P.z*.011,1.7).g;
  float tip=smoothstep(.13,.48,brightness);
  c*=mix(vec3(.82,.93,.93),vec3(1.07,1.04,.94),tip);
  c*=.90+.16*tip+.11*(tintPatch-.5);
  ${k==="swe"?`
   float snowGrain=texture(grit,P.xy*.304+P.z*.083).r;
   // Snow settles preferentially on upward branchlets; dark gaps and
   // trunks remain visible even inside a heavily frosted crown.
   float frost=smoothstep(.16,.51,brightness+.072*max(n.z,0.)+.205*(snowGrain-.46));
   vec3 cap=vec3(.866,.903,.92)*(.89+.19*snowGrain);
   c=mix(c,cap,.92*frost);
  `:k==="wal"?`
   c=mix(c,c*vec3(1.4,1.,.81),smoothstep(.52,.72,texture(grit,P.xy*.072).r)*.58);
  `:k==="fir"?`
   float autumn=smoothstep(.53,.72,texture(grit,P.xy*.052+.4).g);
   c=mix(c,vec3(1.56,.731,.192)*brightness,.86*autumn);
  `:""}
 `;
}
function trackside(k){
 return `
 }else if(tag==20){
  float grain=texture(grit,P.xy*1.587+P.z*.73).g;
  c=C*(.92+.178*grain);
 }else if(tag==21){
  vec3 albedo=tourTri(rockMap,P,n,.47);
  vec3 pores=tourTri(shingleMap,P,n,1.105);
  c=C*(.32+1.25*albedo+.41*pores);
  c*=.82+.19*max(n.z,.0);
 }else if(tag==30){
  vec4 fan=texture(peopleMap,uv,-.23);
  if(fan.a<.365)discard;
  // Clothing changes are stable per world anchor. The original person's
  // face, hands, camera, boots and marshal safety jacket stay untouched.
  vec2 local=fract(uv*vec2(8.,2.));
  float col=floor(uv.x*8.);
  vec3 wardrobe=fan.rgb;
  if(col<6.9&&fanStyle.x>.19){
   float y=local.y;
   float lum=dot(fan.rgb,vec3(.213,.715,.072));
   float skin=smoothstep(.018,.073,fan.r-fan.g)*smoothstep(.017,.07,fan.g-fan.b)*
    (1.-smoothstep(.10,.23,fan.r-fan.g))*smoothstep(.18,.42,lum);
   float material=smoothstep(.145,.205,y)*(1.-smoothstep(.475,.57,y))*(1.-skin);
   // Jackets retain their folds, specularity, logos and seams rather
   // than a uniform flat colour fill. Common outdoor jacket colours.
   // Discrete neutral/earth/blue outerwear, avoiding impossible violet
   // skin-like dyes. Bright original spectator colours remain in ~19%.
   float hue=fract(fanStyle.y*7.683+fanStyle.x*2.531);
   vec3 dye=hue<.18?vec3(.29,.37,.29):hue<.32?vec3(.50,.33,.18):
    hue<.45?vec3(.18,.30,.39):hue<.59?vec3(.30,.33,.35):
    hue<.72?vec3(.44,.24,.23):hue<.87?vec3(.36,.32,.26):
    vec3(.25,.30,.25);
   float natural=dot(dye,vec3(.213,.715,.072));
   vec3 shaded=dye*clamp(lum/(natural+.024),.15,2.4);
   float adjust=1.-smoothstep(.52,.90,lum)*.32;
   float value=mix(.78,1.08,fract(fanStyle.x*9.2));
   wardrobe=mix(wardrobe,shaded*value,material*.83*adjust);
   // Slight variation in trouser/jean washes, never across the face.
   float jeans=smoothstep(.55,.61,y)*(1.-smoothstep(.88,.95,y));
   wardrobe=mix(wardrobe,wardrobe*mix(vec3(.85,.93,1.11),vec3(1.11,.97,.85),fanStyle.y),jeans*.56);
  }
  c=wardrobe*C*(.91+.09*smoothstep(.006,.34,1.-local.y));
  ${k==="alp"?"c*=2.46;":""}
  n=vec3(0.,0.,1.);
 }else if(tag==31){
  // Corrugated crash barrier, including a grazing sky reflection.
  float grain=texture(grit,uv*vec2(.51,1.7)).b;
  float glint=.076+.47*pow(1.-abs(dot(n,ray/d)),3.);
  c=mix(C*(.73+.38*grain),tourLandscape(reflect(ray/d,n)),glint);
  // The steel is not self-emissive. A restrained return appears only
  // where beams actually reach the facing rail; avoid blown white strips.
  c+=min(headlamps(P),vec3(2.))*.016;
 }else if(tag==32){
  c=mix(C,vec3(.895,.884,.85),step(.5,fract(uv.x*2.2+uv.y*.42)));
 }else if(tag==33){
  vec2 net=uv*vec2(17.,12.);
  float strand=min(abs(fract(net.x)-.5),abs(fract(net.y)-.5));
  float meshWidth=.075+.23*smoothstep(18.,67.,d);
  if(strand>meshWidth)discard;
  c=C;
 }else if(tag==34){
  // Each midline tip lies further along +U than its two arms.
  float arrow=fract(uv.x*3.+.66*abs(uv.y-.5));
  c=dot(n,ray)<0.?mix(C,vec3(.914,.912,.87),step(.5,arrow)):vec3(.42,.43,.42);
 }else if(tag==35){
  // Jump distance marker. Values 15 to 40 in 5 m increments.
  float number=floor(C.r+.5),col=step(.5,uv.x);
  int digit=int(mix(floor(number*.1),mod(number,10.),col));
  int bits=digit==1?6:digit==2?91:digit==3?79:digit==4?102:digit==5?109:63;
  vec2 q=vec2(fract(uv.x*2.),uv.y);
  int horizontal=q.y>.68?1:q.y<.32?8:64;
  int vertical=q.x>.5?(q.y>.5?2:4):(q.y>.5?32:16);
  float y=abs(q.y-.50);
  bool lit=(((bits&horizontal)!=0)&&min(y,abs(y-.322))<.058&&abs(q.x-.5)<.327)||
           (((bits&vertical)!=0)&&abs(abs(q.x-.5)-.246)<.082&&y<.331);
  c=lit||uv.y>.904?vec3(.031,.038,.049):vec3(.923,.916,.868);
 }else if(tag==36){
  vec3 rough=tourTri(rockMap,P,n,.623);
  vec2 course=uv/vec2(.388,.211);
  course.y+=(rough.g-.48)*.56;
  course.x+=floor(course.y)*.37+(rough.r-.5)*.54;
  vec2 joint=abs(fract(course)-.5);
  float rim=max(joint.x,joint.y);
  float stone=fract(sin(dot(floor(course),vec2(83.67,22.91)))*8967.);
  c=C*(.41+1.36*rough)*(.78+.46*stone)*(1.-.49*smoothstep(.37,.50,rim));
 }else if(tag==37){
  c=C*(.76+.35*texture(grit,uv).r)+headlamps(P)*C*.74;
 }else if(tag==38){
  c=C;
 }else if(tag==39){
  vec2 pos=uv-.5;
  float r=length(pos);
  if(r>.494)discard;
  c=mix(vec3(.934,.93,.89),C,smoothstep(.361,.39,r));
 }else if(tag==43){
  c=C+vec3(.274);
 }else if(tag==44){
  // Weathered stucco: actual cracked plaster scan, damp base/olive stains.
  // POLYHAVEN_MASONRY_V63: worn plaster and exposed brick in local patches.
  vec2 q=uv*.58;vec4 basePlaster=houseDetail4(q*.91,7),exposedBrick=houseDetail4(q*.78,6);
  float exposedBrickMask=smoothstep(.43,.70,texture(grit,uv*.24+P.xy*.019).g)*(.25+.45*(1.-smoothstep(.3,2.25,uv.y)));
  vec4 phPlaster=mix(basePlaster,exposedBrick,exposedBrickMask);
  vec3 oldPlaster=houseDetail(q,4),plaster=mix(oldPlaster,phPlaster.rgb,.62);
  plaster.g=clamp(.5+(oldPlaster.g-.5)*.80+(phPlaster.g-.5)*1.05,.04,.96);
  phMaterialRoughness=phPlaster.a;phMaterialWeight=.48;
  float streak=texture(grit,uv*vec2(1.77,.145)+P.xy*.02).r;
  c=C*(.63+.75*plaster.g)*(.87+.27*streak);
  float moss=houseMoss(uv,P,n,plaster.g,.93);
  c=mix(c,vec3(.23,.25,.10)*(.72+.55*plaster.g),moss*.61);
  c*=1.-.15*smoothstep(.58,.81,streak)*(1.-smoothstep(.2,2.1,uv.y));
  n=houseRelief(n,P,q,plaster,.35);
 }else if(tag==41){
  float seam=sin(uv.y*123.+2.*sin(uv.x*6.283));
  c=C*(.92+.062*seam+.173*texture(grit,uv*2.).r);
 }else if(tag==40){
  // Painted gate and raised marker faces.
  float gritTone=texture(grit,P.xz*1.708+P.y).g;
  c=C*(.925+.137*gritTone);
 `;
}
function shade(program,src,stage){
 const k=stage?.typ||"fir",night=k==="alp";
 // Only the cockpit opts into this block. The fragment template’s neutral
 // fallback can still be compiled independently by the legacy shader check.
 if(program==="Cockpit")return src.replace("// FIR_CABIN_STAGE_PROFILE",
  "#define FIR_CABIN_STAGE_LIGHT 1\n"+sceneryLight(k)+"\nconst bool cabinNight="+(night?"true":"false")+";");
 if(program==="Asphalt")return roadShader(k);
 if(program==="Clouds")return `#version 300 es
precision highp float;
in vec3 ray;
uniform vec4 eye,info;
out vec4 pixel;
${sceneryLight(k)}
${k!=="alp"?`
uniform sampler2D skyRadiance;
uniform int skyCapture;
vec3 capturedOvercast(vec3 r){
 float phi=atan(r.y,r.x),el=asin(clamp(r.z,-1.,1.));
 vec2 uv=vec2(${glFloat(climates[k][5])}+phi*.15915494,clamp(.5-(el-${k==="wal"?".061":k==="por"?".033":k==="sar"?".038":k==="swe"?".024":".014"})*.31830989,.004,.996));
 vec3 encodedSky=textureLod(skyRadiance,uv,.15).rgb;
 vec3 light=encodedSky*encodedSky*6.;
 ${["fin","por","sar","swe"].includes(k)?`// Preserve the authored key-sun position, not the source photo's disk.
 float toward=max(0.,dot(r,sunlight));
 light+=keyLight*(1.45*pow(toward,2200.)+.08*pow(toward,96.));`:""}
 // Ground below the horizon remains supplied by the actual local scene.
 return mix(tourLandscape(r),pow(max(light,vec3(0.)),vec3(1./2.2)),smoothstep(-.075,.065,r.z));
}`:""}
void main(){vec3 r=normalize(ray);vec3 colour=tourLandscape(r);
${k!=="alp"?`
#ifdef RALLY_HDR
 if(skyCapture!=0){vec3 hdrSky=capturedOvercast(r);float weight=skyCapture==2?.47:${k==="fir"||k==="wal"?".81":".64"};colour=sqrt(mix(colour*colour,hdrSky*hdrSky,weight));}
#endif`:""}
pixel=vec4(colour,1.);}`;
 if(program==="Forest edge")return `#version 300 es
precision highp float;
in vec3 P,C,leafNormal;
in vec2 uv;
flat in int tuft;
flat in float coverAlpha,crownRepeat,profileFade;
uniform vec4 eye,drive,plane,info;
uniform int passKind;
uniform sampler2D forestMap,vergeMap,grit,trees,groundMap;
out vec4 pixel;
${sceneryLight(k)}
void main(){
 if(coverAlpha<.9999){
  ivec2 p=ivec2(gl_FragCoord.xy);
  int a=2*((p.x^p.y)&1)+(p.y&1),b=2*(((p.x^p.y)>>1)&1)+((p.y>>1)&1);
  if((float(4*a+b)+.5)/16.>=coverAlpha)discard;
 }
 if(passKind==2&&dot(plane.xyz,P)<plane.w-.023)discard;
 vec3 ray=P-eye.xyz;
 float d=max(.01,length(ray));
 vec4 m;
 if(tuft==2){
  vec2 atlas=uv*4.,cell=floor(atlas),shape=(fract(atlas)-.025)/.95,
   local=shape*crownRepeat;
  vec2 tile=floor(local),f=fract(local);
  float hash=fract(sin(dot(tile+cell*12.7,vec2(12.9898,78.233)))*43758.5453);
  int original=int(cell.x+4.*cell.y),selected=original<4?int(floor(hash*4.)):
   original>=10?10+int(floor(hash*2.)):4+int(floor(hash*6.));
  // Rotate/mirror a smaller real bough image in each tile, using
  // unwrapped UV gradients to prevent tile-boundary mipmap shimmer.
  vec2 gx=dFdx(local)*.238,gy=dFdy(local)*.238;
  if(hash<.50){f.x=1.-f.x;gx.x=-gx.x;gy.x=-gy.x;}
  if(hash>.75){f=f.yx;gx=gx.yx;gy=gy.yx;}
  vec2 coord=(vec2(selected%4,selected/4)+.025+f*.95)*.25;
  m=textureGrad(trees,coord,gx,gy);
  // An organic ellipse boundary rather than the rectangular card outline.
  // Also attenuate a grazing sheet's subpixel side before it becomes a
  // bright blade. Other branch angles remain visible; geometry is fixed.
  float edge=1.-smoothstep(.68,.99,length(shape*2.-1.));
  float facing=smoothstep(.055,.30,abs(dot(normalize(leafNormal),normalize(-ray))));
  m.a*=edge*facing;
 }else{
  m=tuft==1?texture(vergeMap,uv,-.48):texture(forestMap,uv,-.43);
  if(tuft==0)m.a*=profileFade;
 }
 // No switching between competing geometry at a distance threshold.
 if(m.a<(tuft==1?.217:tuft==2?.245:.32))discard;
 vec3 n=normalize(leafNormal);
 vec3 c=C*m.rgb;
 if(tuft!=1){${foliageColour(k)}}
 float shadow=sceneryVisibility(P,n,passKind);
 float blade=smoothstep(.046,.46,m.g)*m.a;
 vec3 flux=incident(P,n,shadow,tuft==1?.83:.52);
 if(passKind==0)flux+=scanBounce(textureLod(groundMap,P.xy*.12,3.).rgb,n,shadow);
 // Real alpha-cut foliage, not a glowing outline: scatter appears inside
 // the blade where light arrives from behind, not in bark or sky pixels.
 if(tuft!=1)flux+=leafFlux(n,ray/d,shadow,blade);
 c=sceneryDiffuse(c,flux);
 pixel=vec4(atmosphere(c,ray,d,passKind),passKind==1?d/(d+6.):1.);
}`;
 if(program==="Forest floor"||program==="Foliage"){
  const plants=program==="Foliage";
  // Separate shaders keep the ground material branches out of the leaf
  // overdraw. Trunk bark and the existing folded bough atlases are reused.
  const before=src.indexOf(" if(tag==3){"),start=src.indexOf(" }else if(tag==2){",before);
  const end=src.indexOf(" }else if(tag==5){",start),tail=src.indexOf(" float value=dot(c,",end);
  if(before<0||start<0||end<0||tail<0)throw Error("Unexpected stage material template");
  const body=plants?src.slice(before,start).replace(" }else if(tag==4){",foliageColour(k)+" }else if(tag==4||tag==44||tag==45){")+
   `
    if(tag==44||tag==45){
     // Silver birch has white papery bark with lenticels; aspen carries
     // a smokier smooth grey. Dark branch scars remain visible at the base.
     vec3 fibres=texture(grit,uv*vec2(.63,.11)+.17).rgb;
     vec3 shortGrain=texture(grit,uv*vec2(1.62,.077)+.46).rgb;
     float paperCracks=smoothstep(.57,.76,fibres.r)*smoothstep(.39,.65,fibre.g);
     // Separate irregular horizontal lenticels. A hashed/offset cell
     // controls each scar so circumferential bark rings cannot form.
     vec2 cell=vec2(uv.x*7.,uv.y*5.7);
     vec2 ij=floor(cell),q=fract(cell);
     float seed=fract(52.982*fract(dot(ij,vec2(.06711056,.00583715))));
     vec2 loc=vec2(.24+.52*seed,.20+.61*fract(seed*7.63));
     vec2 p=q-loc;
     float barkAA=clamp(max(fwidth(cell.x)*.10,fwidth(cell.y)*.45),.009,.21);
     float stroke=max(abs(p.x)-(.09+.26*seed),
                      abs(p.y+.14*p.x+.061*(fibres.r-.5))-(.012+.08*seed*seed));
     float lenticel=(1.-smoothstep(-barkAA,barkAA,stroke))*smoothstep(.11,.35,seed);
     float oldScars=smoothstep(.45,.74,fibres.g+.19*(fibre.r-.45))*smoothstep(.28,.61,grain);
     float foot=exp(-uv.y*.71);
     vec3 paper=tag==44?vec3(.76,.77,.71):vec3(.53,.56,.47);
     vec3 cork=vec3(.15,.14,.12)*(.53+.72*furrow);
     float patchiness=.82+.30*grain+.16*(fibres.b-.50);
     c=mix(paper*(.68+.46*furrow+.11*grain)*patchiness,cork,max(.87*oldScars,.98*lenticel)*(.64+.36*fibres.g));
     c=mix(c,cork,.48*foot+.35*paperCracks);
    }else{
     // Rough plated Scots-pine bark stays brown, with a muted mossy
     // foot. Visible upper trunk cannot pick up the foliage's green tint.
     float neutral=luminance(c);
     c=mix(c,vec3(neutral)*vec3(1.24,.86,.67),.56);
    }
   }else{c*=.683;}
   `:`
   // Terrain vertex channels encode material masks/light, NOT display RGB.
   // Use identical textured earth/snow/grass on the main, mirror and probe
   // passes. Otherwise saturated metadata appears as false reflections.
   if(tag==2){
    ${terrainMaterial(k)}
   ${houseMaterials}
   ${trackside(k)}
   ${src.slice(end,tail)}`;
  return src.slice(0,before).replace("void main(){",`
uniform sampler2D groundMap,shingleMap,rockMap,peopleMap;
${plants?"":"flat in vec2 fanStyle;"}
${sceneryLight(k)}
${plants?"":carShadowGLSL}

uniform sampler2D houseScan;
const float houseWetness=${({fir:.93,fin:.57,por:.38,sar:.22,alp:.48,swe:.22,ger:.67,wal:.91}[k]).toFixed(3)};
const bool houseSlate=${k==="alp"||k==="wal"?"true":"false"};
// POLYHAVEN_SHARED_ATLAS_V63: preserve six existing cells; new stone,
 // plaster and three terrain scans use R/B normal, G diffuse/AO, A roughness.
float phMaterialRoughness=1.,phMaterialWeight=0.;
vec4 houseDetail4(vec2 q,int tile){
 vec2 cell=vec2(float(tile%3),float(tile/3)),atlas=vec2(3.,4.);
 vec2 coord=(cell+(vec2(16.)+fract(q)*480.)/512.)/atlas;
 vec2 span=vec2(480./512.)/atlas;
 vec2 gx=dFdx(q),gy=dFdy(q);float farFade=smoothstep(.09,.25,max(length(gx),length(gy)));
 return mix(textureGrad(houseScan,coord,gx*span,gy*span),vec4(.5,.5,.5,tile<6?1.:.84),farFade);
}
vec3 houseDetail(vec2 q,int tile){return houseDetail4(q,tile).rgb;}
vec3 phMaterialResponse(vec3 encoded,vec3 n,vec3 v,float visibility){
 if(phMaterialWeight<.001)return encoded;
 float rough=clamp(phMaterialRoughness,.48,.98),a=rough*rough,a2=a*a;
 float nv=max(.02,dot(n,v)),nl=max(0.,dot(n,sunlight));vec3 h=normalize(v+sunlight+vec3(1e-6));
 float nh=max(0.,dot(n,h)),vh=max(0.,dot(v,h)),den=nh*nh*(a2-1.)+1.;
 float D=a2/(3.141593*den*den),G=.5/max(.02,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
 float F=.035+.965*pow(1.-vh,5.);
 vec3 spec=min(vec3(.048),keyLight*(D*G*F*nl*visibility*phMaterialWeight));
 return sqrt(max(vec3(0.),encoded*encoded+spec));
}
vec3 houseRelief(vec3 n,vec3 position,vec2 q,vec3 scan,float amount){
 vec3 dx=dFdx(position),dy=dFdy(position);
 vec2 ux=dFdx(q),uy=dFdy(q);
 float det=ux.x*uy.y-ux.y*uy.x;
 if(abs(det)<1e-8)return n;
 vec3 T=normalize((dx*uy.y-dy*ux.y)*sign(det)+vec3(1e-9));
 vec3 B=normalize((dy*ux.x-dx*uy.x)*sign(det)+vec3(1e-9));
 vec2 slope=(scan.rb-.5)*2.*amount;
 return normalize(n+T*slope.x+B*slope.y);
}
float houseMoss(vec2 local,vec3 point,vec3 n,float detail,float strength){
 // Stable irregular colonies at the damp foot and on less insolated faces.
 // Location is in world metres, not camera-space. Mix actual dark scan
 // relief and several scales of the existing scanned organic grit.
 float shade=1.-max(0.,dot(n,sunlight));
 float foot=1.-smoothstep(.14,1.9,max(0.,local.y));
 vec3 m=texture(grit,point.xy*.65+point.z*.22).rgb;
 float tiny=texture(grit,local*vec2(2.2,1.47)+point.xy*.015).g;
 float colonies=smoothstep(.51,.78,.45*m.g+.35*m.r+.25*tiny+.20*(1.-detail)+.10*shade);
 float damp=(.19+.81*foot)*(.28+.72*shade)*houseWetness;
 return clamp(colonies*damp*1.45*strength,0.,.85);
}

vec3 tourTri(sampler2D tex,vec3 p,vec3 n,float scale){
 vec3 w=pow(abs(n)+vec3(.01),vec3(5.));w/=max(.001,w.x+w.y+w.z);
 return texture(tex,p.yz*scale).rgb*w.x+texture(tex,p.xz*scale).rgb*w.y+texture(tex,p.xy*scale).rgb*w.z;
}
void main(){`)+body+`
 vec3 normal=tag==2&&n.z<.0?-n:n;
 float direct=sceneryVisibility(P,normal,passKind);
 vec3 flux=incident(P,normal,direct,${plants?"tag==3?.76:.30":"tag==30?.82:.19"});
 if(passKind==0||passKind==1)flux+=scanBounce(textureLod(groundMap,P.xy*.12,3.).rgb,normal,direct);
 ${plants?"if(tag==3)flux+=leafFlux(normal,ray/max(d,.001),direct,smoothstep(.034,.40,luminance(c)));":""}
 c=sceneryDiffuse(c,flux);
 c=phMaterialResponse(c,normal,-normalize(ray),direct);
 ${night?`
  if(tag==25)c+=C*vec3(5.6,2.18,.65)*(.72+.18*texture(grit,P.xy).g);
  if(tag==37)c+=C*headlamps(P)*.68;
 `:""}
 if(tag==38)c=C;
 ${plants?"":"if(tag==2&&passKind==0)c=footprint(c,P,direct);"}
 pixel=vec4(atmosphere(c,ray,max(.001,d),passKind),passKind==1?d/(d+6.):1.);
}`;
 }
 if(program==="Windscreen"){
  if(!stage?.rain&&k!=="fir"){
   src=src.replace("float amount=sat(bead.a);","fresh=0.;fringe=0.;streak=vec2(0.);float amount=0.;")
     .replace("c+=.021*(1.-inside)+.017*scratches;","c+=.004*scratches;");
  }
  // Shorter shutter and controlled veiling glare preserve distant detail.
  src=src.replace("eye.w*.00192","eye.w*.00094").replace("blur/7.,.754","blur/7.,.593")
   .replace("vec3(.061,.061,.063)*glow",night?"vec3(.006,.008,.012)*glow":"vec3(.021,.022,.023)*glow")
   .replace("c=c*.947+vec3(.016,.018,.018);",night?"c=c*.993+vec3(.001,.002,.003);":"c=c*.978+vec3(.006,.008,.009);");
 }
 if(program==="Lens"){
  src=src.replace("texel*.775","texel*.586").replace("c=.427*raw","c=.618*raw").replace(")*.14325",")*.0955")
   .replace("c+=.091*max(halo-.418,0.)+.083*max(wide-.321,0.);",
    "c+=.082*max(halo-.657,0.)+.073*max(wide-.631,0.);").replace("-.5)*.013","-.5)*.009");
 }
 return src;
}

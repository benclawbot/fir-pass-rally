const houseMaterials=`__BUILDINGS__`;
function terrainMaterial(k){
 const turf={
  fir:[[.124,.18,.066],[.271,.272,.124]],fin:[[.227,.334,.081],[.634,.691,.246]],
  por:[[.245,.341,.083],[.622,.591,.202]],sar:[[.243,.28,.12],[.697,.543,.325]],
  wal:[[.192,.221,.105],[.585,.472,.232]],ger:[[.228,.307,.092],[.614,.541,.295]],
  swe:[[.66,.738,.817],[.946,.972,.99]],alp:[[.28,.248,.179],[.522,.494,.462]]
 }[k];
 const dirt={fin:[.632,.573,.486],por:[.682,.539,.383],sar:[.679,.538,.411],
  wal:[.347,.303,.256],fir:[.244,.197,.144],ger:[.467,.438,.365],swe:[.513,.527,.531],alp:[.375,.372,.362]}[k];
 return `
  vec3 landSample=texture(groundMap,P.xy*${k==="fir"?".46":k==="sar"?".236":k==="swe"?".282":".086"}).rgb;
  vec3 gr=texture(grit,P.xy*.046).rgb;
  vec3 clods=texture(shingleMap,P.xy*.369+.069*gr.rg).rgb;
  vec3 grain=texture(grit,P.xy*1.36).rgb;
  float coarse=luminance(landSample);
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
  ${k==="por"||k==="fin"||k==="ger"||k==="wal"?`
   float variation=.47+.20*sin(P.x*.406+P.y*.571)+.245*sin(P.x*.034+P.y*.085+1.45);
   c*=.868+.172*variation+.163*grain.b;
   c=mix(c,.743*landSample*vec3(1.,1.096,.938),.303*turfMask*(1.-steep));
  `:""}
 `;
}
function foliageColour(k){
 const tint={fir:[.765,.81,.746],fin:[1.17,1.167,.762],por:[1.128,1.067,.68],
  sar:[1.145,1.074,.812],wal:[1.209,1.023,.744],ger:[1.04,1.059,.732],
  swe:[.728,.773,.754],alp:[.82,.844,.765]}[k];
 return `
  c*=${vec(tint)};
  float brightness=luminance(c);
  c=mix(vec3(brightness),c,.89);
  c*=.88+.16*smoothstep(.11,.458,brightness);
  ${k==="swe"?`
   float frost=smoothstep(.185,.45,brightness+.093*n.z+.12*(texture(grit,P.xy*.304+P.z*.083).r-.5));
   c=mix(c,vec3(.713,.797,.864),.86*frost);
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
  c=fan.rgb*C*(.91+.09*smoothstep(.006,.34,1.-fract(uv.y*2.)));
  ${k==="alp"?"c*=2.46;":""}
  n=vec3(0.,0.,1.);
 }else if(tag==31){
  // Corrugated crash barrier, including a grazing sky reflection.
  float grain=texture(grit,uv*vec2(.51,1.7)).b;
  float glint=.076+.47*pow(1.-abs(dot(n,ray/d)),3.);
  c=mix(C*(.73+.38*grain),tourLandscape(reflect(ray/d,n)),glint);
  c+=headlamps(P)*.195;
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
  vec3 wash=texture(rockMap,uv*.48).rgb;
  float streaks=texture(grit,uv*vec2(.98,.135)).r;
  float marks=texture(grit,uv*.16).r;
  c=C*(.65+.33*wash+.23*streaks+.16*marks);
  c*=1.-.18*smoothstep(3.9,5.82,uv.y)-.14*(1.-smoothstep(.166,1.45,uv.y));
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
 if(program==="Asphalt")return roadShader(k);
 if(program==="Clouds")return `#version 300 es
precision highp float;
in vec3 ray;
uniform vec4 eye,info;
out vec4 pixel;
${sceneryLight(k)}
void main(){pixel=vec4(tourLandscape(normalize(ray)),1.);}`;
 if(program==="Forest edge")return `#version 300 es
precision highp float;
in vec3 P,C;
in vec2 uv;
flat in int tuft;
flat in float coverAlpha;
uniform vec4 eye,drive,plane,info;
uniform int passKind;
uniform sampler2D forestMap,vergeMap,grit;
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
 vec4 m=tuft==1?texture(vergeMap,uv,-.48):texture(forestMap,uv,-.43);
 if(m.a<(tuft==1?.217:.33))discard;
 vec3 n=vec3(0.,0.,1.);
 vec3 c=C*m.rgb;
 if(tuft==0){${foliageColour(k)}}
 float shadow=d>72.||passKind!=0?1.:shelter(P,n);
 c*=incident(P,n,shadow,.42);
 pixel=vec4(atmosphere(c,ray,d),passKind==1?d/(d+6.):1.);
}`;
 if(program==="Forest floor"||program==="Foliage"){
  const plants=program==="Foliage";
  // Separate shaders keep the ground material branches out of the leaf
  // overdraw. Trunk bark and the existing folded bough atlases are reused.
  const before=src.indexOf(" if(tag==3){"),start=src.indexOf(" }else if(tag==2){",before);
  const end=src.indexOf(" }else if(tag==5){",start),tail=src.indexOf(" float value=dot(c,",end);
  if(before<0||start<0||end<0||tail<0)throw Error("Unexpected stage material template");
  const body=plants?src.slice(before,start).replace(" }else if(tag==4){",foliageColour(k)+" }else if(tag==4){")+
   `
    ${k==="fin"||k==="swe"?`float silver=smoothstep(.47,.69,texture(grit,P.xy*.07).r);
     c=mix(c,vec3(.662,.66,.605)*(.38+.97*tex.r),silver*.83);`:""}
   }else{c*=.683;}
   `:`
   // Terrain vertex channels are material metadata, not display RGB.
   if(tag==2){
    ${terrainMaterial(k)}
   ${houseMaterials}
   ${trackside(k)}
   ${src.slice(end,tail)}`;
  return src.slice(0,before).replace("void main(){",`
uniform sampler2D groundMap,shingleMap,rockMap,peopleMap;
${sceneryLight(k)}
${plants?"":carShadowGLSL}
vec3 tourTri(sampler2D tex,vec3 p,vec3 n,float scale){
 vec3 w=pow(abs(n)+vec3(.01),vec3(5.));w/=max(.001,w.x+w.y+w.z);
 return texture(tex,p.yz*scale).rgb*w.x+texture(tex,p.xz*scale).rgb*w.y+texture(tex,p.xy*scale).rgb*w.z;
}
void main(){`)+body+`
 vec3 normal=tag==2&&n.z<.0?-n:n;
 float direct=d>72.||passKind!=0?1.:shelter(P,normal);
 c*=incident(P,normal,direct,${plants?"tag==3?.78:.34":"tag==30?.81:.23"});
 ${night?`
  if(tag==25)c+=C*vec3(5.6,2.18,.65)*(.72+.18*texture(grit,P.xy).g);
  if(tag==37)c+=C*headlamps(P)*.68;
 `:""}
 if(tag==38)c=C;
 ${plants?"":"if(tag==2&&passKind==0)c=footprint(c,P,direct);"}
 pixel=vec4(atmosphere(c,ray,max(.001,d)),passKind==1?d/(d+6.):1.);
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

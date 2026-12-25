// Surface zones are the tyre model's zones. Only wear, exposed aggregate
// and micro-reflections move across their boundaries.
function roadShader(k){
 const tints={fir:[.209,.218,.23],fin:[.70,.625,.536],por:[.77,.661,.512],sar:[.746,.594,.413],
  ger:[.586,.573,.533],swe:[.84,.885,.92],wal:[.354,.317,.27],alp:[.297,.301,.309]};
 const gravel=['por','fin','sar','wal'].includes(k);
 const wet=['fir','wal','alp','swe'].includes(k);
 const raining=k==='fir'||k==='wal';
 const width={fin:2.83,por:2.93,sar:2.72,ger:3.52,swe:3.09,wal:2.91,alp:3.07,fir:2.32}[k];
 const scale={fin:.418,por:.369,sar:.428,ger:.392,swe:.295,wal:.58,alp:.41,fir:.52}[k];
 const rutWeight={fin:'.135',por:'.094',sar:'.145',wal:'.24'}[k];
 const material={
 fir:`
  // Rain through a canopy. Little ridges of gravel and leaf litter interrupt
  // the reflection along the edges, while smooth pools reveal the tree line.
  float spill=smoothstep(.827,1.04,edge+.115*(rough.r-.48)+.098*(chippings.r-.5));
  c*=.88+.18*variation+.33*(grain-.5)+.17*(rough.b-.5)-.12*swept;
  float layerMask=broken+.07*rut+.043*swept+.042*(grain-.5);
  float pools=smoothstep(.519,.712,layerMask);
  water=clamp(.385+.44*pools+.21*layerMask+.12*(scan.g-.5)-.45*spill,.08,.96);
  smoothFilm=pools;
  vec3 leaves=texture(groundMap,P.xy*.468).rgb;
  c=mix(c,leaves*vec3(.72,.646,.55),spill*.82);
  c*=.95+.086*C.r;
 `,
 ger:`
  float block=floor((p.y+8.)/5.8);
  float left=step(.0,p.x);
  float offset=.012*sin(block*4.7);
  vec2 gap=abs(vec2(p.x+offset,p.y+8.-5.8*floor((p.y+8.)/5.8+.5)));
  float line=min(gap.x,gap.y)+.012*(grain-.5);
  float fw=clamp(min(fwidth(p.x),fwidth(p.y)),.006,.12);
  float seam=1.-smoothstep(.012,.032+fw*.42,line);
  float crack=1.-smoothstep(.024,.058+.057*rough.g,line);
  float id=fract(sin(block*11.147+left*3.142)*4262.38);
  c*=.93+.102*id+.075*variation-.051*swept-.057*rut;
  c*=1.-.46*seam-.16*crack;
  c=mix(c,c*vec3(.68,.674,.63),smoothstep(.74,.985,edge)*(.26+.62*rough.g));
  float groundIn=smoothstep(.65,.98,edge+.12*(scatter-.5))*.52;
  c=mix(c,chippings*vec3(1.03,1.,.94),groundIn);
  vec3 blacktop=vec3(.255,.25,.248)*(.72+.49*grain+.12*rough.g-.128*swept);
  c=mix(c,blacktop,smoothstep(.38,.63,C.g+.15*(rough.g-.49)));
 `,
 swe:`
  // White ridges remain between dirty, compacted tracks. Rut depth varies
  // along the course and a separate transferred ice mask controls gloss.
  float groove=clamp(.77*rut+.42*swept+.24*threads+.22*(rough.b-.5),0.,1.);
  float scour=smoothstep(.15,.83,.28+.58*variation+.24*large.g);
  float dirty=groove*(.55+.56*scour)+.25*C.g;
  vec3 crust=vec3(.865,.906,.954)*(.895+.132*rough.r+.072*grain+.043*(broken-.5));
  // Repeated passes compact and glaze snow before they uncover dirt.
  // Cool packed lanes are lighter than mud; only strongly scoured patches
  // reveal the gravel bed. Ridges retain their white diffuse snow response.
  float dirtyBed=smoothstep(.61,.95,scour+.16*(large.b-.5));
  vec3 polish=mix(vec3(.638,.699,.739),vec3(.417,.403,.378),dirtyBed*.82);
  c=mix(crust,polish*(.85+.26*grain+.16*(fine.g-.5)),clamp(dirty,.0,.93));
  c*=1.-.097*threads-.079*stripes;
  c=mix(c,crust,smoothstep(.72,1.,edge+.068*(grain-.5)));
  water=.025+.164*groove+.18*C.g;
  smoothFilm=.43+.35*C.g;
 `,
 alp:`
  float ice=smoothstep(.13,.76,C.g+.24*(large.g-.5)+.19*(rough.g-.49));
  float rim=smoothstep(.74,.978,edge+.13*(rough.b-.5));
  float layerMask=clamp(rim*(.52+.69*variation)+ice*(.54+.68*broken),.0,1.);
  float dirty=smoothstep(.30,.92,.72*rut+.52*swept+.38*threads+.21*(rough.g-.49));
  float crust=clamp(layerMask*(1.-.79*dirty),0.,1.);
  vec3 base=vec3(.237,.244,.263)*(.91+.24*(grain-.5)+.155*variation-.23*rut);
  float mark=(1.-smoothstep(.031,.053+fwidth(uv.x),abs(edge-.881)))*
     (1.-smoothstep(.88,1.01,abs(mod(p.y,4.)-2.)));
  base=mix(base,vec3(.812,.813,.77),mark*(.48+.41*grain));
  c=mix(base,vec3(.56,.649,.767)*(.76+.34*grain+.16*rough.g),crust);
  water=.045+.192*ice+.122*dirty*layerMask;
  smoothFilm=.26+.48*ice;
 `};
 return `#version 300 es
precision highp float;
in vec3 P,N,C;
in vec2 uv;
uniform vec4 eye,info,drive;
uniform sampler2D mirrorTex,asphalt,grit,soil,shingleMap,roadScan,groundMap;
uniform mat4 mirror;
uniform int passKind;
out vec4 pixel;
${sceneryLight(k)}
${carShadowGLSL}
${raining?`
 // Pools are deterministic shallow basins in along-route metres. Each
 // tapered, irregular basin fits inside its own slot, so there is no hard
 // seam between slots. Neither the car nor the camera moves their edges.
 float poolRand(float x){return fract(sin(x*12.9898+78.233)*43758.5453123);}
 vec2 roadBasin(vec2 p,float side,float span,float salt,vec2 noise){
  float slot=floor(p.y/span),id=slot+salt;
  float chance=poolRand(id+2.1);
  if(chance>(side>0.?0.76:0.61))return vec2(0.);
  float roadHalf=${glFloat(width)};
  float ry=1.10+2.25*poolRand(id+5.3),rx=.34+.61*poolRand(id+10.7);
  float centerY=slot*span+ry+.4+(span-2.*(ry+.4))*poolRand(id+1.8);
  float centerX=side*(.36+(roadHalf-.36-rx-.24)*poolRand(id+3.2));
  float angle=.34*(poolRand(id+8.8)-.5),co=cos(angle),si=sin(angle);
  vec2 q=mat2(co,-si,si,co)*(p-vec2(centerX,centerY))/vec2(rx,ry);
  float shape=min(length(q),length((q-vec2(.27,.29))*vec2(1.24,1.13))+.17);
  shape+=.095*sin(q.x*9.7+q.y*4.9+id*.71)+.042*sin(q.x*17.3-q.y*8.1)+.16*(noise.x-.5)+.08*(noise.y-.5);
  float aa=clamp(fwidth(shape)*.65,.025,.12);
  return vec2(1.-smoothstep(.90-aa,1.04+aa,shape),
              1.-smoothstep(1.04-aa,1.27+aa,shape));
 }`:""}
void main(){
 vec3 ray=P-eye.xyz;
 float d=max(.001,length(ray));
 vec3 V=ray/d,n=normalize(N);
 if(n.z<.0)n=-n;
 if(passKind==1){
  vec3 cheap=sceneryDiffuse(${vec(tints[k])},incident(P,n,sceneryVisibility(P,n,passKind),.54));
  pixel=vec4(atmosphere(cheap,ray,d,passKind),d/(d+6.));return;
 }
 vec2 p=vec2(uv.x*${glFloat(width)},uv.y);
 vec3 large=texture(grit,p*vec2(.106,.029)).rgb;
 vec3 rough=texture(grit,p*vec2(.53,.136)+.497).rgb;
 vec3 streak=texture(grit,p*vec2(1.1,.023)+.2).rgb;
 vec3 fine=texture(grit,p*vec2(3.82,.174)+.03*large.rg).rgb;
 float variation=clamp(.5+(large.r-.48)*1.73+(large.b-.47)*.73,.0,1.);
 float broken=.63*large.g+.37*rough.r;
 vec2 st=P.xy*${glFloat(scale)}+.15*large.rb;
 // The 1K scan packs tangent normals in RB and photographed albedo/AO in
 // G. Retain the small grain at its true mip; the independent, larger
 // material lobe resolves groups of stones, rather than magnifying noise.
 // World metres anchor both scales. Packed snow follows the route instead
 // of painting crosswise lines on corners. Continuous phase breaks tiling.
 vec3 scan=texture(roadScan,st).rgb;
 const mat2 chipBasis=mat2(.481,.877,-.877,.481);
 vec2 chipUV=${k==="swe"?"p*vec2(.32,.156)":"chipBasis*P.xy*"+({fir:".148",fin:".176",por:".185",sar:".143",wal:".16",ger:".145",alp:".161"}[k])};
 chipUV+=vec2(.17,.419)+.19*large.gb+.055*rough.rg;
 vec3 chips=texture(roadScan,chipUV).rgb;
 // Projected metres per pixel. Keep coverage continuous as a road changes
 // angle or resolution; do not sharpen an unresolved distant surface.
 vec2 mdx=dFdx(p),mdy=dFdy(p);
 float footprintM=max(length(mdx),length(mdy));
 float visibleStone=1.-smoothstep(.026,.129,footprintM);
 float visibleBeds=1.-smoothstep(.068,.235,footprintM);
 float grain=.71*scan.g+.29*chips.g;
 vec3 chippings=texture(shingleMap,P.xy*.294+.041*rough.rg,-.3).rgb;
 float scatter=luminance(chippings)*1.32;
 // The compaction follows a pair of swept lines with satellite ruts from
 // cars taking a different line. Small displacements are anchored in metres.
 float path=.32*sin(uv.y*.059)+.091*sin(uv.y*.124)+.074*(large.b-.5);
 float lateral=p.x-path;
 float track=abs(lateral)-(.813+.082*sin(uv.y*.151));
 float band=abs(track+.113*(streak.g-.48)+.037*(fine.b-.5));
 float rut=1.-smoothstep(.099,.37,band);
 float swept=1.-smoothstep(.25,.80,band);
 float stripe=abs(abs(p.x+.24*path+.18)-1.19+.091*(streak.r-.5));
 float stripes=1.-smoothstep(.008,.098+fwidth(p.x),stripe);
 float threads=clamp((.64-fine.g)*2.5*(rut*.68+.3*swept+.19*stripes),0.,1.);
 float edge=abs(uv.x+.042*(large.g-.5)+.017*(rough.r-.5));
 vec3 c=${vec(tints[k])}*(.968+.98*(grain-.5)+.178*(rough.r-.5));
 float water=.0,smoothFilm=.0;
 ${raining?"float puddle=.0,puddleRim=.0;":""}
 ${gravel?`
  float wear=${rutWeight}*(.564+1.35*variation);
  float hard=clamp(.52*rut+.57*swept+.33*stripes+.30*threads,0.,1.);
  float deposits=smoothstep(.596,1.02,edge+.21*(rough.g-.49)+.083*(scan.g-.5));
  float loose=clamp(.205*(1.-hard)+deposits*.803+.192*variation,.0,1.);
  c*=.94+.151*variation+.16*(large.b-.48)+.21*(streak.g-.5);
  float comb=1.-smoothstep(.008,.053+fwidth(p.x)*.68,abs(abs(track+.063*(streak.g-.5))-.121));
  float sand=rut*.039+.07*swept;
  float scuff=.089*comb*(.3+variation)*(.31+.803*rough.g);
  c*=1.-wear*hard-.171*threads-.122*stripes-scuff;
  c*=.953+(.21+sand)*(.57*streak.b+.43*rough.g-.465)+.147*(chippings.r-.38);
  c*=1.-smoothstep(.75,.986,edge)*(.074+.151*variation);
  c+=vec3(.044,.037,.026)*smoothstep(.53,.78,grain)*(1.-hard);
  c=mix(c,chippings*${k==="wal"?"vec3(.90,.843,.813)":k==="fin"?"vec3(1.42,1.39,1.34)":"vec3(1.61,1.45,1.206)"},loose*${k==="sar"?".84":k==="wal"?".70":".548"});
  ${k==="por"?`
  float black=smoothstep(.34,.66,C.g+.16*(rough.g-.5)+.097*(grain-.5));
  vec3 tar=vec3(.391,.382,.379)*(.826+.34*grain+.10*variation-.173*hard);
  float paint=max((1.-smoothstep(.019,.028,abs(uv.x)))*(1.-smoothstep(1.4,1.53,abs(mod(p.y,7.)-3.5))),
               (1.-smoothstep(.013,.027,abs(abs(uv.x)-.902))));
  tar=mix(tar,vec3(.88,.877,.824),paint*(.56+.44*grain));
  c=mix(c,tar,black*(1.-deposits*.206));
  `:k==="wal"?`
  float ford=smoothstep(829.,833.,p.y)*(1.-smoothstep(846.,849.,p.y));
  float film=smoothstep(.49,.644,.47*large.b+.34*rough.g+.21*streak.r+.089*hard);
  water=clamp(.169+.18*hard+.57*film+.33*C.g+.56*ford-.35*deposits,.05,.97);
  smoothFilm=clamp(.10+.843*film+.9*ford,0.,1.);
  c*=1.-.23*film;
  float sill=1.-smoothstep(.16,.34,min(abs(p.y-831.),abs(p.y-847.)));
  c=mix(c,vec3(.526,.498,.446)*(.75+.5*grain),sill);
  c=mix(c,vec3(.501,.431,.337)*(.94+.1*broken),ford*.93);
  `:""}
 `:material[k]}
 ${raining?`
 // Rain leaves a thin irregular film everywhere and collects in lower,
 // nearly level patches. Reserve the deepest visual reflectance for pools.
 vec2 basin=max(roadBasin(p,-1.,13.5,91.7,rough.rg),
                roadBasin(p,1.,17.3,173.9,rough.gr));
 float collector=(1.-smoothstep(.88,1.02,edge))*smoothstep(.91,.985,n.z);
 ${k==="wal"?"collector*=1.-ford;":""}
 puddle=basin.x*collector;puddleRim=basin.y*collector;
 ${k==="wal"?"water=mix(water*.72,water,ford);smoothFilm=mix(smoothFilm*.81,smoothFilm,ford);":"water*=.61+.15*smoothFilm;smoothFilm*=.78;"}
 c*=1.-.29*puddleRim-.25*puddle;
 water=max(water,.985*puddle);
 smoothFilm=mix(smoothFilm,.985,puddle);
 `:""}
 // Embedded chips, recessed binder and tyre-swept beds are different
 // responses of this stage's mineral scan. There is no animated noise,
 // extra texture read, new geometry, or distant negative-LOD sharpening.
 float drySolid=${k==="wal"?"(1.-ford)*(1.-puddle)*(1.-.48*smoothFilm)":raining?"(1.-puddle)*(1.-.48*smoothFilm)":k==="alp"?"(1.-.57*crust)":k==="swe"?"(1.-.45*C.g)":"1."};
 if(visibleBeds>.001 && drySolid>.001){
 float contactBed=clamp(.61*rut+.37*swept+.08*threads,0.,1.);
 float stoneField=chips.g-.5;
 float stoneLift=smoothstep(.010,.112,stoneField);
 float cavity=smoothstep(.014,.115,-stoneField);
 float meso=visibleBeds*(stoneLift-${k==="swe"?".73":".78"}*cavity);
 // Resolved angular grains: jittered size, orientation and occupancy within
 // metre-anchored cells. Only an occasional coarse inclusion is rendered;
 // the scanned surface (not a noise field) still supplies continuous texture.
 // Both sides of the shallow facet and its contact edge integrate out with
 // pixel footprint; no flashing subpixel stones at the horizon.
 const float grainCells=${k==="fir"||k==="ger"||k==="alp"?"10.4":k==="swe"?"5.7":k==="sar"?"4.8":"6.3"};
 vec2 grid=mat2(.9397,.342,-.342,.9397)*P.xy*grainCells;
 vec2 id=floor(grid);
 vec3 h=fract(vec3(id.xyx)*vec3(.1031,.1030,.0973));
 h+=dot(h,h.yxz+33.33);h=fract((h.xxy+h.yzz)*h.zyx);
 vec2 q=fract(grid)-(.26+.48*h.xy);
 // A sheared, chamfered profile avoids equal-sized round dots.
 q.x+=(h.z-.5)*1.12*q.y;
 vec2 rockHalf=vec2(.104+.105*h.z,.058+.079*h.x);
 float rockDist=max(max(abs(q.x)-rockHalf.x,abs(q.y)-rockHalf.y),
                    .73*abs(q.x)+.73*abs(q.y)-.66*(rockHalf.x+rockHalf.y));
 float coverage=clamp(footprintM*grainCells*.64,.013,.39);
 float grainA=1.-smoothstep(-coverage,coverage,rockDist);
 float rockPop=(1.-smoothstep(.17,.68,footprintM*grainCells))*smoothstep(.28,.81,h.y);
 float litFacet=smoothstep(-.06-coverage,.037+coverage,q.x*.76+q.y*.57+.055*(h.x-.5));
 float smallGrain=grainA*rockPop*(litFacet*1.03-.20);
 ${k==="fir"||k==="alp"||k==="ger"||k==="por"?`
 // Open, shallow, branching weather fractures only in select stretches of
 // exposed tar. Finite, irregular lengths; no uniform road-width stripes.
 float atY=p.y*.081+2.37;
 float bend=.44*sin(atY*.81+.54*sin(atY*1.71))+.16*(rough.r-.5)+.055*(streak.g-.5);
 float trunk=p.x-.53-1.18*sin(atY*.276)+bend;
 float leg=trunk-.23-.21*sin(atY*2.73);
 float lineW=clamp(footprintM*1.23,.002,.11);
 float crack=1.-smoothstep(.010,.025+.70*lineW,abs(trunk));
 crack=max(crack,(1.-smoothstep(.005,.014+.60*lineW,abs(leg)))*smoothstep(.49,.78,rough.b));
 float paved=${k==="por"?"black":k==="ger"?"smoothstep(.38,.63,C.g+.15*(rough.g-.49))":k==="alp"?"1.-crust":"1."};
 float fissure=crack*smoothstep(.47,.72,large.b+.15*(rough.r-.5))*visibleBeds*drySolid*paved;
 c*=1.-.51*fissure;
 `:""}
 ${k==="swe"?`
 // Snow breaks into rounded crumbs between the polished lanes. Crumb
 // shadows are blue-grey, not black pinholes; compacted tracks stay quiet.
 float crustRelief=visibleStone*(.49+.43*(1.-contactBed));
 c*=1.+drySolid*crustRelief*(.16*meso+.15*(scan.g-.5)+.18*smallGrain);
 `:gravel?`
 // Compression pushes angular stones into the bed. Broken aggregate accumulates
 // beside and between the ruts, instead of a flat layer of photographic grain.
 float shoulderStone=clamp(.37+.63*(1.-contactBed)+.25*deposits,0.,1.);
 c*=1.+drySolid*(meso*(.31+.33*shoulderStone)+visibleStone*(scan.g-.5)*.57+(.26+.60*shoulderStone)*smallGrain${k==="por"?"*(1.-.72*black)":""});
 `:`
 // Weathered paving reads as dark binder interrupted by exposed mineral
 // facets, not white speckle. The tyre-polished bands retain less relief.
 float hardRelief=(.78+.22*(1.-contactBed))*drySolid;
 ${k==="ger"?"hardRelief*=mix(.33,.63,smoothstep(.38,.63,C.g+.15*(rough.g-.49)));":""}
 // The two swept contact paths compact aggregate against a crumbly rim.
 // Irregular lengths and varying lateral sweep avoid painted-on tyre stripes.
 float shoulder=1.-smoothstep(.019,.071+footprintM,abs(band-.182-.046*(streak.r-.5)));
 float patchWear=smoothstep(.30,.66,.49*rough.r+.32*large.b+.24*streak.g);
 float worn=(.15+.85*patchWear)*visibleBeds*(.14*shoulder-.155*contactBed);
 c*=1.+hardRelief*(.73*meso+.54*visibleStone*(scan.g-.5)+.61*smallGrain+worn);
 `}
 ${raining?`
 // Thin film breaks over protruding aggregate, but a standing puddle
 // carries its own smooth, uninterrupted mirror all the way across.
 water*=1.-.41*visibleStone*stoneLift*drySolid;
 `:""}
 }
 // Restore packed normals to world XY after rotating the texture lookup.
 // Lighting/shadow and the puddle mirror retain the geometric normal.
 ${k==="swe"?`
 // The normal of the packed snow grooves follows the road's own tangent
 // basis too. Use the full Jacobian; heading and camber can change along it.
 float uvDet=mdx.x*mdy.y-mdx.y*mdy.x;
 vec2 roadX=(dFdx(P.xy)*mdy.y-dFdy(P.xy)*mdx.y)*sign(uvDet);
 roadX/=max(length(roadX),.000001);
 vec2 coarseNormal=mat2(roadX,vec2(-roadX.y,roadX.x))*(chips.rb-.5);`:
 "vec2 coarseNormal=transpose(chipBasis)*(chips.rb-.5);"}
 vec2 bump=(scan.rb-.5)*(.77+.23*visibleStone)+coarseNormal*(.34+.56*visibleStone*drySolid);
 vec3 micro=normalize(n+vec3(bump*(1.-.938*smoothFilm),0.));
 float shadow=sceneryVisibility(P,n,passKind);
 c=sceneryDiffuse(c,incident(P,micro,shadow,.16));
 ${wet?`
  float glance=pow(clamp(1.-abs(dot(V,n)),0.,1.),3.);
  if(passKind==0&&water>.018){
   vec4 reflected=mirror*vec4(P,1.);
   vec2 coord=reflected.xy/max(reflected.w,.01)*.5+.5;
   vec2 ripple=.037*bump+.044*(rough.rg-.5)+.097*(large.rb-.5);
   ${k==="wal"?`ripple+=.019*vec2(sin(P.x*18.+info.x*3.),sin(P.y*15.-info.x*3.7))*ford;`:""}
   ${raining?`
    // Small independent rain-drop rings affect the mirror normal only.
    // The basin locations and boundaries never animate or swim.
    vec2 dropCell=floor(P.xy*2.4),drop=fract(P.xy*2.4)-.5;
    float phase=poolRand(dot(dropCell,vec2(17.2,47.9)))*6.283185;
    float radius=length(drop),wave=sin(37.*radius-7.1*info.x+phase);
    vec2 waveNormal=drop/max(.08,radius)*wave*(1.-smoothstep(.34,.70,radius));
    ripple=mix(ripple,.027*waveNormal,.94*puddle);
   `:""}
   vec2 at=clamp(coord+ripple*vec2(.57,1.)*(1.-.87*smoothFilm),.002,.998);
   float level=2.95-2.47*smoothFilm;
   vec2 dy=vec2(0.,.002+.012*(1.-smoothFilm));
   vec3 env=.50*textureLod(mirrorTex,at,level).rgb+.25*(textureLod(mirrorTex,at+dy,level).rgb+textureLod(mirrorTex,at-dy,level).rgb);
   float strength=water*(.27+.73*glance);
   ${raining?`
   float waterFresnel=.0204+.9796*pow(clamp(1.-abs(dot(V,n)),0.,1.),5.);
   // The clear thin film sees the road beneath. Mud-coloured absorption and
   // uneven bottom preserve dark edges; no featureless white paint patches.
   vec3 floorTint=c*vec3(.79,.77,.73);
   c=mix(c,floorTint,puddle*.52);
   strength=mix(strength*.72,clamp(.095+.80*waterFresnel,.095,.88),puddle);
   env=mix(env,env*vec3(.91,.895,.85),puddle*.45);
   `:""}
   ${k==="fir"?`strength*=1.-.31*smoothstep(.38,.84,dot(env,vec3(.2126,.7152,.0722)))*(1.-.59*puddle);`:""}
   ${k==="wal"?"strength*=1.-.24*ford;":""}
   float reflectWeight=clamp(strength,.0,.94)*smoothstep(.01,.45,reflected.w);
   #ifdef RALLY_HDR
   c=sqrt(mix(c*c,env*env,reflectWeight));
   #else
   c=mix(c,env,reflectWeight);
   #endif
   c+=${k==="alp"?".0025":raining?".006":".023"}*water;
  }
  ${k==="alp"?`c+=headlamps(P)*(.012+.049*water+.038*pow(max(0.,grain),4.));`:
    `vec3 H=normalize(sunlight-V);c+=keyLight*(.034+.29*water)*shadow*pow(max(.0,dot(H,micro)),24.);`}
 `:""}
 ${k==="fir"?`
 // Wet sky reflections can read violet even when green equals red.
 // Preserve foliage and edge debris, compress sky chroma toward neutral.
 float blueCast=smoothstep(.0,.032,c.b-min(c.r,c.g));
 float skyMask=blueCast*(1.-smoothstep(.015,.085,c.g-c.r));
 float luminance=dot(c,vec3(.2126,.7152,.0722));
 vec3 slate=luminance*vec3(.985,1.006,.987);
 c=mix(c,slate,max(.50*water*(1.-spill)*(1.-.58*puddle),skyMask));
 `:""}
 if(passKind==0)c=footprint(c,P,shadow);
 pixel=vec4(atmosphere(c,ray,d,passKind),passKind==1?d/(d+6.):1.);
}`;
}

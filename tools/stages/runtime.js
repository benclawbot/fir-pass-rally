/* Fir Pass: world tour. Only the selected original course pack is requested.
   This source is embedded in the content-addressed game script by install_stage_tour.py. */
var RallyStage=(()=>{
 const catalogue=__STAGE_LIST__;
 const fir={id:"fir-pass",name:"Fir Pass",event:"Original forest stage",country:"Fir Pass",condition:"Rain",surface:"Wet tarmac",summary:"The original wet forest run. Thread the narrow switchbacks in one uninterrupted stage.",length:1850,typ:"fir",path:"__FIR_PATH__"};
 const all=[fir,...catalogue], files=new Set(["earth.raw","grove.raw","course.json","ranges.json","grove.json"]);
 function find(id){return all.find(x=>x.id===id)||fir}
 function active(){return find(typeof location!=="undefined"?new URLSearchParams(location.search).get("stage"):null)}
 function parse(buffer,stage){
  const head=new Uint8Array(buffer,0,Math.min(20,buffer.byteLength));
  if(head.length<20||String.fromCharCode(...head.subarray(0,8))!=="FIRTOUR1")throw Error("Stage pack header is invalid");
  const dv=new DataView(buffer),n=dv.getUint32(8,true),g=dv.getUint32(12,true),t=dv.getUint32(16,true),at=20+n;
  if(n>500000||g%192||t%48||g>40000000||t>9000000||at+g+t!==buffer.byteLength)throw Error("Stage pack is incomplete");
  const {course,ranges,groups}=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,n)));
  if(course.stage?.id!==stage.id||course.length!==stage.length||course.road?.length<course.length+100||course.demo?.length!==601||
     !Array.isArray(ranges)||ranges.some(x=>x[1]<0||x[2]<0||x[3]<x[2]||(x[1]+x[3])*48>g)||
     groups?.length!==19||groups.reduce((a,b)=>a+b,0)*48!==t)throw Error("Stage pack index does not match this stage");
  return {"course.json":course,"ranges.json":ranges,"grove.json":groups,"earth.raw":buffer.slice(at,at+g),"grove.raw":buffer.slice(at+g)};
 }
 async function fetchPack(stage){
  const r=await fetch("assets/stage-tour/"+stage.pack);if(!r.ok)throw Error(stage.name+" stage could not load");
  const b=await r.arrayBuffer();
  if(globalThis.crypto?.subtle){const a=new Uint8Array(await globalThis.crypto.subtle.digest("SHA-256",b)),h=Array.from(a,x=>x.toString(16).padStart(2,"0")).join("");if(h!==stage.sha)throw Error("Stage file failed its integrity check. Reload to retry.")}
  return parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(),stage)
 }
 function surface(stage,d){
  if(!stage)return {grip:1,rough:0};let mix=0;
  for(const [a,b,f] of stage.zones||[]){const st=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};mix=Math.max(mix,st((d-a)/f)*st((b-d)/f))}
  const variant={por:.95,alp:.39,ger:.96,wal:.47,swe:.42}[stage.typ]||stage.grip;
  return {grip:stage.grip+(variant-stage.grip)*mix,rough:({fin:.65,por:.65,sar:1,swe:.24,ger:.20,wal:.66,alp:.16}[stage.typ]||0)*(1-.36*mix)}
 }
 // Vertical speed is integrated in world space; only sufficient speed over convex relief can lift the car.
 // Recovery/reset wipes every extra degree of freedom; an ordinary slow crest stays grounded.
 function suspension(car,dt){
  if(!dt)return;
  const road=car.c.road,at=d=>{const i=Math.max(0,Math.min(road.length-2,Math.floor(d+50))),f=Math.max(0,Math.min(1,d+50-i));return road[i][2]+(road[i+1][2]-road[i][2])*f};
  const y=at(car.d),ym=at(car.d-2),yp=at(car.d+2),slope=(yp-ym)/4,curve=(yp+ym-2*y)/4,g=9.81;
  const groundV=car.vel*slope,previousGround=car.lastGroundY??y,basePitch=Math.atan((at(car.d+1.24)-at(car.d-1.24))/2.48)+car.grade+car.pitch*.62;
  car.lastGroundY=y;
  // Sprung-mass compression and damped rebound, separate from a collision.
  car.bumpV=(car.bumpV||0)+dt*(-208*(car.bump||0)-16*(car.bumpV||0));
  car.bump=Math.max(-.045,Math.min(.23,(car.bump||0)+car.bumpV*dt));
  if(car.bump>=.23&&car.bumpV>0)car.bumpV=0;
  car.landingShake=(car.landingShake||0)*Math.exp(-dt*12);
  if(car.airWorld==null){car.airWorld=y;car.airV=groundV;car.air=0;car.airborne=false;return}
  if(!car.airborne){
   car.airTrim=(car.airTrim||0)*Math.exp(-dt*10);
   // No positive road reaction is possible once normal acceleration requires
   // more than gravity. A slow car follows the same crest with all wheels down.
   const load=g+car.vel*car.vel*curve;
   if(car.vel>8&&car.off<.6&&load<-.95){
    car.airborne=true;car.airTime=0;car.airV=groundV;car.airWorld=y;car.air=0;
    car.airPitch=basePitch;
    car.airPitchV=Math.max(-.32,Math.min(.18,curve*car.vel*.65));
   }else{car.airWorld=y;car.airV=groundV;car.air=0}
   return;
  }
  // The flight trajectory is world-space ballistic, not glued to a moving road
  // height or capped in metres. The body preserves its launch pitch/momentum.
  const oldY=car.airWorld,oldV=car.airV,next=oldY+oldV*dt-.5*g*dt*dt;
  car.airV=oldV-g*dt;car.airTime+=dt;
  car.airPitch+=car.airPitchV*dt;car.airPitchV*=Math.exp(-dt*.35);
  car.airTrim=Math.max(-.7,Math.min(.7,car.airPitch-basePitch));
  const roadVelocity=(y-previousGround)/dt;
  if(next<=y&&car.airV<roadVelocity&&car.airTime>.025){
   // Solve for the first road intersection within the simulation step.
   const gap=Math.max(0,oldY-previousGround),rel=oldV-roadVelocity;
   const touch=Math.max(0,Math.min(dt,(rel+Math.sqrt(Math.max(0,rel*rel+2*g*gap)))/g));
   const impact=Math.max(0,roadVelocity-(oldV-g*touch));
   car.lastLanding=impact;car.lastLandingTime=car.t;
   if(impact>.55&&car.airTime>.065){car.landingCount=(car.landingCount||0)+1;car.landingShake=Math.min(1,.14*impact);}
   car.bump=Math.min(.14,.016*impact);car.bumpV=Math.min(2.1,.36*impact);
   car.airborne=false;car.air=0;car.airWorld=y;car.airV=groundV;
  }else{car.airWorld=next;car.air=Math.max(0,next-y)}
 }
 function inSight(row,x,reach){if(row.length<8)return Math.abs(row[0]-x.s)<reach;
  // Keep visible adjacent hillside/switchback terrain even when it is far along the road.
  let px=x.eye[0],py=x.eye[1];if(Math.abs(row[0]-x.s)<reach)return true;
  let dx=Math.max(0,row[4]-px,px-row[6]),dy=Math.max(0,row[5]-py,py-row[7]);return dx*dx+dy*dy<(reach+8)*(reach+8)}
 const vec=a=>"vec3("+a.map(n=>Number(n).toFixed(4)).join(",")+")";
 function shade(program,src,st){
  if(!st)return src;const k=st.typ,[earth,land,haze,zenith,horizon]=st.palette,sky=vec(haze),zen=vec(zenith),hor=vec(horizon),night=k==="alp",wet=k==="wal";
  const ridges={fin:[.018,.017],por:[.062,.055],sar:[.091,.061],alp:[.114,.077],swe:[.025,.029],ger:[.023,.02],wal:[.083,.058]}[k];
  const weather=wet?.82:(k==="ger"?.54:.29);
  // Shared distant landscape: a true angular environment, mip-filtered texture
  // on several relief bands, with the same colour at the terrain's fog boundary.
  // Sampling in direction-space avoids a seam at the azimuth wrap.
  const hill=vec(land),backdrop=`
vec3 tourLandscape(vec3 r){
 vec2 az=normalize(r.xy+vec2(.000001));
 float phi=atan(az.y,az.x);
 float a=smoothstep(-.023,.69,r.z);vec3 c=mix(${hor},${zen},a);
 vec3 sun=normalize(vec3(-.61,.42,${night?".24":".43"}));c+=vec3(${night?".060,.071,.095":".080,.063,.037"})*pow(max(0.,dot(sun,r)),24.);
 float cloud=.58*textureLod(grit,r.xy/(abs(r.z)+.31)*.20+vec2(.19,.12),2.).r+.42*textureLod(grit,r.xy/(abs(r.z)+.31)*.62,2.8).g;
 c=mix(c,${night?"vec3(.15,.18,.24)":"vec3(.93,.91,.86)"},smoothstep(.35,.68,cloud)*${weather.toFixed(2)}*(.5+.5*a));
 float coarse=textureLod(grit,az*2.7+vec2(.31,.71),2.2).r-.5;
 float fine=textureLod(grit,az*8.3+vec2(.47,.18),2.).g-.5;
 float farLine=${ridges[0].toFixed(3)}+.031*sin(5.*phi+.3)+.014*sin(11.*phi)+.008*cos(17.*phi)+.023*coarse+.012*fine;
 float nearLine=${ridges[1].toFixed(3)}+.029*sin(4.*phi-.7)+.021*cos(7.*phi+.1)+.009*cos(13.*phi)+.034*coarse+.010*fine;
 // Broad sunlit slopes separated by dark gullies, then fine aerial texture.
 vec2 v=vec2(az.x*.73+az.y*.47,r.z*4.8);
 float field=textureLod(grit,v*vec2(2.1,.76)+az.yx*.41,1.8).r;
 float gullies=textureLod(grit,v*vec2(6.4,1.7)+vec2(.13,.8),1.9).g;
 float crags=textureLod(grit,v*vec2(13.,4.7)+az*.6,2.1).b;
 float relief=clamp(.46+.72*(field-.5)+.46*(gullies-.5)+.27*(crags-.5)+.13*sin(phi*18.+r.z*21.),.08,.92);
 float folds=.5+.5*sin(phi*26.+r.z*27.+4.*field);
 vec3 farCol=mix(${sky}*.81,${sky}*1.04,relief);
 vec3 nearCol=mix(${hill}*${night?".25":".83"},${sky}*.96, .43+.39*relief);
 nearCol*=.86+.20*relief+.065*folds;
 ${k==="swe"||k==="alp"?`nearCol=mix(nearCol,${sky}*1.04,smoothstep(.37,.65,relief)*.34);`:""}
 c=mix(c,farCol,1.-smoothstep(farLine-.005,farLine+.005,r.z));
 c=mix(c,nearCol,1.-smoothstep(nearLine-.006,nearLine+.006,r.z));
 return c;
}`;
  if(program==="Clouds")return `#version 300 es
precision highp float;in vec3 ray;out vec4 pixel;uniform sampler2D grit;uniform vec4 info,drive;
${backdrop}
void main(){pixel=vec4(tourLandscape(normalize(ray)),1.);}`;
  if(program==="Asphalt"){
   const probeAlpha=src.includes("passKind==1?d/(d+6.):1.")?"(passKind==1?d/(d+6.):1.)":"1.";
   const variant= k==="swe"?`
    vec3 packedSnow=mix(vec3(.77,.835,.88),vec3(.96,.975,.974),aggregate);c=mix(packedSnow,vec3(.57,.66,.73),rut*(.27+.32*edgeNoise));c=mix(c,vec3(.54,.68,.75),C.g*.42);
    c+=vec3(.03,.038,.045)*glance*max(0.,C.g+smoothstep(.53,.76,n.g)*.3);`:
    k==="alp"?`
    vec3 dark=vec3(.24,.25,.27)*(.78+.43*aggregate);float ice=smoothstep(.22,.82,C.g+.20*(n.b-.5)+.08*sin(uv.y*.55));float shoulder=smoothstep(.75,.99,abs(uv.x))*(.35+.65*n.g);
    c=mix(dark,vec3(.51,.60,.68)*(.83+.24*aggregate),ice*.79);c=mix(c,vec3(.71,.77,.81),shoulder*.76);c+=vec3(.12,.14,.17)*(ice*.50+.12)*glance;
    vec2 fw=normalize(stageAim.xy+vec2(.00001));float reach=dot(ray.xy,fw),sideBeam=dot(ray.xy,vec2(fw.y,-fw.x));float spread=2.8+.174*max(.0,reach);
    float cones=(1.-smoothstep(.12,1.22,min(abs(sideBeam-.70),abs(sideBeam+.70))/spread))*(1.-smoothstep(18.,84.,reach))*smoothstep(-3.,1.,reach);
    c*=.23+.87*cones;c+=vec3(.085,.069,.039)*cones*(.38+.62*ice);`:
    k==="ger"?`
    float joints=min(mod(uv.y+8.,5.8),5.8-mod(uv.y+8.,5.8));float seam=1.-smoothstep(.022+fwidth(uv.y)*.24,.095+fwidth(uv.y)*.9,joints);
    float axis=1.-smoothstep(.004+fwidth(uv.x)*.4,.022+fwidth(uv.x),abs(uv.x-.026*sin(floor((uv.y+8.)/5.8))));
    vec3 slab=vec3(.56,.54,.49)*(.81+.34*aggregate+.061*fract(sin(floor((uv.y+8.)/5.8)*.124)*327.));
    slab*=1.-.38*seam-.19*axis;c=mix(slab,vec3(.28,.28,.275)*(.8+.44*aggregate),C.g);c*=1.-.068*rut;`:
   `
    vec3 loose=${vec(earth)}*(.59+.42*aggregate+.13*n.r+.08*q.g);
    float wheel=rut*(.64+.36*edgeNoise);c=loose*(1.-${(wet?.25:.15).toFixed(2)}*wheel);
    c+=vec3(.04,.032,.022)*(smoothstep(.52,.66,grain.r)-.5)*(1.-rut*.42);
    c=mix(c,c*vec3(.81,.82,.80),smoothstep(.67,.95,abs(uv.x))*(.23+.4*n.g));
    ${k==="por"?"c=mix(c,vec3(.25,.26,.27)*(.83+.39*aggregate),C.g);":""}
    ${wet?"float water=clamp(C.g*.91+rut*.24+.35*smoothstep(.44,.76,n.b)*smoothstep(.42,.7,q.g),.0,1.);c=mix(c,vec3(.45,.52,.54)*(.88+.1*aggregate),water*(.28+.54*glance));c+=vec3(.08,.087,.083)*glance*water;":""}`;
   return `#version 300 es
precision highp float;in vec3 P,N,C;in vec2 uv;uniform vec4 eye,info,drive;uniform sampler2D asphalt,grit,soil;uniform int passKind;uniform vec4 stageAim;uniform sampler2D mirrorTex;uniform mat4 mirror;out vec4 pixel;
${backdrop}
void main(){if(passKind==2)discard;vec3 ray=P-eye.xyz;float d=max(.001,length(ray));vec3 n=texture(grit,vec2(uv.x*.74,uv.y*.041)).rgb;vec3 q=texture(soil,P.xy*.18).rgb;
 vec3 grain=texture(asphalt,P.xy*.65+vec2(.025*n.z,.017*n.x)).rgb;float aggregate=clamp(.50+.94*(grain.g-.46)+.47*(q.r-.52)+.30*(n.r-.5),.0,1.);
 float lateral=abs(uv.x-.027*(n.r-.5)-.014*sin(uv.y*.14)),rut=1.-smoothstep(.043,.25,abs(lateral-.36));float edgeNoise=clamp(.5+1.6*(q.g-.5),0.,1.);
 float glance=pow(1.-abs(dot(normalize(N),ray/d)),4.);vec3 c=vec3(.4);${variant}
 ${(night||wet)?`if(passKind==0){vec4 mir=mirror*vec4(P,1.);if(mir.w>.03){
 vec2 mu=clamp(mir.xy/mir.w*.5+.5+vec2((n.r-.5)*.003,(q.b-.5)*.006),.002,.998);
 vec3 surround=textureLod(mirrorTex,mu,2.6).rgb;float amount=clamp(${night?"ice*.33":"water*.41+C.g*.10"},0.,.50);
 c=mix(c,surround,amount*(.26+.67*glance));}} `:""}
 float chips=texture(grit,P.xy*2.6+grain.rg*.17).r;
 c*=C.r*(.95+.04*abs(normalize(N).z))*(.88+.23*chips+.12*(grain.r-.5));
 float fog=1.-exp(-.0012*d-.000014*d*d);c=mix(c,${sky},fog);if(d>62.)c=mix(c,tourLandscape(normalize(ray)),smoothstep(62.,97.,d));pixel=vec4(c,${probeAlpha});}`
  }
  const lampScale=night?"(.23+.56*(1.-smoothstep(5.,79.,d))*(1.-smoothstep(.80,1.0,abs(dot(ray.xy/max(.01,length(ray.xy)),vec2(stageAim.y,-stageAim.x))))))":"1.";
  if((program==="Forest floor"||program==="Foliage"||program==="Forest edge")&&night)src=src.replace("uniform int passKind;","uniform int passKind;uniform vec4 stageAim;");
  if(program==="Forest floor"||program==="Foliage"){
   const start=src.indexOf(" }else if(tag==2){"),end=src.indexOf(" }else if(tag==5){",start);
   if(start<0||end<0)throw Error("Stage terrain shader is incompatible");
   src=src.replace("void main(){",backdrop+`
vec3 tourTri(sampler2D tex,vec3 p,vec3 n,float scale){
 vec3 w=pow(abs(n)+vec3(.02),vec3(5.));w/=max(.001,w.x+w.y+w.z);
 return texture(tex,p.yz*scale).rgb*w.x+texture(tex,p.xz*scale).rgb*w.y+texture(tex,p.xy*scale).rgb*w.z;
}
void main(){`);
   // The insertion shifts the original material offsets.
   const start2=src.indexOf(" }else if(tag==2){"),end2=src.indexOf(" }else if(tag==5){",start2);
   src=src.slice(0,start2)+` }else if(tag==2){
    vec3 normal=abs(n);vec3 soilSample=texture(soil,P.xy*.37).rgb,gr=texture(grit,P.xy*.062).rgb;
    vec3 fleck=texture(grit,P.xy*1.57+gr.xy*.25).rgb;
    float patches=smoothstep(.25,.74,gr.g+.19*(soilSample.r-.5));
    float gritTone=clamp(.86+.66*(soilSample.r-.5)+.48*(fleck.g-.5)+.42*(gr.r-.5),.43,1.37);
    vec3 rockColor=${vec(earth)}*(.49+.61*soilSample.r+.39*fleck.r);
    c=mix(C*gritTone,rockColor,patches*${k==="sar"?".65":k==="por"?".49":k==="swe"?".09":".32"});
    // Texture steep road cuts on their vertical faces rather than stretching a planar map.
    if(normal.z<.78){vec3 face=tourTri(grit,P,n,.67);c=mix(c,rockColor*(.68+.66*face.r),(1.-smoothstep(.30,.78,normal.z))*.68);}
    c*=.82+.20*normal.z+.12*n.x;
    ${k==="swe"?"c=mix(c,vec3(.88,.91,.94),smoothstep(.41,.72,gr.r)*.30);c*=.94+.13*fleck.r;":""}
   }else if(tag==21){
    vec3 grain=tourTri(grit,P,n,1.29),veins=tourTri(soil,P,n,.53);
    c=C*(.63+.58*grain.r+.22*veins.g)*( .83+.23*abs(n.z)+.12*n.x);
    c=mix(c,c*vec3(.77,.83,.69),smoothstep(.39,.68,veins.g)*.43);

   }else if(tag==22||tag==27){
    // Painted timber boards, antialiased seams and wood grain.
    float width=tag==27?.16:.188;vec2 q=vec2(uv.x/width,uv.y);
    float id=floor(q.x),ed=min(fract(q.x),1.-fract(q.x)),aa=max(.004,fwidth(q.x)*.45);
    float seam=1.-smoothstep(max(0.,.022-aa),.055+aa,ed);
    float lip=(1.-smoothstep(.04,.16,fract(q.x)))*.11*(1.-seam);
    float grain=texture(bark,vec2(uv.x*2.6,uv.y*.21)+vec2(id*.071,.13)).r;
    float weather=texture(grit,uv*vec2(.91,.46)).g;
    float shift=.86+.26*fract(sin(id*127.21)*43758.54);
    c=C*shift*(.76+.39*grain+.20*weather)*(1.-.39*seam+lip);
    c*=.82+.18*abs(n.z)+.15*n.x;
    if(tag==27)c*=.88+.12*smoothstep(.15,.35,abs(uv.y-.82));
   }else if(tag==23||tag==28){
    // Staggered masonry with mortar, beveled faces, flecked stone and stains.
    vec2 q=uv/vec2(tag==28?.37:.43,tag==28?.235:.26);
    q.x+=.5*mod(floor(q.y),2.);
    vec2 id=floor(q),f=fract(q);
    float rand=fract(sin(dot(id,vec2(44.73,91.19)))*43758.54);
    vec2 edge=min(f,1.-f);
    float mortar=1.-smoothstep(.035,.078+max(fwidth(q.x),fwidth(q.y))*.36,min(edge.x,edge.y));
    float bevel=.8+.2*smoothstep(.035,.15,min(edge.x,edge.y));
    vec3 gritTex=texture(grit,uv*1.92+vec2(rand,.12)).rgb;vec3 stain=texture(soil,uv*.72).rgb;
    vec3 stone=C*(.72+.44*rand+.30*gritTex.r+.20*stain.g)*bevel;
    vec3 mortarColor=mix(C,vec3(.57,.54,.47),.54)*(.74+.17*gritTex.g);
    c=mix(stone,mortarColor,mortar);c*=.89+.17*abs(n.z)+.12*n.x;
    c*=1.-.14*smoothstep(.5,.79,stain.b)*(1.-smoothstep(.25,1.5,uv.y));
   }else if(tag==24){
    // Overlapping tile/slate courses with staggered joints and weathering.
    vec2 q=uv/vec2(.33,.265);q.x+=.5*mod(floor(q.y),2.);
    vec2 fr=fract(q),id=floor(q);float rnd=fract(sin(dot(id,vec2(37.12,93.07)))*43758.54);
    float cross=(1.-smoothstep(.018,.065+fwidth(q.x)*.35,min(fr.x,1.-fr.x)));
    float course=(1.-smoothstep(.025,.092+fwidth(q.y)*.35,fr.y));
    float curved=.89+.18*sin(fr.x*3.14159);
    float grain=texture(grit,uv*.89+vec2(rnd,.15)).r;
    c=C*(.72+.33*rnd+.33*grain)*curved*(1.-.33*max(cross,course))*(.85+.21*abs(n.z)+.10*n.x);
   }else if(tag==25){
    // Directional glass reflection, plus real geometry panes and trim.
    vec3 refl=tourLandscape(reflect(normalize(ray),normalize(n)));
    float streak=texture(grit,uv*vec2(1.1,.27)).r;
    float pane=smoothstep(.15,.82,fract(uv.y*.9));
    c=mix(C*.72,refl,.28+.30*pane)*(.93+.14*streak);
   }else if(tag==26){
    float grain=texture(bark,uv*vec2(.6,.23)).r;c=C*(.83+.27*grain)*(.93+.12*abs(n.z)+.10*n.x);
   }else if(tag==20){
    // Previously every crowd, house, turbine and trackside object was just vertex colour.
    // Material grain adheres to all faces; no new atlas or draw call.
    vec3 grain=tourTri(grit,P,n,2.16),broad=tourTri(soil,P,n,.68);
    c=C*(.72+.36*grain.r+.18*broad.g+.16*abs(n.z)+.10*n.x);
   `+src.slice(end2);
   if(k==="swe")src=src.replace("c+=vec3(.008,.012,.016);","c+=vec3(.008,.012,.016); float frost=smoothstep(.26,.62,a.r*.57+a.g*.43);c=mix(c,vec3(.76,.81,.84),frost*(.40+.31*max(n.z,0.)));")
   src=src.replace("c=mix(c,haze,fog);",`c*=${lampScale}; c=mix(c,${sky},${night?"smoothstep(12.,92.,d)*.65":"1.-exp(-.0012*d-.000014*d*d)"});if(d>62.)c=mix(c,tourLandscape(normalize(ray)),smoothstep(62.,97.,d));`);
  }else if(program==="Forest edge"){
   if(k==="swe")src=src.replace("vec3 c=C*m.rgb;","vec3 c=C*m.rgb;c=mix(c,vec3(.76,.81,.84),smoothstep(.24,.56,m.g)*.55);");
   // Replace RGB only: V7 stores probe depth in alpha; V6 stores opaque alpha.
   src=src.replace("uniform sampler2D forestMap;","uniform sampler2D forestMap,grit;").replace("void main(){",backdrop+"void main(){");
   src=src.replace("pixel=vec4(mix(c,haze,fog),",`c*=${lampScale};c=mix(c,${sky},1.-exp(-.0012*d-.000014*d*d));if(d>62.)c=mix(c,tourLandscape(normalize(ray)),smoothstep(62.,97.,d));pixel=vec4(c,`)
  }else if(program==="Windscreen"&&!st.rain){
   src=src.replace("float amount=sat(bead.a);","fresh=0.;fringe=0.;streak=vec2(0.);float amount=0.;");
   src=src.replace("c+=.021*(1.-inside)+.017*scratches;","c+=.005*scratches;");
   if(night)src=src.replace("c+=vec3(.061,.061,.063)*glow;","c+=vec3(.010,.012,.014)*glow;")
  }
  // Wind-lifted ground haze is anchored in world space, not radial screen-space noise.
  if(k==="sar"&&(program==="Forest floor"||program==="Foliage"))src=src.replace("pixel=vec4(c,",`float airDust=(.5+.5*sin(P.x*.021+P.y*.038-info.x*.22))*(.46+.54*smoothstep(.1,.85,sin(P.y*.048-info.x*.19)*.5+.5));c=mix(c,vec3(.72,.63,.51),.13*airDust*smoothstep(10.,64.,d)*(1.-smoothstep(62.,97.,d))*exp(-max(0.,ray.z)*.22));pixel=vec4(c,`);
  return src
 }
 const dryRain={beads:[],empty:new Float32Array(0),advance(){return this.empty}};
 return {all,find,active,parse,fetchPack,surface,suspension,inSight,shade,dryRain,files}
})();

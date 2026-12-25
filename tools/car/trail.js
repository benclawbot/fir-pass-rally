// Production tyre emission, trajectory, illumination and camera-facing rasterization.
function sprayMaterial(k,v){
 const off=Math.min(1,Math.max(0,v.off||0)),ice=k==="swe"?v.grip<.49:v.grip<.65;
 if(v.ford)return {kind:"water",material:2,rgb:[.69,.73,.70],base:1.52,life:1.12,rise:3.85,growth:.72,alpha:.54,grit:3,depth:v.sprayDepth??.15};
 if(k==="fir"&&off<.38)return {kind:"water",material:2,rgb:[.73,.81,.85],base:.74+off*.15,life:.79,rise:1.6,growth:.57,alpha:.35,grit:3,depth:.009+off*.027};
 if(k==="swe"||(k==="alp"&&ice))return {kind:"snow",material:1,rgb:[.92,.96,1.0],base:ice?.36:.98,life:1.62,rise:2.05,growth:.94,alpha:ice?.29:.49,grit:2,depth:ice?.018:.072};
 if(k==="wal"||k==="fir")return {kind:"mud",material:3,rgb:[.40,.32,.235],base:.88,life:.94,rise:1.32,growth:.49,alpha:.25,grit:1,depth:.04+off*.045};
 if(k==="fin"||k==="sar"||(k==="por"&&v.rough>.52)||off>.17)
   return {kind:"dust",material:0,rgb:k==="fin"?[.70,.62,.49]:k==="sar"?[.77,.61,.42]:[.79,.67,.48],
      base:1.04,life:2.38,rise:1.28,growth:1.17,alpha:.53,grit:1,depth:.035+off*.045};
 return {kind:"dry",material:0,rgb:[.62,.64,.65],base:0,life:.52,rise:.20,growth:.28,alpha:.05,grit:0,depth:0};
}
function sprayForces(v,id){
 const side=id?1:-1,roll=v.rearWheelSpeed??v.velocity*(1-v.rearLock);
 const longitudinal=v.velocity+side*.785*v.slip, lateral=v.side-1.275*v.slip;
 const shear=Math.hypot(longitudinal-roll,lateral);
 const beta=Math.atan2(lateral,Math.max(.1,Math.abs(longitudinal)));
 return {rolling:Math.abs(roll),longitudinal,lateral,shear,beta,side,
    energy:Math.min(1.8,.05*shear+.64*Math.abs(Math.sin(beta))+.24*v.rearLock)};
}
function makeTrail(gl,k,small,compile){
 // V35 keeps the broad V33 grit-textured cloud *and* the V34 irregular
 // fine spray. Isolated pools ensure finer grains cannot evict the old
 // plume, and the old plume cannot consume the new granular budget.
 const cap=small?320:640,broadCap=small?54:106,cloudCap=small?58:116,
  grainCap=cap-broadCap-cloudCap,stride=12,values=new Float32Array(stride*cap);
 const broad=[],dust=[],bits=[],offset=[0,0,0,0],seeds=[7123,6274,13951,31627],visible=[],cloudClock=[-9,-9,-9,-9],broadClock=[-9,-9,-9,-9];
 // Use the same world-space incident field as the surfaces, not a tint
 // chosen from the view direction. Constants specialize each stage once.
 const climate=typeof climates==="undefined"?[[-.55,.25,.8],[.54,.61,.69],[.73,.64,.53]]:climates[k];
 const vec3=v=>"vec3("+v.map(x=>Number(x).toFixed(5)).join(",")+")";
 const sun=vec3(climate[0]),stageFill=vec3(climate[1]),stageKey=vec3(climate[2]),night=k==="alp";
 const lamp=night&&typeof sceneryHeadlamps==="function"?sceneryHeadlamps(k):"vec3 headlamps(vec3 p){return vec3(0.);}";
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function random(i){
  seeds[i]=(Math.imul(seeds[i],1664525)+1013904223)>>>0;
  return seeds[i]/4294967296;
 }
 // Authoring constants for the approved V33 broad layer, used only
 // inside the V34 material classifier (a clean paved road is still clean).
 function oldVolume(material,v){
  if(material.kind==="water")return v.ford?{rgb:[.77,.78,.74],life:.70,rise:3.2,growth:.84,alpha:.28}:{rgb:[.67,.75,.79],life:.83,rise:1.55,growth:.82,alpha:.30};
  if(material.kind==="snow")return k==="swe"?{rgb:[.88,.93,.98],life:1.42,rise:2.1,growth:1.29,alpha:v.grip<.49?.27:.46}:{rgb:[.85,.90,.97],life:1.14,rise:1.65,growth:.95,alpha:.37};
  if(material.kind==="mud")return {rgb:[.49,.415,.31],life:1.04,rise:1.45,growth:.86,alpha:.35};
  return {rgb:k==="fin"?[.72,.62,.48]:k==="sar"?[.81,.64,.43]:[.83,.69,.49],life:1.98,rise:1.04,growth:1.82,alpha:.46};
 }
 const effect=compile("Tyre trail",`#version 300 es
 precision highp float;
 layout(location=0) in vec4 pos;
 layout(location=1) in vec4 tint;
 layout(location=2) in vec4 state;
 uniform mat4 vp,worldFromView;
 uniform vec4 groundPlane,sprayEye;
 ${night?`uniform vec4 stageAim,beamOrigin;
 ${lamp}`:`uniform mat4 vSun;
 uniform highp sampler2DShadow sunDepth;`}
 out vec2 uv;
 out float aboveGround;
 out vec3 lightField;
 ${night?"out vec3 localLight;":""}
 out vec4 color;
 flat out vec4 params;
 flat out vec2 illumination;
 void main(){
  vec2 corner=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
  vec3 dx=normalize(worldFromView[0].xyz);
  vec3 dy=normalize(worldFromView[1].xyz);
  vec2 axis=vec2(cos(state.y),sin(state.y)),across=vec2(axis.y,-axis.x);
  // Pack the centre's exact ground clearance with its aspect. This keeps
  // the original interleaved 12 floats without a depth-texture feedback pass.
  bool volume=state.z<.5||state.z>4.5;
  float asp=volume?mod(state.w,16.):state.w;
  float baseHeight=volume?floor(state.w/16.)/128.*pos.w:9.;
  vec2 v=across*corner.x+axis*corner.y*asp;
  vec3 delta=pos.w*(v.x*dx+v.y*dy),p=pos.xyz+delta;
  aboveGround=baseHeight+dot(delta,vec3(-groundPlane.xy,1.));
  gl_Position=vp*vec4(p,1.);
  vec2 sl=vec2(dot(${sun},dx),dot(${sun},dy));
  illumination=vec2(dot(sl,across),dot(sl,axis));
  // Light at the *world position* of the spray, including sparse casts
  // across the broad puffs. Four existing billboard vertices, no light pass.
  vec3 sampleP=mix(pos.xyz,p,.67),toP=sampleP-sprayEye.xyz;
  float mu=dot(toP/max(length(toP),.001),normalize(${sun}));
  float g=.52,den=max(.12,1.+g*g-2.*g*mu);
  float phase=(1.-g*g)/(den*sqrt(den));
  float forward=phase/(1.65+phase);
  ${night?`float exposure=0.;
  vec3 dp=sampleP-beamOrigin.xyz;
  vec2 axis2=normalize(stageAim.xy+vec2(.00001));
  float ahead=dot(dp.xy,axis2),across2=dot(dp.xy,vec2(axis2.y,-axis2.x));
  // Very local rear lamps, not an ambient red fog behind the car.
  vec3 tailP=vec3(abs(across2)-.76,ahead+3.45,dp.z+.04);
  float tail=(1.-smoothstep(-.70,.22,ahead+3.27))/(1.+2.3*dot(tailP,tailP));
  localLight=headlamps(sampleP)+vec3(.83,.030,.009)*tail*(.045+.55*groundPlane.z);`:`vec3 st=(vSun*vec4(sampleP+normalize(${sun})*.065,1.)).xyz*.5+.5;
  float border=max(abs(st.x-.5),abs(st.y-.5));
  float exposure=1.;
  if(border<.494&&st.z>.001&&st.z<.999)
    exposure=mix(texture(sunDepth,vec3(st.xy,st.z-.00036)),1.,smoothstep(.425,.494,border));`}
  lightField=vec3(exposure,forward,mu);
  uv=corner;color=tint;params=state;
 }`,`#version 300 es
 precision highp float;
 in vec2 uv;
 in float aboveGround;
 in vec3 lightField;
 ${night?"in vec3 localLight;":""}
 in vec4 color;
 flat in vec4 params;
 flat in vec2 illumination;
 uniform sampler2D grit;
 out vec4 pixel;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
 float noise(vec2 q){vec2 c=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hash(c),hash(c+vec2(1,0)),f.x),mix(hash(c+vec2(0,1)),hash(c+1.),f.x),f.y);}
 void main(){
  float type=params.z,mat=floor(params.x),seed=fract(params.x)*94.;
  float r=length(uv);
  if(r>1.44)discard;
  float lit=clamp(.55+dot(uv,illumination)*.57,0.,1.);
  vec2 offset=vec2(seed,seed*.7631);
  float grit0=texture(grit,uv*.137+offset).r;
  float optical=0.;
  bool volume=type<.5||type>4.5;
  if(type>4.5){
   // V33's original broad soft plume: same falloff and two-scale real
   // grit sampling / curl function. It now shares V34 terrain softness,
   // per-material tint and directional illumination. Old and new layers
   // genuinely coexist; this is not a renamed V34 particle.
   vec2 tap=uv*.17+vec2(fract(params.x),fract(params.x)*1.83);
   float a=texture(grit,tap).r,b=texture(grit,tap*2.82).g;
   float fall=1.-smoothstep(.01,1.,dot(uv,uv));
   float curl=clamp(.67+(a-.48)*2.25+(b-.5)*.9,.03,1.32);
   float contact=smoothstep(.045,.29,aboveGround);
   float edge=1.-smoothstep(.84,1.,max(abs(uv.x),abs(uv.y)));
   optical=clamp(fall*curl,0.,1.);
   pixel=vec4(color.rgb*(.83+.28*b),color.a*fall*fall*curl*contact*edge);
  }else if(type<.5){
   // A broken, translucent volume, not a soft-edged coloured disc.
   // Two lengths of turbulent structure, asymmetric erosion and an inward
   // optical-depth gradient give rolling folds with illuminated shoulders.
   float coarse=noise(uv*3.15+offset);
   float wrinkle=noise((uv+vec2(coarse,-coarse)*.25)*8.2+offset*1.39);
   float wisps=texture(grit,uv*.39+offset*.13).g;
   float outline=1.04-r+.31*(coarse-.53)+.14*(wrinkle-.48);
   float density=smoothstep(-.015,.54,outline);
   float cell=clamp((coarse*.83+wrinkle*.27+wisps*.26-.26)*1.43,.03,1.28);
   float fade=(1.-smoothstep(.71,1.0,r))*(1.-smoothstep(.78,1.0,max(abs(uv.x),abs(uv.y))));
   // Terrain-depth intersection used to slice an illuminated cloud
   // at a hard horizontal boundary. Before the opaque depth test reaches
   // the local contact plane the volume has already become transparent.
   float softContact=smoothstep(.045,.29,aboveGround);
   float op=color.a*pow(density,1.17)*cell*fade*softContact;
   // Subtle volume self-shadowing and warm/blue backscatter driven by the
   // active stage's actual sun vector, with no emissive silver outlines.
   float bright=.88+.25*lit+.17*wrinkle+.07*grit0-.10*density;
   if(mat==1.)bright=.84+.22*lit+.10*wrinkle;              // soft snow
   if(mat==2.){bright=.78+.22*lit+.11*wisps;op*=.72;}      // water mist
   if(mat==3.)bright*=.88;                                // muddy aerosol
   optical=clamp(density*cell*fade,0.,1.);
   pixel=vec4(color.rgb*bright,op);
  }else if(type<1.5){
   // Angular stone and irregular wet aggregate, three differently lit facets
   // and fine surface texture. In motion individual sizes are centimetric.
   float h1=hash(vec2(seed,1.31)),h2=hash(vec2(seed,7.73));
   float shape=max(abs(uv.x+.14*uv.y)+(.21+.22*h1)*abs(uv.y),abs(uv.y-.13*uv.x)+(.13+.32*h2)*abs(uv.x));
   float mask=1.-smoothstep(.73,.99,shape);
   float fac=uv.y>uv.x*.39-.08?.88:uv.x>-.20?.62:.43;
   if(mat==3.)fac=mix(.42,.82,smoothstep(-.18,.36,uv.y))+.22*pow(max(0.,lit),7.);
   pixel=vec4(color.rgb*(fac+.31*lit+.19*grit0),color.a*mask);
  }else if(type<2.5){
   // Snow aggregates have ragged lobes rather than white circles. Tiny
   // soft clumps remain distinct as the larger powder flakes atomise.
   float n=noise(uv*5.8+offset);
   float cover=(1.-smoothstep(.66,1.0,r+.52*(n-.5)))*smoothstep(.17,.55,n+.11);
   float facet=.68+.20*lit+.15*grit0;
   pixel=vec4(color.rgb*facet,color.a*cover*.91);
  }else{
   // Oriented, tapering droplets: a transparent watery core, bright leading
   // reflection and dark side. Avoid neon rods or long white laser streaks.
   float sheet=step(3.5,type);
   float wav=sheet*.17*sin(uv.y*7.4+seed);
   float waist=mix(.29,.92,smoothstep(-1.,.65,uv.y));
   float profile=abs(uv.x+wav)/waist;
   float edge=1.-smoothstep(.36,.98,profile);
   float tip=smoothstep(-1.,-.58,uv.y)*(1.-smoothstep(.71,1.,uv.y));
   float glare=pow(clamp(lit*.90+.09,0.,1.),4.)*smoothstep(-.40,.52,uv.y);
   float torn=sheet>0.?smoothstep(.07,.56,noise(uv*vec2(7.,11.)+offset)+.13):1.;
   vec3 dye=mix(color.rgb*.61,min(vec3(.91),color.rgb*1.10+.035),clamp(.48*edge+glare*.58,0.,1.));
   pixel=vec4(dye,color.a*edge*tip*torn*(.57+.31*glare));
  }
  if(pixel.a<.0065)discard;
  // Approximate one-scatter + skylight at optical depth. Dense centres
  // self-shadow; forward scattering lights the fine veil facing the sun.
  // The ten-centimetre motes do not acquire a screen-space glow.
  float sunlight=lightField.x,phase=lightField.y;
  vec3 scattered;
  ${night?`float aperture=volume?.86+.25*(1.-optical):1.06;
  vec3 fill=${stageFill}*(volume?.27:.32);
  scattered=pixel.rgb*(fill+localLight*aperture);
  if(mat==2.)scattered+=localLight*(volume?.035:(.055+.15*lit));`:`vec3 sky=${stageFill};
  vec3 key=${stageKey};
  float orientation=.52+.48*lit;
  float shoulder=volume?(1.-.43*optical):.86;
  float aniso=volume?(mat==0.?1.75:mat==1.?1.18:mat==2.?1.45:.42):.34;
  vec3 tint=mat==0.?vec3(1.15,1.01,.78):mat==1.?vec3(1.03,1.01,.99):vec3(1.);
  vec3 indirect=sky*(volume?.78-.16*optical:.75);
  if(mat==1.){indirect=sky*vec3(.94,1.,1.075)*(volume?1.22-.09*optical:1.09);key=mix(key,vec3(dot(key,vec3(.23,.65,.12))),.58);}
  vec3 direct=key*(.68*orientation+phase*phase*aniso*2.7*tint)*shoulder;
  scattered=pixel.rgb*(indirect+sunlight*direct);
  if(mat==2.&&!volume)scattered+=sunlight*key*.07*pow(lit,6.); `}
  // Modulate extinction, not brightness, to restore a coherent body in
  // overlapping broad/fine clouds while keeping the wind-torn rims clear.
  if(volume){float tau=pixel.a*(type>4.5?1.35:1.55)*(mat==2.?.94:1.);
    pixel.a=1.-exp(-tau);}
  float peak=max(max(scattered.r,scattered.g),scattered.b);
  float shoulderRGB=peak>.81?(.81+.19*(1.-exp(-max(0.,peak-.81)/.19)))/peak:1.;
  #ifdef RALLY_HDR
  // The overlapping dust and powder integrate in unclipped linear light.
  // No premature per-particle display-white compression.
  pixel.rgb=scattered;
  #else
  pixel.rgb=scattered*shoulderRGB;
  #endif
 }`);
 const vao=gl.createVertexArray(),vbo=gl.createBuffer();
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
 gl.bufferData(gl.ARRAY_BUFFER,values.byteLength,gl.DYNAMIC_DRAW);
 for(let i=0;i<3;i++){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,stride*4,16*i);gl.vertexAttribDivisor(i,1);
 }
 let prev=null;
 function ground(v,p){
  const f=v.sprayGround?.(p[0],p[1]);
  return Number.isFinite(f)?f:p[2]-.05;
 }
 function source(x){
  const v=x.vehicle,material=sprayMaterial(k,v),wet=material.kind==="water",snow=material.kind==="snow",mud=material.kind==="mud",old=oldVolume(material,v);
  const speed=clamp((Math.max(v.speed,v.burnSpeed||0)-.75)/23,0,1);
  if(!v.grounded||speed<=0||material.base<=0){offset.fill(0);return}
  const dt=prev?x.t-prev.t:0;
  if(prev&&!prev.vehicle.grounded)offset.fill(0);
  const ca=Math.cos(v.angle),sa=Math.sin(v.angle);
  const deep=wet?clamp(material.depth/.16,0,1):0;
  for(let i=0;i<(v.ford?4:2);i++){
   const rear=i<2,rawForce=sprayForces(v,i%2),rand=()=>random(i);
   // Front wet tyres roll and steer; rear axle is the power/slip source.
   const rolling=rear?rawForce.rolling:Math.abs(v.frontWheelSpeed??v.velocity);
   const lat=rear?rawForce.lateral:v.side+1.275*v.slip;
   const shear=rear?rawForce.energy:clamp(.048*Math.abs(lat),0,.45);
   const spin=rear?Math.max(0,rolling-Math.abs(rawForce.longitudinal)):0;
   const power=rear?(.20*clamp(v.throttle||0,0,1)+.035*spin):0;
   const amount=clamp(material.base*(.32+.68*speed)*(.74+.26*Math.min(1,rolling/15))+
      .78*shear+power+deep*.45,0,1.85);
   if(amount<.065)continue;
   const dst=v.pivots[i],from=(!prev||!prev.vehicle.grounded)?dst:prev.vehicle.pivots[i];
   const distance=Math.hypot(dst[0]-from[0],dst[1]-from[1],dst[2]-from[2]);
   if(distance>Math.max(4,1.8*v.speed*Math.max(.017,dt)+1)){offset[i]=0;continue}
   const pitch=(small?.30:.19)/(.54+.64*amount);
   offset[i]+=rear&&v.burnSpeed?Math.max(distance,v.burnSpeed*Math.max(0,dt)*.65):distance;
   const count=prev?Math.min(26,Math.floor(offset[i]/pitch)):1;offset[i]%=pitch;
   for(let j=0;j<count;j++){
    // Distributed births at their previous physical contact instead of
    // launching the entire stream from the car's latest screen position.
    const f=(j+.5)/count,born=x.t-Math.max(0,dt)*(1-f);
    const raw0=from.map((m,n)=>m+(dst[n]-m)*f),dir=Math.sign(v.velocity||1);
    // Release along the tyre tread a few centimetres behind the axle,
    // with a random contact-patch width and no origin under the surface.
    const raw=[raw0[0]-sa*.15*dir,raw0[1]-ca*.15*dir,raw0[2]];
    const jitter=(rand()-.5)*.185;raw[0]+=ca*jitter;raw[1]-=sa*jitter;
    const floor=ground(v,raw);raw[2]=Math.max(raw[2],floor)+.035;
    const shade=(.73+.32*(x.ambient??.65))*(.88+.21*rand());
    const motes=small?4:6;
    for(let m=0;m<motes;m++){
     const legacy=m===0,cloud=m<2,r=rand(),r2=rand();
     // Budget one loosely overlapping layer of legacy soft dust and one
     // more structured V34 mist. The faster ballistic subdivisions then
     // produce 2×/4× as many fine fragments per sampled physical contact.
     if(legacy){const period=v.ford?(small?.043:.032):(small?.029:.024);if(born-broadClock[i]<period)continue;broadClock[i]=born;}
     else if(cloud){const period=(v.ford?(small?.068:.051):snow?(small?.065:.047):(small?.051:.039));if(born-cloudClock[i]<period)continue;cloudClock[i]=born;}
     const type=legacy?5:cloud?0:wet&&deep>.22&&rand()<.23?4:material.grit;
     const sideKick=rawForce.side*(legacy?.42+rand()*1.04+speed*.62+(deep*2.2):.24+rand()*(wet?1.0+4.3*deep:.86)+speed*(wet?1.05:.62));
     const sideways=sideKick+lat*(legacy?.50:cloud?.39:.73)+(rand()-.5)*(wet?1.3:.78);
     const longitudinal=-((legacy?.44:.20)+rolling*(legacy?.10:cloud?.064:wet?.13:.18)+.10*Math.abs(rawForce.longitudinal-(v.rearWheelSpeed??v.velocity))+rand()*(.7+shear*1.9)+deep*(.8+rand()*2.8))*dir;
     const vx=sideways*ca+longitudinal*sa,vy=longitudinal*ca-sideways*sa;
     let vz,size,life,alpha,aspect,drag,grav;
     if(legacy){
      // Preserve the broader, more diffuse V33 appearance and growth
      // with V34's contact/drag and smaller intensity for muddy surfaces.
      vz=old.rise*(.40+rand()*.88)+.4*shear+deep*1.4;
      size=.24+rand()*(snow?.39:wet?.26:.40);
      life=old.life*(.65+.65*r);
      alpha=Math.min(.92,old.alpha*Math.min(1.38,amount)*(.88+.12*speed)*(mud?.83:wet&&!v.ford?.88:1.13));
      aspect=.76;drag=wet?1.78:snow?1.12:.83;grav=wet?1.62:snow?.67:.42;
     }else if(cloud){
      vz=material.rise*(.24+rand()*.47)+.35*shear+deep*.65;size=(snow?.19:wet?.115:.17)+rand()*(snow?.25:wet?.19:.24);
      life=material.life*(.66+.58*r);alpha=material.alpha*Math.min(1.30,amount)*(.69+.31*speed)*.79;aspect=.68+.45*r2;drag=wet?3.0:snow?1.48:1.16;grav=snow?.62:wet?1.4:.33;
     }else if(wet){
      // Mixed coarse spray streaks, small ballistic beads and bright breakup
      // in the high-speed lateral bow wave of a real ford.
      vz=(.48+rand()*1.05)*material.rise+.65*shear+deep*(.6+rand()*1.8);
      size=(type===4?.009+.012*r:.0045+.010*r*r)*(1+.46*deep);life=.25+.46*r2+.15*deep;alpha=type===4?.42+.31*speed:.54+.35*speed;
      aspect=type===4?3.3+rand()*(2.1+deep*2.1):1.3+rand()*(2.6+deep*1.35);drag=1.20+rand()*.95;grav=9.81;
     }else{
      vz=material.rise*(.63+rand()*1.12)+.45*shear;size=(snow?.006:mud?.005:.005)+(snow?.022:mud?.015:.019)*r*r;
      life=.32+.47*r2;alpha=snow?.68:mud?.88:.88;aspect=.67+.66*rand();drag=snow?1.72:mud?.94:.42;grav=snow?7.7:9.81;
     }
     const grainShade=cloud?1:snow?.99:mud?.78:.70+.28*r;
     const obj={raw,vx,vy,vz,life,size,born,type,cloud,seed:rand(),spin:(rand()-.5)*(wet?.2:7.1),alpha,aspect,drag,grav,
       growth:legacy?old.growth*(.65+.50*speed+.22*shear):cloud?material.growth*(.73+.27*speed+.15*shear):0,mat:material.material,
       rgb:(legacy?old.rgb:material.rgb).map(c=>c*shade*grainShade),floor};
     (legacy?broad:cloud?dust:bits).push(obj);
    }
   }
  }
 }
 return (x,reset,sceneSun)=>{
  if(reset||prev&&x.t<prev.t){prev=null;broad.length=dust.length=bits.length=0;offset.fill(0);cloudClock.fill(-9);broadClock.fill(-9);seeds.splice(0,4,7123,6274,13951,31627)}
  if(!prev||prev.t!==x.t)source(x);prev=x;
  if(broad.length>broadCap)broad.splice(0,broad.length-broadCap);
  if(dust.length>cloudCap)dust.splice(0,dust.length-cloudCap);
  if(bits.length>grainCap)bits.splice(0,bits.length-grainCap);
  visible.length=0;
  const vv=x.vehicle,dx=x.inv.slice(0,3),dy=x.inv.slice(4,7);
  const lx=Math.hypot(...dx)||1,ly=Math.hypot(...dy)||1;
  for(const data of [broad,dust,bits])for(let i=data.length-1;i>=0;i--){
   const p=data[i],t=x.t-p.born,a=t/p.life;
   if(a>=1||a<0){data.splice(i,1);continue}
   // Horizontal aerodynamic drag and gravity integrated analytically,
   // so a recorded run gets the same trajectories at any display rate.
   const decay=Math.exp(-p.drag*t),travel=(1-decay)/p.drag;
   const px=p.raw[0]+p.vx*travel,py=p.raw[1]+p.vy*travel;
   let z=p.raw[2]+p.vz*travel-p.grav*(t-travel)/p.drag;
   const sf=vv.sprayGround?.(px,py),floor=Number.isFinite(sf)?sf:p.floor;
   if(!p.cloud&&z<floor+p.size*.29){data.splice(i,1);continue}
   if(p.cloud){if(z<floor-.25){data.splice(i,1);continue}z=Math.max(z,floor+.10+p.size*.24)}
   const dist=Math.hypot(px-x.eye[0],py-x.eye[1],z-x.eye[2]);
   const fade=clamp((dist-.57)*1.24,0,1);
   if(!fade)continue;
   const radius=p.size+(p.cloud?Math.min(p.type===5?(p.mat===0?2.4:p.mat===1?1.92:1.20):2.1,t*p.growth):0);
   const bornFade=p.cloud?clamp(.48+t*9,0,1):1;
   const opacity=p.alpha*Math.pow(1-a,p.cloud?1.18:.55)*fade*bornFade;
   if(opacity<.006||dist>93)continue;
   const vz=(p.vz+p.grav/p.drag)*decay-p.grav/p.drag;
   const vx=p.vx*decay,vy=p.vy*decay;
   const xx=(vx*dx[0]+vy*dx[1]+vz*dx[2])/lx,yy=(vx*dy[0]+vy*dy[1]+vz*dy[2])/ly;
   const angle=Math.atan2(yy,xx)+(!p.cloud&&p.type<3?p.seed*6.283+p.spin*t:p.cloud?p.spin*t*.12:0);
   const asp=p.type>=3&&p.type<5?p.aspect*clamp(.75+.058*Math.hypot(vx,vy,vz),.75,1.45):p.aspect;
   const packed=p.cloud?Math.floor(clamp((z-floor)/Math.max(.01,radius),0,7)*128)*16+asp:asp;
   visible.push({dist,px,py,z,radius,opacity,p,angle,asp:packed,seed:(p.seed+.023*t)%1});
  }
  // Correct alpha ordering by world distance, not reverse birth order.
  // One draw call, original 48 B stride and explicitly bounded V35 budget.
  visible.sort((a,b)=>b.dist-a.dist);
  let n=0;for(const v of visible){const p=v.p;values.set([v.px,v.py,v.z,v.radius,...p.rgb,v.opacity,p.mat+v.seed,v.angle,p.type,v.asp],n*stride);n++}
  if(!n)return;
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
  gl.bufferSubData(gl.ARRAY_BUFFER,0,values,0,stride*n);gl.useProgram(effect.p);
  gl.uniformMatrix4fv(effect.u.vp,false,x.world);gl.uniformMatrix4fv(effect.u.worldFromView,false,x.inv);
  // Actual four contact points reconstruct the longitudinal/crossfall
  // plane. The centre margin uses the indexed rendered terrain itself.
  const p=vv.pivots,a=p[1].map((v,i)=>v-p[0][i]),b=p[2].map((v,i)=>v-p[0][i]);
  const det=a[0]*b[1]-a[1]*b[0];
  const gx=Math.abs(det)>1e-5?clamp((a[2]*b[1]-b[2]*a[1])/det,-1.3,1.3):0;
  const gy=Math.abs(det)>1e-5?clamp((a[0]*b[2]-b[0]*a[2])/det,-1.3,1.3):0;
  gl.uniform4f?.(effect.u.groundPlane,gx,gy,vv.brake||0,0);
  if(effect.u.sprayEye!=null)gl.uniform4f(effect.u.sprayEye,x.eye[0],x.eye[1],x.eye[2],1);
  if(sceneSun&&effect.u.vSun!=null)gl.uniformMatrix4fv(effect.u.vSun,false,sceneSun);
  if(night&&x.chassis&&effect.u.beamOrigin!=null){
   const a=x.chassis;
   gl.uniform4f(effect.u.beamOrigin,a[12]+a[4]*1.63,a[13]+a[5]*1.63,a[14]-.565+a[6]*1.63,1);
   gl.uniform4f(effect.u.stageAim,a[4],a[5],a[6],1);
  }
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);
 };
}

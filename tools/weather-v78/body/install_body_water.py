#!/usr/bin/env python3
"""Replace the V77 player exterior's patterned white beads with thin flow.
Only changes existing body shader + one float4 uniform, no new geometry/pass.
Usage: install_body_water.py INPUT_JS OUTPUT_JS
"""
from pathlib import Path
import sys,hashlib
if len(sys.argv)!=3: raise SystemExit(__doc__)
inp,out=map(Path,sys.argv[1:])
if inp.resolve()==out.resolve():raise SystemExit('Use an isolated output')
s=inp.read_text()
def rep(a,b):
 global s
 count=s.count(a)
 if count!=1:raise RuntimeError(f'anchor count={count}: {a[:120]}')
 s=s.replace(a,b,1)
# Actual physics state already describes body-local forward and lateral
# velocity. Existing suspension pitch/roll faithfully follow acceleration.
# Use these state scalars rather than integrating mutable renderer time,
# so replay seeking and camera switches are deterministic.
rep('throttle:car.gas||0,grip:surface(stage,car.d).grip,soilState:rallyDirtRead(car),damage:RallyDamagePrototype.state(car)};',
    'throttle:car.gas||0,waterAccel:-car.pitch/.0028,waterLateral:car.vel*car.slip,grip:surface(stage,car.d).grip,soilState:rallyDirtRead(car),damage:RallyDamagePrototype.state(car)};')
rep('function makeVehicle(gl,mesh,stage,small,bind,compile,wreckRaw){',r'''// V78: surface flow approximation in body coordinates. +Y is nose, +Z up.
 // Gravity transformed by the actual chassis bank/pitch, inertial loading
 // from longitudinal and lateral vehicle state, air shear opposed to motion.
 // One uniform write, no per-frame allocations, no texture or vertex uploads.
 function updateBodyWaterFlow(gl,u,v){
  if(u.bodyWaterFlow==null)return;
  const m=v.model;
  const vx=Number.isFinite(v.side)?v.side:0,vy=Number.isFinite(v.velocity)?v.velocity:0;
  const ax=Number.isFinite(v.waterAccel)?Math.max(-15,Math.min(12,v.waterAccel)):0;
  const ay=Number.isFinite(v.waterLateral)?Math.max(-15,Math.min(15,v.waterLateral)):0;
  const speed=Math.hypot(vx,vy),aero=1.75*Math.min(1.6,speed*speed/900);
  const inv=1/Math.max(speed,.001);
  // Keep the broad wet texture stable; droplets run forward under braking
  // at low speed and sweep back with air at higher speed, or toward the
  // outside of the corner. The 3D field is projected onto the actual panel.
  const dx=Math.max(-1.20,Math.min(1.20,-m[2]-ay*.062-vx*inv*aero));
  const dy=Math.max(-2.8,Math.min(2.8,-m[6]-ax*.062-vy*inv*aero));
  const dz=-Math.max(.22,m[10]);
  const mag=Math.max(.001,Math.hypot(dx,dy,dz));
  // The apparent flow velocity is orders below vehicle speed; no
  // instantaneous travelling stripes when a player shifts gear.
  gl.uniform4f(u.bodyWaterFlow,dx/mag,dy/mag,dz/mag,Math.max(.035,Math.min(.24,.035+.018*mag+.003*speed)));
 }
 function makeVehicle(gl,mesh,stage,small,bind,compile,wreckRaw){''')
rep('gl.uniform4fv(u.soilState,v.soilState||[0,0,0,0]);\n  drawBody(0);','gl.uniform4fv(u.soilState,v.soilState||[0,0,0,0]);\n  updateBodyWaterFlow(gl,u,v);\n  drawBody(0);')
rep('uniform vec4 eye,info,state,soilState;\nuniform sampler2D grit;', 'uniform vec4 eye,info,state,soilState;\nuniform mat4 body;uniform highp vec4 bodyWaterFlow;\nuniform sampler2D grit;')
# WRC used two bead paths; retain old wet mud slope, remove static artificial
# bead heights. New optics stage path shared by both WRC wet and Open World.
a=s.index(' // Fine heightfield normal in world-space. Project derivatives into the')
b=s.index(' vec3 dx=dFdx(P),dy=dFdy(P),r1=cross(dy,n),r2=cross(n,dx);',a)
s=s[:a]+''' // Fine dirt heightfield, NOT a second static water-bead layer.
 // The shared V78 optics module below supplies actual flowing water.
 vec2 grainUV=st*vec2(34.,39.);
 float gritResolved=1.-smoothstep(.43,1.05,max(length(dFdx(grainUV)),length(dFdy(grainUV))));
 float height=gritResolved*mud*(fine.g-.5)*.00115;
'''+s[b:]
# Add the body material flow function only in the stageRain / OW Works paint
# path. Its signal is reflected by the unchanged local probe and direct BRDF.
rep("s=rep(s,'void main(){',panelShadow+'\\nvoid main(){');",
    "s=rep(s,'void main(){',panelShadow+bodyWaterSurface+'\\nvoid main(){');")
rep(" function shade(name,s){\n  if(name==='Works paint'){",r''' // Each cell is a thin channel in a 3D body-local flow field, not a dot
 // sprite. Gravity and relative motion choose the field's orientation; its
 // projected tangent on a real curved panel controls run-off. No extra taps.
 const bodyWaterSurface=`
 vec3 rwFlowHash(vec3 cell){
  vec3 v=fract(cell*vec3(.1031,.11369,.13787));
  v+=dot(v,v.yzx+19.19);
  return fract((v.xxy+v.yzz)*v.zyx);
 }
 vec2 rwBodyWater(vec3 rest,vec3 localNormal,float t,float wet,float rainfall){
  vec3 flow=bodyWaterFlow.xyz;
  // Across direction stays continuous even near large yaw/side slip.
  vec3 across=normalize(vec3(1.,0.,0.)-flow*flow.x);
  vec3 up=cross(flow,across);
  vec2 transverse=vec2(dot(rest,across),dot(rest,up));
  float travel=dot(rest,flow);
  float slope=length(cross(flow,localNormal));
  float drainage=smoothstep(.025,.38,slope);
  // 39 mm channels; each has independently jittered lateral position,
  // varying thin 1.8-5.1 mm half-widths, disjoint lengths and a tapered tail.
  vec2 grid=transverse*25.;
  vec3 random=rwFlowHash(vec3(floor(grid),11.4));
  vec2 c=fract(grid)-(.24+.52*random.xy);
  float lane=abs(c.x+.06*sin(travel*19.+random.z*6.283));
  float cellGate=1.-smoothstep(.28,.49,abs(c.y));
  // The film's head advances along projected gravity/airflow. End fades
  // on both sides hide the phase wrap, and cap motion while stationary.
  float runScale=mix(5.0,12.5,random.y);
  float along=travel*runScale-t*bodyWaterFlow.w*runScale*(.62+.65*random.x)+random.z*7.;
  float p=fract(along);
  float life=smoothstep(.025,.19,p)*(1.-smoothstep(.52,.91,p));
  float width=(.060+.071*random.x)*mix(.56,1.22,smoothstep(.12,.76,p));
  float aa=max(.0009,fwidth(lane)*.55);
  float run=(1.-smoothstep(max(.001,width-aa),width+aa,lane))*cellGate;
  run*=smoothstep(.47,.73,random.z)*life*drainage;
  // Preserve energy of the narrow stream at close range; fade its normal
  // before it becomes smaller than a pixel. Avoid tyre/lamp sparkles.
  float footprint=max(length(dFdx(grid)),length(dFdy(grid)));
  float resolved=1.-smoothstep(.26,.91,footprint);
  run*=resolved;
  // Sparse tiny rain beads stay on flatter or sheltered panels. Use the
  // same 3D grid and independent phase, never round uniform white dots.
  // Shear elongates a minority into short streaks as terrain speed grows.
  float bphase=fract(travel*35.-t*bodyWaterFlow.w*18.*drainage+random.y*4.0);
  float bhead=bphase-.45;
  vec2 beadCoord=vec2(c.x+.07*(random.y-.5),mix(c.y,bhead*mix(.88,.27,drainage),drainage));
  float rad=.049+.075*random.y;
  float b2=dot(beadCoord,beadCoord)/max(.001,rad*rad);
  float bead=(1.-smoothstep(.13,1.0,b2))*smoothstep(.65,.91,random.x);
  bead*=cellGate*resolved*(1.-.72*drainage)*(.18+.82*rainfall);
  // Water height ~0.2–0.6 mm. Clearcoat reacts to film and curvature;
  // no emissive term, no diffuse white decal.
  float film=wet*(.74*run+.76*bead);
  return vec2(wet*(run*.00085+bead*.00066),film);
 }
 `;
 function shade(name,s){
  if(name==='Works paint'){''')
a=s.index(' // Anchor beads to body coordinates. Tilt normals locally, then sample both coat lobes.')
b=s.index(' float rough=paint?`);',a)
s=s[:a]+''' // V78: transient water film follows gravity, air shear and body inertia.
 // Wetness comes from existing weather. All wet detail is normal/roughness,
 // never emissive paint; dry views retain the original optical transforms.
 float rwFlowFilm=0.;
 if(worldRain>.001){
  vec3 localNormal=transpose(mat3(body))*n;
  float waterCoverage=(paint||glass)&&!lens?worldFilm:0.;
  vec2 field=rwBodyWater(rest,localNormal,worldSky.w,waterCoverage,clamp(worldWeather.y,0.,1.));
  rwFlowFilm=field.y;
  vec3 dx=dFdx(P),dy=dFdy(P),r1=cross(dy,n),r2=cross(n,dx);
  float det=dot(dx,r1);
  vec3 grad=sign(det)*(dFdx(field.x)*r1+dFdy(field.x)*r2)/max(abs(det),1e-8);
  // Bound slope to retain clean real reflection rays at car edges.
  n=normalize(n-grad*min(1.,.34/max(length(grad),1e-6)));
  R=reflect(-V,n);nV=max(.035,dot(n,V));nL=max(dot(n,sunlight),0.);nH=max(dot(n,H),0.);
  reflectedFootprint=max(length(dFdx(R)),length(dFdy(R)))*probeBlend.y*.30;
  reflectionMip=max(0.,log2(max(1.,reflectedFootprint)));
  sky=smoothstep(-.32,.32,R.z);
 }
'''+s[b:]
# V77 damage fragment changes metalness's RHS BEFORE world/stage optics.
# Anchor the declaration rather than the undamaged RHS; compile real mild
# and severe variants in rain instead of swallowing the prior fallback.
rep("s=rep(s,'float metalness=wheelAlloy?',`","s=rep(s,'float metalness=',`")
rep(' float metalness=wheelAlloy?`);',' float metalness=`);')
# V77 World film was uniformly very glossy, with extra direct bright dots.
# Preserve dry contribution exactly, keep the existing wet-clamped lobe,
# use very slight local water film roughness modulation and no added white.
rep('if(paint||glass)rough=mix(rough,max(.16,rough*.78),worldFilm);','if(paint||glass)rough=mix(rough,max(.16,rough*.85-.12*rwFlowFilm),worldFilm);')
rep('clear=clamp(clear*(1.10+.21*worldFilm-.24*worldPowder),0.,.87);','clear=clamp(clear*(1.10+.12*worldFilm-.24*worldPowder),0.,.87);')
rep('clearRough=clamp(mix(clearRough,max(.115,clearRough*.74),worldFilm)+.075*worldPowder,.105,.75);','clearRough=clamp(mix(clearRough,max(.115,clearRough*.86-.12*rwFlowFilm),worldFilm)+.075*worldPowder,.105,.75);')
rep('budget*=1.12+worldFilm*.55*smoothstep(.12,.7,R.z);','budget*=1.12+worldFilm*.24*smoothstep(.12,.7,R.z);')
rep("""   s=rep(s,'col=env*(.29+.86*fg)+vec3(.0033)+spec;',
    'col=env*(.29+.86*fg)+vec3(.0033)+spec+filmBead*skyIrradiance*(.14+max(0.,-drop.y));');
""",'')
rep('   col+=filmBead*(.071+1.35*max(0.,-drop.y))*skyIrradiance;\n   col+=coated*(.34+.60*worldFilm);',r'''   col+=coated*(.34+.20*worldFilm);
   // Thin transparent water menisci have their own dielectric interface
   // (IOR 1.333 -> F0 .0204). Use the same already sampled scene probes.
   // Interpolate the radiance, not an additive white decal or emission.
   float waterF=.0204+.9796*pow(1.-nV,5.);
   vec3 reflectedWater=mix(env,skyIrradiance,.22*smoothstep(.05,.7,R.z));
   float waterEdge=clamp(rwFlowFilm*waterF*1.5,0.,.43);
   col=mix(col,reflectedWater,waterEdge);''')
assert 'filmBead' not in s
out.parent.mkdir(parents=True,exist_ok=True)
out.write_text(s)
print(hashlib.sha256(out.read_bytes()).hexdigest(),out)

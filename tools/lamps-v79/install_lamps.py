#!/usr/bin/env python3
"""Enable actual authored headlight optics and bounded traffic illumination.
V78 input/output; preserves original geometry, assets, damage and day finish.
"""
from pathlib import Path
import sys,hashlib
a,b=map(Path,sys.argv[1:])
if a.resolve()==b.resolve():raise SystemExit('isolated output required')
s=a.read_text()
def rep(x,y):
 global s
 if s.count(x)!=1:raise RuntimeError(f'anchor count {s.count(x)}: {x[:110]}')
 s=s.replace(x,y,1)
# Original light assemblies are measured in vehicle-local metres (+Y nose).
# Source: actual V78 FIRCAR01 player and NPC packs, Subaru conversion ledger,
# BMW source material map, Ferrari matching white source/NPC emitter faces.
rep('const brakeLayout=id==="i20"?`',r'''const headLayout={
 works:`float opticArea=step(1.80,rest.y)*step(.345,ax)*step(.575,rest.z)*(1.-step(.748,rest.z));
   // Original material 2 Subaru light atlas island, not the blue body tile.
   bool litAtlas=part==17&&paintUV.x>.004&&paintUV.x<.129&&paintUV.y>.260&&paintUV.y<.388;
   // Original atlas's circular bulb/reflector is at (about 256,1508)
   // of the authentic 4096px chart. Bright core and textured reflector
   // bounce preserve the optical grooves rather than turning the whole
   // lens chart into a solid white rectangle.
   vec2 uvLamp=paintUV-vec2(.06250,.36816);
   float bulb=1.-smoothstep(.0045,.0115,length(uvLamp*vec2(1.,1.20)));
   float bowl=1.-smoothstep(.009,.035,length(uvLamp*vec2(1.,1.20)));
   float texel=clamp(dot(tint,vec3(.213,.715,.072)),0.,1.);
   float sourceBounce=.066*lightPigment+.24*bowl*pow(texel,2.35);
   headCore=opticArea*(litAtlas?sourceBounce+.88*bulb*(.42+.58*texel):0.);
   frontCover=opticArea*(glass?1.:0.);`,
 i20:`float opticArea=step(1.40,rest.y)*step(.37,ax)*step(.555,rest.z)*(1.-step(.785,rest.z));
   headCore=opticArea*(part==18?lightPigment:0.);
   frontCover=opticArea*(glass?1.:0.);`,
 a3:`float opticArea=step(1.56,rest.y)*step(.365,ax)*step(.486,rest.z)*(1.-step(.724,rest.z));
   headCore=opticArea*(part==18?lightPigment:0.);
   frontCover=opticArea*(glass?1.:0.);`,
 gr:`float opticArea=step(1.19,rest.y)*step(.40,ax)*step(.49,rest.z)*(1.-step(.835,rest.z));
   headCore=opticArea*(part==18?lightPigment:0.);
   frontCover=opticArea*(glass&&rest.y>1.42?1.:0.);`,
 bmw:`float opticArea=step(1.69,rest.y)*step(.365,ax)*step(.477,rest.z)*(1.-step(.68,rest.z));
   // Exact authored light/light_blue meshes are part 10 on player.
   headCore=opticArea*(part==10?1.:0.);
   frontCover=opticArea*(glass?1.:0.);`,
 ferrari:`float opticArea=step(1.44,rest.y)*step(.70,ax)*step(.50,rest.z)*(1.-step(.83,rest.z));
   // The source player's actual head emitters are uniform RGB 239 part 1,
   // confirmed against separate authored NPC part 8 geometry extents.
   bool emitter=part==1&&min(C.r,min(C.g,C.b))>.86;
   bool reflector=part==1&&abs(C.r-.3608)<.025&&abs(C.g-.3608)<.025&&abs(C.b-.3608)<.025;
   float sourceEnvelope=smoothstep(.78,.88,ax)*(1.-smoothstep(.99,1.06,ax))
      *smoothstep(1.48,1.58,rest.y)*(1.-smoothstep(2.04,2.19,rest.y))
      *smoothstep(.53,.59,rest.z)*(1.-smoothstep(.77,.82,rest.z));
   // Existing gray reflector faces catch a soft bounce next to the real
   // luminous white source nodes. Crucially, not the black lens surround.
   headCore=opticArea*(emitter?1.38:reflector?.105*sourceEnvelope:0.);
   frontCover=opticArea*(glass?1.:0.);`
 }[id]||"";
 const brakeLayout=id==="i20"?`''')
rep('uniform mat4 body;uniform highp vec4 bodyWaterFlow;','uniform mat4 body;uniform highp vec4 bodyWaterFlow;uniform vec4 playerLampPower;')
# Set shader uniform on all actual player model render paths (healthy, dent,
# wreck), using identical gate as environment illumination.
rep('updateBodyWaterFlow(gl,u,v);\n  drawBody(0);',r'''updateBodyWaterFlow(gl,u,v);
  if(u.playerLampPower!=null){
   const light=Math.max(0,Math.min(1,x.weather?.lamps??(k==="alp"?1:0)));
   // Severe front impact stays damaged. Lenses on an intact running car are
   // fully lit. A localized front/side wreck dims that optic, not all traffic.
   const left=Math.max(.08,1-.80*wz[0]-.30*wz[2]-.34*dz[0]);
   const right=Math.max(.08,1-.80*wz[0]-.30*wz[3]-.34*dz[0]);
   gl.uniform4f(u.playerLampPower,light,left,right,1);
  }
  drawBody(0);''')
# In existing day code alpha and color remain unchanged when no lamp power.
# Inserting before final pixel means existing wreck fracture code still
# darkens crushed and broken originals after this light contribution.
rep(' // No camera-facing blue or amber night rim. A rim must come from a real\n // reflecting sky/tree/road, an actual lamp, or the resolved stage key.\n pixel=vec4(displayColour(col),alpha);',r''' // V79: actual source headlights. No painted white bumper dots or
 // screen-space sprites. Lens covers remain transparent and reflect their
 // actual surroundings, while the emitting optics carry HDR radiance.
 if(playerLampPower.x>.001){
   float ax=abs(rest.x),headCore=0.,frontCover=0.;
   float lightPigment=smoothstep(.17,.60,dot(tint,vec3(.213,.715,.072)))*
     (1.-smoothstep(.07,.29,max(tint.r,max(tint.g,tint.b))-min(tint.r,min(tint.g,tint.b))));
   ${headLayout}
   float power=playerLampPower.x*(rest.x<0.?playerLampPower.y:playerLampPower.z);
   if(headCore>0.)col+=vec3(5.7,5.45,4.95)*headCore*power;
   if(frontCover>0.){
     // Only the measured lens shell becomes clearer at lamp-on; no windows.
     alpha=min(alpha,mix(alpha,.24,power*frontCover));
     col+=vec3(.72,.76,.79)*power*frontCover*(.44+.56*(1.-nV));
   }
   // The newer rally models use actual material 18 red emitter guides;
   // their running lights were previously visible only while braking.
   if(rest.y<-1.20&&ax>.29&&(part==18||glass)){
    // Reuse each model's genuine guide mask on emissive shell AND cover.
    // Exclude the centre stop strip; lower radiance than the brake pedal.
    // Original legacy 9/19 lamp behaviour remains untouched.
    float running=clamp(emissive,0.,1.)*playerLampPower.x;
    col+=vec3(.87,.016,.008)*running;
    if(glass)alpha=max(alpha,.78*running);
   }
 }
 // No camera-facing blue or amber night rim. A rim must come from a real
 // reflecting sky/tree/road, an actual lamp, or the resolved stage key.
 pixel=vec4(displayColour(col),alpha);''')
# NPC source authored optic atlas and source-role emitters. Keep old day
# brightness and avoid illuminating rear white reversing bulbs as headlights.
rep('vec3 emit=rest.y>0.?vec3(.79,.83,.89)*(.23+weather.x*.88):vec3(.64,.011,.008)*(.16+.52*weather.x+1.54*weather.w);',
'vec3 emit=rest.y>0.?vec3(.79,.83,.89)*(.23+weather.x*.88):vec3(.64,.011,.008)*(.16+.52*weather.x+1.54*weather.w);')
rep('if(ferrari&&rest.y>0.)emit=vec3(.8676108)*(.375+.60*weather.x);',r'''if(ferrari&&rest.y>0.)emit=vec3(.8676108)*(.375+.60*weather.x);
   // Keep the exact authored daytime/stop emitter radiance; only the
   // weather-gated ignition lifts original texture-authored lamp cores.
   if(weather.x>0.)emit+=weather.x*(rest.y>0.?vec3(4.25,4.32,4.40):vec3(.57,.008,.005));''')
rep('if(part==9)base+=sourceBMW?vec3(1.15,.012,.009)*(weather.w>.5?2.1:.42+weather.x*.62):vec3(.50,.012,.005)*(weather.w>.5?2.1:.20+weather.x*.62);',
'if(part==9)base+=sourceBMW?vec3(1.15,.012,.009)*(weather.w>.5?2.1:.42+weather.x*1.12):vec3(.50,.012,.005)*(weather.w>.5?2.1:.20+weather.x*2.10);')
rep('if(part==8)base+=sourceBMW?vec3(.90,.92,.94)*(.30+.85*weather.x):ferrari?vec3(.8676108)*(.30+weather.x*.61):vec3(.78,.82,.86)*(.085+weather.x*.79);',
r'''if(part==8){
  // Authentic source role 8 identifies the head emitters. Ferrari also has
  // rear white reversing bulbs in that role; only the forward optics light.
  base+=sourceBMW?vec3(.90,.92,.94)*(.30+5.20*weather.x):ferrari?vec3(.8676108)*(.30+(rest.y>0.?5.35*weather.x:0.)):vec3(.78,.82,.86)*(.085+weather.x*5.25);
 }''')
# Bounded, inexpensive nearby NPC ground illumination. Pass 0 only (not atlas
# captures or mirrors); no shadows, no extra draw pass, no per-car shader loop
# beyond the two nearest road-going cars, no allocation or texture updates.
# Use existing player ground headlamps evaluation, shifting original function
# name only on Forest floor and recombining its radiance with actual NPCs.
rep("src=replaceFn(src,'vec3 headlamps(vec3 point)',beam);",r'''src=replaceFn(src,'vec3 headlamps(vec3 point)',kind==='Forest floor'?(
   `uniform vec4 rwNpcOrigin0,rwNpcAim0,rwNpcOrigin1,rwNpcAim1;
   vec3 rwNpcRoadBeam(vec3 point,vec4 origin,vec4 aim){
    if(aim.w<=0.)return vec3(0.);
    vec3 p=point-origin.xyz;float z=dot(p.xy,aim.xy);
    if(z<=.20||z>=52.)return vec3(0.);
    float x=abs(dot(p.xy,vec2(aim.y,-aim.x)));
    float width=1.30+.18*z;
    if(x>width*1.8)return vec3(0.);
    float h=abs(p.z-z*aim.z+.052*z);
    float height=.75+.055*z;
    if(h>height*2.)return vec3(0.);
    float fan=(1.-smoothstep(.35,1.80,x/width))*(1.-smoothstep(.28,2.,h/height));
    float shoulder=smoothstep(.2,2.5,z)*(1.-smoothstep(32.,52.,z));
    return vec3(2.02,1.93,1.72)*(aim.w*fan*shoulder/(1.+.0021*z*z));
   }
   `+beam.replace('vec3 headlamps(vec3 point){','vec3 rwPlayerBeam(vec3 point){')+`
   vec3 headlamps(vec3 point){
    if(worldWeather.w<=0.)return vec3(0.);
    return rwPlayerBeam(point)+rwNpcRoadBeam(point,rwNpcOrigin0,rwNpcAim0)+rwNpcRoadBeam(point,rwNpcOrigin1,rwNpcAim1);
   }`):beam);''')
rep('if(worldRender){lakeRender.uniforms([u,f,b],E,x);const depthTrial=',
r'''if(worldRender){
  // The body lamps are on for ALL drawn NPC LODs. Only two local cars
  // illuminate the receiving terrain; older probes stay immutable.
  if(u.u.rwNpcAim0!=null){
   t.useProgram(u.p);
   let c0=null,c1=null,d0=65*65,d1=65*65;
   const power=E===0?Math.max(0,Math.min(1,x.weather?.lamps||0)):0;
   if(power>.01&&trafficRender){
    for(const q of trafficRender.traffic.cars()){
     const dx=q.x-x.eye[0],dy=q.z-x.eye[1],dd=dx*dx+dy*dy;
     if(dd<d0){c1=c0;d1=d0;c0=q;d0=dd;}else if(dd<d1){c1=q;d1=dd;}
    }
   }
   // No new array/grid allocation, true source car length and lens height.
   for(let j=0;j<2;j++){
    const q=j?c1:c0,origin=j?u.u.rwNpcOrigin1:u.u.rwNpcOrigin0,aim=j?u.u.rwNpcAim1:u.u.rwNpcAim0;
    if(!q){t.uniform4f(aim,0,0,0,0);continue;}
    const fx=Math.sin(q.heading),fy=Math.cos(q.heading),pitch=Math.tan(q.pitch||0),front=q.length*.40;
    const world=e['course.json'].world,ground=typeof globalThis.WorldRender?.driveHeight==='function'?globalThis.WorldRender.driveHeight(world,q.x,q.z):world.terrainHeight(q.x,q.z);
    t.uniform4f(origin,q.x+fx*front,q.z+fy*front,ground+(q.kind==='ferrari'?.68:.58)+pitch*front,1);
    t.uniform4f(aim,fx,fy,pitch,power);
   }
  }
  lakeRender.uniforms([u,f,b],E,x);const depthTrial=''')
b.parent.mkdir(exist_ok=True,parents=True);b.write_text(s);print(hashlib.sha256(b.read_bytes()).hexdigest(),b)

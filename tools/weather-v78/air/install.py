#!/usr/bin/env python3
"""Install V78 world-space weather and physically launched dual tyre plumes.
Safe on canonical V77 candidate; exact anchors fail closed; no publication.
"""
import sys
from pathlib import Path
p=Path(sys.argv[1]);s=p.read_text();D=Path(__file__).parent
def once(a,b):
 global s
 c=s.count(a);assert c==1,(a[:120],c)
 s=s.replace(a,b)
assert 'RALLY_WORLD_AIR_V78' not in s
# Remove all obsolete screen-space precipitation from the world/stage shaders
# while retaining the cloud, atmospheric extinction, wet surfaces and real
# windscreen water/wipers.
a=s.index(' const prec=`// A sheared fall field');b=s.index(' function shade(kind,src,vertex=false){',a);s=s[:a]+s[b:]
a=s.index("  if(kind==='Chase lens'){\n   src=src.replace('void main(){',decl+prec");b=s.index("  if(kind==='Clouds'){",a);s=s[:a]+s[b:]
a=s.index('  else if(kind==="Windscreen"||kind==="Chase lens"){\n   src=src.replace("void main(){",prec');b=s.index('  }else return src;',a)+len('  }else return src;');s=s[:a]+'  else return src;'+s[b:]
assert 'rwPrecip(' not in s and 'rainSheet(' not in s
once('function Hs(r,e){',(D/'weather-air.js').read_text()+'\nfunction Hs(r,e){')
once('const damageFX=rallyFullDamageFX(t);','const damageFX=rallyFullDamageFX(t),airWeather=rallyAirWeather(t,terrain,l);')
assert s.count('damageFX.draw(x,cut);')==2
s=s.replace('damageFX.draw(x,cut);','damageFX.draw(x,cut);airWeather.draw(x,cut,renderW,renderH);')
once('damageFX:damageFX.stats,','damageFX:damageFX.stats,airWeather:airWeather.stats,')
# Preserve V35 pools, cap, shader, full two-volume appearance and texture
# libraries. Change only physically measured emission energy and trajectories.
once('const broad=[],dust=[],bits=[],offset=[0,0,0,0],seeds=', 'const trailAir=new Float64Array(2);\n const broad=[],dust=[],bits=[],offset=[0,0,0,0],seeds=')
once('const ca=Math.cos(v.angle),sa=Math.sin(v.angle);\n  const deep=', '''const ca=Math.cos(v.angle),sa=Math.sin(v.angle);
  const accel=dt>0&&dt<.28?clamp((v.velocity-(prev?.vehicle.velocity??v.velocity))/dt,-12,12):0;
  if(typeof rallyWeatherWind==='function')rallyWeatherWind(x,trailAir);else {trailAir[0]=Number(x.weather?.extreme?.wind?.[0])||0;trailAir[1]=Number(x.weather?.extreme?.wind?.[1])||0;}
  const deep=''')
once('const power=rear?(.20*clamp(v.throttle||0,0,1)+.035*spin):0;', 'const power=rear?(.20*clamp(v.throttle||0,0,1)+.035*spin+.025*Math.max(0,accel*Math.sign(v.velocity||1))):0;')
once('const vx=sideways*ca+longitudinal*sa,vy=longitudinal*ca-sideways*sa;', '''// The grains leave a rotating, translating tyre, not a stationary emitter.
     // Slow broad aerosols rapidly transfer momentum to air; dense grains
     // retain more initial contact velocity. Backward tread ejection and
     // the existing side kick still govern direction relative to the car.
     const inherited=legacy?.16:cloud?.25:wet?.43:.40;
     const fore=longitudinal+inherited*(rear?rawForce.longitudinal:v.velocity),
      across=sideways+inherited*.52*lat;
     const vx=across*ca+fore*sa,vy=fore*ca-across*sa;
     const windCoupling=legacy?1:cloud?.88:wet?.36:snow?.61:.16;
     const windX=trailAir[0]*windCoupling,windY=trailAir[1]*windCoupling;''')
once('const obj={raw,vx,vy,vz,life,size,born,type,cloud,seed:', 'const obj={raw,vx,vy,vz,windX,windY,life,size,born,type,cloud,seed:')
once('const px=p.raw[0]+p.vx*travel,py=p.raw[1]+p.vy*travel;', '''// Drag relaxes velocity toward the ambient airflow rather than zero.
   // Closed-form transport retains the original fixed-time replay paths.
   const px=p.raw[0]+(p.vx-p.windX)*travel+p.windX*t,
    py=p.raw[1]+(p.vy-p.windY)*travel+p.windY*t;''')
once('const vx=p.vx*decay,vy=p.vy*decay;', 'const vx=p.windX+(p.vx-p.windX)*decay,vy=p.windY+(p.vy-p.windY)*decay;')
p.write_text(s)
print('Installed V78 airborne weather and preserved-layer traction/wind projections')

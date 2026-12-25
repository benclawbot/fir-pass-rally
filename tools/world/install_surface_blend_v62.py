#!/usr/bin/env python3
"""Install shared surface-weight interpolation into the weather-aware V61+ runtime.
Unmodified WRC stage code is not touched."""
from pathlib import Path
import argparse
P=Path(__file__).resolve().parent
ap=argparse.ArgumentParser();ap.add_argument('runtime',type=Path);a=ap.parse_args()
s=a.runtime.read_text();source=(P/'drive.js').read_text()
def block(text,a,b):
 start=text.index(a);end=text.index(b,start);return text[start:end]
material=block(source,' const materials={',' function locationSpawn(')
start=s.index(' const materials={',s.index('const RallyWorld=(()=>{'))
end=s.index(' function locationSpawn(',start)
assert 'tarmac:' in s[start:end] and 'snow:' in s[start:end]
s=s[:start]+material+s[end:]
helper=block(source,' function blendedSurfaceMaterial(',' function updateMaterial(')
old='function updateMaterial(car){const c=car.c,p=c.pose,s=c.world.sample(p.x,p.y),m=materials[s.surface]||materials.dirt;c.sample=s;c.stage.worldMaterial=RallyWorldWeather.updateMaterial(c,s,m);c.stage.rain=c.weather.rain+c.weather.snow*.25>.018;car.off=s.onRoad?0:s.water?.56:.38;return c.stage.worldMaterial;}'
new=helper.strip()+'\n function updateMaterial(car){const c=car.c,p=c.pose,s=c.world.sample(p.x,p.y),m=blendedSurfaceMaterial(s);c.sample=s;c.stage.worldMaterial=RallyWorldWeather.updateMaterial(c,s,m);c.stage.rain=c.weather.rain+c.weather.snow*.25>.018;car.off=(1-(s.roadWeight??(s.onRoad?1:0)))*(.38+.18*(s.surfaceWeights?.water??(s.water?1:0)));return c.stage.worldMaterial;}'
assert s.count(old)==1,'weather-aware material hook changed'
s=s.replace(old,new,1);a.runtime.write_text(s)

#!/usr/bin/env python3
"""Surgically install V63 land/road materials. Run from checkout root:
python tools/world/install_land_v63.py tools/world/render.js tools/world/weather.js dist/rally.js
Compatible with independently revised lake and sky code. Idempotent. Fails
closed if it cannot recognize the previous Open World material or weather.
"""
import argparse
from pathlib import Path
here=Path(__file__).resolve().parent
p=argparse.ArgumentParser(description=__doc__);p.add_argument('targets',nargs='+',type=Path);args=p.parse_args()
helper=(here/'shaders/land-v63.helpers.glsl').read_text().rstrip()+'\n'
body='\n'+(here/'shaders/land-v63.glsl').read_text().rstrip()+'\n '
road=(here/'shaders/road-v63.glsl').read_text().rstrip()+'\n'
roadAnchor=' c*=1.+micro*(aggregate-.5)*.43+meso*(chips.g-.5)*.26;'
anchor='vec4 worldRoadLayer('
start='src=src.slice(0,start)+`if(tag==2){';end='}else if(tag>=50&&tag<=58){'
oldWeather='c=mix(c,vec3(.75,.80,.86),worldSnow.x*(tag==2?.67:.54));'
newWeather='/* LAND_DEPOSITION_V63 */if(tag==2){landWetness=worldSky.y;if(worldSnow.x>.001)c=landDepositedSnow(c,n,P,worldSnow.x,clamp(C.r,0.,1.));}else{c=mix(c,vec3(.75,.80,.86),worldSnow.x*.54);}'
for path in args.targets:
 s=path.read_text()
 previousWeather=newWeather.replace('landWetness=worldSky.y;','')
 if previousWeather in s:s=s.replace(previousWeather,newWeather,1)
 if oldWeather in s:
  assert s.count(oldWeather)==1
  s=s.replace(oldWeather,newWeather,1)
 if path.name=='weather.js':
  if newWeather not in s:raise SystemExit('unrecognized weather source; no write')
  path.write_text(s);continue
 if s.count(start)!=1 or s.count(anchor)!=1 or s.count(roadAnchor)!=1:raise SystemExit(str(path)+': unrecognized world shader; no write')
 hook="src=src.replace('if(tag==2&&passKind==0)c=footprint(c,P,direct);','if(tag==2)c=landResponse(c,normal,-normalize(ray),direct);if(tag==2&&passKind==0)c=footprint(c,P,direct);');"
 if hook not in s:s=s.replace(start,hook+start,1)
 a=s.index(start)+len(start);b=s.index(end,a)
 if ' // Vertex channels interpolate' not in s[a:b] and '// LAND_SURFACE_V63:' not in s[a:b]:raise SystemExit(str(path)+': unrelated tag-2 branch; no write')
 s=s[:a]+body+s[b:]
 k=s.index(anchor);h=s.rfind('// LAND_SURFACE_V63: the scan numbers',0,k)
 if h!=-1:s=s[:h]+s[k:]
 s=s.replace(anchor,helper+anchor,1)
 ra=s.index(roadAnchor);old=s.rfind('// ROAD_FACIES_V63:',s.index(anchor),ra)
 if old>=0:s=s[:old]+s[ra:]
 s=s.replace(roadAnchor,road+roadAnchor,1)
 path.write_text(s);print('installed land-v63',path)

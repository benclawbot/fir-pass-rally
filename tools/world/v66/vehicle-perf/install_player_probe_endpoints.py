"""Exact common WRC/OW player-car IBL optimization. At a completed temporal
blend endpoint, omit the mathematically zero-weight previous/current probe.
Explicit LOD lookup, uniform branch; all intermediate blends unchanged."""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
a=' vec3 a=garageSample(oldProbe,previousOrigin.xyz,dir,level);\n vec3 b=garageSample(probe,currentOrigin.xyz,dir,level);'
b=' // PLAYER_PROBE_ENDPOINT_V67: exactly zero-weight probe reads omitted.\n if(probeBlend.x==0.)return garageSample(oldProbe,previousOrigin.xyz,dir,level);\n if(probeBlend.x==1.)return garageSample(probe,currentOrigin.xyz,dir,level);\n'+a
c=' vec2 coord=garageProbeCoord(dir,4.,probeBlend.y);\n return linearColour(mix(textureLod(oldProbe,coord,4.).rgb,textureLod(probe,coord,4.).rgb,probeBlend.x));'
d=' vec2 coord=garageProbeCoord(dir,4.,probeBlend.y);\n if(probeBlend.x==0.)return linearColour(textureLod(oldProbe,coord,4.).rgb);\n if(probeBlend.x==1.)return linearColour(textureLod(probe,coord,4.).rgb);\n return linearColour(mix(textureLod(oldProbe,coord,4.).rgb,textureLod(probe,coord,4.).rgb,probeBlend.x));'
assert s.count(a)==s.count(c)==1
if 'PLAYER_PROBE_ENDPOINT_V67' in s:raise SystemExit('already installed')
p.write_text(s.replace(a,b).replace(c,d));print('Exact completed player probe endpoints (all cars, both modes):',p)

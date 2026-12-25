"""A colour-preserving sky shoulder only when Open World has NO HDR attachment.
Ordinary 8-bit framebuffer clips above unity before the final lens can recover it.
Compress radiance during sky/capture encoding; float HDR + all WRC are untouched.
"""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
hook='E=rallyLensAA(x,rallyHdrShader(x,E,hdr));'
assert 'const RallyWorldLightingV63=' in s and s.count(hook)==1
if '/* RALLY_WORLD_SDR_SKY_ROLL */' in s:raise SystemExit('already installed')
ret='return pow(max(vec3(0.),L),vec3(1./2.2));'
assert s.count(ret)==1
roll='float skyPeak=max(max(L.r,L.g),L.b);float skyWhite=.58+.414*(1.-exp(-max(0.,skyPeak-.58)/.53));L*=min(1.,skyWhite/max(.0001,skyPeak));'
s=s.replace(hook,"/* RALLY_WORLD_SDR_SKY_ROLL */ if(worldMode&&!hdr&&E.includes('uniform vec4 worldRad,worldSkyDrift;'))E=E.replace('"+ret+"','"+roll+ret+"');"+hook)
p.write_text(s);print('Reversible SDR sky shoulder installed in:',p)

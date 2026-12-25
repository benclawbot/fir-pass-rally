"""Integrates after V63 world optics and weather; no WRC shader rewrites."""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text();tag='const RallyWorldLightingPerfV64=';anchor='const RallyWorldLightingV63=';hook='if(worldMode)E=RallyWorldOptics.shade(x,E);'
assert s.count(anchor)==1 and s.count(hook)==1
if tag in s:raise SystemExit('already installed')
mod=Path(__file__).with_name('lighting_perf_v64.cjs').read_text().replace("if(typeof module!=='undefined')module.exports=RallyWorldLightingPerfV64;",'')
p.write_text(s.replace(anchor,mod+'\n'+anchor).replace(hook,hook+'if(worldMode)E=RallyWorldLightingPerfV64.shade(E);'));print('World zero-contribution lighting shader skips installed:',p)

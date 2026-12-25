"""Private Open World foliage/building ground shadow: keep sky fill under remote
casters, not attached contacts. Does not install into any WRC shader."""
from pathlib import Path
import sys
here=Path(__file__).resolve().parent;p=Path(sys.argv[1]);s=p.read_text();key='const RallyWorldLightingV63=';tail='  return src;\n }\n function uniforms(gl,u,w){if(u.worldRad!=null)'
assert s.count(key)==1 and s.count(tail)==1
if 'const RallyWorldDetachedShadowV63=' in s:raise SystemExit('already installed')
mod=(here/'detached_shadow_v63.cjs').read_text().replace("if(typeof module!=='undefined')module.exports=RallyWorldDetachedShadowV63;","")
s=s.replace(key,mod+'\n'+key).replace(tail,tail.replace('return src;','return RallyWorldDetachedShadowV63.shade(src);'));p.write_text(s);print('Open World detached shade installed:',p)

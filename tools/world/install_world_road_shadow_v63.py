"""Repair receiver routing: world roads/verges are tags 50–58 in the terrain
shader, while ordinary ground is tag 2. Do not alter WRC Asphalt or shading."""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
start=s.index('const RallyWorldVehicleShadowV63=');end=s.index('const RallyWorldLightingV63=',start)
a=s[start:end]
old='float rwCarVis=tag==2&&passKind==0?rwCarGroundVisibility(P):1.;'
new='float rwCarVis=(tag==2||(tag>=50&&tag<=58))&&passKind==0?rwCarGroundVisibility(P):1.;'
line="s=s.replace('landResponse(c,normal,-normalize(ray),direct)','landResponse(c,normal,-normalize(ray),direct*rwCarVis)');"
replacement=line+"\n   s=s.replace('if(tag==2&&passKind==0)c=footprint(c,P,direct);','if((tag==2||(tag>=50&&tag<=58))&&passKind==0)c=footprint(c,P,direct);');"
if new in a:raise SystemExit('already installed')
assert a.count(old)==1 and a.count(line)==1
p.write_text(s[:start]+a.replace(old,new).replace(line,replacement)+s[end:]);print('World road/verge ground shadow now active:',p)

"""Open World only: use a physical, bent two-sided grass-clump shading normal
instead of all crossed vertical blade cards pretending to be horizontal ground.
No geometry/texture/pass/exposure changes. WRC original vertex source unchanged."""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
key='function vertexShader(src){if(globalThis.WorldUnderstory)';assert s.count(key)==1
if '/* WORLD_GRASS_BLADE_NORMAL */' in s:raise SystemExit('already installed')
old='C=tint.rgb*(.44+.66*v.y);';new='/* WORLD_GRASS_BLADE_NORMAL */ leafNormal=normalize(vec3(vec2(-axis.y,axis.x)*(.62-.18*v.y),.78+.16*v.y)); C=tint.rgb*(.44+.66*v.y);'
assert s.count(old)==1
inject='function vertexShader(src){if(src.includes("leafNormal=vec3(0.,0.,1.)")&&src.includes("tuft=index==19?1:0;"))src=src.replace('+repr(old)+','+repr(new)+');if(globalThis.WorldUnderstory)'
p.write_text(s.replace(key,inject));print('Open World grass normal installed only inside WorldRender.vertexShader:',p)

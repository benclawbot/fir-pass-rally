"""Apply to a V62-derived bundle. Only world-mode setup/shaders are selected.
Can run after other independent V63 world geography/land/material installers.
"""
from pathlib import Path
import re,sys
here=Path(__file__).resolve().parent
p=Path(sys.argv[1] if len(sys.argv)>1 else here.parents[1]/'dist/rally.js')
s=p.read_text(encoding='utf8')
if 'const RallyWorldLightingV63=' in s: raise SystemExit('V63 lighting already present')
def one(a,b):
 global s
 if s.count(a)!=1: raise ValueError(f'lighting anchor {s.count(a)}: {a[:100]}')
 s=s.replace(a,b,1)
mod=(here/'lighting_v63.js').read_text().replace("if(typeof module!=='undefined')module.exports=RallyWorldLightingV63;","")
one('const RallyWorldWeather=(()=>{',mod+'\nconst RallyWorldWeather=(()=>{')
one("return typeof RallyWorldExtreme!=='undefined'?RallyWorldExtreme.combineWeather(w,pos):w;",
    "RallyWorldLightingV63.calibrate(w,pos);return typeof RallyWorldExtreme!=='undefined'?RallyWorldExtreme.combineWeather(w,pos):w;")
one("if((kind==='Lens'||kind==='Chase lens')&&src.includes('photoGrade(c,photoOptics.x)')){",
    "src=RallyWorldLightingV63.shade(kind,src,replaceFn);\n  if((kind==='Lens'||kind==='Chase lens')&&src.includes('photoGrade(c,photoOptics.x)')){")
one("function uniforms(gl,u,w){if(!w)return;const put=", "function uniforms(gl,u,w){if(!w)return;RallyWorldLightingV63.uniforms(gl,u,w);const put=")
m=re.search(r'function maps\(stage\)\{\n const k=stage\?\.typ\|\|"fir";\n return (\{[^\n]*\});\n\}',s)
if not m: raise ValueError('stage map setup changed; preserve every existing material binding')
one(m[0],m[0].replace('return '+m[1]+';', 'const selectedMaps='+m[1]+';return stage?.world?RallyWorldLightingV63.maps(selectedMaps):selectedMaps;'))
p.write_text(s,encoding='utf8')
print('WRC-calibrated world lighting installed:',p)

#!/usr/bin/env python3
"""Attach the exact offline desktop lake geometry packs to dist/rally.js.
Usage: python tools/performance/install_baked_lakes.py [checkout | dist/rally.js] [bake output root]
The asset directory must be copied into the Site before release. Safe to re-run.
"""
import json,sys
from pathlib import Path
target=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve()
rt=target if target.is_file() else target/'dist/rally.js'
base=(Path(sys.argv[2]).resolve() if len(sys.argv)>2 else (Path(__file__).parent/'bake-out' if (Path(__file__).parent/'bake-out').exists() else rt.parent.parent))
m=json.loads((base/'dist/assets/openworld/lake-bakes-v1.json').read_text())
assert m['seed']==61 and m['format']==1 and len(set(e['id'] for e in m['lakes']))==len(m['lakes'])
rtcode=(base/'tools/performance/lake-prewarm-fragment.js').read_text()
index={e['id']:[e['n'],e['bytes'],e['sha256'],e['shape']] for e in m['lakes']}
frag=rtcode.replace('__LAKE_CODEKEY__',str(m['codeKey'])).replace('__LAKE_INDEX__',json.dumps(index,separators=(',',':'))).strip()
s=rt.read_text()
def once(t,a,b):
 if t.count(a)!=1: raise RuntimeError(f'Expected one anchor, saw {t.count(a)}: {a[:120]}')
 return t.replace(a,b)
# Generate the rare offline fallback from the original algorithm rather than maintain
# a second hand-tuned mesh builder. Yield only at safe loop boundaries (same arithmetic).
def fallback(src):
 begin=src.index('function build(world,l,small=false){');end=src.index('function rootLattice(world,x,z)',begin)
 f=src[begin:end].rstrip()
 f=once(f,'function build(world,l,small=false){','function* buildLakeFallback(world,l,small=false){')
 f=once(f,'row.push(waterRing(p,Math.min(d,len*.73)));','row.push(waterRing(p,Math.min(d,len*.73)));if((row.length&15)===0)yield;')
 f=once(f,'const bank=outer.map(d=>P.map(p=>bankPoint(p,d)));','const bank=[];for(const d of outer){const row=[];for(let i=0;i<n;i++){row.push(bankPoint(P[i],d));if((i&3)===3)yield;}bank.push(row);}')
 f=once(f,'},norm));}land.push(row);','},norm));if((i&127)===127)yield;}land.push(row);') if '},norm));}land.push(row);' in f else once(f,'],norm));}land.push(row);','],norm));if((i&127)===127)yield;}land.push(row);')
 return '/* LAKE_SLICED_FALLBACK_START */\n'+f+'\n/* LAKE_SLICED_FALLBACK_END */\n'
if '/* LAKE_SLICED_FALLBACK_START */' in s:
 a=s.index('/* LAKE_SLICED_FALLBACK_START */');b=s.index('/* LAKE_SLICED_FALLBACK_END */',a)+len('/* LAKE_SLICED_FALLBACK_END */\n');s=s[:a]+s[b:]
f=fallback(s)
anchor='function rootLattice(world,x,z){return globalThis.WorldRender?.lattice?.(world,x,z,32)??world.terrainHeight(x,z);}'
s=once(s,anchor,f+anchor)
if '/* LAKE_GEOMETRY_BAKE_V1_START' in s:
 a=s.index('/* LAKE_GEOMETRY_BAKE_V1_START');b=s.index('/* LAKE_GEOMETRY_BAKE_V1_END */',a)+len('/* LAKE_GEOMETRY_BAKE_V1_END */');s=s[:a]+frag+s[b:]
else:
 s=once(s,'function mesh(l){let m=cache.get(l.id??l.name);if(m)return m;const g=build(world,l,small),vao=','function mesh(l,prepared){let m=cache.get(l.id??l.name);if(m)return m;const g=prepared||build(world,l,small),vao=')
 s=once(s,'const m=mesh(l);keep.add(l.id??l.name);','const m=cache.get(l.id??l.name)||(small?mesh(l):null);if(!m){prewarm().catch(()=>{});continue;}keep.add(l.id??l.name);')
 s=once(s,'async function prewarm(){if(small)return;for(const l of world.lakes||[]){mesh(l);await new Promise(r=>setTimeout(r,0));}}',frag)
rt.write_text(s)
print(f'{rt.name}: {len(index)} exact desktop lake mesh packs; source key {m["codeKey"]:08x}')

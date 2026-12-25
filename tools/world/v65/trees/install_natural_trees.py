#!/usr/bin/env python3
"""Install regional tree meshes into clean V64 runtime, not pilot bundle.
Retains WRC roots and fixed LOD choices, original far card assets and physics.
"""
from pathlib import Path
import argparse
P=Path(__file__).resolve().parent
ap=argparse.ArgumentParser();ap.add_argument('runtime',type=Path);ap.add_argument('--renderer',type=Path);args=ap.parse_args()
def once(s,old,new):
 n=s.count(old)
 if n!=1:raise RuntimeError(f'Expected one {old[:105]!r}, got {n}')
 return s.replace(old,new,1)
def renderer(s):
 s=once(s,'const plantStreams={groups:Array.from({length:19},()=>[])','const plantStreams={groups:Array.from({length:26},()=>[])')
 s=once(s,'if(model>.02)groups[g].push(p.x,p.z,base,0,cs,sn,high,1,tint,tint,tint,model);','if(model>.02){const ng=globalThis.RallyNaturalTrees?.nearGroup(g,p.biome)??g;groups[cfg.plantMeta[ng]?ng:g].push(p.x,p.z,base,0,cs,sn,high,1,tint,tint,tint,model);}')
 s=once(s,'tint,tint,tint,1,c[0],c[1],c[2],g+.25*cover','tint,tint,tint,globalThis.RallyNaturalTrees?.cardFrost(p.biome)??1,c[0],c[1],c[2],g+.25*cover')
 return s
s=args.runtime.read_text()
if '/* GREENVALE_TREE_ASSETS */' in s:raise SystemExit('Need clean V64 base, not the private Greenvale pilot')
if '/* REGIONAL_NATURAL_TREE_ASSETS */' in s:raise SystemExit('already installed')
marker='function Hs(r,e){'
mod=(P/'natural-trees-data.js').read_text()+'\n'+(P/'natural-trees.js').read_text()
s=once(s,marker,'/* REGIONAL_NATURAL_TREE_ASSETS */\n'+mod+'\n'+marker)
s=once(s,'compactPlants=RallyStage.compactTreeMeshes(e["plants.raw"],e["plants.json"])','compactPlants=RallyNaturalTrees.build(RallyStage.compactTreeMeshes(e["plants.raw"],e["plants.json"]),e["course.json"]?.stage?.typ,worldMode)')
# Card texture cell remap only for physically mismatched WRC species;
# authored card dimensions, alpha coverage and draw batches unchanged.
s=once(s,'Pe[P++]=A+alpha*.25;if(A<19)treeCards++;','Pe[P++]=RallyNaturalTrees.cardGroup(e["course.json"]?.stage?.typ,A)+alpha*.25;if(A<19)treeCards++;')
s=once(s,'E=RallyStage.shade(x,E,e["course.json"]?.stage);','E=RallyStage.shade(x,E,e["course.json"]?.stage);[L,E]=RallyNaturalTrees.shader(x,L,E,e["course.json"]?.stage?.typ,worldMode);')
s=once(s,'for(let re=0;re<12;re++)Pe[P++]=W[K+re];\n     Pe[P++]=card[0];','for(let re=0;re<12;re++)Pe[P++]=W[K+re];\n     if(A<10&&e["course.json"]?.stage?.typ==="alp")Pe[P-1]=RallyNaturalTrees.cardFrost("snow");\n     Pe[P++]=card[0];')
s=renderer(s)
if args.renderer:
 r=renderer(args.renderer.read_text());args.renderer.write_text(r)
args.runtime.write_text(s)
print('Regional natural tree assets installed. World/WRC original IDs, fixed LOD and far card envelopes intact.')

#!/usr/bin/env python3
"""Replace the World-only renderer and bind the existing world roadScan slot
to its multi-biome material atlas. WRC modules and their maps are unchanged."""
from pathlib import Path
import argparse
P=Path(__file__).resolve().parent
a=argparse.ArgumentParser();a.add_argument('runtime',type=Path);a.add_argument('--out',type=Path);args=a.parse_args()
s=args.runtime.read_text()
start=s.index('/* Rally World renderer.');end=s.index('/* WORLD_RENDER_INSTALLED */',start)
s=s[:start]+(P/'render.js').read_text()+'\n'+s[end:]
def rep(old,new):
 global s
 if s.count(old)!=1:raise RuntimeError('world v62 render hook '+str(s.count(old))+': '+old[:90])
 s=s.replace(old,new,1)
rep('return {...textureSets.common,...textureSets.stages[k]};','return {...textureSets.common,...textureSets.stages[k],...(stage?.world?{roadScan:"openworld/world-surfaces-v62.webp"}:{})};')
rep('const visual=[...new Set(Object.values(RallyStage.maps(selected)))];','const visual=[...new Set(Object.values(RallyStage.maps(world?{...selected,world:true}:selected)))];')
(args.out or args.runtime).write_text(s)

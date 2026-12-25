#!/usr/bin/env python3
"""Install the V62 cosmetic verge module into an existing browser runtime.
Run after the V62 renderer update which calls WorldVerge.geometry from tile load.
"""
from pathlib import Path
import argparse
P=Path(__file__).resolve().parent
ap=argparse.ArgumentParser()
ap.add_argument('runtime',type=Path)
a=ap.parse_args()
s=a.runtime.read_text()
if '/* WORLD_VERGE_V62 */' in s: raise SystemExit('already installed')
if 'WorldVerge.geometry(' not in s or 'WorldRoadside.geometry(' not in s: raise SystemExit('missing V62 renderer integration')
key='/* WORLD_RENDER_INSTALLED */'
if s.count(key)!=1: raise SystemExit('missing unique WorldRender integration marker')
s=s.replace(key,(P/'verge.js').read_text()+'\n'+(P/'roadside.js').read_text()+'\n'+(P/'props.js').read_text()+'\n/* WORLD_VERGE_V62 */\n'+key,1)
old='if((o.kind==="house"||o.kind==="traffic")&&o.bounds)'
new='if((o.kind==="house"||o.kind==="traffic"||o.kind==="guardrail"||o.kind==="prop-solid")&&o.bounds)'
if s.count(old)==1:s=s.replace(old,new,1)
elif s.count(new)!=1:raise SystemExit('missing guardrail collision hook')
a.runtime.write_text(s)

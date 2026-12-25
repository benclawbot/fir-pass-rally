#!/usr/bin/env python3
"""Install optional shoreline dressing without changing road or WRC assets."""
from pathlib import Path
import argparse
P=Path(__file__).resolve().parent
p=argparse.ArgumentParser();p.add_argument('runtime',type=Path);a=p.parse_args();s=a.runtime.read_text()
m='/* WORLD_VERGE_V62 */';assert s.count(m)==1 and '/* WORLD_SHORE_V63 */' not in s
s=s.replace(m,(P/'shore-assets.js').read_text()+'\nglobalThis.WorldShoreAssets=WorldShoreAssets;\n/* WORLD_SHORE_V63 */\n'+m,1)
a.runtime.write_text(s)

#!/usr/bin/env python3
"""Replace V62's embedded WorldRender module with the merged V63 source.
Does not change any of the underlying WRC renderer or reusable shader hooks."""
from pathlib import Path
import argparse
P=Path(__file__).resolve().parent
ap=argparse.ArgumentParser();ap.add_argument('runtime',type=Path);a=ap.parse_args()
s=a.runtime.read_text();start='/* Rally World renderer.';end='/* World-only procedural roadside ground cover.'
assert s.count(start)==1 and s.count(end)==1
i=s.index(start);j=s.index(end,i);s=s[:i]+(P/'understory.js').read_text().rstrip()+'\n\n'+(P/'render.js').read_text().rstrip()+'\n\n'+s[j:]
i=s.index(end);j=s.index('/* Sparse road infrastructure',i)
s=s[:i]+(P/'verge.js').read_text().rstrip()+'\n\n'+s[j:]
a.runtime.write_text(s)

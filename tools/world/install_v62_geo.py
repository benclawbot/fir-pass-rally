#!/usr/bin/env python3
"""Replace the V61 geography module without mutating the timed-stage engine."""
from pathlib import Path
import argparse
P=Path(__file__).resolve().parent
ap=argparse.ArgumentParser();ap.add_argument('runtime',type=Path);a=ap.parse_args()
s=a.runtime.read_text()
start="(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WorldGeography=api;})"
end="\nvar RallyWorldAssets=(()=>{"
if s.count(start)!=1 or s.count(end)!=1:raise SystemExit('geography module markers changed')
a0=s.index(start);b0=s.index(end,a0)
s=s[:a0]+(P/'geography.js').read_text().rstrip()+'\n'+s[b0:]
a.runtime.write_text(s)

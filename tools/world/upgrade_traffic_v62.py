"""Replace just the installed traffic-render module inside a V61+ runtime."""
import sys
from pathlib import Path
root=Path(__file__).resolve().parents[2]
p=Path(sys.argv[1] if len(sys.argv)>1 else root/'dist/rally.js')
s=p.read_text();start=s.index('/* Deterministic, local two-way traffic');end=s.index('\nvar RallyStage=(()=>{',start)
s=s[:start]+(root/'tools/world/traffic.js').read_text()+'\n'+(root/'tools/world/traffic-render.js').read_text()+'\n'+s[end:]
p.write_text(s)

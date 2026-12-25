"""Fix false triangulation seams in vehicle shading under 4xMSAA.
World position and normal must be interpolated at the stable pixel center.
Retain centroid sampling for livery, AO, rest coordinates and color.
Apply only to runtime/source vehicleVS/vehicleFS declarations; no new ALU,
mesh edits, fewer samples, track or environmental changes.
"""
from pathlib import Path
import sys
for file in sys.argv[1:]:
 p=Path(file);s=p.read_text()
 for direction in ("out","in"):
  old=f"centroid {direction} vec3 P,N,C,rest;\nflat {direction} int part;"
  new=f"{direction} vec3 P,N;centroid {direction} vec3 C,rest;\nflat {direction} int part;"
  if new in s:
   assert s.count(new)==1 and old not in s
   continue
  if s.count(old)!=1:raise ValueError(f"{p}: unexpected vehicle shader {direction} anchor")
  s=s.replace(old,new)
 p.write_text(s);print("Stable vehicle world-position/normal interpolation:",p)

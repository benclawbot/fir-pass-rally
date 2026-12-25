"""Guard the optional HDR traffic path against zero-length interpolated normals."""
from pathlib import Path
import sys
for path in map(Path,sys.argv[1:]):
 s=path.read_text();a="void main(){vec3 v=normalize(eye-P),n=normalize(N);";b="void main(){vec3 v=normalize(eye-P),n=dot(N,N)>1e-14?normalize(N):v;"
 if b in s:continue
 if s.count(a)!=1:raise ValueError(f"NPC normal anchor not unique: {path}")
 path.write_text(s.replace(a,b));print("Guarded only zero-length NPC normals:",path)

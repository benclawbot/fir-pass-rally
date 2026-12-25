"""Replace only the original macro visual field with a bake of actual V66
geo world. Never edit height functions or physical arrays."""
import json,re,argparse
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--bake',default=str(Path(__file__).with_name('world-facies-geometry-final.json')));p.add_argument('paths',nargs='+');a=p.parse_args()
j=json.load(open(a.bake));assert j['spacing']==64 and j['NX']==505 and j['NZ']==287 and j['method']
for n in a.paths:
 f=Path(n);s=f.read_text()
 pattern=r'(worldFaciesOriginV65=\[[^\]]+\],worldFaciesNXV65=505,worldFaciesNZV65=287,worldFaciesStepV65=64,worldFaciesEncodedV65=")([A-Za-z0-9+/=]+)(")'
 m=re.search(pattern,s);assert m and s.count('worldFaciesEncodedV65="')==1
 assert len(m.group(2))==len(j['data'])
 # Origin and dimensions must remain the authored world. The newly baked
 # field has different values because actual V66 erosion/mesa/terrain
 # height is sampled; only the material bitmap changes.
 assert json.loads(m.group(1).split('worldFaciesOriginV65=')[1].split(',worldFaciesNX')[0])==j['origin']
 v=s[:m.start(2)]+j['data']+s[m.end(2):];f.write_text(v);print(f)

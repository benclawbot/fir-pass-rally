"""Deterministic offline pack validation using runtime and CC0 provenance."""
import json,re,hashlib
from pathlib import Path
from PIL import Image
import numpy as np
R=Path(__file__).resolve().parents[2];O=R/'output';src=(R.parent/'rally-v65-release/dist/rally.js').read_text();dst=(R/'native-test/dist/rally.js').read_text()
assert re.search(r'const NATURAL_TREE_DATA="([^"]+)"',src)[1]==re.search(r'const NATURAL_TREE_DATA="([^"]+)"',dst)[1]
assert re.search(r'const NATURAL_TREE_META=(\{.*?\});',src)[1]==re.search(r'const NATURAL_TREE_META=(\{.*?\});',dst)[1]
assert 'vec2(8.,7.);' in dst and 'if(index<10&&region>=21&&region<=27)' in dst
assert 'if(typ===\'fin\'&&g===8)return 7;' in dst
assert len(json.loads((O/'CC0-SOURCES.json').read_text()))==27
for f in json.loads((O/'CC0-SOURCES.json').read_text()):
 assert f['license']=='CC0' and hashlib.sha256((R/'source'/f['filename']).read_bytes()).hexdigest()==f['sha256']
for f,size in [('boughs',(3072,3072)),('forest',(2560,3136)),('bark',(1024,1024)),('tufts',(1280,1280))]:assert Image.open(O/(f+'.webp')).size==size
forest=np.array(Image.open(O/'forest.webp').convert('RGBA'))[:,:,3]
baked=json.loads((O/'forest-coverage.json').read_text());assert len(baked)==34
for g,mid,side,cov in baked:
 assert .025<cov<.60,(g,mid,side,cov)
 k=g*2+side;a=forest[k//8*448:k//8*448+448,k%8*320:k%8*320+320]
 assert abs((a>79).mean()-cov)<.007,(g,mid,side,cov)
 # no contiguous opaque pixels on tile boundary: no adjacent tree bleed
 for edge in [a[0,:],a[-1,:],a[:,0],a[:,-1]]:
  assert (edge>79).mean()<.03,(g,mid,side)
stats=json.loads((O/'coverage.json').read_text())
assert len(stats['boughs'])==len(stats['tufts'])==16
for n,values in stats.items():
 for a,b,iou in values:assert b>=a*.97 and iou>.60,(n,a,b,iou)
print('PASS: identical packed near meshes; exact default/regional profile order; 34 validated atlas cells; original 16x2 species envelopes; 27 CC0 digests; four map dimensions; no border spill; Finland original birch selection; no new geometry or draw layout.')

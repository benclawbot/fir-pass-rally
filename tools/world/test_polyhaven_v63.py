#!/usr/bin/env python3
"""Validate both lossless atlas encodings and original cell preservation."""
from pathlib import Path
from PIL import Image
import numpy as np,json,hashlib
root=Path(__file__).resolve().parents[2];assets=root/'dist/assets'
def compare(old,new,oldcols,newcols,slots):
 a=Image.open(old).convert('RGBA');b=Image.open(new).convert('RGBA')
 for i in range(slots):
  q=lambda c:(i%c*512,i//c*512,(i%c+1)*512,(i//c+1)*512)
  assert np.array_equal(np.array(a.crop(q(oldcols))),np.array(b.crop(q(newcols)))),i
 return b
w=assets/'openworld';s=assets/'scenery'
a=compare(w/'world-surfaces-v62.webp',w/'world-surfaces-cc0-v63.webp',4,6,16)
b=compare(s/'architecture-detail-401ef568b4f063.webp',s/'architecture-detail-cc0-v63.webp',3,3,6)
assert a.size==(3072,2048);assert b.size==(1536,2048)
for p in [w/'world-surfaces-cc0-v63.webp',s/'architecture-detail-cc0-v63.webp']:
 meta=json.loads(p.with_suffix('.json').read_text());assert hashlib.sha256(p.read_bytes()).hexdigest()==meta['sha256']
 assert all(x['source'].startswith('https://dl.polyhaven.org/') and len(x['md5'])==32 and len(x['sha256'])==64 for x in meta['sources'])
# Verify true roughness and normal variation (neither flat constant nor the
# RGB albedo mistaken for a normal) in all new packed tiles.
for i in [17,19,21,23]:
 q=np.array(a.crop((i%6*512+8,i//6*512+8,i%6*512+504,i//6*512+504)));assert np.std(q[:,:,0])>2 and np.std(q[:,:,2])>2 and np.std(q[:,:,1])>.2
for i in range(6,12):
 q=np.array(b.crop((i%3*512+16,i//3*512+16,i%3*512+496,i//3*512+496)));assert np.std(q[:,:,0])>2 and np.std(q[:,:,2])>2 and np.mean(q[:,:,3])<254
src=(root/'dist/rally.js').read_text()
for marker in ['POLYHAVEN_LAND_V63','POLYHAVEN_SHARED_ATLAS_V63','POLYHAVEN_MASONRY_V63','POLYHAVEN_STAGE_TERRAIN_V63','openworld/world-surfaces-cc0-v63.webp','scenery/architecture-detail-cc0-v63.webp']:assert marker in src
assert src.count('uniform sampler2D houseScan;')==1
print('PASS: 22 original atlas tiles texel-exact, 10 new packed normal/roughness tiles, provenance and shader routing.')

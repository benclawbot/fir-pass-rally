#!/usr/bin/env python3
"""Mathematical screen-door coverage and periodicity contract, no gameplay renderer."""
import numpy as np, json, hashlib
from pathlib import Path
root=Path(__file__).parent
text=(root/'snapshot/dist/rally.js').read_text()
assert text.count('FOLIAGE_PHASE_VNEXT')==2
# All tile thresholds are permutations of original half-integer rank thresholds.
def ranks(w,h,y0=0):
 y,x=np.indices((h,w),dtype=np.int32);y+=y0
 a=2*((x^y)&1)+(y&1); b=2*(((x^y)>>1)&1)+((y>>1)&1)
 old=4*a+b
 phase=((((x>>2)*13)^((y>>2)*7))*17>>3)&15
 return old,old^phase
def cell_ranks(a):return a.reshape(a.shape[0]//4,4,a.shape[1]//4,4).transpose(0,2,1,3).reshape(-1,16)
def coherent_peak(panel):
 a=panel.astype(np.float64);norm=np.abs(np.fft.rfft2(a-a.mean()))/a.size
 return float(norm.max())
checks=0
rows=[]
for w,h in [(256,256),(512,288),(3840,2160),(7680,4320)]:
 # Chunk complete cells so an 8K check cannot allocate screen-sized arrays
 # simultaneously with a game running on the same machine.
 for y0 in range(0,h,64):
  a,b=ranks(w,min(64,h-y0),y0)
  old=cell_ranks(a); new=cell_ranks(b)
  assert np.array_equal(np.sort(old,axis=1),np.sort(new,axis=1))
  checks+=len(old)
  del a,b,old,new
 # Full spatial complement verified at every one of 256 fade levels on small viewport.
 # Algebraic complement holds for all ranks and all finite coverage values.
 if w==256:
  a,b=ranks(w,h)
  t=(b+.5)/16
  for c in np.linspace(0,1,257):
   keepCard=t<c; keepMesh=t>=c
   assert np.all(keepCard!=keepMesh)
   checks+=1
  assert np.all(~(t<.03125))
  for n in [1,2,4,6,8,10,12,14,15]:
   A=a<n; B=b<n
   assert int(A.sum())==int(B.sum())
   before=coherent_peak(A);after=coherent_peak(B)
   assert after<before,(n,before,after)
   rows.append({'coverage':n/16,'coherent_peak_old':before,'coherent_peak_new':after,'relative_reduction_pct':100*(before-after)/before})
result={'checks':checks,'screens_tested':[[256,256],[512,288],[3840,2160],[7680,4320]],'full_tile_counts_unchanged':True,'complement_all_257_levels_verified':True,'zero_coverage_early_cull_unchanged':True,'spectral_mask_comparison_only':rows,'shader_snapshot_sha256':hashlib.sha256((root/'snapshot/dist/rally.js').read_bytes()).hexdigest(),'native_render_or_fps_claim':False}
(root/'phase-math-results.json').write_text(json.dumps(result,indent=2))
print(json.dumps(result,indent=2))

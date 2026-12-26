#!/usr/bin/env python3
"""Decorrelate the existing shared 4x4 foliage fade threshold.
Usage: python apply-foliage-phase.py /path/to/private/repo-copy
No pixel-shader texture reads, assets, geometry, cull ranges or fade distances change.
Run native controlled before/after motion and frame-time checks before promotion.
"""
from pathlib import Path
import sys
root=Path(sys.argv[1])
rules={
'card':(
 'ivec2 p=ivec2(gl_FragCoord.xy);\n  int a=2*((p.x^p.y)&1)+(p.y&1),b=2*(((p.x^p.y)>>1)&1)+((p.y>>1)&1);\n  if((float(4*a+b)+.5)/16.>=coverAlpha)discard;',
 'highp ivec2 p=ivec2(gl_FragCoord.xy);\n  int a=2*((p.x^p.y)&1)+(p.y&1),b=2*(((p.x^p.y)>>1)&1)+((p.y>>1)&1);\n  // FOLIAGE_PHASE_VNEXT: exact Bayer rank permutation per 4x4 tile.\n  // Break the repeating checkerboard without changing per-tile coverage.\n  highp int phase=((((p.x>>2)*13)^((p.y>>2)*7))*17>>3)&15;\n  if((float((4*a+b)^phase)+.5)/16.>=coverAlpha)discard;'
),
'mesh':(
 'ivec2 e=ivec2(gl_FragCoord.xy);\n int j=2*((e.x^e.y)&1)+(e.y&1),k=2*(((e.x^e.y)>>1)&1)+((e.y>>1)&1);\n if((float(4*j+k)+.5)/16.<1.-ecoCoverage)discard;',
 'highp ivec2 e=ivec2(gl_FragCoord.xy);\n int j=2*((e.x^e.y)&1)+(e.y&1),k=2*(((e.x^e.y)>>1)&1)+((e.y>>1)&1);\n // FOLIAGE_PHASE_VNEXT: same tile permutation as the profile shader.\n highp int phase=((((e.x>>2)*13)^((e.y>>2)*7))*17>>3)&15;\n if((float((4*j+k)^phase)+.5)/16.<1.-ecoCoverage)discard;'
)}
files={'dist/rally.js':['card','mesh'],'tools/stages/materials.js':['card'],'tools/world/understory.js':['mesh']}
changed={}
for relative, ks in files.items():
 f=root/relative; text=f.read_text(); updated=text
 for k in ks:
  old,new=rules[k]
  if updated.count(old)==1 and updated.count(new)==0:updated=updated.replace(old,new,1)
  elif updated.count(old)==0 and updated.count(new)==1:continue
  else:raise ValueError(f'{relative}: ambiguous or changed shader anchor ({k})')
 if relative=='dist/rally.js':
  assert updated.count('FOLIAGE_PHASE_VNEXT')==2
  assert updated.count('coverAlpha<=.03125')==1,'Do not change zero-coverage early cull'
 changed[f]=updated
for f,s in changed.items():
 if s!=f.read_text():f.write_text(s);print('Updated',f.relative_to(root))
 else:print('Already patched',f.relative_to(root))

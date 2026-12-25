"""Audit matched actual native trace/replay images for V49.
Usage: python tools/compare_aerial_lighting_v49.py /tmp/v49-light docs/v49-qa/aerial-results.json
"""
from pathlib import Path
import json,sys,hashlib
from PIL import Image
import numpy as np
p=Path(sys.argv[1]); out=Path(sys.argv[2])
names=['ouninpohja','fafe','monte-lerno','fir-pass','vargasen','turini-entrevaux','panzerplatte','sweet-lamb','fin-515','fin-525','fin-550']
rows=[]; luma=lambda rgb: rgb@np.array([.2126,.7152,.0722])
for name in names:
 paths=[p/f'{label}-{name}.json' for label in ['before','after']]
 a,b=[json.loads(f.read_text()) for f in paths]
 for key in ['d','eye','stage','car','width','height','aspect']:
  assert a[key]==b[key],(name,key)
 non=lambda j:[c for c in j['commands'] if c[0]!='shaderSource']
 assert non(a)==non(b),(name,'draw or state changed')
 assert hashlib.sha256(paths[0].with_suffix('.bin').read_bytes()).digest()==hashlib.sha256(paths[1].with_suffix('.bin').read_bytes()).digest(),(name,'geometry/textures changed')
 old,new=[np.asarray(Image.open(f.with_name(f.stem+'-normal-scene.png')).convert('RGB')).astype(float) for f in paths]
 delta=np.abs(old-new); row={'fixture':name,'stage':a['stage'],'station_m':a['d'],'shader_programs':sum(c[0]=='linkProgram' for c in b['commands']),'non_shader_draw_state_identical':True,'binary_geometry_buffers_identical':True,'mean_absolute_display_rgb_delta':round(float(delta.mean()),3)}
 assert row['shader_programs']==17
 if name=='turini-entrevaux':assert np.array_equal(old,new),'night image changed'
 if name=='fin-515':
  row['roi']={}
  for label,box in [('upper forest',(0,0,410,66)),('left shadow',(30,5,175,43)),('central far trees',(545,0,770,89)),('sunlit road',(598,124,669,171))]:
   x,y,X,Y=box;regions=[luma(q[y:Y,x:X]) for q in [old,new]]
   row['roi'][label]={'box':box,'mean_luma':[round(float(q.mean()),2) for q in regions],'std_luma':[round(float(q.std()),2) for q in regions],'p10_p90':[np.percentile(q,[10,90]).round(2).tolist() for q in regions]}
  values=row['roi']
  assert values['upper forest']['std_luma'][1]>values['upper forest']['std_luma'][0]*1.5
  assert values['left shadow']['mean_luma'][1]<values['left shadow']['mean_luma'][0]*.65
  assert abs(values['sunlit road']['mean_luma'][1]/values['sunlit road']['mean_luma'][0]-1)<.08
 rows.append(row)
out.write_text(json.dumps({'scope':'Matched V48 vs V49 native GLES lighting-only images; no physical-device FPS claim.','fixtures':rows},indent=2)+'\n')
print('PASS: 11 matched captures, all eight stages; identical draw state/binary buffers, night pixel-identical, forest contrast restored.')

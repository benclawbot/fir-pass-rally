from pathlib import Path
from PIL import Image
import json,sys,numpy as np
out=Path(sys.argv[1]);results=[];baseline=Path(sys.argv[2]) if len(sys.argv)>2 else None
for n in ['works','i20','gr','a3','bmw','ferrari']:
 assert json.loads((out/f'{n}.json').read_text())['car']==n,'wrong selected asset '+n
 d=json.loads((out/f'{n}-fixture.json').read_text());r=json.loads((out/f'{n}-native.json').read_text())
 a=np.asarray(Image.open(out/f'{n}-0-off-0.png')).astype(np.int16);b=np.asarray(Image.open(out/f'{n}-1-active-0.png')).astype(np.int16)
 delta=np.abs(a-b);pose={x['i']:(x['pose'],x['eye']) for x in d['frames'] if x['trial']=='off'}
 row=dict(car=n,realContact=d['blockStates'][1]['state'],actualRenderer=d['renderStats'],glErrors=r['glErrors'],screensActual=True,matchedPose=all(pose[x['i']]==(x['pose'],x['eye']) for x in d['frames']),changedPixels=int((delta.max(2)>0).sum()),meanAbsolutePixelDiff=float(delta.mean()),maxChannelDifference=int(delta.max()),off=r['byTrial']['off'],active=r['byTrial']['active'])
 assert row['matchedPose'] and row['glErrors']==0 and row['realContact']['total']>0 and row['actualRenderer']['active'] and row['changedPixels']>0,row
 row['matchedMedianDraws']=row['off']['drawsP50']==row['active']['drawsP50']
 row['matchedMedianTriangles']=row['off']['trianglesP50']==row['active']['trianglesP50']
 # Two-frame smoke spans different reflection probe slots across blocks. A
 # draw-stat timing gate is valid only for phase-balanced multiples of six.
 if row['off']['count']>=6 and row['off']['count']%6==0:
  assert row['matchedMedianDraws'] and row['matchedMedianTriangles'],row
 if baseline is not None:
  v=np.asarray(Image.open(baseline/f'{n}-0-off-0.png')).astype(np.int16); diff=np.abs(a-v);row['cleanVsV75Pixels']=int((diff.max(2)>0).sum());row['cleanVsV75Exact']=row['cleanVsV75Pixels']==0;assert row['cleanVsV75Exact'],row
 results.append(row)
(out/'summary.json').write_text(json.dumps({'method':'Production Subaru/Audi/Yaris/i20/BMW/Ferrari selections, native GLES pbuffer and actual Panzerplatte collision fixture shared chassis renderer. No browser FPS; street cars forced into existing shared stage renderer for asset QA, not their public menu. 6 rendered frames per condition, not a performance certificate.', 'cars':results},indent=2))
print(json.dumps([{k:v for k,v in r.items() if k in ('car','realContact','glErrors','matchedPose','changedPixels')} for r in results],indent=2))

import json,sys
from pathlib import Path
import numpy as np
from PIL import Image
root=Path(sys.argv[1]);baseline=Path(sys.argv[2]) if len(sys.argv)>2 else None;rows=[]
for n in ['works','i20','gr','a3','bmw','ferrari']:
 d=json.loads((root/f'{n}-fixture.json').read_text());native=json.loads((root/f'{n}-native.json').read_text());g=json.loads((root/f'{n}.json').read_text())
 assert g['car']==n
 p={x['i']:(x['pose'],x['eye']) for x in d['frames'] if x['trial']=='off'}
 assert all(p[x['i']]==(x['pose'],x['eye']) for x in d['frames'] if x['trial']=='active')
 r=d['renderStats']
 assert r['wreckActive'] and r['wreckDraws'] and r['wreckDepthDraws'] and r['wreckWarmRenders'],r
 assert d['blockStates'][1]['state']['total']==1 and native['glErrors']==0
 # Exact one-time sidecar writes invariant; no per-contact uploads.
 size=r['wreckBufferBytes'];cmd=g['commands'];packwrites=[];arr=None;target=None
 for i,c in enumerate(cmd):
  op,args=c[0],c[1:]
  if op=='bindBuffer' and args[0]==34962:arr=(args[1] or {}).get('i')
  if op=='bufferData' and isinstance(args[1],dict) and args[1].get('n')==size and args[0]==34962:target=arr
  if target and arr==target and op in ['bufferData','bufferSubData']:packwrites.append(i)
 warm=next(i for i,c in enumerate(cmd) if c[0]=='qaDamageWarm')
 assert len(packwrites)==1 and packwrites[0]<warm
 off=np.asarray(Image.open(root/f'{n}-0-off-0.png')).astype(np.int16);active=np.asarray(Image.open(root/f'{n}-1-active-0.png')).astype(np.int16);pd=np.abs(off-active)
 if baseline is not None:
  original=np.asarray(Image.open(baseline/f'{n}-0-off-0.png')).astype(np.int16);assert np.array_equal(off,original),'original clean visual regression '+n
 a=native['byTrial']['off'];b=native['byTrial']['active']
 assert a['drawsP50']==b['drawsP50'] and a['trianglesP50']==b['trianglesP50'],(n,a,b)
 rows.append({'model':n,'glErrors':0,'cleanVsV76Exact':baseline is not None,'nativeCommands':len(cmd),'wreckTrue':r['wrecked'],'damageTotal':d['blockStates'][1]['state']['total'],'changedPixels':int((pd.max(2)>0).sum()),'bufferBytes':size,'sidecarWrites':packwrites,'firstWarmCommand':warm,'drawsMedian':a['drawsP50'],'trianglesMedian':a['trianglesP50'],'damageRenderStats':r})
(root/'summary.json').write_text(json.dumps(rows,indent=2));print(json.dumps(rows,indent=2))

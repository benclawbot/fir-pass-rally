"""Independent raw-byte, metadata and runtime activation verification.
Usage: test_vehicle_ao_v66.py BASE_ROOT CANDIDATE_ROOT MANIFEST CANDIDATE_SUBARU_CURRENT
Both trees have dist/rally.js and dist/assets/; base current ledger under tools/car.
"""
import sys,gzip,json,hashlib,struct
from pathlib import Path
import numpy as np
from PIL import Image
base,after,manifest,current=map(Path,sys.argv[1:])
m=json.loads(manifest.read_text());bs=(base/'dist/rally.js').read_text();ns=(after/'dist/rally.js').read_text();expected=bs
sha=lambda b:hashlib.sha256(b).hexdigest()
count=0
for r in m['models']:
 old=base/'dist/assets'/r['inputPath'];new=after/'dist/assets'/r['outputPath']
 a,b=gzip.decompress(old.read_bytes()),gzip.decompress(new.read_bytes())
 assert (sha(old.read_bytes()),sha(new.read_bytes()))==(r['inputSha256'],r['outputSha256'])
 _,nv,ni,solid,stride=struct.unpack_from('<8sIIII',a)
 assert a[:24]==b[:24] and a[24+nv*stride:]==b[24+nv*stride:]
 va=np.ndarray((nv,stride),np.uint8,buffer=a,offset=24);vb=np.ndarray((nv,stride),np.uint8,buffer=b,offset=24)
 others=[i for i in range(stride)if i not in (18,19)]
 assert np.array_equal(va[:,others],vb[:,others])
 ao=np.ndarray((nv,),'<i2',buffer=a,offset=42,strides=(stride,));bo=np.ndarray((nv,),'<i2',buffer=b,offset=42,strides=(stride,))
 tag=va[:,23]%32;preserve=np.isin(tag,[2,8,9,10,11,15,16,19,20]);assert np.array_equal(ao[preserve],bo[preserve])
 delta=(ao.astype(float)-bo.astype(float))/32767.;assert np.all(delta>=0) and delta.max()<=.32002
 assert int(np.count_nonzero(delta))==r['changedVertices']>0
 assert r['openPaint']['dropQuantiles'][2]<=.0251,r['id']
 assert r['convergence96RayCheck']['count']>=700 and r['convergence96RayCheck']['p95AbsoluteOcclusion']<.05
 assert expected.count(r['inputPath'])==1
 expected=expected.replace(r['inputPath'],r['outputPath'])
 assert expected.count(r['inputSha256'])==(2 if r['id']=='works' else 1)
 expected=expected.replace(r['inputSha256'],r['outputSha256'])
 if r['id']=='works':
  expected=expected.replace('"bytes": '+str(r['inputBytes']),'"bytes": '+str(r['outputBytes']))
  x=json.loads((base/'tools/car/subaru22b-current.json').read_text());y=json.loads(current.read_text())
  x.update(file=r['outputPath'],sha256=r['outputSha256'],bytes=r['outputBytes']);assert x==y
 else:
  p='dist/assets/world-traffic/'+r['id']+'.json';x=json.loads((base/p).read_text());y=json.loads((after/p).read_text())
  x.update(file=r['outputPath'],sha256=r['outputSha256']);assert x==y  # all NPC LOD metadata remains identical
 print(r['id'],'exact retained position, normals, UVs, color, joint and index bytes; changed AO',r['changedVertices'],'of',nv)
 count+=nv
t=m['subaruGarageThumb'];assert expected.count(t['oldName'])==expected.count(t['oldSha256'])==1
expected=expected.replace(t['oldName'],t['newName']).replace(t['oldSha256'],t['newSha256'])
assert expected==ns,'runtime changed beyond exact active asset/identity metadata'
p=after/'dist/assets'/t['newName'];assert sha(p.read_bytes())==t['newSha256'];im=Image.open(p).convert('RGBA');assert im.size==(600,288)
ys,xs=np.where(np.asarray(im)[:,:,3]>245);assert len(xs)>600*288*.12 and xs.min()>2 and ys.min()>2 and xs.max()<597
print('TOTAL',count,'vertices; all original shader/physics/camera code bytes, materials, NPC LOD metadata, and active identity exact except permitted asset fields.')

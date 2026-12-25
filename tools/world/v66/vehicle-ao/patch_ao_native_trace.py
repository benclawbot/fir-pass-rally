"""Replace the production recorder's exact uploaded vehicle vertex buffer with
the actual V66 asset bytes. Keep every command, all index/scene buffers exactly.
Use to compare identical real poses without rebuilding expensive world geometry.
"""
import sys,gzip,json,struct,hashlib,shutil
from pathlib import Path
from collections import Counter
old,new,trace,output=map(Path,sys.argv[1:])
base=gzip.decompress(old.read_bytes());baked=gzip.decompress(new.read_bytes())
_,n,idx,solid,stride=struct.unpack_from('<8sIIII',base);size=n*stride
assert len(base)==len(baked) and baked[:24]==base[:24] and baked[24+size:]==base[24+size:]
# Full exact non-AO verification at the actual loaded raw asset level.
restored=bytearray(baked)
for j in range(n):
 off=24+j*stride+18;restored[off:off+2]=base[off:off+2]
assert bytes(restored)==base
v0=base[24:24+size];v1=baked[24:24+size];assert v0!=v1
traceJSON=Path(str(trace)+'.json').read_bytes();traceInfo=json.loads(traceJSON)
buf=bytearray(Path(str(trace)+'.bin').read_bytes());locations=set()
def walk(x):
 if isinstance(x,dict):
  if x.get('n')==size and isinstance(x.get('b'),int):
   o=x['b']
   if buf[o:o+size]==v0:locations.add(o)
  else:
   for value in x.values():walk(value)
 elif isinstance(x,list):
  for value in x:walk(value)
walk(traceInfo['commands'])
assert len(locations)==1,('actual player uploaded buffer must be unique',locations)
o=locations.pop()
beforeHash=hashlib.sha256(buf).hexdigest();buf[o:o+size]=v1
Path(str(output)+'.bin').write_bytes(buf);Path(str(output)+'.json').write_bytes(traceJSON)
print(json.dumps({'car':traceInfo['car'],'commands':len(traceInfo['commands']),'vertexUploadOffset':o,'vertexBufferBytes':size,'beforeBufferSha':beforeHash,'newBufferSha':hashlib.sha256(buf).hexdigest(),'vertices':n,'stride':stride,'allGLCommandsExact':True,'allOtherBytesExact':True}))

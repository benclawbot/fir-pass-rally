"""Install only the three AO-baked active player assets/digests plus actual
Subaru garage thumbnail; preserve all NPC LOD asset metadata and physics.
No deployment. The optional --provisional flag is limited to private garage
capture before the native thumbnail has been produced.
"""
from pathlib import Path
import argparse,hashlib,json,gzip,struct,shutil
p=argparse.ArgumentParser()
p.add_argument('--runtime',type=Path,required=True);p.add_argument('--asset-dir',type=Path,required=True)
p.add_argument('--packs-dir',type=Path,required=True);p.add_argument('--manifest',type=Path,required=True)
p.add_argument('--subaru-current',type=Path,required=True);p.add_argument('--provisional',action='store_true')
a=p.parse_args()
m=json.loads(a.manifest.read_text());s=a.runtime.read_text()
sha=lambda b:hashlib.sha256(b).hexdigest()
def replace(s,old,new,n=1):
 if old==new:return s
 assert s.count(old)==n,(old[:100],s.count(old),n)
 return s.replace(old,new)
for r in m['models']:
 src=a.asset_dir/r['inputPath'];dst=a.asset_dir/r['outputPath'];blob=(a.packs_dir/r['outputName']).read_bytes()
 assert sha(blob)==r['outputSha256'] and len(blob)==r['outputBytes']
 original=src.read_bytes();assert sha(original)==r['inputSha256']
 oldraw=gzip.decompress(original);newraw=gzip.decompress(blob)
 _,nv,ni,solid,stride=struct.unpack_from('<8sIIII',oldraw)
 assert (nv,ni//3,stride)==(r['vertices'],r['triangles'],r['stride'])
 assert newraw[:24]==oldraw[:24] and len(oldraw)==len(newraw)
 neutral=bytearray(newraw)
 for i in range(nv):
  at=24+i*stride+18;neutral[at:at+2]=oldraw[at:at+2]
 assert bytes(neutral)==oldraw,'not an AO-only delta'
 dst.parent.mkdir(parents=True,exist_ok=True)
 if dst.exists():assert sha(dst.read_bytes())==r['outputSha256']
 else:dst.write_bytes(blob)
 oldFile,newFile=r['inputPath'],r['outputPath'];oldSha,newSha=r['inputSha256'],r['outputSha256']
 # The Subaru garage identity also validates mesh digest. Keep its thumb
 # visible only with the actual generated updated studio thumbnail.
 if oldFile in s:
  s=replace(s,oldFile,newFile)
  s=replace(s,oldSha,newSha,2 if r['id']=='works' else 1)
  if r['id']=='works':s=replace(s,'"bytes": '+str(r['inputBytes']),'"bytes": '+str(r['outputBytes']))
 else:
  assert s.count(newFile)==1 and s.count(newSha)==(2 if r['id']=='works' else 1)
 if r['id']=='works':
  j=a.subaru_current;meta=json.loads(j.read_text())
  assert meta['file'] in (oldFile,newFile) and meta['sha256'] in (oldSha,newSha)
  meta.update(file=newFile,sha256=newSha,bytes=r['outputBytes']);j.write_text(json.dumps(meta,indent=2)+'\n')
 else:
  j=a.asset_dir/'world-traffic'/(r['id']+'.json');meta=json.loads(j.read_text())
  assert meta['file'] in (oldFile,newFile) and meta['sha256'] in (oldSha,newSha)
  # NPC close/far variants and source hashes unchanged.
  meta.update(file=newFile,sha256=newSha);j.write_text(json.dumps(meta,indent=2)+'\n')
if not a.provisional:
 t=m['subaruGarageThumb'];old=t['oldName'];new=t['newName'];oldSha=t['oldSha256'];newSha=t['newSha256']
 b=(a.packs_dir/new).read_bytes();assert sha(b)==newSha and sha((a.asset_dir/old).read_bytes())==oldSha
 dst=a.asset_dir/new
 if dst.exists():assert sha(dst.read_bytes())==newSha
 else:dst.write_bytes(b)
 if old in s:s=replace(s,old,new);s=replace(s,oldSha,newSha)
 else:assert s.count(new)==1 and s.count(newSha)==1
a.runtime.write_text(s)
print('Installed exact AO-only player packs with updated mesh identities:',a.runtime,'provisional:',a.provisional)

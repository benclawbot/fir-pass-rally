#!/usr/bin/env python3
"""Integrate only the two verified runtime/manifest stage pack descriptor
updates. Copy new packed assets and proof JSON before running this script."""
from pathlib import Path
import argparse,json
p=argparse.ArgumentParser();p.add_argument('--proof',type=Path,required=True);p.add_argument('--manifest',type=Path,required=True);p.add_argument('runtime',nargs='+',type=Path);a=p.parse_args()
proof=json.loads(a.proof.read_text());updates={v['id']:v for v in proof}
for runtime in a.runtime:
 s=runtime.read_text()
 for v in proof:
  old=json.dumps(v['originalDescriptor'],separators=(',',':'),ensure_ascii=False)
  new=json.dumps(v['updatedDescriptor'],separators=(',',':'),ensure_ascii=False)
  if new in s:continue
  assert s.count(old)==1,(runtime,v['id'],'descriptor changed; refusing overwrite')
  s=s.replace(old,new,1)
 runtime.write_text(s)
m=json.loads(a.manifest.read_text())
for stage in m:
 if stage['id'] not in updates:continue
 v=updates[stage['id']]
 for k in ['pack','sha','geometryVertices']:
  assert stage[k] in [v['originalDescriptor'][k],v['updatedDescriptor'][k]],(stage['id'],k)
  stage[k]=v['updatedDescriptor'][k]
a.manifest.write_text(json.dumps(m,indent=2,ensure_ascii=False)+'\n')
print('Two verified stage descriptor revisions installed (idempotent).')

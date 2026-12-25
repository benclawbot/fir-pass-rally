"""Install V66 experimental close UV atlas *after* original materials preview.
Never overwrite original immutable packs, no far change, no player change."""
from pathlib import Path
import json,hashlib,gzip,struct,subprocess,shutil,tempfile,sys,argparse
import numpy as np
p=argparse.ArgumentParser();p.add_argument('--root',type=Path,required=True);p.add_argument('--assets',type=Path,required=True);a=p.parse_args()
src=Path(__file__).parent;dest=a.root/'dist/assets';am=json.loads((src/'atlas-manifest.json').read_text());vm=json.loads((src/'uv-mesh-manifest.json').read_text())
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def shape(p):
 r=gzip.decompress(p.read_bytes());m,n,ni,ns,stride=struct.unpack_from('<8s4I',r)
 assert m==b'FIRCAR01' and stride in (24,28) and len(r)==24+n*stride+ni*4
 pos=np.ndarray((n,3),'<f4',r,24,(stride,4));joint=np.ndarray((n,),'u1',r,47,(stride,))//32;ix=np.frombuffer(r,'<u4',ni,24+n*stride)
 return pos[ix],joint[ix],ns
files=[];metaEdits=[];sourceEdits=[]
for k,m in vm.items():
 metaPath=dest/'world-traffic'/f'{k}.json';meta=json.loads(metaPath.read_text());new=m['atlasNear'];old=m['prototype'];assert meta['npc']==old,'prior private original-material preview required'
 a0=dest/old['file'];f=a.assets/Path(new['file']).name;assert sha(f)==new['sha256'] and sha(a0)==old['sha256']
 x,j,z=shape(a0);y,k0,w=shape(f);assert np.array_equal(x,y) and np.array_equal(j,k0) and z==w and new['triangles']==old['triangles']
 assert '-ao-v66-' in meta['file']
 meta['npc']=new;files.append((f,dest/new['file']));metaEdits.append((metaPath,meta))
f=a.assets/Path(am['file']).name;assert sha(f)==am['sha256'];files.append((f,dest/am['file']))
for f in [a.root/'dist/rally.js',a.root/'tools/world/traffic-render.js']:
 if f.is_file():
  with tempfile.TemporaryDirectory() as tmp:
   q=Path(tmp)/'patch.js';q.write_text(f.read_text());subprocess.run([sys.executable,str(src/'install_close_atlas.py'),str(q)],check=True);sourceEdits.append((f,q.read_text()))
for x,y in files:
 if y.exists():assert sha(x)==sha(y)
 else:shutil.copyfile(x,y)
for x,m in metaEdits:x.write_text(json.dumps(m,indent=2)+'\n')
for x,s in sourceEdits:x.write_text(s)
print('Private atlas installed: two near LODs, one atlas; far and selected car assets unchanged.')

"""Install the private NPC proof after (and only after) V66 selected-car AO.
No publication. Guard source pack and preserve all unchanged active fields."""
from pathlib import Path
import argparse,json,hashlib,gzip,struct,shutil,subprocess,sys
p=argparse.ArgumentParser();p.add_argument('--root',type=Path,required=True);p.add_argument('--assets',type=Path,required=True);p.add_argument('--manifest',type=Path,default=Path(__file__).with_name('repacked-materials-manifest.json'));a=p.parse_args()
dest=a.root/'dist/assets';m=json.loads(a.manifest.read_text())
def digest(b):return hashlib.sha256(b).hexdigest()
def mesh(f):
 r=gzip.decompress(f.read_bytes());magic,n,ni,ns,stride=struct.unpack_from('<8s4I',r)
 assert magic==b'FIRCAR01' and stride==24 and len(r)==24+n*stride+ni*4
 import numpy as np
 pos=np.ndarray((n,3),'<f4',r,24,(24,4));joint=np.ndarray((n,),'<u1',r,47,(24,))//32;ix=np.frombuffer(r,'<u4',ni,24+n*24)
 return pos[ix],joint[ix],ns
plans=[]
for kind in ['bmw','ferrari']:
 p=dest/'world-traffic'/f'{kind}.json';meta=json.loads(p.read_text())
 assert '-ao-v66-' in meta['file'],f'V66 selected car AO expected: {kind}'
 for lod in ['npc','npcFar']:
  old=m[kind+'/'+lod]['old'];new=m[kind+'/'+lod]['new']
  assert meta[lod] in [old,new]
  oldf=dest/old['file'];src=a.assets/Path(new['file']).name;dst=dest/new['file']
  assert digest(oldf.read_bytes())==old['sha256'] and digest(src.read_bytes())==new['sha256']
  import numpy as np
  x,j,ns=mesh(oldf);y,k,nt=mesh(src);assert np.array_equal(x,y) and np.array_equal(j,k) and ns==nt
  assert new['triangles']==old['triangles'] and new['vertices']<=old['vertices']
  plans.append((src,dst));meta[lod]=new
 plans.append((p,meta))
# Prove shader patches first on separate temporary file to avoid half install.
import tempfile
edits=[]
for p in [a.root/'dist/rally.js',a.root/'tools/world/traffic-render.js']:
 if p.is_file():
  s=p.read_text()
  if 'Original source optical cover:' in s:continue
  with tempfile.TemporaryDirectory() as d:
   f=Path(d)/'shader.js';f.write_text(s);subprocess.run([sys.executable,str(Path(__file__).with_name('install_npc_materials.py')),str(f)],check=True);edits.append((p,f.read_text()))
for src,dst in plans:
 if isinstance(dst,dict):src.write_text(json.dumps(dst,indent=2)+'\n')
 elif dst.exists():assert digest(dst.read_bytes())==digest(src.read_bytes())
 else:shutil.copyfile(src,dst)
for p,s in edits:p.write_text(s)
print('NPC source, four exact geometry LOD variants, and manifests installed privately')

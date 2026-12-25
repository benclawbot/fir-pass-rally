"""Build the scene-wide house detail atlas from CC0 Poly Haven scans.

Usage: python tools/stages/architecture/pack_house_surfaces.py /path/to/material-cache
Cache files: <asset>-Diffuse.jpg, <asset>-AO.jpg, <asset>-nor_gl.jpg (1K).
RGB packs tangent normal X, normalized photographed luminance × AO, tangent
normal Y. Gutter wraps each tile; the runtime samples only the interior.
"""
from pathlib import Path
import argparse,json,hashlib
import numpy as np
from PIL import Image
a=argparse.ArgumentParser();a.add_argument('cache',type=Path);args=a.parse_args()
root=Path(__file__).resolve().parents[3];out=root/'dist/assets/scenery'
names=['weathered_brown_planks','mossy_stone_wall','roof_tiles_14','roof_slates_03','worn_mossy_plasterwall','corrugated_iron_02']
tiles=[];ledger={}
for i,name in enumerate(names):
 files={k:args.cache/(name+'-'+k+'.jpg') for k in ['Diffuse','AO','nor_gl']}
 rgb=np.asarray(Image.open(files['Diffuse']).convert('RGB').resize((480,480),Image.Resampling.LANCZOS)).astype(float)/255
 ao=np.asarray(Image.open(files['AO']).convert('L').resize((480,480),Image.Resampling.LANCZOS)).astype(float)/255
 normal=np.asarray(Image.open(files['nor_gl']).convert('RGB').resize((480,480),Image.Resampling.LANCZOS)).astype(float)/255
 lum=(rgb@np.array([.2126,.7152,.0722]))*(.62+.38*ao)
 lo,hi=np.quantile(lum,[.04,.96]);mid=np.median(lum)
 luminance=np.clip(.5+(lum-mid)*.72/max(.06,hi-lo),.04,.96)
 if i==0:
  # The published scan has horizontal boards; our timber elevations are
  # vertical. Rotate tangent normals and luminance together.
  normal=np.rot90(normal);nx=normal[:,:,0].copy();ny=normal[:,:,1].copy();normal[:,:,0]=1-ny;normal[:,:,1]=nx
  luminance=np.rot90(luminance)
 tile=np.stack([normal[:,:,0],luminance,normal[:,:,1]],axis=-1)
 tiles.append(np.pad(np.round(tile*255).astype(np.uint8),((16,16),(16,16),(0,0)),mode='wrap'))
 ledger[name]={'source':'https://polyhaven.com/a/'+name,'license':'CC0','tile':i,'inputs':{kind:hashlib.sha256(f.read_bytes()).hexdigest() for kind,f in files.items()}}
atlas=np.concatenate([np.concatenate(tiles[:3],axis=1),np.concatenate(tiles[3:],axis=1)],axis=0)
tmp=out/'architecture-detail-draft.webp';Image.fromarray(atlas).save(tmp,lossless=True,method=6);h=hashlib.sha256(tmp.read_bytes()).hexdigest();dest=tmp.with_name(f'architecture-detail-{h[:14]}.webp');tmp.rename(dest)
manifest=out/'manifest.json';m=json.loads(manifest.read_text());m['common']['houseScan']='scenery/'+dest.name;manifest.write_text(json.dumps(m,indent=2)+'\n')
(root/'tools/stages/architecture/house-surfaces-ledger.json').write_text(json.dumps({'atlas':dest.name,'sha256':h,'encoding':'RGB (NX, luminance*AO, NY), 3x2 x512px, 16px wrap gutter','materials':ledger},indent=2)+'\n')
print(dest.name,dest.stat().st_size,h)

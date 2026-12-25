"""Download official CC0 1K maps verified against Poly Haven API MD5.
No API credentials, paid assets or third-party copies."""
import urllib.request,json,hashlib,concurrent.futures
from pathlib import Path
p=Path(__file__).parent/'source';keys=['leafy_grass','forest_leaves_02','sparse_grass'];roles=[('diffuse','Diffuse','jpg'),('normal','nor_gl','jpg'),('roughness','Rough','jpg'),('ao','AO','jpg'),('height','Displacement','png')]
jobs=[]
for k in keys:
 j=json.loads((p/(k+'-api.json')).read_text())
 for role,key,fmt in roles:
  f=j[key]['1k'][fmt];jobs.append((k,role,fmt,f))
def fetch(job):
 k,role,fmt,f=job;target=p/(k+'-'+role+'.'+fmt)
 if not target.exists():
  req=urllib.request.Request(f['url'],headers={'User-Agent':'Rally World CC0 material integration'})
  b=urllib.request.urlopen(req,timeout=90).read()
  assert hashlib.md5(b).hexdigest()==f['md5'];target.write_bytes(b)
 b=target.read_bytes();assert hashlib.md5(b).hexdigest()==f['md5'] and len(b)==f['size'];print(k,role,len(b),flush=True)
 return {'asset':k,'role':role,'file':target.name,'source':f['url'],'md5':f['md5'],'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b),'license':'CC0 https://polyhaven.com/license','assetPage':'https://polyhaven.com/a/'+k}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:manifest=list(ex.map(fetch,jobs))
(p.parent/'v66-terrain-scan-manifest.json').write_text(json.dumps(manifest,indent=2))

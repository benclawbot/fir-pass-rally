"""Download specifically approved public CC0 Poly Haven source maps, verify API MD5."""
import concurrent.futures as C,json,hashlib,subprocess,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];D=ROOT/'source';D.mkdir(exist_ok=True)
assets={
'pine_sapling_medium':['twig_alpha','twig_diff','twig_ao','bark_diff','bark_nor_gl','bark_ao','bark_rough'],
'fir_sapling_medium':['twigs_alpha','twigs_diff','twigs_ao','bark_diff'],
'shrub_04':['alpha','diff','ao'],
'shrub_02':['alpha','diff','ao'],
'shrub_03':['alpha','diff','ao'],
'fern_02':['alpha','diff','ao'],
'grass_medium_01':['alpha','diff','dry_diff','ao']}
def run(a):
 p=D/(a+'-api.json')
 if a=='pine_sapling_medium' and (D/'pine-api.json').exists() and not p.exists():p.write_bytes((D/'pine-api.json').read_bytes())
 if not p.exists():subprocess.run(['curl','-LfsS','--retry','2','--max-time','45','https://api.polyhaven.com/files/'+a,'-o',str(p)],check=True)
 j=json.loads(p.read_text());print('API',a,list(j),flush=True)
 choices=[]
 for q in assets[a]:
  k=next((k for k in j if k.lower()==q.lower() or q=='diff' and k.lower()=='diffuse' or q=='dry_diff' and k.lower() in ('dry_diff','dry diffuse','drydiffuse') or q=='bark_diff' and k.lower()=='branches_diff'),None)
  if not k:
   # File role names differ between authored botanical assets.
   aliases=[x for x in j if x.lower().endswith(q.lower()) or x.lower().replace('twigs_','twig_')==q.lower().replace('twigs_','twig_')]
   if len(aliases)==1:k=aliases[0]
  if not k:print('SKIP',a,q,flush=True);continue
  res='2k' if ('diff' in q or 'alpha' in q) and '2k' in j[k] else '1k'
  d=j[k][res];ext='png' if 'alpha' in q and 'png' in d else 'jpg' if 'jpg' in d else 'png'
  ch=d[ext];choices.append((a,q,res,ext,ch))
 return choices
def fetch(q):
 a,k,res,ext,ch=q;p=D/f'{a}-{k}.{ext}'
 if not p.exists() or hashlib.md5(p.read_bytes()).hexdigest()!=ch['md5']:
  subprocess.run(['curl','-LfsS','--retry','2','--max-time','70',ch['url'],'-o',str(p)],check=True)
 b=p.read_bytes();assert hashlib.md5(b).hexdigest()==ch['md5'],p
 print('MAP',a,k,len(b),flush=True)
 return {'asset':a,'role':k,'resolution':res,'filename':p.name,'url':ch['url'],'md5':ch['md5'],'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b),'license':'CC0','source_page':'https://polyhaven.com/a/'+a}
if __name__=='__main__':
 all=[]
 with C.ThreadPoolExecutor(max_workers=5) as e:
  for f in C.as_completed([e.submit(run,a) for a in assets]):
   try:all+=f.result()
   except Exception as ex:print('API ERROR',ex,flush=True)
 m=[]
 with C.ThreadPoolExecutor(max_workers=7) as e:
  for f in C.as_completed([e.submit(fetch,q) for q in all]):
   try:m.append(f.result())
   except Exception as ex:print('MAP ERROR',ex,flush=True)
 m.sort(key=lambda a:(a['asset'],a['role']));(D/'source-credits.json').write_text(json.dumps(m,indent=2)+'\n');print('Verified',len(m),'maps',flush=True)

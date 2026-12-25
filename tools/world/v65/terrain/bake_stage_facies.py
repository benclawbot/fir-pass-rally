"""Offline WRC actual mesh-derived moisture/exposure; leave all source packs untouched."""
from pathlib import Path
import gzip,json,struct,math,hashlib,base64,sys
import numpy as np
from scipy.ndimage import distance_transform_edt, gaussian_filter, uniform_filter
A=Path(sys.argv[1]);out=Path(sys.argv[2])
def bake(v,k,id):
 p=v[v[:,11]==2,:3].astype(np.float64)
 spacing=16.0;lo=np.floor(p[:,:2].min(axis=0)/spacing)*spacing-64;hi=np.ceil(p[:,:2].max(axis=0)/spacing)*spacing+64;nx,nz=np.round((hi-lo)/spacing+1).astype(int)
 ij=np.floor((p[:,:2]-lo)/spacing+.5).astype(int);idx=ij[:,1]*nx+ij[:,0]
 hits=np.bincount(idx,minlength=nx*nz).reshape(nz,nx);total=np.bincount(idx,weights=p[:,2],minlength=nx*nz).reshape(nz,nx);known=hits>0;H=np.divide(total,hits,out=np.zeros_like(total),where=known)
 # Fill only a three-cell margin where there is genuine adjacent terrain.
 # Outside the authored corridor is an open drainage boundary, not invented hills.
 distance,near=distance_transform_edt(~known,return_indices=True);mask=distance<=3
 H=H[tuple(near)];S=gaussian_filter(H,.8,mode='nearest')
 slope=np.hypot(*np.gradient(S,spacing));curv=uniform_filter(S,3,mode='nearest')-S;valley=uniform_filter(S,7,mode='nearest')-S
 flat=S.ravel();valid=mask.ravel();acc=np.ones(flat.size,dtype=np.float64);order=np.argsort(flat)[::-1]
 for u in order:
  if not valid[u]:continue
  i,j=u%nx,u//nx;links=[]
  for dx,dz in [(-1,-1),(-1,0),(-1,1),(0,-1),(0,1),(1,-1),(1,0),(1,1)]:
   a,b=i+dx,j+dz
   if a<0 or b<0 or a>=nx or b>=nz:continue
   q=b*nx+a
   # An exiting drainage path can retain no fictitious upstream catchment.
   if not valid[q]:continue
   grade=(flat[u]-flat[q])/(spacing*math.hypot(dx,dz))
   if grade>1e-6:links.append((q,grade**1.5))
  den=sum(x[1] for x in links)
  if den>0:
   for q,g in links:acc[q]+=acc[u]*g/den
 acc=acc.reshape(nz,nx)
 def sm(a,b,x):
  u=np.clip((x-a)/(b-a),0,1);return u*u*(3-2*u)
 # Relative altitudes per actual stage, so low rolling German land is not
 # given alpine cliffs and Sweden snowbanks are not assumed bare rock.
 ridge=sm(-.1,1.8 if k in ['fir','swe','ger','fin'] else 3.8,-valley)
 hollow=sm(-.3,2.0 if k in ['fir','swe','ger','fin'] else 3.8,valley)
 basin=sm(-.06,.65,curv);twi=np.log((acc+1)/(slope+.055));flow=sm(.5,3.6,np.log(acc+1))
 wet=np.clip(.10+.50*sm(1.8,6.1,twi)+.27*hollow+.13*basin-.26*ridge-.22*sm(.17,.54,slope),0,1)
 rock=np.clip((.08+.60*sm(.075,.65,slope)+.29*ridge+.17*sm(.02,.65,-curv))*(1-.50*wet),0,1)
 # Two channels: preserve C.r exactly. Flow/deposition are represented in
 # moisture (upslope area + hollow + curvature). Stage shader uses actual
 # slope/traversal position and the existing filtered scans for local breakup.
 damp=np.clip(.83*wet+.17*flow,0,1);a=np.stack([gaussian_filter(damp,.50),gaussian_filter(rock,.50)],axis=2)
 bits=np.uint8(np.clip(np.round(a*255),0,255));summary={'geometrySamples':len(p),'validCells':int(known.sum()),'cells':int(nx*nz),'sourceHeightQuantiles':np.percentile(p[:,2],[5,25,50,75,95]).tolist(),'wetQuantiles':np.percentile(damp[known],[10,50,90]).tolist(),'exposureQuantiles':np.percentile(rock[known],[10,50,90]).tolist()}
 return {'id':id,'origin':lo.tolist(),'step':spacing,'NX':int(nx),'NZ':int(nz),'data':base64.b64encode(bits.tobytes()).decode(),'summary':summary}
res={}
for s in json.load(open(A/'stage-tour/manifest.json')):
 path=A/'stage-tour'/s['pack'];b=gzip.open(path,'rb').read();n,g,t=struct.unpack_from('<III',b,8);v=np.frombuffer(b[20+n:20+n+g],'<f4').reshape(-1,12);res[s['typ']]=bake(v,s['typ'],s['id']);res[s['typ']]['packSHA256']=hashlib.sha256(path.read_bytes()).hexdigest()
path=A/'earth.raw.gz';res['fir']=bake(np.frombuffer(gzip.open(path).read(),'<f4').reshape(-1,12),'fir','fir-pass');res['fir']['packSHA256']=hashlib.sha256(path.read_bytes()).hexdigest()
out.write_text(json.dumps(res,separators=(',',':')))
for k,s in res.items():print(k,json.dumps(s['summary']))

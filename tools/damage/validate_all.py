"""CPU mirror of normalized six-car cage. Reports bounds, source triangle folds and wheel preservation."""
import pathlib,gzip,hashlib,struct,json,numpy as np
from scipy.spatial import cKDTree
p=pathlib.Path(__file__).resolve().parents[2]/'dist/assets'
s=pathlib.Path('validate_cage.py').read_text()
# Reuse exactly the source-local analytical derivatives, with the all-car shader's tightened masks.
s=s[s.index('def rise'):s.index('out=[]')].replace('(H<1.07)','(H<.80)').replace('fall(H,.76,1.07)','fall(H,.64,.80)').replace('np.array([-side*.123,.007,.017])','np.array([-side*.123,0.,.017])').replace('Y-.20*X,1.49,.43','Y-.12*X,1.51,.38').replace('F[:,1]-=.20*F[:,2]','F[:,1]-=.12*F[:,2]')
exec(s)
files={'works':'works-wheel-roles-11621cdce8bed3bb.bin.gz','i20':'i20-wheel-roles-a7b51481986b500d.bin.gz','a3':'a3-wheel-roles-264d62db8917824e.bin.gz','gr':'gr-wheel-roles-95b898407b889955b0164552a1ed29c61dac9f0f4ac52e9b44f5ff20f9d7aad0.bin.gz','bmw':'world-traffic/bmw-author-player-487b9c0fb95a.bin.gz','ferrari':'world-traffic/ferrari-ao-v66-72a1c2bc0a5a28b0.bin.gz'}
files['gr']='gr-wheel-roles-95b898407b889955.bin.gz'
src=pathlib.Path('integrated-six-final.js').read_text();profiles=json.loads(src.split('const damageProfilesV2=',1)[1].split(';',1)[0])
results=[]
for car,rel in files.items():
 path=p/rel;compressed=path.read_bytes();assert hashlib.sha256(compressed).hexdigest()==profiles[car]['sha']
 raw=gzip.decompress(compressed);n,ni,solid,stride=struct.unpack_from('<IIII',raw,8)
 xyz=np.ndarray((n,3),'<f4',buffer=raw,offset=24,strides=(stride,4)).astype('f8')
 P=np.ndarray((n,4),'u1',buffer=raw,offset=44,strides=(stride,1));role=P[:,3]//32;part=P[:,3]%32
 ind=np.frombuffer(raw,'<u4',ni,offset=24+n*stride).reshape(-1,3)
 tri=ind[np.all(role[ind]==0,axis=1)]
 old=xyz[tri];cross0=np.cross(old[:,1]-old[:,0],old[:,2]-old[:,0]);area0=np.linalg.norm(cross0,axis=1)
 scale0=np.asarray(profiles[car]['scale'])
 scale=np.column_stack((np.full(n,scale0[0]),np.where(xyz[:,1]>=0,scale0[1],scale0[2]),np.full(n,scale0[3])))
 q=xyz/scale
 # Original solver's per-sign gain matches shader.
 gain=np.full(n,min(1,1.10/max(scale0))*profiles[car]['gain'])
 # Test full combined severity; shader fields have disjoint support. also 4 isolated and one moderate to check normal maps.
 row=dict(car=car,sourceVertices=n,sourceTriangles=len(ind),bodyTriangles=len(tri),wheelVertices=int((role>0).sum()),scale=scale0.tolist(),cases=[])
 for z in [(0,0,0,0),(.5,.5,.3,.3),(1,0,0,0),(0,1,0,0),(0,0,1,1),(1,1,1,1)]:
  d,J=solve(q,z,role);physical=d*scale*gain[:,None];norm=np.linalg.norm(physical,axis=1);w=xyz+physical
  J1=np.eye(3)[None,:,:]+gain[:,None,None]*(J-np.eye(3)[None,:,:])
  det=np.linalg.det(J1)
  new=w[tri];cross=np.cross(new[:,1]-new[:,0],new[:,2]-new[:,0]);area=np.linalg.norm(cross,axis=1)
  mask=(area0>1e-10)&np.any(norm[tri]>1e-7,axis=1)
  dots=np.sum(cross0[mask]*cross[mask],axis=1)/np.maximum(1e-30,area0[mask]*area[mask])
  res=dict(zones=z,affected=int((norm>1e-7).sum()),maxDisplacement=float(norm.max()),minJacobian=float(det.min()),flipped=int((dots<0).sum()),collapsed=int((area[mask]<1e-11).sum()),minAreaRatio=float((area[mask]/area0[mask]).min()) if mask.any() else 1,part2Moved=int(((part==2)&(role==0)&(norm>1e-7)).sum()),wheelChanged=int(((role>0)&(norm>0)).sum()))
  row['cases'].append(res)
  assert res['maxDisplacement']<.25 and res['minJacobian']>0 and res['wheelChanged']==0 and res['collapsed']==0 and res['flipped']==0
 # Source position seams: role0 duplicate vertices same position and displacement.
 unique,groups=np.unique(xyz[role==0],axis=0,return_inverse=True)
 # CPU field is solely position, no UV/part dependence, duplicates have same displacement.
 print(car,n,int((role>0).sum()),row['cases'][-1],flush=True);results.append(row)
pathlib.Path('all-cage-validation.json').write_text(json.dumps(results,indent=2))

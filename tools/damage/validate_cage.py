"""Evaluate the analytical shader's CPU mirror on the actual supplied body; no source modification."""
import numpy as np, gzip,struct,json,hashlib,sys,pathlib
root=pathlib.Path(__file__).resolve().parents[2]
path=root/'dist/assets/works-wheel-roles-11621cdce8bed3bb.bin.gz'
raw=gzip.decompress(path.read_bytes())
n,ni,solid,stride=struct.unpack_from('<IIII',raw,8)
pos=np.ndarray((n,3),'<f4',buffer=raw,offset=24,strides=(stride,4)).astype('f8')
paint=np.ndarray((n,4),'u1',buffer=raw,offset=44,strides=(stride,1))
axle=paint[:,3]//32;part=paint[:,3]%32
idx=np.frombuffer(raw,'<u4',ni,offset=24+n*stride).reshape(-1,3)
tri=idx[np.all(axle[idx]==0,axis=1)]
xyz=pos[tri];origin_cross=np.cross(xyz[:,1]-xyz[:,0],xyz[:,2]-xyz[:,0]);area=np.linalg.norm(origin_cross,axis=1)
def rise(x,lo,hi):
 t=np.clip((x-lo)/(hi-lo),0,1);return np.column_stack((t*t*(3-2*t),6*t*(1-t)/(hi-lo)))
def fall(x,lo,hi):
 a=rise(x,lo,hi);return np.column_stack((1-a[:,0],-a[:,1]))
def bell(x,c,w):
 q=(x-c)/w;t=np.clip(abs(q),0,1);return np.column_stack((1-t*t*(3-2*t),-6*t*(1-t)*np.sign(q)/w))
def mul(a,b):
 return np.column_stack((a[:,0]*b[:,0],a[:,1]*b[:,0]+a[:,0]*b[:,1]))
def product(x,y,z):
 return np.column_stack((x[:,0]*y[:,0]*z[:,0],x[:,1]*y[:,0]*z[:,0],x[:,0]*y[:,1]*z[:,0],x[:,0]*y[:,0]*z[:,1]))
def solve(p,Z,role=None):
 X,Y,H=p.T; f,r,l,ri=Z
 D=np.zeros_like(p);J=np.repeat(np.eye(3)[None,:,:],len(p),axis=0)
 def add(delta,weights,mask):
  D[mask]+=weights[mask,0,None]*delta
  J[mask]+=np.einsum('i,nj->nij',delta,weights[mask,1:])
 m=(Y>.89)&(H>.17)&(H<1.28)
 x=bell(X,.22,1.12);x[:,0]=.35+.65*x[:,0];x[:,1]*=.65
 y=rise(Y,1.43,2.07);z=mul(rise(H,.17,.34),fall(H,.78,1.19))
 add(f*np.array([-.009,-.201,.010]),product(x,y,z),m)
 z=mul(rise(H,.56,.76),fall(H,.96,1.28));x=bell(X,.19,.82)
 h=bell(Y-.20*X,1.49,.43);F=product(x,h,z);F[:,1]-=.20*F[:,2];add(f*np.array([.005,-.022,.104]),F,m)
 h=bell(Y+.10*X,1.82,.30);F=product(x,h,z);F[:,1]+=.10*F[:,2];add(f*np.array([.003,-.012,-.044]),F,m)
 m=(Y<-1.15)&(H>.17)&(H<1.27)
 x=bell(X,-.18,1.10);x[:,0]=.39+.61*x[:,0];x[:,1]*=.61
 y=rise(-Y,1.46,2.10);y[:,1]*=-1;z=mul(rise(H,.17,.34),fall(H,.87,1.27))
 add(r*np.array([.011,.208,.032]),product(x,y,z),m)
 y=bell(-Y+.17*X,1.83,.34);y[:,1]*=-1;z=mul(rise(H,.42,.61),fall(H,.85,1.20));F=product(x,y,z);F[:,1]-=.17*F[:,2]
 add(r*np.array([-.005,.015,-.055]),F,m)
 for side,k in [(-1,l),(1,ri)]:
  m=(abs(X)>.66)&(abs(Y)<.87)&(H>.25)&(H<1.07)&(np.sign(X)==side)
  x=rise(abs(X),.66,.98);x[:,1]*=side;y=bell(Y,-.08,.79);z=mul(rise(H,.25,.44),fall(H,.76,1.07))
  add(k*np.array([-side*.123,.007,.017]),product(x,y,z),m)
 if role is not None:D[role!=0]=0;J[role!=0]=np.eye(3)
 return D,J
out=[]
for Z in [(0,0,0,0),(.50,.50,.30,.30),(1,0,0,0),(0,1,0,0),(0,0,1,1),(1,1,1,1)]:
 d,J=solve(pos,Z,axle);shift=np.linalg.norm(d,axis=1);warp=pos+d
 w=warp[tri];cross=np.cross(w[:,1]-w[:,0],w[:,2]-w[:,0]);a=np.linalg.norm(cross,axis=1)
 mask=(area>1e-10)&np.any(shift[tri]>1e-7,axis=1);dots=np.sum(origin_cross[mask]*cross[mask],axis=1)/(area[mask]*a[mask])
 det=np.linalg.det(J)
 res=dict(zones=Z,affected=int(np.sum(shift>1e-7)),maximumDisplacement=float(shift.max()),minimumJacobian=float(det.min()),flippedTriangleCount=int(np.sum(dots<0)),degeneratedTriangleCount=int(np.sum(a[mask]<1e-11)),minAreaRatio=float((a[mask]/area[mask]).min()) if mask.any() else 1,unaffectedWheelCount=int(np.sum((axle>0)&(shift==0))),affectedRoles={str(i):int(np.sum((part==i)&(axle==0)&(shift>1e-7))) for i in set(part[axle==0])})
 print(json.dumps(res),flush=True);out.append(res)
 assert shift.max()<=.25 and det.min()>0 and (shift[axle>0]==0).all()
# Dense spatial grid catches field extrema between source vertices.
grid=np.stack(np.meshgrid(np.linspace(-1.05,1.05,70),np.linspace(-2.28,2.22,132),np.linspace(.1,1.56,70),indexing='ij'),axis=-1).reshape(-1,3)
worst=[0,1]
for pts in np.array_split(grid,8):
 d,J=solve(pts,(1,1,1,1));worst[0]=max(worst[0],float(np.linalg.norm(d,axis=1).max()));worst[1]=min(worst[1],float(np.linalg.det(J).min()))
assert worst[0]<=.25 and worst[1]>0
result={'compressedSHA256':hashlib.sha256(path.read_bytes()).hexdigest(),'sourceVertices':n,'sourceTriangles':len(idx),'bodyTriangles':len(tri),'sampledDenseCagePoints':len(grid),'denseCageMaxDisplacement':worst[0],'denseCageMinJacobian':worst[1],'cases':out}
print('summary',result['denseCageMaxDisplacement'],result['denseCageMinJacobian'],flush=True)
pathlib.Path('cage-validation.json').write_text(json.dumps(result,indent=2))

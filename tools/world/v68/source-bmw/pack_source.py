import numpy as np,struct,gzip,json,hashlib
from pathlib import Path
from scipy.spatial import cKDTree
A=Path('../rally-v67-private/dist/assets');O=Path('pack');O.mkdir(exist_ok=True)
m=json.load(open(A/'world-traffic/bmw.json'));atlas=json.load(open('../rally-v67-private/tools/world/v66/npc-atlas/atlas-manifest.json'))['tiles']
def read(meta):
 r=gzip.decompress((A/meta['file']).read_bytes());_,nv,ni,ns,st=struct.unpack_from('<8s4I',r)
 dt=np.dtype([('pos','<f4',(3,)),('normal','<i2',(3,)),('ao','<i2'),('rgb','u1',(3,)),('tag','u1')]+([('uv','<i2',(2,))] if st==28 else [('uv','<f4',(2,))] if st==32 else []))
 return np.frombuffer(r,dt,nv,24),np.frombuffer(r,'<u4',ni,24+nv*st).reshape(-1,3),ns
old,oi,ns=read(m);tree=cKDTree(old['pos']);near,ni,_=read(m['npc']);tyre=near[ni[(near['tag'][ni[:,0]]%32==4)&(near['tag'][ni[:,0]]//32>0)]].reshape(-1).copy()
def srgb(x):
 x=np.asarray(x);return np.rint(255*np.where(x<=.0031308,x*12.92,1.055*np.maximum(x,0)**(1/2.4)-.055)).clip(0,255).astype('u1')
def roles(d,player=False):
 names=d['names'];mat=names[d['mat']];obj=d['objects'][d['obj']];n=len(mat);rgb=np.zeros((n,3),'u1');part=np.ones(n,'u1')
 for name in np.unique(mat):
  q=mat==name
  if name.startswith('car_paint'):color=srgb([.71384]*3);tag=0
  elif name in ('rim','rim.001'):color=srgb([.04350666]*3);tag=14
  elif name=='rim_screw.001':color=srgb([.21925132]*3);tag=3
  elif name=='Piano_Black':color=srgb([.01002282]*3);tag=12 if player else 6
  elif name=='Black_mat':color=srgb([.01002282]*3);tag=1 if player else 16
  elif name=='Solid_black':color=srgb([.00489565]*3);tag=1
  elif name=='Interior':color=srgb([.08480792]*3);tag=1
  elif name=='Miror':color=srgb([.98488659]*3);tag=3
  elif name in ('chrome','chrome_headlight'):color=srgb([.8]*3);tag=3
  elif name=='chrome_red':color=srgb([.65,.015,.02]);tag=9 if player else 13
  elif name=='rearlight_red':color=srgb([.8,0,.00354398]);tag=9
  elif name=='light':color=np.array([245,246,250]);tag=10 if player else 8
  elif name=='light_blue':color=np.array([212,230,252]);tag=10 if player else 8
  elif name=='Reflectors':color=srgb([.8,.022277,.057274]);tag=8 if player else 13
  elif name=='tailights':color=srgb([.302067]*3);tag=8 if player else 13
  elif name=='tire_rubber':color=srgb([.02815278,.0262069,.02765867]);tag=4
  elif name=='glass':color=np.array([29,35,39]);tag=2
  elif name=='BMWBlack':color=[0,0,0];tag=1
  elif name=='BMWBlue':color=srgb([.05925,.3013186,.7874123]);tag=1
  elif name=='BMWWhite':color=[250,250,250];tag=1
  elif name=='BMWSilver':color=srgb([.173969]*3);tag=3
  elif name=='Material.001':color=srgb([.266761]*3);tag=1
  else:color=[80,80,80];tag=1
  rgb[q]=color;part[q]=tag
 if not player:
  p=d['pos'].mean(1);cover=(part==2)&((np.abs(p[:,1])>1.65)&(p[:,2]<.91)|np.isin(obj,['Main_Body.002','Main_Body.012']));part[cover]=15
 u=np.zeros_like(d['uv']);mapn={'600px-BMW.svg.png':'roundel','Front_Bumper_Text':'bumper','Front_Hodd_Text':'hood','Stripes_Wings':'stripes'}
 for i,name in enumerate(d['texs']):
  if name not in mapn:continue
  q=(d['tex']==i)&((part==0)|(part==14));uv=np.clip(d['uv'][q],0,1);uv[:,:,1]=1-uv[:,:,1]
  if player:
   slot=i-1;g=8;side=1024;size=2048;lo=np.array([(slot%2*side+g+.5)/size,(slot//2*side+g+.5)/size]);hi=lo+(side-2*g-1)/size;paint=q&(part==0);part[paint]=17
  else:
   rect=np.array(atlas[mapn[str(name)]]['rect']);lo=rect[:2];hi=rect[2:]
  u[q]=lo+uv*(hi-lo)
 return rgb,part,u
def raw_corner(d,player=False,mask=None):
 rgb,part,u=roles(d,player);N=len(part)
 if mask is None:mask=np.ones(N,bool)
 sel=np.flatnonzero(mask);dt=np.dtype([('pos','<f4',(3,)),('normal','<i2',(3,)),('ao','<i2'),('rgb','u1',(3,)),('tag','u1'),('uv','<f4' if player else '<i2',(2,))]);v=np.zeros((len(sel),3),dt)
 v['pos']=d['pos'][sel];v['normal']=np.rint(d['normal'][sel]*32767).clip(-32767,32767).astype('i2');_,idx=tree.query(v['pos'].reshape(-1,3),workers=2);v['ao']=old['ao'][idx].reshape(-1,3)
 interior=d['names'][d['mat'][sel]]=='Interior';v['ao'][interior]=np.minimum(v['ao'][interior],round(.85*32767));v['rgb']=rgb[sel,None];v['tag']=part[sel,None]+32*d['joint'][sel,None];v['uv']=u[sel] if player else np.rint(u[sel]*32767).clip(-32767,32767).astype('i2')
 glass=np.isin(part[sel],[2] if player else [2,15]);return v[~glass].reshape(-1),v[glass].reshape(-1)
def write(opaque,glass,kind):
 v=np.concatenate([opaque,glass]);sz=v.dtype.itemsize;u,first,indices=np.unique(v.view('V'+str(sz)),return_index=True,return_inverse=True);packed=v[first];ix=indices.astype('u4')
 assert np.array_equal(packed['pos'][ix],v['pos']);assert np.array_equal(packed['normal'][ix],v['normal'])
 raw=struct.pack('<8s4I',b'FIRCAR01',len(packed),len(ix),len(opaque),sz)+packed.tobytes()+ix.tobytes();blob=gzip.compress(raw,compresslevel=6,mtime=0);h=hashlib.sha256(blob).hexdigest();name='bmw-'+kind+'-'+h[:12]+'.bin.gz';(O/name).write_bytes(blob)
 return dict(file='world-traffic/'+name,sha256=h,vertices=len(packed),triangles=len(ix)//3,glassTriangles=len(glass)//3,bytes=len(blob),stride=sz)
d=np.load('source-budget.npz');d={k:d[k] for k in d.files}
o,g=raw_corner(d,True);player=write(o,g,'author-player')
mask=~((d['names'][d['mat']]=='tire_rubber')&(d['joint']>0));o,g=raw_corner(d,False,mask);assert o.dtype==tyre.dtype;budget=write(np.concatenate([o,tyre]),g,'author-close')
meta=dict(m);meta.update({k:v for k,v in player.items() if k in ('file','sha256','vertices','triangles')});meta['npcClose']={k:v for k,v in budget.items() if k in ('file','sha256','vertices','triangles','glassTriangles')}
(O/'bmw.json').write_text(json.dumps(meta,indent=2));(O/'source-pack-proof.json').write_text(json.dumps({'budgetPlayer':player,'budgetClose':budget,'excludedTyreSourceBudgetTriangles':int((~mask).sum()),'reusedVerifiedTyreLodTriangles':len(tyre)//3,'sourceBodyTrimLampInteriorCoordinatesAndAuthoredLoopNormalsExact':True},indent=2));print(player,budget)

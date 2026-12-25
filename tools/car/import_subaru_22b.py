"""Import supplied 1998 Subaru Impreza 22B STi GLB (Ddiaz Design, CC BY-NC-SA 4.0).
Preserve authored UVs, genuine cockpit topology and original simulation pivots.
GLB is parsed as data, without opening or executing external content.
"""
from pathlib import Path
import sys,json,struct,io,hashlib,gzip,math
import numpy as np
from PIL import Image,ImageOps
ROOT=Path(__file__).resolve().parents[2];A=ROOT/'dist/assets'
path=Path(sys.argv[1]);data=path.read_bytes()
assert data[:4]==b'glTF';n,tag=struct.unpack_from('<II',data,12);assert tag==0x4e4f534a
j=json.loads(data[20:20+n]);b=data[28+n:];assert j['asset']['extras']['title']=='1998 Subaru Impreza 22B STi'
def accessor(i):
 a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];dt={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]
 num={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];dtype=np.dtype(dt);stride=v.get('byteStride',num*dtype.itemsize);start=v.get('byteOffset',0)+a.get('byteOffset',0)
 return np.ndarray((a['count'],num),dtype,buffer=b,offset=start,strides=(stride,dtype.itemsize)).copy()
def mat(i):
 return np.array(j['nodes'][i].get('matrix',np.eye(4).T.reshape(-1)),dtype=float).reshape(4,4).T
parents={child:i for i,node in enumerate(j['nodes']) for child in node.get('children',[])}
def transform(i):
 # node 1 is Sketchfab centimetre display scaling; the authored car vertices
 # are already in metre coordinates (4.36 m bumper to bumper).
 M=mat(i)
 while parents.get(i,2)>2:
  i=parents[i];M=mat(i)@M
 return M
def geometry(i,local=False):
 node=j['nodes'][i];p=j['meshes'][node['mesh']]['primitives'][0];assert p.get('mode',4)==4
 attrs=p['attributes'];x=accessor(attrs['POSITION']);nor=accessor(attrs['NORMAL']);uv=accessor(attrs['TEXCOORD_0']);ix=accessor(p['indices']).reshape(-1).astype('u4')
 M=np.eye(4) if local else transform(i)
 x=x@M[:3,:3].T+M[:3,3];nor=nor@np.linalg.inv(M[:3,:3]);nor/=np.maximum(1e-8,np.linalg.norm(nor,axis=1)[:,None])
 return x,nor,uv,ix,p['material']
def source_image(i):
 p=j['materials'][i]['pbrMetallicRoughness'];t=p.get('baseColorTexture')
 if not t:return Image.new('RGBA',(16,16),tuple(int(255*x) for x in p.get('baseColorFactor',[1,1,1,1])))
 v=j['bufferViews'][j['images'][j['textures'][t['index']]['source']]['bufferView']];o=v.get('byteOffset',0)
 im=Image.open(io.BytesIO(b[o:o+v['byteLength']])).convert('RGBA')
 # Retain source albedo. GLTF factor is linear; convert to sRGB multiplier.
 f=np.array(p.get('baseColorFactor',[1,1,1,1]),float);pix=np.array(im,dtype=float);pix[:,:,:3]*=np.power(f[:3],1/2.2);pix[:,:,3]*=f[3]
 return Image.fromarray(np.uint8(np.clip(pix,0,255)))
# 4096 atlas in fixed material tiles. Large painted body, cockpit instrument map
# and mechanical trim retain the full original 1024 px source. Edge gutters
# prevent neighboring texture bleed in lower mips.
SIZE=4096;PADDING=16;atlas=Image.new('RGBA',(SIZE,SIZE),(24,25,27,255));tiles={};images={i:source_image(i) for i in range(len(j['materials']))}
# Keep nonrepeating maps, use representative color + existing physical grain for tiled fabric.
use=(1,3,13,0,2,4,5,9,12,21,10,11)
x=y=PADDING;row=0
for i in use:
 im=images[i];w,h=im.size
 if x+w+PADDING>SIZE:x=PADDING;y+=row+2*PADDING;row=0
 assert y+h+PADDING<=SIZE
 atlas.paste(im,(x,y));atlas.paste(im.crop((0,0,1,h)).resize((PADDING,h)),(x-PADDING,y));atlas.paste(im.crop((w-1,0,w,h)).resize((PADDING,h)),(x+w,y))
 atlas.paste(im.crop((0,0,w,1)).resize((w,PADDING)),(x,y-PADDING));atlas.paste(im.crop((0,h-1,w,h)).resize((w,PADDING)),(x,y+h))
 for dx,px in [(-PADDING,0),(w,w-1)]:
  for dy,py in [(-PADDING,0),(h,h-1)]:atlas.paste(Image.new('RGBA',(PADDING,PADDING),im.getpixel((px,py))),(x+dx,y+dy))
 tiles[i]=(x,y,w,h);x+=w+2*PADDING;row=max(row,h)
buf=io.BytesIO();atlas.save(buf,format='WEBP',lossless=True,method=6);paint=buf.getvalue();ph=hashlib.sha256(paint).hexdigest();pn='subaru22b-paint-'+ph[:16]+'.webp';(A/pn).write_bytes(paint)
def uv_atlas(i,uv):
 if i not in tiles:return np.full_like(uv,.5)
 x,y,w,h=tiles[i];return (np.clip(uv,0,1)*[w-1,h-1]+[x+.5,y+.5])/SIZE
def sample(i,uv):
 a=np.asarray(images[i]);h,w=a.shape[:2];u=np.mod(uv,1);return a[np.minimum(h-1,(u[:,1]*h).astype(int)),np.minimum(w-1,(u[:,0]*w).astype(int))]
# Native mesh coordinates x=right, y=forward,z=up. Source wheels have +Z
# forward; map to target +Y and keep determinant positive by flipping X,
# giving correct handedness (source named left is now game left).
sx=.785/.746;sy=2*1.275/(1.2808+1.224);sz=.339/.2984;mid=(1.2808-1.224)/2
T=np.array([[-sx,0,0],[0,0,sy],[0,sz,0]]);off=np.array([0,-sy*mid,.339-sz*.318])
def orient(x,n,M,offset):
 p=x@M.T+offset;n=n@np.linalg.inv(M);n/=np.maximum(1e-8,np.linalg.norm(n,axis=1)[:,None]);return p,n
dtype=np.dtype([('pos','<f4',(3,)),('norm','<i2',(3,)),('ao','<i2'),('rgb','u1',(3,)),('tag','u1'),('uv','<f4',(2,))]);assert dtype.itemsize==32
vs=[];ids=[[],[]];base=0;ledger=[]
for i,node in enumerate(j['nodes']):
 if 'mesh' not in node or 'BONNETCAM' in node['name']:continue
 if 172<=i<=174:continue # source gauge needles not part of external silhouette
 pos,n,uv,ix,m=geometry(i);joint=0
 if 108<=i<=138:
  ctr=transform(i)[:3,3];signx=-np.sign(ctr[0]);signy=np.sign(ctr[2]);center=np.array([signx*.785,signy*1.275,.339])
  # Wheel source object pivot is outer rim. Actual wheel/tire center is .115 m
  # inward from authored pivot, so align the hub axis to the simulation joint.
  center_src=ctr.copy();center_src[0]-=np.sign(ctr[0])*.11535
  p,n=orient(pos,n,T,center-center_src@T.T)
  joint=(0 if signy<0 else 2)+(1 if signx<0 else 2)
 else:p,n=orient(pos,n,T,off)
 # Part 17 keeps exact source texture and alpha. Part 9 identifies genuine
 # separate brake-emitting faces, with nonemissive red running lens behind.
 if m==7 or m==8:part=2;rgb=np.tile([18,23,26],(len(p),1))
 elif m==4:part=9;rgb=np.tile([178,20,13],(len(p),1))
 elif m==6:part=1;rgb=np.tile([28,30,32],(len(p),1))
 elif m==11:part=4;rgb=sample(m,uv)[:,:3]
 elif m==10:part=3;rgb=sample(m,uv)[:,:3]
 elif m not in tiles:part=1;rgb=sample(m,uv)[:,:3]
 else:part=17;rgb=sample(m,uv)[:,:3]
 vv=np.zeros(len(p),dtype);vv['pos']=p;vv['norm']=np.rint(n*32767).astype('i2');vv['ao']=round(.87*32767);vv['rgb']=rgb;vv['tag']=part+32*joint;vv['uv']=uv_atlas(m,uv)
 vs.append(vv);ids[int(part==2)].append(ix+base);base+=len(vv)
 ledger.append(dict(node=i,name=node['name'],material=m,part=part,joint=int(joint),triangles=len(ix)//3,bounds=[p.min(0).tolist(),p.max(0).tolist()]))
v=np.concatenate(vs);opaque=np.concatenate(ids[0]);glass=np.concatenate(ids[1]);ix=np.concatenate([opaque,glass]).astype('<u4')
raw=struct.pack('<8s4I',b'FIRCAR01',len(v),len(ix),len(opaque),32)+v.tobytes()+ix.tobytes()
def write_asset(raw,prefix):
 z=gzip.compress(raw,compresslevel=9,mtime=0);h=hashlib.sha256(z).hexdigest();name=prefix+h[:16]+'.bin.gz';(A/name).write_bytes(z);return name,h,len(z)
name,h,bytes_=write_asset(raw,'subaru22b-')
meta=dict(file=name,vertices=len(v),triangles=len(ix)//3,bytes=bytes_,sha256=h,paint=pn,paintSha=ph,track=.785,half=1.275,radius=.339)
# Actual driver's dash and door geometry, using the original texture atlas
# for instrument, labels and details; material-specific physical texture grain
# for repeating source fabrics, plastic and perforation. The existing gloves,
# head, window/hood and animation are retained.
cv=[];ci=[[],[]];base=0
# Fit authentic cabin geometry around existing race steering axis.
S=np.array([[-1.05,0,0],[0,0,1.07],[0,1.05,0]]) # preserve original right-hand-drive orientation
# Reflection in Y/Z: reverse winding for proper surfaces; shader is double sided.
D=np.array([.310,1.,-.315])-np.array([-.351,.812,.390])@S.T
a=.237;scale=.958
W=np.array([[-scale,0,0],[0,scale*math.sin(a),scale*math.cos(a)],[0,scale*math.cos(a),-scale*math.sin(a)]])
WD=np.array([-.518,1.,-.315])-np.array([0,0,-.108])@W.T
for i,node in enumerate(j['nodes']):
 if 'mesh'in node and (140<=i<=184):
  wheel='STEERING_WHEEL' in node['name'];pos,n,uv,ix,m=geometry(i,local=wheel)
  p,n=orient(pos,n,W if wheel else S,WD if wheel else D)
  # Source wheel radius and plane are fitted to the existing hand grips.
  vv=np.zeros((len(p),16),'<f4');vv[:,:3]=p;vv[:,3:6]=n;vv[:,14:]=(.91,.91)
  if m in (13,21):tag=(37 if i==170 else 38 if i==172 else 39 if i==174 else 34);vv[:,6:8]=uv_atlas(m,uv);vv[:,8:11]=1
  elif m in (14,18,19):tag=35;vv[:,6:8]=p[:,[0,2]]*3.+p[:,1:2]*[1.35,.45];vv[:,8:11]=np.asarray(images[m])[:,:,:3].mean((0,1))/255
  elif m in (17,20):continue # decorative repeat-alpha stitching retained as material wear elsewhere, not opaque blocks
  else:tag=36;vv[:,6:8]=p[:,[0,2]]*3.+p[:,1:2]*[1.35,.45];vv[:,8:11]=np.asarray(images[m])[:,:,:3].mean((0,1))/255
  vv[:,11]=tag
  # Preserve the true source UV winding on triangle reflection.
  if np.linalg.det(W if wheel else S)<0:ix=ix.reshape(-1,3)[:,[0,2,1]].reshape(-1)
  cv.append(vv);ci[int(wheel)].append(ix+base);base+=len(vv)
cv=np.concatenate(cv);ci=[np.concatenate(a).astype('<u4') for a in ci]
raw=struct.pack('<8s4I',b'FIRCAV34',1,len(cv),len(ci[0]),len(ci[1]))+cv.tobytes()+np.concatenate(ci).tobytes()
cname,ch,cb=write_asset(raw,'cabin-variant-works22b-')
cab=dict(file=cname,sha256=ch,vertices=len(cv),triangles=sum(len(i) for i in ci)//3,bytes=cb)
meta['sourceCabin']=cab
(ROOT/'tools/car/subaru22b-current.json').write_text(json.dumps(meta,indent=2)+'\n')
(ROOT/'tools/car/subaru22b-conversion.json').write_text(json.dumps(dict(source=j['asset']['extras'],inputSha256=hashlib.sha256(data).hexdigest(),meta=meta,components=ledger,transform=T.tolist(),offset=off.tolist()),indent=2)+'\n')
print(json.dumps(meta,indent=2))

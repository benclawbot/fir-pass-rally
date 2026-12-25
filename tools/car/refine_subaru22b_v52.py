"""V52 refinements of the 22B's exact V51 model. No change to source cockpit
topology, chassis, wheel binds or authentic UVs. Supplemental original plate
geometry/art and packed micro-normal map; CC BY-NC-SA 4.0 adapted source.
Run from any cwd after V51 source conversion.
"""
from pathlib import Path
import gzip,hashlib,json,struct,io
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy.ndimage import gaussian_filter
ROOT=Path(__file__).resolve().parents[2];A=ROOT/'dist/assets'
ledger=json.loads((ROOT/'tools/car/subaru22b-conversion.json').read_text());m=ledger['meta']
raw=gzip.decompress((A/m['file']).read_bytes());n,ni,solid,stride=struct.unpack_from('<4I',raw,8);assert stride==32
dt=np.dtype([('pos','<f4',(3,)),('norm','<i2',(3,)),('ao','<i2'),('rgb','u1',(3,)),('tag','u1'),('uv','<f4',(2,))]);assert dt.itemsize==stride
v=np.frombuffer(raw,dt,count=n,offset=24).copy();idx=np.frombuffer(raw,'<u4',offset=24+n*stride).copy()
# Retag only the source rear lamp reflector geometry; leave every other
# original vertex byte unchanged (including all body, window and wheel UVs).
start=0;glassAt=solid;tags=[]
for c in ledger['components']:
 amount=c['triangles']*3
 if c['part']==2:
  glassAt+=amount;continue
 ids=np.unique(idx[start:start+amount]);start+=amount
 if c['material']==2:
  ids=ids[(v['pos'][ids,1]<-1.75)&(abs(v['pos'][ids,0])>.34)&(v['pos'][ids,2]>.63)&(v['pos'][ids,2]<.95)]
  v['tag'][ids]=19;tags.extend(ids.tolist())
assert start==solid and glassAt==ni
# Source atlas is retained bit for bit except the two previously blank,
# guttered rectangles used for original plate and material detail.
atlas=Image.open(A/m['paint']).convert('RGBA');assert atlas.size==(4096,4096)
rng=np.random.default_rng(22052);SIZE=4096;P=16
def tile(img,x,y):
 w,h=img.size;region=np.array(atlas.crop((x-P,y-P,x+w+P,y+h+P)))
 assert (region==[24,25,27,255]).all()
 atlas.paste(img,(x,y));atlas.paste(img.crop((0,0,1,h)).resize((P,h)),(x-P,y));atlas.paste(img.crop((w-1,0,w,h)).resize((P,h)),(x+w,y));atlas.paste(img.crop((0,0,w,1)).resize((w,P)),(x,y-P));atlas.paste(img.crop((0,h-1,w,h)).resize((w,P)),(x,y+h))
 for dx,px in [(-P,0),(w,w-1)]:
  for dy,py in [(-P,0),(h,h-1)]:atlas.paste(Image.new('RGBA',(P,P),img.getpixel((px,py))),(x+dx,y+dy))
 return [x,y,w,h]
# Fictitious Fir Pass competition registration. Printed embossed-looking
# black glyphs on slightly speckled pale aluminium, fine border and screws.
W,H=1024,232;q=rng.normal(0,1.25,(H,W));a=np.stack([np.clip(k+q,0,255) for k in (234,234,226)]+[np.full((H,W),255)],axis=-1).astype('uint8')
im=Image.fromarray(a,'RGBA');d=ImageDraw.Draw(im)
d.rounded_rectangle((4,4,W-5,H-5),radius=20,outline=(61,66,66),width=5)
d.rounded_rectangle((19,18,124,H-18),radius=9,fill=(26,53,87))
font='/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf'
d.text((72,58),'FP',font=ImageFont.truetype(font,40),fill=(241,245,244),anchor='mm')
d.text((72,163),'RALLY',font=ImageFont.truetype(font,18),fill=(241,245,244),anchor='mm')
f=ImageFont.truetype(font,132);d.text((571,115),'22B STI',font=f,fill=(34,36,37),anchor='mm',stroke_width=1,stroke_fill=(31,33,34))
for x in (148,W-24):
 d.ellipse((x-8,H//2-8,x+8,H//2+8),fill=(101,103,101),outline=(64,65,63),width=1);d.line((x-4,H//2,x+4,H//2),fill=(52,55,52),width=2)
plate=tile(im,48,2100)
# Periodic irregular injection-moulded pebble grain (2.2 mm cell pitch,
# 512 px chart covering 0.18 m). Voronoi ridge + rounded skin normal,
# sparse fine pores, separate roughness channel for physical highlight response.
N=512;cells=78;yy,xx=np.mgrid[:N,:N];X=xx*cells/N;Y=yy*cells/N;ix=np.floor(X).astype(int);iy=np.floor(Y).astype(int)
seeds=rng.uniform(.12,.88,(cells,cells,2));best=np.full((N,N),99.);second=best.copy()
for dy in (-1,0,1):
 for dx in (-1,0,1):
  sx=ix+dx;sy=iy+dy;offset=seeds[sy%cells,sx%cells]
  distance=np.hypot(X-sx-offset[:,:,0],Y-sy-offset[:,:,1]);second=np.minimum(second,np.maximum(best,distance));best=np.minimum(best,distance)
rim=np.clip((second-best)*3.8,0,1);pebble=np.sin(rim*np.pi*.5)
micro=gaussian_filter(rng.normal(0,1,(N,N)),.67,mode='wrap');coarse=gaussian_filter(rng.normal(0,1,(N,N)),8,mode='wrap')
h=gaussian_filter(pebble,.68,mode='wrap')*.77+micro*.12+coarse*.25
# Normal x/y signs from periodic central derivatives; blue tracks pebble
# relief and albedo microshadow; alpha encodes roughness, never opacity.
nx=(np.roll(h,1,1)-np.roll(h,-1,1))*1.22;ny=(np.roll(h,1,0)-np.roll(h,-1,0))*1.22
rgba=np.stack([np.clip(.5+nx,0,1),np.clip(.5+ny,0,1),np.clip(.18+.69*h,0,1),np.clip(.64+.19*micro+.18*(1-pebble),.45,.94)],axis=-1)
grain=tile(Image.fromarray(np.uint8(rgba*255),'RGBA'),1200,2100)
o=io.BytesIO();atlas.save(o,format='WEBP',lossless=True,method=6);paint=o.getvalue();ph=hashlib.sha256(paint).hexdigest();pn='subaru22b-v52-paint-'+ph[:16]+'.webp';(A/pn).write_bytes(paint)
# Rear recess sampled from the actual mesh is .34 ≤ Z ≤ .515 and x ±.31.
# Plate spans .50×.115 m, angled to follow bumper, with ~6 mm recess offset.
# Use a solid shallow surround and front face, not screen-space UI.
extra=[];faces=[]
def quad(pts,normal,tag,rgb,uv=None):
 st=len(extra)+n;norm=np.array(normal);norm=norm/np.linalg.norm(norm);uv=uv if uv is not None else [(0.5,0.5)]*4
 for p,t in zip(pts,uv):
  x=np.zeros(1,dt);x['pos']=p;x['norm']=np.rint(norm*32767).astype('i2');x['ao']=round(.94*32767);x['rgb']=rgb;x['tag']=tag;x['uv']=t;extra.append(x)
 faces.extend([st,st+1,st+2,st,st+2,st+3])
def y(z,offset):return -2.194+.084*(z-.34)-offset
def point(x,z,off):return (x,y(z,off),z)
# Dark inset mount/outer bevel, sides and top/bottom cap. Face front y=-...
x0,x1=-.264,.264;z0,z1=.355,.494
front=[point(x0,z0,.004),point(x1,z0,.004),point(x1,z1,.004),point(x0,z1,.004)]
back=[point(x0,z0,-.003),point(x1,z0,-.003),point(x1,z1,-.003),point(x0,z1,-.003)]
quad(front,(0,-1,.084),1,(29,31,33))
for i,norm in enumerate(((0,0,-1),(1,0,0),(0,0,1),(-1,0,0))):
 j=(i+1)%4;quad([back[i],back[j],front[j],front[i]],norm,1,(32,34,36))
x0,x1=-.250,.250;z0,z1=.366,.483
xp,yp,w,h=plate;uv=[((xp+.5)/SIZE,(yp+h-.5)/SIZE),((xp+w-.5)/SIZE,(yp+h-.5)/SIZE),((xp+w-.5)/SIZE,(yp+.5)/SIZE),((xp+.5)/SIZE,(yp+.5)/SIZE)]
# From the rear, the camera views toward +Y, its screen right is +X.
quad([point(x0,z0,.010),point(x1,z0,.010),point(x1,z1,.010),point(x0,z1,.010)],(0,-1,.084),20,(230,230,224),uv)
v2=np.concatenate([v,*extra]);idx2=np.concatenate([idx[:solid],np.array(faces,'<u4'),idx[solid:]]).astype('<u4')
packed=struct.pack('<8s4I',b'FIRCAR01',len(v2),len(idx2),solid+len(faces),32)+v2.tobytes()+idx2.tobytes()
z=gzip.compress(packed,compresslevel=9,mtime=0);sha=hashlib.sha256(z).hexdigest();name='subaru22b-v52-'+sha[:16]+'.bin.gz';(A/name).write_bytes(z)
out={**m,'file':name,'sha256':sha,'vertices':len(v2),'triangles':len(idx2)//3,'bytes':len(z),'paint':pn,'paintSha':ph}
(ROOT/'tools/car/subaru22b-current.json').write_text(json.dumps(out,indent=2)+'\n')
(ROOT/'tools/car/subaru22b-v52-detail.json').write_text(json.dumps(dict(previous=m,model=out,originalRearLightVertices=len(set(tags)),newPlateVertices=len(v2)-n,newPlateTriangles=len(faces)//3,plateTile=plate,grainTile=grain,plateText='FP 22B STI',plateBounds=[[-.25,-2.205,.366],[.25,-2.17,.483]]),indent=2)+'\n')
print(json.dumps(out,indent=2), 'retagged',len(set(tags)),'lens vertices')

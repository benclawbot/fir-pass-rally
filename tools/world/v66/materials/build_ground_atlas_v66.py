"""Lossless V66 terrain/detail atlas extension. Every V65 atlas pixel is
preserved. Three actual Poly Haven CC0 scans; no extra texture unit.
World: diffuseRGB+AO, normal XY/roughness/height. WRC: existing houseScan
convention (normal XY, luminance/AO, roughness), world keeps old house atlas."""
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFont
import json,hashlib,argparse
p=argparse.ArgumentParser();p.add_argument('--root',type=Path,default=Path(__file__).resolve().parent);a=p.parse_args();root=a.root;src=root/'source';assets=root/'dist/assets'
manifest=json.load(open(root/'v66-terrain-scan-manifest.json'))
for x in manifest:
 f=src/x['file'];assert hashlib.sha256(f.read_bytes()).hexdigest()==x['sha256']
names=['leafy_grass','forest_leaves_02','sparse_grass'];worldDir=assets/'openworld';stageDir=assets/'scenery'
old=Image.open(worldDir/'world-surfaces-cc0-v63.webp').convert('RGBA');oldh=Image.open(stageDir/'architecture-detail-cc0-v63.webp').convert('RGBA')
assert old.size==(3072,2048) and oldh.size==(1536,2048)
world=Image.new('RGBA',(3072,2560));world.paste(old,(0,0));wrc=Image.new('RGBA',(1536,2560));wrc.paste(oldh,(0,0))
oldMeta=json.load(open(worldDir/'world-surfaces-cc0-v63.json'));means=list(oldMeta['averages']);assert len(means)==24
def image(k,role):return Image.open(src/(k+'-'+role+('.png' if role=='height' else '.jpg')))
def resize(k,role,mode,n):return np.asarray(image(k,role).convert(mode).resize((n,n),Image.Resampling.LANCZOS))
def actual_height(k,n):
 im=image(k,'height');raw=np.asarray(im)
 if raw.ndim>2:raw=raw[:,:,0]
 # Official displacement map is data, not colour. Preserve its range
 # using the true PNG precision before reducing the packed GPU channel.
 maxcode=65535 if raw.dtype.itemsize>1 or raw.max()>255 else 255
 h=np.array(Image.fromarray(raw.astype(np.float32)/maxcode).resize((n,n),Image.Resampling.LANCZOS))
 return np.uint8(np.round(np.clip(h,0,1)*255))
def actual_norm(k,n):
 raw=resize(k,'normal','RGB',n).astype(np.float32)/127.5-1
 length=np.maximum(.001,np.linalg.norm(raw,axis=2,keepdims=True));raw=raw/length
 return np.uint8(np.round(np.clip(raw*.5+.5,0,1)*255))
def pad(a,w):return Image.fromarray(np.pad(a,((w,w),(w,w),(0,0)),mode='wrap'),'RGBA')
layout=[];stageSlots=[]
for i,name in enumerate(names):
 diffuse=resize(name,'diffuse','RGB',496);ao=resize(name,'ao','L',496);normal=actual_norm(name,496);rough=resize(name,'roughness','L',496);height=actual_height(name,496)
 for off,packed in [(0,np.dstack([diffuse,ao])),(1,np.dstack([normal[:,:,0],rough,normal[:,:,1],height]))]:
  tile=24+i*2+off;world.paste(pad(packed,8),((tile%6)*512,(tile//6)*512));means.append((packed.mean(axis=(0,1))/255).tolist())
  layout.append({'tile':tile,'asset':name,'encoding':'RGB diffuse, A AO' if off==0 else 'R/B GL normal XY, G roughness, A measured displacement normalized to source PNG range'})
 rgb=resize(name,'diffuse','RGB',480).astype(float)/255;nt=actual_norm(name,480);r=resize(name,'roughness','L',480);ac=resize(name,'ao','L',480).astype(float)/255
 photo=(rgb@np.array([.2126,.7152,.0722]))*(.70+.30*ac);lo,hi=np.quantile(photo,[.04,.96]);mid=np.median(photo)
 lum=np.clip(.5+(photo-mid)*.66/max(.06,hi-lo),.045,.955);packed=np.dstack([nt[:,:,0],np.uint8(np.round(lum*255)),nt[:,:,1],r]);tile=12+i
 wrc.paste(pad(packed,16),((tile%3)*512,(tile//3)*512));stageSlots.append({'tile':tile,'asset':name,'encoding':'R/B GL normal XY, G measured diffuse×AO contrast, A actual roughness','meanRoughness':float(r.mean()/255)})
 print(name,'world mean diffuse',np.array(diffuse).mean(axis=(0,1))/255,'height mean',height.mean()/255,'rough',rough.mean()/255,flush=True)
targets=[(world,old,worldDir/'world-surfaces-cc0-v66.webp'),(wrc,oldh,stageDir/'architecture-detail-ground-v66.webp')]
for a,b,target in targets:
 a.save(target,format='WEBP',lossless=True,method=5);check=Image.open(target).convert('RGBA');assert np.array_equal(np.asarray(check.crop((0,0,*b.size))),np.asarray(b));print(target.name,target.stat().st_size,'original entire atlas exact',flush=True)
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
meta={'layout':'6x5; 512 cells; 496 content,8 wrap gutter','sourceAtlas':'world-surfaces-cc0-v63.webp','width':3072,'height':2560,'sha256':sha(targets[0][2]),'oldPixelExact':True,'license':'CC0 https://polyhaven.com/license','newSlots':layout,'averages':means,'sources':manifest,'metricRepeatM':{'leafy_grass':2.,'forest_leaves_02':3.,'sparse_grass':2.}}
(worldDir/'world-surfaces-cc0-v66.json').write_text(json.dumps(meta,indent=2))
(stageDir/'architecture-detail-ground-v66.json').write_text(json.dumps({'layout':'3x5,512 cells; 480 content,16 wrap gutter','sourceAtlas':'architecture-detail-cc0-v63.webp','sha256':sha(targets[1][2]),'oldPixelExact':True,'newSlots':stageSlots,'license':'CC0 https://polyhaven.com/license','sources':manifest},indent=2))
sheet=Image.new('RGB',(1160,850),(18,24,25));d=ImageDraw.Draw(sheet);f=lambda n,b=False:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if b else '')+'.ttf',n)
d.text((20,14),'RALLY WORLD / ACTUAL TERRAIN MATERIAL SCANS',font=f(26,True),fill='white');d.text((22,50),'Poly Haven CC0 · downloaded at 1K and hash-verified · native data, not generated images',font=f(13),fill=(195,204,197))
roles=['diffuse','normal','roughness','ao','height'];cell=212
for i,name in enumerate(names):
 y=95+i*245;d.text((20,y),name.replace('_',' ').upper(),font=f(15,True),fill='white')
 for j,k in enumerate(roles):
  im=image(name,k);im=im.convert('RGB') if k!='height' else Image.fromarray(actual_height(name,496),'L').convert('RGB')
  im=im.resize((cell,cell),Image.Resampling.LANCZOS);x=20+j*228;sheet.paste(im,(x,y+25));d.text((x+6,y+32),k.upper(),fill='white',font=f(12,True),stroke_width=2,stroke_fill='black')
sheet.save(root/'V66 - verified terrain scans.jpg',quality=92,optimize=True)

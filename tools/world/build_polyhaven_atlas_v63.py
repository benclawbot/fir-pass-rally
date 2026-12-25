#!/usr/bin/env python3
"""Extend the existing Open World atlas without allocating an extra sampler.
Original V62 cells retain their original texels. New pairs consist of albedo
RGB + AO alpha, then GL tangent normal XY in R/B + roughness in G.
"""
from pathlib import Path
import argparse,hashlib,json,subprocess
from PIL import Image,ImageOps,ImageDraw
import numpy as np
p=argparse.ArgumentParser();p.add_argument('--source',type=Path,required=True);p.add_argument('--download',action='store_true');p.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[2]);args=p.parse_args()
root=args.root;src=args.source;src.mkdir(parents=True,exist_ok=True);out=root/'dist/assets/openworld'
manifest=json.loads((Path(__file__).parent/'polyhaven-v63-manifest.json').read_text())
for entry in manifest:
 f=src/(entry['asset']+'-'+entry['role']+'.jpg')
 if not f.exists() and args.download:subprocess.run(['curl','-LfsS','--retry','2','--max-time','60',entry['source'],'-o',str(f)],check=True)
 assert f.exists(),f
 data=f.read_bytes();assert hashlib.md5(data).hexdigest()==entry['md5'] and hashlib.sha256(data).hexdigest()==entry['sha256'],f
orig=Image.open(out/'world-surfaces-v62.webp').convert('RGBA');assert orig.size==(2048,2048)
atlas=Image.new('RGBA',(3072,2048));averages=[];slots=[]
def paste(i,im):
 atlas.paste(im,((i%6)*512,(i//6)*512));a=np.array(im)[8:504,8:504,:];averages.append((a.mean(axis=(0,1))/255).tolist())
for i in range(16):paste(i,orig.crop(((i%4)*512,(i//4)*512,(i%4+1)*512,(i//4+1)*512)))
def read(k,role,mode):return np.asarray(Image.open(src/(k+'-'+role+'.jpg')).convert(mode).resize((496,496),Image.Resampling.LANCZOS))
def padded(arr):return Image.fromarray(np.pad(arr,((8,8),(8,8),(0,0)),mode='wrap'),'RGBA')
for i,k in enumerate(['cliff_side','rocky_terrain_02','sand_01','snow_02']):
 diffuse=read(k,'diffuse','RGB');normal=read(k,'normal','RGB');rough=read(k,'roughness','L');ao=read(k,'ao','L')
 col=np.dstack((diffuse,ao));packed=np.dstack((normal[:,:,0],rough,normal[:,:,1],np.full((496,496),255,dtype=np.uint8)))
 paste(16+i*2,padded(col));paste(17+i*2,padded(packed))
 slots.extend([{'tile':16+i*2,'asset':k,'encoding':'Diffuse RGB, ambient occlusion in alpha'},{'tile':17+i*2,'asset':k,'encoding':'Normal GL X/R,Y/B; roughness/G; opaque alpha'}])
target=out/'world-surfaces-cc0-v63.webp'
# Lossless atlas keeps every existing cell bit-identical, including road scans.
# WebP lossless with method=6 preserves the packed normal/roughness channels
# and the AO alpha values without ringing at the wrapping gutters.
atlas.save(target,format='WEBP',lossless=True,method=6)
im=Image.open(target).convert('RGBA')
for i in range(16):
 assert np.array_equal(np.asarray(im.crop(((i%6)*512,(i//6)*512,(i%6+1)*512,(i//6+1)*512))),np.asarray(orig.crop(((i%4)*512,(i//4)*512,(i%4+1)*512,(i//4+1)*512))))
(out/'world-surfaces-cc0-v63.json').write_text(json.dumps({'layout':'6x4,512px cell,496px content,8px periodic gutters','width':3072,'height':2048,'baseAtlas':'world-surfaces-v62.webp','sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'license':'CC0 https://polyhaven.com/license','newSlots':slots,'averages':averages,'sources':manifest},indent=2)+'\n')
sheet=Image.new('RGB',(1280,700),'#1d272f');draw=ImageDraw.Draw(sheet);draw.text((20,20),'POLY HAVEN / CC0 / actual downloaded 1K material scans',fill='white')
for i,k in enumerate(['cliff_side','rocky_terrain_02','sand_01','snow_02']):
  x=i*320+10;draw.text((x,55),k,fill='white')
  for j,role in enumerate(['diffuse','normal','roughness','ao']):
    pic=Image.open(src/(k+'-'+role+'.jpg')).convert('RGB').resize((148,290),Image.Resampling.LANCZOS);xx=x+(j%2)*150;yy=80+(j//2)*302;sheet.paste(pic,(xx,yy));draw.text((xx+4,yy+4),role,fill='white',stroke_width=1,stroke_fill='black')
sheet.save(root/'polyhaven-cc0-scan-proof.jpg',quality=92)
print(target,target.stat().st_size, 'original atlas verified byte-per-texel equal for 16 slots')

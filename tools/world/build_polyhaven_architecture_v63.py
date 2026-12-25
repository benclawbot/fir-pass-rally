#!/usr/bin/env python3
"""Extend the already shared WRC/world houseScan atlas: original six exact
cells + 3 masonry/plaster + 3 natural ground scans for appropriate stage
off-road terrain. No extra sampler and the stage-specific road scans remain.
"""
import argparse,hashlib,json,subprocess
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
p=argparse.ArgumentParser();p.add_argument('--wall-source',type=Path,required=True);p.add_argument('--terrain-source',type=Path,required=True);p.add_argument('--download',action='store_true');p.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[2]);a=p.parse_args()
out=a.root/'dist/assets/scenery';here=Path(__file__).resolve().parent
wallManifest=json.loads((here/'polyhaven-wall-v63-manifest.json').read_text())
terrainManifest=[x for x in json.loads((here/'polyhaven-v63-manifest.json').read_text()) if x['asset'] in ['cliff_side','sand_01','snow_02']]
for based,manifest in [(a.wall_source,wallManifest),(a.terrain_source,terrainManifest)]:
 based.mkdir(parents=True,exist_ok=True)
 for e in manifest:
  f=based/(e['asset']+'-'+e['role']+'.jpg')
  if not f.exists() and a.download:subprocess.run(['curl','-LfsS','--retry','2','--max-time','60',e['source'],'-o',str(f)],check=True)
  data=f.read_bytes();assert hashlib.md5(data).hexdigest()==e['md5'] and hashlib.sha256(data).hexdigest()==e['sha256']
base=Image.open(out/'architecture-detail-401ef568b4f063.webp').convert('RGBA');assert base.size==(1536,1024)
atlas=Image.new('RGBA',(1536,2048));atlas.paste(base,(0,0))
layout=[]
def load(d,k,role,mode):return np.asarray(Image.open(d/(k+'-'+role+'.jpg')).convert(mode).resize((480,480),Image.Resampling.LANCZOS))
for i,k in enumerate(['wall_bricks_plaster','plastered_stone_wall','old_stone_wall_03','cliff_side','sand_01','snow_02'],start=6):
 d=a.wall_source if i<9 else a.terrain_source
 rgb=load(d,k,'diffuse','RGB').astype(float)/255;normal=load(d,k,'normal','RGB');rough=load(d,k,'roughness','L');ao=load(d,k,'ao','L').astype(float)/255
 # Chromatic tint remains the authored stage/house color; actual diffuse
 # values retain local material contrast, modulation from AO, and mortar.
 photo=(rgb@np.array([.2126,.7152,.0722]))*(.70+.30*ao)
 lo,hi=np.quantile(photo,[.04,.96]);mid=np.median(photo)
 lum=np.clip(.5+(photo-mid)*.66/max(.06,hi-lo),.045,.955)
 packed=np.dstack((normal[:,:,0],np.round(lum*255).astype(np.uint8),normal[:,:,1],rough))
 tile=Image.fromarray(np.pad(packed,((16,16),(16,16),(0,0)),mode='wrap'),'RGBA');atlas.paste(tile,((i%3)*512,(i//3)*512))
 layout.append({'tile':i,'asset':k,'encoding':'R=normal GL X, G=normalized diffuse luminance × AO, B=normal GL Y, A=roughness','roughnessMean':float(rough.mean()/255)})
target=out/'architecture-detail-cc0-v63.webp';atlas.save(target,lossless=True,method=6)
decoded=Image.open(target).convert('RGBA');assert np.array_equal(np.asarray(decoded.crop((0,0,1536,1024))),np.asarray(base))
(out/'architecture-detail-cc0-v63.json').write_text(json.dumps({'layout':'3x4, 512 cell, 480 content, 16 wrap gutter','baseAtlas':'architecture-detail-401ef568b4f063.webp','sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'license':'CC0 https://polyhaven.com/license','newSlots':layout,'sources':wallManifest+terrainManifest},indent=2)+'\n')
sheet=Image.new('RGB',(1200,410),'#1b252d');draw=ImageDraw.Draw(sheet);draw.text((18,13),'POLY HAVEN / genuine CC0 scan input, 1K original files',fill='white')
for i,k in enumerate(['wall_bricks_plaster','plastered_stone_wall','old_stone_wall_03']):
 x=i*400+10;draw.text((x,40),k,fill='white')
 for j,role in enumerate(['diffuse','normal','roughness','ao']):
  im=Image.open(a.wall_source/(k+'-'+role+'.jpg')).convert('RGB').resize((188,163),Image.Resampling.LANCZOS);xx=x+(j%2)*195;yy=60+(j//2)*170;sheet.paste(im,(xx,yy));draw.text((xx+3,yy+2),role,fill='white',stroke_width=1,stroke_fill='black')
sheet.save(a.root/'polyhaven-wall-scan-proof.jpg',quality=93)
print(target,target.stat().st_size,'original six tiles decoded byte-exact')

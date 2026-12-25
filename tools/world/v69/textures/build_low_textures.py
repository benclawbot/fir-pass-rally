"""Offline Low-only texture tier; source assets are never modified."""
import argparse,hashlib,json
from pathlib import Path
from PIL import Image
import numpy as np
from scipy.ndimage import distance_transform_edt
P=argparse.ArgumentParser();P.add_argument('source',type=Path);P.add_argument('out',type=Path);A=P.parse_args()
A.out.mkdir(parents=True,exist_ok=True);D=A.out/'low-v69';D.mkdir(exist_ok=True)
# mode, maximum width target (0 = exact halve), atlas grid, alpha cutout thresholds.
# Albedo/packed channels use encoded-channel filtering to match original GL mip
# semantics. A packed scan's alpha is data, NOT transparency.
specs={
 'flock.webp':('data',1280,(1,1),[]),
 'forest-d76636a6ebdb21ad.webp':('cutout',1280,(8,7),[.32,.338]),
 'boughs-b541578563e352e7.webp':('cutout',1536,(4,4),[.31,.38]),
 'bark-c8bed663ed7c398c.webp':('data',512,(1,1),[]),
 'soil.jpg':('data',512,(1,1),[]),
 'fibre.jpg':('data',768,(1,1),[]),
 'leather.jpg':('data',768,(1,1),[]),
 'scenery/fans-add49c8d852fa6.webp':('cutout',576,(8,2),[.46]),
 'scenery/tufts-bb29308ff82cc119.webp':('cutout',640,(4,4),[.217]),
 'scenery/stone-6a65085fccd80e.webp':('data',512,(1,1),[]),
 'scenery/shingle-3f5f5cf461f030.webp':('data',512,(1,1),[]),
 'scenery/architecture-detail-cc0-v63.webp':('data',768,(3,4),[]),
 'scenery/architecture-detail-ground-v66.webp':('data',768,(3,5),[]),
 'scenery/aerial_grass_rock-dd6e57b77ce3d2.webp':('data',512,(1,1),[]),
 'scenery/leaves_forest_ground-93e26a4cdb258c.webp':('data',512,(1,1),[]),
 'scenery/dry_ground_rocks-93b2e436351d10.webp':('data',512,(1,1),[]),
 'scenery/snow_03-32f93f1a0835c1.webp':('data',512,(1,1),[]),
 'subaru22b-v52-paint-3ed993d370b199e3.webp':('paint',1024,(1,1),[.48]),
 'subaru22b-paint-0b433aa3d5c9898a.webp':('paint',1024,(1,1),[.48]),
 'subaru-paint-2d554dea599d3d8b.webp':('paint',1024,(1,1),[.48]),
 'a3-paint.webp':('data',1024,(1,1),[]),
 'gr-paint.webp':('data',1024,(1,1),[]),
 # i20 already 1024px; do not shrink.
}
# Explicit protected originals: road/grit/asphalt, stage roadScan maps, HDR
# encoded radiance & NPC integrity-checked atlas, all small image assets.
protected=['grit.jpg','asphalt.jpg','openworld/world-surfaces-cc0-v66.webp','openworld/world-skylight-five-v63.png','world-traffic/npc-optics-atlas-710ecc26b373.png','i20-paint.webp']
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def mipbytes(w,h):
 v=0
 while True:
  v+=4*w*h
  if w==h==1:return v
  w=max(1,w//2);h=max(1,h//2)
def cov(a,ts):return [float(np.mean(a>=round(t*255))) for t in ts]
def cutout(im,size,ts,scale=True):
 # Premultiplied-alpha footprint filter, then store straight alpha (upload's
 # premultiplyAlpha:none) and dilate RGB only at nearly transparent pixels.
 # No cross-tile samples. Coverage is calibrated per atlas cell in Low.
 orig=np.asarray(im.getchannel('A'));raw=np.array(im.convert('RGBa').resize(size,Image.Resampling.LANCZOS).convert('RGBA'))
 a=raw[:,:,3].astype('f4');targets=cov(orig,ts);fac=1.
 if scale and a.max()>0 and max(targets)>0:
  hist=np.bincount(a.astype('u1').ravel(),minlength=256);cdf=np.cumsum(hist[::-1])[::-1]/a.size
  # Find the bounded alpha multiplier minimizing worst silhouette-area error
  # at the actual main and depth shader thresholds. Deterministic scalar.
  def err(m):
   after=[cdf[min(255,max(0,int(np.ceil(round(t*255)/m-.5/m))))] for t in ts]
   return sum((x-y)**2 for x,y in zip(after,targets))+.000002*(m-1)**2
  fac=min(np.linspace(.65,1.85,121),key=err)
  raw[:,:,3]=np.clip(np.floor(a*fac+.5),0,255).astype('u1')
 transparent=raw[:,:,3]<3
 if transparent.any() and (~transparent).any():
  ix=distance_transform_edt(transparent,return_distances=False,return_indices=True)
  raw[transparent,:3]=raw[ix[0][transparent],ix[1][transparent],:3]
 after=cov(raw[:,:,3],ts)
 return Image.fromarray(raw),dict(before=targets,after=after,scale=round(float(fac),4))
def data_resize(im,size):
 return Image.merge(im.mode,tuple(c.resize(size,Image.Resampling.LANCZOS) for c in im.split()))
ledger=[]
for rel,(mode,width,grid,ts) in specs.items():
 src=A.source/rel;assert src.is_file(),src
 im=Image.open(src).convert('RGBA' if Image.open(src).mode=='RGBA' else 'RGB');w,h=im.size
 tw=width;th=h*tw//w;nx,ny=grid;assert w%nx==0 and h%ny==0 and tw%nx==0 and th%ny==0,(rel,grid,im.size,tw,th)
 out=Image.new(im.mode,(tw,th));stats=[]
 for y in range(ny):
  for x in range(nx):
   a,b=w//nx,h//ny;c,d=tw//nx,th//ny;tile=im.crop((x*a,y*b,(x+1)*a,(y+1)*b))
   if mode in ('cutout','paint') and tile.mode=='RGBA':
    small,cv=cutout(tile,(c,d),ts,scale=mode=='cutout');cv.update(cell=[x,y]);stats.append(cv)
   else:small=data_resize(tile,(c,d))
   out.paste(small,(x*c,y*d))
 # Lossless WebP protects packed data channels (roughness/AO/normals) and
 # straight alpha exactly; original WebP/JPG is the authorized source.
 temp=D/'tmp.webp';out.save(temp,format='WEBP',lossless=True,method=4,exact=True)
 digest=sha(temp);stem=Path(rel).stem[:45];path=f'low-v69/{stem}-{digest[:16]}.webp';dst=A.out/path;temp.replace(dst)
 reopened=np.asarray(Image.open(dst).convert(out.mode));assert np.array_equal(np.asarray(out),reopened)
 rec=dict(source=rel,sourceSHA256=sha(src),file=path,sha256=digest,sourceSize=[w,h],size=[tw,th],sourceBytes=src.stat().st_size,bytes=dst.stat().st_size,sourceMipBytes=mipbytes(w,h),mipBytes=mipbytes(tw,th),mode=mode,grid=grid,thresholds=ts,coverage=stats)
 ledger.append(rec);m=max([abs(b-a) for s in stats for a,b in zip(s['before'],s['after'])] or [0])
 print(rel,im.size,'->',out.size,'max alpha coverage error',round(m,4),flush=True)
manifest={'version':69,'selection':'Low only: GraphicsSettings.level()===0; originals retained for Medium/High/Ultra','protected':protected,'maps':ledger}
(A.out/'low-v69'/'texture-tier-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print('Generated',len(ledger),'assets',sum(x['bytes'] for x in ledger),'bytes')

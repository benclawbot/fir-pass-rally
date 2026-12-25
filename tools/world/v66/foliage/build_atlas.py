from PIL import Image,ImageEnhance
from pathlib import Path
import numpy as np, random, math, json,hashlib
from scipy.ndimage import distance_transform_edt
R=Path(__file__).resolve().parents[2];S=R/'source';A=R.parent/'rally-v65-release/dist/assets';O=R/'output';O.mkdir(exist_ok=True)
rng=random.Random(66107)
def source(name,kind=''):
 p=S/(name+'-'+(kind+'_' if kind else '')+'diff.jpg'); a=S/(name+'-'+(kind+'_' if kind else '')+'alpha.png')
 im=Image.open(p).convert('RGBA');im.putalpha(Image.open(a).convert('L').resize(im.size));return im
def crop(im,b):
 w,h=im.size;return im.crop(tuple(round(x*s) for x,s in zip(b,(w,h,w,h))))
def dilate(im):
 a=np.asarray(im).copy();mask=a[:,:,3]<3
 if mask.any():
  inds=distance_transform_edt(mask,return_distances=False,return_indices=True);a[mask,:3]=a[inds[0][mask],inds[1][mask],:3]
 return Image.fromarray(a)
def tint(im, gain=(1,1,1)):
 a=np.array(im); a[:,:,:3]=np.clip(a[:,:,:3]*np.array(gain),0,255);return Image.fromarray(a)
def paste(canvas,im,x,y,size,angle=0,gain=(1,1,1),stretch=1):
 im=im.resize((max(2,int(size*im.width/im.height*stretch)),max(2,int(size))),Image.Resampling.LANCZOS)
 im=tint(im,gain).rotate(angle,resample=Image.Resampling.BICUBIC,expand=True);canvas.alpha_composite(im,(int(x-im.width/2),int(y-im.height/2)))
fir=source('fir_sapling_medium','twigs')
pine=source('pine_sapling_medium','twig')
needles=[crop(fir,b).rotate(180) for b in [(0.304,.399,.646,.777),(.633,.451,.958,.831),(.651,.039,.939,.370),(.188,.045,.43,.312),(.492,.259,.632,.401)]]+[crop(pine,(.034,.043,.221,.443)).rotate(180),crop(pine,(.65,.341,.938,.519)).rotate(100)]
s3=source('shrub_03');s4=source('shrub_04');s2=source('shrub_02')
leaves=[crop(s3,b) for b in [(.03,.31,.312,.649),(.477,.603,.75,.944),(.052,.039,.265,.303),(.316,.12,.521,.375),(.049,.673,.243,.906),(.419,.378,.625,.593),(.279,.625,.434,.785)]]
lance=[crop(s4,b) for b in [(.235,.64,.329,.917),(.375,.699,.479,.928),(.432,.401,.536,.63),(.529,.076,.611,.385),(.13,.099,.225,.321),(.052,.721,.146,.942),(.551,.684,.637,.881),(.607,.386,.693,.583)]]
fern=source('fern_02');fronds=[crop(fern,b) for b in [(.312,.023,.457,.765),(.087,.11,.236,.95),(.713,.107,.838,.897),(.507,.025,.66,.501),(.511,.509,.63,.966)]]
grass=source('grass_medium_01');grasses=[crop(grass,b) for b in [(.19,.741,.546,.906),(.583,.755,.916,.865),(.238,.882,.502,1),(.575,.861,.791,1),(.024,.87,.203,1)]]
def tile(im,k,n=4): w=im.width//n;return im.crop((k%n*w,k//n*w,k%n*w+w,k//n*w+w))
def report(old,new):
 a=np.asarray(old)[:,:,3]>79;b=np.asarray(new)[:,:,3]>79
 return [round(a.mean(),3),round(b.mean(),3),round((a&b).sum()/(a|b).sum(),3)]
def stamp_in_mask(old,new,strict=True,edge=25):
 a=np.array(new);o=np.array(old); # preserve original coverage, retaining transparent needles between branches
 if strict:
  from scipy.ndimage import maximum_filter
  m=maximum_filter(o[:,:,3],size=edge)
  a[:,:,3]=np.minimum(a[:,:,3],m)
 # color/photo detail added over original photographed-style geometry
 out=old.copy();out.alpha_composite(Image.fromarray(a));return out
old=Image.open(next(A.glob('boughs-*.webp'))).convert('RGBA');atlas=Image.new('RGBA',old.size);stats=[]
for k in range(16):
 base=tile(old,k);n=base.width;overlay=Image.new('RGBA',base.size);a=np.asarray(base)[:,:,3]
 if k<4:
  # true CC0 branches and needles: layered twig silhouettes follow the card's existing branch envelope.
  for j in range(23):
   y=rng.uniform(.22,.83)*n;x=rng.uniform(.19,.80)*n
   if a[int(y),int(x)]<25:continue
   im=rng.choice(needles);ang=rng.uniform(-105,105);gain=(rng.uniform(.70,.96),rng.uniform(.82,1.08),rng.uniform(.68,.88))
   paste(overlay,im,x,y,rng.uniform(.23,.43)*n,ang,gain)
 elif k<12:
  for j in range(280):
   y=rng.uniform(.08,.94)*n;x=rng.uniform(.06,.94)*n
   if a[int(y),int(x)]<100:continue
   im=rng.choice(leaves if k in [4,5,8,10,11] else lance)
   shade=rng.uniform(.70,1.21)
   gain=(.87*shade,1.04*shade,.84*shade) if k<10 else (1.08*shade,.91*shade,.66*shade)
   paste(overlay,im,x,y,rng.uniform(.045,.115)*n,rng.uniform(-180,180),gain,rng.uniform(.75,1.15))
 elif k<14:
  for j in range(16):
   y=rng.uniform(.35,.75)*n;x=rng.uniform(.12,.88)*n
   if a[int(y),int(x)]<40:continue
   paste(overlay,rng.choice(fronds).rotate(180),x,y,rng.uniform(.21,.5)*n,rng.uniform(-105,105),(.77,1.02,.67) if k==12 else (1.10,.88,.62))
 else:
  for j in range(12):
   x=rng.uniform(.08,.92)*n;y=rng.uniform(.40,.70)*n
   paste(overlay,rng.choice(grasses).rotate(180),x,y,rng.uniform(.12,.30)*n,rng.uniform(-7,7),(.75,1.0,.73))
 new=stamp_in_mask(base,overlay)
 stats.append(report(base,new));atlas.paste(dilate(new),(k%4*n,k//4*n))
atlas.save(O/'boughs.webp',quality=90,method=5,exact=True)
# real photographed bark, subtle occlusion relief and calibrated mean luminance
bark=Image.open(S/'pine_sapling_medium-bark_diff.jpg').convert('RGB').resize((1024,1024),Image.Resampling.LANCZOS);a=np.asarray(bark).astype(float);ao=np.asarray(Image.open(S/'pine_sapling_medium-bark_ao.jpg').convert('L').resize((1024,1024)))/255
orig=np.asarray(Image.open(A/'bark.jpg').convert('RGB').resize((1024,1024))).astype(float);a*= (.86+.14*ao[:,:,None]); a*=np.clip(orig.mean((0,1))/a.mean((0,1)),.76,1.25)
Image.fromarray(np.uint8(np.clip(a,0,255))).save(O/'bark.webp',quality=91,method=5)
old=Image.open(next((A/'scenery').glob('tufts-*.webp'))).convert('RGBA');atlas=Image.new('RGBA',(1280,1280));ts=[]
for k in range(16):
 base=tile(old,k).resize((320,320),Image.Resampling.LANCZOS);n=320;a=np.asarray(base)[:,:,3];ov=Image.new('RGBA',base.size)
 for j in range(35):
  x=rng.uniform(.07,.93)*n;y=rng.uniform(.09,.91)*n
  if a[int(y),int(x)]<95:continue
  if k in (1,6):
   im=rng.choice(fronds);size=rng.uniform(.24,.55)*n;rot=rng.uniform(-55,55);gain=(.85,1.04,.72)
  elif k in (3,10,11,15):
   im=rng.choice(leaves+lance);size=rng.uniform(.09,.23)*n;rot=rng.uniform(-90,90);gain=(.92,1.08,.80)
  else:
   im=rng.choice(grasses);size=rng.uniform(.17,.36)*n;rot=rng.uniform(-20,20);gain=(.88,1.0,.73)
  paste(ov,im,x,y,size,rot,gain)
 new=stamp_in_mask(base,ov,edge=7);ts.append(report(base,new));atlas.paste(dilate(new),(k%4*n,k//4*n))
atlas.save(O/'tufts.webp',quality=90,method=5,exact=True)
(O/'coverage.json').write_text(json.dumps({'boughs':stats,'tufts':ts},indent=2))
print('boughs alpha before/after/IoU',stats,'tufts',ts)

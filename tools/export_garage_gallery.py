"""Regenerate gallery tiles from actual turntable RGBA captures.
Usage after trace/replay for every ID: python tools/export_garage_gallery.py /tmp/fir-v33-garage-proof
Only crop/scale and composite a neutral display background. Keep mesh/paint
hashes and the thumbnail name tied to their actual recorded inputs.
"""
import sys, json, re, hashlib
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import numpy as np
root=Path(__file__).resolve().parents[1];assets=root/'dist/assets';src=root/'dist/rally.js';source=src.read_text();captures=Path(sys.argv[1])
identity=json.loads(re.search(r'const garageIdentity=(\{[^\n]+\});',source)[1])
names={'works':'Subaru Impreza 22B STi','i20':'Hyundai i20 WRC','gr':'Toyota GR Yaris Rally1','a3':'Audi A3 Sportback · Pegasus 3 Concept'}
# Native frame's transparent pixels remain transparent in the tile. The car
# is centered using the opaque silhouette (not the floor's extended shadow).
for id in names:
 image=Image.open(captures/(id+'.png')).convert('RGBA')
 trace=json.loads((captures/(id+'.json')).read_text())
 assert trace['meshSha']==identity[id]['mesh'] and trace['paintSha']==identity[id]['paint']
 rect=image.getchannel('A').point(lambda a:255 if a>=248 else 0).getbbox();assert rect
 x0,y0,x1,y1=rect;cx=(x0+x1)/2;cy=(y0+y1)/2
 h=max((y1-y0)*1.16,(x1-x0)*1.15*288/600);w=h*600/288
 crop=image.crop((round(cx-w/2),round(cy-h/2),round(cx+w/2),round(cy+h/2))).resize((600,288),Image.Resampling.LANCZOS)
 old=assets/(id+'-view-v33.webp');crop.save(old,quality=93,method=6)
 digest=hashlib.sha256(old.read_bytes()).hexdigest();new=assets/(id+'-view-'+digest[:16]+'.webp');old.rename(new)
 identity[id]['thumb']=new.name;identity[id]['thumbSha']=digest
 print(id,new.name,new.stat().st_size)
source=re.sub(r'const garageIdentity=\{[^\n]+\};','const garageIdentity='+json.dumps(identity,separators=(',',':'))+';',source,count=1);src.write_text(source)
# An honest annotated contact sheet of the same generated renderer, not an
# imagined gameplay shot. The thumbnail itself is the native captured car.
w,h,margin,gap=1260,735,20,14
out=Image.new('RGB',(w,h),'#151c20');d=ImageDraw.Draw(out)
def font(size,bold=False):
 p=Path('/usr/share/fonts/truetype/dejavu')/('DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf')
 return ImageFont.truetype(str(p),size) if p.exists() else ImageFont.load_default(size=size)
d.text((24,15),'FIR PASS RALLY   /   FOUR CURRENT CARS',font=font(21,True),fill='#edf1f3')
d.text((w-24,22),'NATIVE STUDIO • EXACT RACE MESHES',font=font(12,True),fill='#f6d057',anchor='rt')
for i,(id,name) in enumerate(names.items()):
 x=margin+(i%2)*617;y=58+(i//2)*325
 d.rounded_rectangle((x,y,x+603,y+312),radius=12,fill='#242c30',outline='#354147',width=1)
 im=Image.open(assets/identity[id]['thumb']).convert('RGBA');im.thumbnail((600,278))
 # Exactly the authored #bay radial gradient, composited with the renderer's
 # transparent shadow/car pixels (CSS is not part of the native EGL buffer).
 iw,ih=im.size;yy,xx=np.mgrid[:ih,:iw]
 f=np.clip(np.sqrt(((xx+.5-.5*iw)/(.5*iw*np.sqrt(2)))**2+((yy+.5-.62*ih)/(.62*ih*np.sqrt(2)))**2),0,1)
 colors=np.stack([np.interp(f,[0,.61,1],[a,b,c]) for a,b,c in zip((66,74,78),(41,49,53),(27,34,38))],axis=-1).astype(np.uint8)
 frame=Image.fromarray(colors).convert('RGBA');frame.alpha_composite(im)
 out.paste(frame.convert('RGB'),(x+(603-im.width)//2,y+32))
 d.text((x+14,y+11),name,font=font(16,True),fill='#f1f5f7')
 d.text((x+590,y+12),identity[id]['mesh'][:10],font=font(11),fill='#aebcc2',anchor='rt')
d.text((20,h-16),'Actual native turntable captures on the authored studio background. Original geometry and liveries unchanged.',font=font(11),fill='#b3c0c7')
qa=root/'docs/v32-qa';qa.mkdir(parents=True,exist_ok=True);out.save(qa/'garage-fleet.jpg',quality=92,subsampling=0,optimize=True)
(qa/'garage-asset-ledger.json').write_text(json.dumps(identity,indent=2)+'\n')

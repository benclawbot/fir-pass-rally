"""Export maps from actual course arrays and screenshot cards from native renders.
Run from repo root with the path to a directory containing <stage>-normal-scene.png.
The photorealistic concept hero is reserved; use --gameplay-hero for a separate native-render banner.
"""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageOps
import gzip,json,math,struct,sys
from html import escape
ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/'dist/assets'
OUT=ROOT/'docs/stages'
OUT.mkdir(parents=True,exist_ok=True)
RENDER=Path(sys.argv[1])
manifest=[dict(id='fir-pass',name='Fir Pass',event='Original forest stage',country='Original',length=1850,surface='Wet tarmac',condition='Rain',marks=[],summary='The original wet forest run. Thread narrow switchbacks through dense woods.'),*json.loads((ASSETS/'stage-tour/manifest.json').read_text())]
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def font(n,b=False): return ImageFont.truetype(BOLD if b else FONT,n)
def course(stage):
 if not stage.get('pack'): return json.loads((ASSETS/'course.json').read_text())
 raw=gzip.decompress((ASSETS/'stage-tour'/stage['pack']).read_bytes());assert raw[:8]==b'FIRTOUR1'
 n=struct.unpack_from('<I',raw,8)[0];return json.loads(raw[20:20+n])['course']
def map_image(stage,number):
 c=course(stage);r=c['road'][50:50+c['length']+1];assert len(r)==c['length']+1
 xs=[q[0] for q in r];ys=[q[1] for q in r];zs=[q[2] for q in r]
 W,H=1000,590;img=Image.new('RGB',(W,H),'#10191d');d=ImageDraw.Draw(img)
 gold='#f3c962';muted='#a8b8bb';ink='#f6f7f4'
 d.text((28,18),f'SS {number:02}   /   {stage["event"].upper()}',font=font(15,True),fill=gold)
 d.text((28,42),stage['name'],font=font(35,True),fill=ink)
 d.text((28,88),f'{c["length"]/1000:.2f} km  •  {stage["surface"]}  •  {stage["condition"]}',font=font(18),fill=muted)
 # World local coordinates stay to scale; coordinates are not geographic latitude/longitude.
 xmin,xmax=min(xs),max(xs);ymin,ymax=min(ys),max(ys);dx=max(xmax-xmin,1);dy=max(ymax-ymin,1);sc=min(750/dx,320/dy)
 cx,cy=(xmin+xmax)/2,(ymin+ymax)/2
 def xy(q):return (500+(q[0]-cx)*sc,294-(q[1]-cy)*sc)
 for x in range(25,W-15,25):d.line((x,122,x,464),fill='#202c31',width=1)
 for y in range(122,465,25):d.line((25,y,W-25,y),fill='#202c31',width=1)
 pts=[xy(q) for q in r]
 d.line(pts,fill='#0a1013',width=13,joint='curve');d.line(pts,fill=gold,width=5,joint='curve')
 for j,(label,col) in [(0,('START','#7cefaf')),(-1,('FINISH','#ff7b6c'))]:
  x,y=pts[j];d.ellipse((x-8,y-8,x+8,y+8),fill=col,outline=ink,width=2)
  dx=-1 if x>700 else 1;tx=x+12 if dx==1 else x-12-d.textlength(label,font=font(13,True));d.text((tx,y-23 if y>150 else y+10),label,font=font(13,True),fill=col,stroke_width=2,stroke_fill='#10191d')
 for n,(meters,name) in enumerate(stage['marks'],1):
  x,y=pts[max(0,min(len(pts)-1,int(meters)))];d.ellipse((x-9,y-9,x+9,y+9),fill='#18272e',outline=ink,width=2);d.text((x,y),str(n),font=font(11,True),fill=ink,anchor='mm')
 # True horizontal scale and local elevation profile.
 bar=100 if sc*250>260 else 250;bl=bar*sc
 d.line((40,447,40+bl,447),fill=ink,width=3);d.line((40,441,40,453),fill=ink,width=2);d.line((40+bl,441,40+bl,453),fill=ink,width=2);d.text((40,425),f'{bar} m',font=font(12),fill=muted)
 d.text((30,475),'ELEVATION PROFILE',font=font(12,True),fill=gold)
 lo,hi=min(zs),max(zs);span=max(hi-lo,1);profile=[(30+940*i/(len(zs)-1),549-52*(z-lo)/span) for i,z in enumerate(zs)]
 d.polygon([profile[0],*profile,(970,550),(30,550)],fill='#243c3d');d.line(profile,fill='#7dd1b4',width=2)
 d.text((30,559),f'{lo:.0f} to {hi:.0f} m (local game elevation)',font=font(12),fill=muted)
 d.text((970,559),'IN-GAME ROUTE • NOT A REAL-WORLD NAVIGATION MAP',font=font(12),fill=muted,anchor='ra')
 img.save(OUT/f'{stage["id"]}-map.png')
for i,st in enumerate(manifest,1):
 im=Image.open(RENDER/f'{st["id"]}-normal-scene.png').convert('RGB');assert im.width>=800 and im.height>=300
 im.save(OUT/f'{st["id"]}-screenshot.jpg',quality=94,subsampling=0)
 if "--screenshots-only" not in sys.argv[2:]: map_image(st,i)
# Optional authentic engine-render hero; never replace the concept hero.
if "--gameplay-hero" in sys.argv[2:]:
 im=Image.open(OUT/'fir-pass-screenshot.jpg').convert('RGB');hero=ImageOps.fit(im,(1500,540));d=ImageDraw.Draw(hero)
 for y in range(540):
  if y>260:
   alpha=(y-260)/280*.82
   d.line((0,y,1500,y),fill=None) if False else None
 overlay=Image.new('RGBA',hero.size);od=ImageDraw.Draw(overlay)
 for y in range(540):od.line((0,y,1500,y),fill=(6,12,14,int(max(0,(y-150)/390)*230)))
 hero=Image.alpha_composite(hero.convert('RGBA'),overlay);d=ImageDraw.Draw(hero)
 d.text((50,325),'FIR PASS RALLY',font=font(74,True),fill='#ffffff');d.text((55,417),'WORLD TOUR  /  GAMEPLAY',font=font(25,True),fill='#f3c962')
 d.text((55,463),'8 stages • 6-speed sprint gearbox • 200 km/h limit',font=font(23),fill='#edf3ef')
 hero.convert('RGB').save(ROOT/'docs/v32-qa/gameplay-hero.jpg',quality=92)

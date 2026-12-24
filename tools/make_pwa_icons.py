"""Draw the original Fir Pass app badge (no photos, third-party logos or fonts)."""
from pathlib import Path
from PIL import Image, ImageDraw
root=Path(__file__).resolve().parents[1]/'dist'
dst=root/'icons';dst.mkdir(exist_ok=True)
SS=3
def draw(size,mask=False):
 n=size*SS
 im=Image.new('RGB',(n,n),'#131f24');d=ImageDraw.Draw(im)
 # A small amount of grain-free gradient models the app's charcoal dashboard.
 for y in range(n):
  q=y/n;d.line((0,y,n,y),fill=(int(15+12*(1-q)),int(24+12*(1-q)),int(28+13*(1-q))))
 def xy(points):
  scale=.83 if mask else 1
  return [(round((256+(x-256)*scale)*n/512),round((256+(y-256)*scale)*n/512)) for x,y in points]
 def poly(points,c):d.polygon(xy(points),fill=c)
 def line(points,c,w):d.line(xy(points),fill=c,width=round(w*n/512),joint='curve')
 # Centered art lies in a 0.4r safe circle for adaptive launcher masks.
 poly([(106,263),(195,142),(247,208),(285,155),(406,285)],'#3d6462')
 poly([(119,264),(195,142),(233,189),(211,180),(191,219),(183,193),(160,229)],'#dce8e1')
 poly([(268,195),(285,155),(331,219),(303,201),(289,221)],'#e8e8d4')
 poly([(85,309),(117,259),(165,240),(191,265),(220,250),(254,266),(303,237),(348,261),(392,239),(429,309),(429,352),(83,352)],'#284c3d')
 def tree(x,y,k):
  poly([(x,y),(x-21*k,y+37*k),(x-14*k,y+37*k),(x-29*k,y+60*k),(x-5*k,y+60*k),(x-5*k,y+68*k),(x+5*k,y+68*k),(x+5*k,y+60*k),(x+29*k,y+60*k),(x+14*k,y+37*k),(x+21*k,y+37*k)],'#162f2c')
 for args in [(137,244,.9),(168,227,.98),(365,224,.99),(393,255,.67)]:tree(*args)
 poly([(104,340),(174,290),(312,285),(367,312),(320,345),(220,366),(206,400),(112,400),(151,353)],'#c1aa6a')
 poly([(116,340),(178,298),(308,293),(350,312),(312,337),(209,358),(190,397),(130,397),(166,348)],'#374248')
 # Original three diagonal gold rally stripes, deliberately high contrast.
 for x in [155,219,283]:
  poly([(x,290),(x+38,290),(x-18,393),(x-56,393)],'#ffd255')
  poly([(x,290),(x+38,290),(x+31,304),(x-7,304)],'#fff1a2')
 if not mask:
  # Standard square icons get a restrained rim outside the adaptive safe zone.
  r=round(24*n/512);d.rounded_rectangle((r,r,n-r,n-r),radius=round(65*n/512),outline='#385150',width=max(1,round(4*n/512)))
 return im.resize((size,size),Image.Resampling.LANCZOS)
for style,mask in [('icon',False),('maskable',True)]:
 for s in (192,512):draw(s,mask).save(dst/f'{style}-{s}.png',optimize=True)
draw(180).save(dst/'apple-touch.png',optimize=True)
draw(64).save(dst/'favicon.png',optimize=True)
draw(64).save(root/'favicon.ico',sizes=[(16,16),(32,32),(48,48),(64,64)])

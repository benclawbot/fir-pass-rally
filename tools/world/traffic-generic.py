"""Original generic utility vehicles: no supplied unlicensed model is used."""
import math,gzip,struct,json,hashlib
from pathlib import Path
out=Path('dist/assets/world-traffic');out.mkdir(exist_ok=True,parents=True)
def cross(a,b):return(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def subt(a,b):return tuple(x-y for x,y in zip(a,b))
def norm(v):
 l=math.sqrt(sum(x*x for x in v));return tuple(x/max(l,1e-9) for x in v)
def create(kind):
 verts=[];opaque=[];glass=[];keys={}
 def tri(a,b,c,rgb,part,joint=0):
  n=norm(cross(subt(b,a),subt(c,a)))
  if not any(n):return
  dest=glass if part==2 else opaque
  for p in (a,b,c):
   k=struct.pack('<3f4h4B',*p,*[round(x*32767) for x in n],30000,*rgb,part+32*joint)
   if k not in keys:keys[k]=len(verts);verts.append(k)
   dest.append(keys[k])
 def quad(a,b,c,d,col,part=1,j=0):
  tri(a,b,c,col,part,j);tri(a,c,d,col,part,j)
 def box(x,y,z,w,l,h,col,tag=1):
  a,b=x-w/2,x+w/2;c,d=y-l/2,y+l/2;e,f=z,z+h
  p=[(a,c,e),(b,c,e),(b,d,e),(a,d,e),(a,c,f),(b,c,f),(b,d,f),(a,d,f)]
  for ix in ((0,1,2,3),(4,7,6,5),(0,4,5,1),(3,2,6,7),(0,3,7,4),(1,5,6,2)):quad(*(p[i] for i in ix),col,tag)
 def shell(rows,col,part=0):
  # beveled longitudinal body rings with an angled shoulder and rounded corners
  rings=[]
  for y,w,low,high in rows:
   rings.append([(-w*.84,y,low),(w*.84,y,low),(w,y,low+(high-low)*.28),(w*.98,y,high-(high-low)*.12),(w*.78,y,high),(-w*.78,y,high),(-w*.98,y,high-(high-low)*.12),(-w,y,low+(high-low)*.28)])
  for a,b in zip(rings,rings[1:]):
   for i in range(8):quad(a[i],a[(i+1)%8],b[(i+1)%8],b[i],col,part)
  for ring in (rings[0],rings[-1]):
   for i in range(1,7):tri(ring[0],ring[i],ring[i+1],col,part)
 def wheel(x,y,r,w,j):
  seg=28; tire=(28,30,31);rim=(135,139,144)
  for i in range(seg):
   t=i*math.tau/seg;u=(i+1)*math.tau/seg
   def pt(dx,rr,ang):return(x+dx,y+math.cos(ang)*rr,r+math.sin(ang)*rr)
   a,b,c,d=pt(-w/2,r,t),pt(w/2,r,t),pt(w/2,r,u),pt(-w/2,r,u)
   quad(a,b,c,d,tire,4,j)
   for dx in (-w/2,w/2):
    quad(pt(dx,r,t),pt(dx,r*.61,t),pt(dx,r*.61,u),pt(dx,r,u),tire,4,j)
    tri(pt(dx,0,0),pt(dx,r*.61,t),pt(dx,r*.61,u),rim,3,j)
  for i in range(5):
   ang=i*math.tau/5;aa=ang+.13
   dx=math.copysign(w/2+.001,x)
   quad(pt(dx,r*.14,ang),pt(dx,r*.51,ang),pt(dx,r*.51,aa),pt(dx,r*.14,aa),(73,78,83),3,j)
 def lamps(y,w,z,back=False):
  for x in (-w*.66,w*.66):
   box(x,y,z,w*.24,.045,.13,(198,15,17) if back else (225,235,241),9 if back else 8)
  box(0,y,.26,w*.29,.02,.09,(195,199,194),1)
 if kind=='bus':
  length,width,height,track,half,r=11.4,2.48,3.30,1.02,3.25,.48
  shell([(-5.7,.95,.48,2.83),(-5.55,1.21,.42,3.16),(5.28,1.21,.42,3.16),(5.7,1.03,.52,2.94)],(204,200,167))
  for side in [-1,1]:
   for y in [-4.45,-2.95,-1.45,.05,1.55,3.05,4.55]:
    box(side*1.214,y,1.63,.036,1.32,1.03,(40,58,70),2)
   box(side*1.23,0,.65,.034,10.4,.28,(24,93,116))
  for y in [-5.55,5.60]:box(0,y,1.60,1.91,.045,1.19,(38,59,70),2)
  box(0,5.69,.86,.97,.035,.48,(35,41,44))
  lamps(-5.7,1.19,.72,True);lamps(5.7,1.19,.81)
 else:
  sport=kind=='sport'
  length,width,height,track,half,r=(4.35,1.92,1.18,.77,1.25,.34) if sport else (4.12,1.73,1.48,.72,1.27,.32)
  col=(35,110,172) if sport else (194,195,188)
  shell([(-length/2,width*.39,.30,.58),(-length/2+.20,width*.49,.22,.80),(-length*.28,width*.5,.24,.89),(length*.27,width*.49,.24,.85),(length/2-.16,width*.46,.25,.70),(length/2,width*.34,.31,.53)],col)
  # A glass-house with sloped windscreens and pillar silhouettes.
  top=height; rear=-.78 if sport else -1.48; front=.62
  shell([(rear-.28,width*.40,.82,.89),(rear,width*.36,.87,top-.08),(front,width*.32,.87,top),(front+.66,width*.38,.83,.88)],(28,43,52),2)
  shell([(rear,width*.35,top-.08,top-.035),(rear+.13,width*.35,top-.06,top),(front,width*.32,top-.02,top),(front+.07,width*.31,top-.045,top-.02)],col)
  for side in [-1,1]:
   box(side*width*.49,-.10,.68,.055,.15,.09,(42,45,47));box(side*width*.53,.68,.89,.16,.18,.11,col)
  lamps(-length/2,width*.48,.56,True);lamps(length/2,width*.44,.47)
  box(0,length/2+.005,.29,width*.65,.018,.15,(30,35,38))
 for j,(x,y) in enumerate([(-track,-half),(track,-half),(-track,half),(track,half)],1):wheel(x,y,r,.24 if kind!='bus' else .31,j)
 data=struct.pack('<8s4I',b'FIRCAR01',len(verts),len(opaque)+len(glass),len(opaque),24)+b''.join(verts)+struct.pack('<%dI'%(len(opaque)+len(glass)),*opaque,*glass)
 payload=gzip.compress(data,compresslevel=9,mtime=0);sha=hashlib.sha256(payload).hexdigest();name=kind+'-'+sha[:12]+'.bin.gz';(out/name).write_bytes(payload)
 meta=dict(id=kind,file='world-traffic/'+name,sha256=sha,vertices=len(verts),triangles=(len(opaque)+len(glass))//3,track=track,half=half,radius=r,length=length,width=width,height=height,original=True)
 (out/(kind+'.json')).write_text(json.dumps(meta,indent=2));print(meta)
for k in ['bus','sport','hatch']:create(k)

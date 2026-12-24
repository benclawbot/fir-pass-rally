"""V34 per-car cockpit addenda. Source topology is selected from the exact shipped GLB-derived mesh.
The original FIRCOCK6 remains immutable: each compressed addendum owns its indices (never stale base offsets).
Authoring geometry is original, competition-inspired and shadeable with the existing phototexture materials.
Python + numpy, scipy, Pillow. Run from any path.
"""
from pathlib import Path
import gzip,hashlib,json,struct,math
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from PIL import Image
ROOT=Path(__file__).resolve().parents[2];A=ROOT/'dist/assets';
FILES={'i20':'i20-2db412106d90.bin.gz','gr':'gr-9d1c7f9d772a.bin.gz','a3':'a3-158bed89f3da.bin.gz'}
# Source component IDs deterministic under the welded coordinate + material sort.
SELECT={
'i20':{'bucket':[73,138],'cage':[65,165,55,163,89,186,66],'instrument':[106],'hub':[95]},
'gr':{'door':[44,535]},
'a3':{'dashboard':[180],'door':[55,701]}}
# Source component counts used as an audit guard, not guessed anew after a model update.
EXPECT={'i20':{73:158,138:158,65:70,165:70,55:20,163:20,89:20,186:12,66:12,106:31,95:112},'gr':{44:1225,535:1225},'a3':{180:2397,55:5310,701:5310}}
class Mesh:
 def __init__(self):self.v=[];self.groups=[[],[]];self.provenance=[]
 def emit(self,p,n,col,tag,faces=None,uv=None,group=0,ao=.73):
  p=np.asarray(p,dtype='f4').reshape(-1,3);n=np.asarray(n,dtype='f4').reshape(-1,3);n/=np.maximum(1e-6,np.linalg.norm(n,axis=1)[:,None]);N=len(p);a=np.zeros((N,16),'<f4');a[:,:3]=p;a[:,3:6]=n
  if uv is None:uv=p[:,[0,2]]*1.8+p[:,1:2]*[.83,.41]
  a[:,6:8]=uv;a[:,8:11]=col;a[:,11]=tag;a[:,14]=ao;a[:,15]=.86
  k=sum(len(x) for x in self.v);self.v.append(a);self.groups[group].append(np.asarray(np.arange(N) if faces is None else faces,dtype='<u4').reshape(-1)+k)
 def quad(self,p,c,tag=12,group=0,ao=.85):
  p=np.asarray(p,dtype='f4');n=np.cross(p[1]-p[0],p[2]-p[0]);self.emit(p,np.tile(n,(4,1)),c,tag,[0,1,2,0,2,3],group=group,ao=ao)
 def box(self,p,size,c,tag=12,group=0,bevel=.006):
  # Rounded rectangle with physical bevels, rather than one flat quad. Y is depth.
  x,y,z=p;w,d,h=np.array(size)/2;r=min(bevel,w*.45,h*.45);ring=[]
  for sx,sz,start in [(1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)]:
   for theta in np.linspace(start,start+90,5):a=math.radians(theta);ring.append((sx*(w-r)+r*math.cos(a),sz*(h-r)+r*math.sin(a)))
  # Straight bevel band on both front/back; all surfaces closed.
  for k,(Y,scale) in enumerate([(y-d,.96),(y-d+min(r,d*.4),1),(y+d-min(r,d*.4),1),(y+d,.96)]):
   if k==0:prev=[(x+u*scale,Y,z+v*scale) for u,v in ring];first=prev;continue
   q=[(x+u*scale,Y,z+v*scale) for u,v in ring]
   for i in range(len(q)):j=(i+1)%len(q);self.quad([prev[i],prev[j],q[j],q[i]],c,tag,group)
   prev=q
  for q,side in [(first,-1),(prev,1)]:
   n=np.tile([0,side,0],(len(q)+1,1));verts=[(x,q[0][1],z)]+q;faces=[]
   for i in range(len(q)):faces.extend([0,1+i,1+(i+1)%len(q)])
   self.emit(verts,n,c,tag,faces,group=group,ao=.94)
 def tube(self,a,b,r,c,tag=11,group=0,n=20,cap=True):
  a,b=np.asarray(a,dtype='f4'),np.asarray(b,dtype='f4');d=b-a;d/=np.linalg.norm(d);e=np.cross(d,[0,0,1] if abs(d[2])<.91 else [1,0,0]);e/=np.linalg.norm(e);f=np.cross(d,e);phi=np.arange(n)*2*np.pi/n;nr=np.cos(phi)[:,None]*e+np.sin(phi)[:,None]*f;p=np.concatenate([a+r*nr,b+r*nr]);faces=[]
  for i in range(n):j=(i+1)%n;faces.extend([i,j,n+j,i,n+j,n+i])
  self.emit(p,np.tile(nr,(2,1)),c,tag,faces,group=group,ao=.84)
  if cap:
   for q,nn in [(a,-d),(b,d)]:
    verts=np.vstack([q,q+r*nr]);faces=[]
    for i in range(n):faces.extend([0,i+1,(i+1)%n+1])
    self.emit(verts,np.tile(nn,(n+1,1)),c,tag,faces,group=group,ao=.93)
 def screw(self,x,y,z,r=.005,group=0):
  self.tube((x,y+.002,z),(x,y-.004,z),r,[.45,.47,.48],11,group,12)
  self.box((x,y-.0045,z),(r*1.0,.001,r*.19),[.06,.065,.07],12,group,bevel=.0002)
 def button(self,x,y,z,c,group=0,r=.011):
  self.tube((x,y+.006,z),(x,y-.006,z),r*1.25,[.055,.06,.065],12,group,16)
  self.tube((x,y-.004,z),(x,y-.013,z),r,c,1,group,20)
 def vent(self,x,y,z,w,h,round_=False):
  if round_:
   out=.5*min(w,h);self.tube((x,y+.006,z),(x,y-.006,z),out,[.065,.07,.074],12,n=36)
   self.tube((x,y-.005,z),(x,y-.010,z),out*.90,[.31,.33,.34],11,n=36)
   self.tube((x,y-.0105,z),(x,y-.012,z),out*.80,[.027,.029,.032],12,n=36)
   for b in np.linspace(-.6,.6,5):
    dx=out*.73*math.sqrt(1-b*b);self.box((x,y-.018,z+b*out*.9),(dx*2,.007,.005),[.13,.14,.15],12,bevel=.001)
  else:
   self.box((x,y,z),(w,.016,h),[.07,.076,.081],12,bevel=.013)
   self.box((x,y-.011,z),(w-.017,.008,h-.018),[.023,.025,.028],12,bevel=.008)
   for t in np.linspace(-h*.29,h*.29,4):self.box((x,y-.018,z+t),(w-.023,.010,.006),[.145,.15,.158],12,bevel=.0017)
 def append_source(self,data,which,component,role,target,tag=15,group=0,clip=None):
  p,n,mat,col,uv,ix,comp,atlas=data; t=ix[comp==component]; assert len(t)==EXPECT[which][component],(which,component,len(t))
  if clip is not None:t=t[clip(p[t])]
  if len(t)==0:return
  ids,faces=np.unique(t,return_inverse=True);xyz=p[ids];nn=n[ids];rgb=col[ids].copy(); tex=uv[ids];mask=mat[ids]==17
  if mask.any():
   ih,iw=atlas.shape[:2];u=(tex[:,0]%1*(iw-1)).round().astype('i');v=((1-tex[:,1]%1)*(ih-1)).round().astype('i');rgb[mask]=atlas[v[mask],u[mask],:3]
  # Preserve source topology/vertex data and choose a documented fit to the shared rig dimensions.
  lo,hi=xyz.min(0),xyz.max(0);a,b=np.asarray(target);scale=(b-a)/np.maximum(1e-5,hi-lo);xyz=(xyz-lo)*scale+a;nn=nn/scale;nn/=np.maximum(1e-6,np.linalg.norm(nn,axis=1,keepdims=True))
  # Lift crushed source vertex colours for matte interior photosurface; original hue remains.
  rgb=np.clip(rgb*1.7+.025,.055,.8);fitted_uv=xyz[:,[0,2]]*2.1+xyz[:,1:2]*[.83,.41]
  self.emit(xyz,nn,rgb,tag,faces,uv=fitted_uv,group=group,ao=.84)
  self.provenance.append(dict(component=component,role=role,sourceTriangles=EXPECT[which][component],usedTriangles=len(t),sourceBounds=[lo.round(4).tolist(),hi.round(4).tolist()],fittedBounds=[a.tolist(),b.tolist()],material='original vertex/livery colour + real cockpit fibre/grit/albedo material',group=group))
 def write(self,car):
  v=np.concatenate(self.v).astype('<f4');counts=[sum(len(i) for i in g) for g in self.groups];i=np.concatenate([i for g in self.groups for i in g]).astype('<u4');assert sum(counts)==len(i) and (i<len(v)).all();raw=struct.pack('<8s4I',b'FIRCAV34',1,len(v),*counts)+v.tobytes()+i.tobytes();compressed=gzip.compress(raw,6,mtime=0);sha=hashlib.sha256(compressed).hexdigest();name=f'cabin-variant-{car}-{sha[:16]}.bin.gz';(A/name).write_bytes(compressed);return dict(file=name,sha256=sha,vertices=len(v),triangles=len(i)//3,bytes=len(compressed),components=self.provenance)
def source(car):
 r=gzip.decompress((A/FILES[car]).read_bytes());n,ni,solid,s=struct.unpack_from('<IIII',r,8);p=np.ndarray((n,3),'<f4',r,24,strides=(s,4));norm=np.ndarray((n,3),'<i2',r,36,strides=(s,2)).astype('f4')/32767;mat=np.ndarray(n,np.uint8,r,47,strides=(s,));col=np.ndarray((n,3),'u1',r,44,strides=(s,1)).astype('f4')/255;uv=np.ndarray((n,2),'<f4',r,48,strides=(s,4));ix=np.frombuffer(r,'<u4',ni,24+n*s).reshape(-1,3);key=np.c_[np.rint(p*33000).astype('i4'),mat.astype('i4')];_,remap=np.unique(key,axis=0,return_inverse=True);tri=remap[ix];rows=np.r_[tri[:,0],tri[:,1],tri[:,2]];cols=np.r_[tri[:,1],tri[:,2],tri[:,0]];ad=coo_matrix((np.ones(len(rows),dtype='u1'),(rows,cols)),shape=(remap.max()+1,remap.max()+1));_,cc=connected_components(ad,directed=False);comp=cc[tri[:,0]];atlas=np.asarray(Image.open(A/(car+'-paint.webp')).convert('RGB'),dtype='f4')/255;return p,norm,mat,col,uv,ix,comp,atlas
# Tag 15: textured matte composite/skin, tag 16: painted steel, tag 17: woven carbon laminate.
# Tag 5 is tiny luminous/albedo instrument legends; tag 6 is original live telemetry surface.
carbon=[.125,.135,.145];metal=[.49,.50,.53];plastic=[.125,.135,.145];red=[.69,.08,.055];blue=[.025,.25,.47];light=[.78,.81,.85];dark=[.085,.09,.10]
# Authored high-detail control panels are positioned nearer than legacy dash fascia to avoid z-fighting;
# all hardware is physically modeled and the original driver's screen remains in sight.
GLYPHS={"A":["010","101","111","101","101"],"C":["011","100","100","100","011"],"E":["111","100","110","100","111"],"F":["111","100","110","100","100"],"I":["111","010","010","010","111"],"L":["100","100","100","100","111"],"M":["101","111","111","101","101"],"N":["101","111","111","111","101"],"O":["111","101","101","101","111"],"P":["110","101","110","100","100"],"R":["110","101","110","101","101"],"S":["011","100","010","001","110"],"T":["111","010","010","010","010"],"U":["101","101","101","101","111"],"W":["101","101","111","111","101"],"Y":["101","101","010","010","010"],"1":["010","110","010","010","111"],"2":["110","001","010","100","111"]}
def legend(m,txt,x,y,z,size=.0013,col=(.58,.63,.67)):
 for i,c in enumerate(txt):
  for j,row in enumerate(GLYPHS.get(c,[])):
   for k,b in enumerate(row):
    if b!="1":continue
    a=x+(i*4+k-len(txt)*2)*size;f=z+(2-j)*size;r=size*.46
    m.quad([(a-r,y,f-r),(a+r,y,f-r),(a+r,y,f+r),(a-r,y,f+r)],col,5,ao=.98)
def console(m,x,y,z,w,h,style):
 m.box((x,y,z),(w,.032,h),[.09,.106,.12],17,bevel=.013)
 for dx in [-w*.42,w*.42]:
  for dz in [-h*.41,h*.41]:m.screw(x+dx,y-.022,z+dz,.0045)
 colors={'i20':[blue,light,[.92,.57,.08],red],'gr':[red,light,blue,[.15,.62,.16]],'a3':[light,red,[.26,.47,.70],[.84,.64,.18]]}[style]
 for i,c in enumerate(colors):
  xx=x+w*(i/4-.375);m.button(xx,y-.028,z+h*.22,c,r=.0095);legend(m,["MAP","PUMP","FAN","FIRE"][i],xx,y-.019,z+h*.37)
 legend(m,{"i20":"WRC PANEL","gr":"RALLY1 PANEL","a3":"A3 CONTROL"}[style],x,y-.019,z-h*.37,size=.0015,col=(.66,.68,.70))
 for i in range(3):
  xx=x+w*(i/3-.333);zz=z-h*.16;m.tube((xx,y-.023,zz),(xx,y-.039,zz),.0095,metal,11,n=16);m.tube((xx,y-.039,zz),(xx,y-.049,zz+.008),.0035,[.70,.72,.74],11,n=10)
# Vertical handbrake and sequential console levers are visual-only; controls remain the trusted pad rig.
def tall_lever(m,x,y,z,color):
 m.box((x,y,z),(.107,.086,.035),carbon,17,bevel=.008);m.tube((x,y,z+.02),(x,y-.017,z+.205),.0105,metal,11,n=20);m.tube((x-.031,y-.020,z+.205),(x+.031,y-.020,z+.205),.014,color,15,n=20)
M={}
for car in FILES:
 m=Mesh();d=source(car)
 if car=='i20':
  # Actual first-generation low-poly cage members and passenger/driver seat shells.
  for comp,target in [(138,([.04,-.57,-.99],[.59,-.07,-.025])),(73,([-.88,-.22,-.99],[-.27,.48,.105]))]:
   # Restrict driver's seat back shell to the aft side; no geometry in front of arms.
   m.append_source(d,car,comp,'genuine bucket seat',target,15,clip=(lambda tri:tri.mean(1)[:,1]<.12) if comp==73 else None)
  for comp,target in [(65,([-1.045,-.29,-1.01],[-.945,.97,.34])),(165,([.665,-.29,-1.01],[.768,.97,.34])),(55,([-1.05,-.38,-1.0],[-.91,-.20,.34])),(163,([.66,-.38,-1.0],[.78,-.20,.34])),(89,([-.78,-.15,.33],[.58,-.08,.39])),(186,([.68,.03,-.43],[.72,.81,-.33])),(66,([-.93,.03,-.43],[-.89,.81,-.33]))]:m.append_source(d,car,comp,'genuine cage member',target,16)
  m.append_source(d,car,106,'genuine instrument binnacle',([-.655,1.229,-.344],[-.448,1.310,-.219]),15)
  # Actual source wheel spoke centre, only clear of original suede grip surface.
  m.append_source(d,car,95,'genuine steering-spoke centre',([-.638,.980,-.392],[-.400,1.016,-.237]),12,group=1,clip=lambda t:(np.linalg.norm((t[:,:,[0,2]]-[-.335,.822]),axis=2).max(1)<.151))
  m.vent(.31,1.048,-.423,.235,.083);m.vent(.56,1.113,-.418,.127,.067)
  console(m,-.075,.936,-.585,.235,.147,'i20');tall_lever(m,.072,.77,-.725,blue)
  # blue/neutral anodised rim marker and round buttons are appended near but not over hands.
  for x,c in [(-.595,blue),(-.444,red)]:m.button(x,.949,-.316,c,1,.0075)
 elif car=='gr':
  # Genuine textured inner door/frame trim; no source dash or wheel is contained in the GLB-derived model.
  m.append_source(d,car,44,'genuine source door trim',([-1.041,-.26,-.945],[-.888,1.10,-.31]),15)
  m.append_source(d,car,535,'genuine source door trim',([.615,-.26,-.945],[.769,1.10,-.31]),15)
  # The Rally1 cockpit concept: exposed carbon, discreet safety cage and modular controls.
  m.box((.19,1.11,-.398),(.73,.04,.068),carbon,17,bevel=.014)
  m.vent(.28,1.047,-.402,.175,.077,True);m.vent(.535,1.11,-.402,.152,.077,True)
  console(m,-.035,.926,-.59,.29,.162,'gr');tall_lever(m,.107,.735,-.724,red)
  for side in [-1,1]:
   x=-.88 if side<0 else .613; m.tube((x,.08,-.84),(x,.83,-.63),.025,[.46,.48,.49],16,n=24)
   m.tube((x,.39,-.751),(x,.69,-.665),.031,[.11,.12,.13],15,n=24)
  m.tube((-.88,.25,-.79),(.64,.25,-.79),.019,[.45,.46,.47],16,n=20)
  for x,z,c in [(-.603,-.287,red),(-.589,-.323,blue),(-.439,-.287,light),(-.452,-.323,[.87,.67,.10]),(-.519,-.142,red)]:
   if z>-.19:continue
   else:m.button(x,.951,z,c,1,.008)
 elif car=='a3':
  m.append_source(d,car,180,'genuine A3 dashboard profile',([-.99,1.013,-.66],[.72,1.605,-.314]),15)
  m.append_source(d,car,55,'genuine inner left door panel',([-1.052,-.25,-.955],[-.890,1.16,-.31]),15)
  m.append_source(d,car,701,'genuine inner right door panel',([.620,-.25,-.955],[.781,1.16,-.31]),15)
  # Detailed satin-metal trim, circular vents and a vehicle-specific electrical panel.
  m.box((.20,1.075,-.397),(.74,.019,.035),[.29,.30,.31],11,bevel=.008)
  m.vent(.295,1.018,-.39,.112,.112,True);m.vent(.51,1.06,-.395,.112,.112,True)
  console(m,-.06,.932,-.585,.24,.149,'a3');tall_lever(m,.123,.78,-.725,[.64,.12,.13])
  # White/black racing wheel index; existing fingers and suede grip remain unchanged.
  for x,c in [(-.596,red),(-.439,[.73,.76,.80])]:m.button(x,.949,-.315,c,1,.008)
 M[car]=m.write(car);print(car,M[car]['vertices'],M[car]['triangles'],M[car]['bytes'],len(M[car]['components']))
( ROOT/'tools/car/cabin-variants.json').write_text(json.dumps(M,indent=2)+'\n')

"""Convert licensed user supplied BlendSwap models to game mesh and traffic LOD.
Blender library import avoids loading obsolete scene/camera data; disabled autoexec mandatory.
Usage blender -b --factory-startup --disable-autoexec -P tools/world/traffic-convert.py -- bmw input.blend
"""
import bpy,sys,struct,json,gzip,hashlib,math
from mathutils import Vector
from pathlib import Path
kind,path=sys.argv[-2:]; out=Path('dist/assets/world-traffic');out.mkdir(parents=True,exist_ok=True)
# Geometry-only library loading avoids scene corruption from old DupliFaces.
with bpy.data.libraries.load(path,link=False) as (d,t):t.objects=d.objects
for o in bpy.context.scene.objects: bpy.data.objects.remove(o,do_unlink=True)
objs=[]
for o in t.objects:
 if not o or o.type!='MESH':continue
 if kind=='bmw' and (o.name in ('Ground','Windscreen_for_lattice') or o.name.startswith('Duplication_')):continue
 if kind=='ferrari' and o.name in ('Circle.005','Circle.000','Circle.007'):continue
 if kind=='bus' and o.name=='jalan':continue
 if kind=='agera' and o.name not in ('Body','FR','FL','RL','RR'):continue
 bpy.context.collection.objects.link(o);objs.append(o)
 for m in o.modifiers:
  if m.type=='SUBSURF':m.levels=0 if o.name in ('Rim','Rim_cap','Tyre') else min(m.levels,1)
bpy.context.view_layer.update()
g=bpy.context.evaluated_depsgraph_get()
cfg={'bmw':(4.67,-1,'y'),'ferrari':(4.70,-1,'x'),'bus':(11.95,1,'y'),'agera':(4.29,-1,'y')}
length,sign,axis=cfg[kind]
# Replica of authored single BMW wheel at each axle; original legacy instancing could not survive import.
wobjs={'Tyre','Rim','Rim_cap'}
def matinfo(m,o):
 n=m.name.lower() if m else ''
 c=tuple(m.diffuse_color[:3]) if m else (.08,.08,.08)
 if m and m.use_nodes and m.node_tree:
  for nd in m.node_tree.nodes:
   if nd.type=='BSDF_PRINCIPLED':
    c=tuple(nd.inputs['Base Color'].default_value[:3]);break
 if 'car_paint' in n:c=(.055,.22,.41)
 if 'carbodymat' in n:c=(.62,.006,.014)
 if 'glass' in n or 'windscreen' in o.name.lower():return (28,39,46),2
 if 'tire' in n or 'tyre' in o.name.lower():return (27,27,29),4
 if 'redlamp' in n or 'rearlight' in n or 'chrome_red' in n:return (170,11,16),9
 if 'chrome' in n or 'rim' in n or 'exhaust' in n:return (126,126,128),3
 if 'black' in n or 'plastic' in n or 'carbon' in n:return (35,36,39),1
 if 'car_paint' in n or 'carbodymat' in n or 'car texture' in n or 'col_master' in n:tag=0
 else:tag=1
 return tuple(max(6,min(250,round(255*max(0,v)**.4545))) for v in c),tag
raw=[]
for o in objs:
 e=o.evaluated_get(g);me=e.to_mesh();me.calc_loop_triangles();M=o.matrix_world;NM=M.to_3x3().inverted_safe().transposed()
 variants=[(1,0,0)]
 if kind=='bmw' and o.name in wobjs:
  variants=[(1,0,3),(-1,0,4),(1,2.82,1),(-1,2.82,2)]
 for refl,dy,joint in variants:
  for tri in me.loop_triangles:
   if tri.area<1e-9:continue
   if kind=='bmw' and o.name in wobjs:
    center=M@sum((me.vertices[i].co for i in tri.vertices),Vector())/3 if False else sum((M@me.vertices[i].co for i in tri.vertices),Vector())/3
    if abs(center.y+1.528)>.43 or abs(center.z-.363)>.43 or abs(center.x-.712)>.30:continue
   rgb,tag=matinfo(me.materials[tri.material_index] if tri.material_index<len(me.materials) else None,o)
   if kind=='ferrari' and o.name.startswith(('tire','rim')):
    joint={'':4,'.001':2,'.002':1,'.003':3}.get(o.name[4:] if o.name.startswith('tire') else o.name[3:],0)
   vv=[]
   for i,li in zip(tri.vertices,tri.loops):
    p=M@me.vertices[i].co;n=NM@me.corner_normals[li].vector
    if refl<0:p.x=-p.x;n.x=-n.x
    p.y+=dy
    if axis=='x': p=Vector((-p.y,-p.x,p.z));n=Vector((-n.y,-n.x,n.z))
    elif sign<0:p=Vector((-p.x,-p.y,p.z));n=Vector((-n.x,-n.y,n.z))
    vv.append((p,n.normalized(),rgb,tag+joint*32))
   if (axis=='x')!=(refl<0):vv[1],vv[2]=vv[2],vv[1]
   raw.append(vv)
 e.to_mesh_clear()
# Agera author body mesh has a far isolated open door; preserve all points privately.
lo=[min(float(v[0][k]) for t in raw for v in t) for k in range(3)];hi=[max(float(v[0][k]) for t in raw for v in t) for k in range(3)]
s=length/(hi[1]-lo[1]);mid=[(hi[0]+lo[0])/2,(hi[1]+lo[1])/2,lo[2]]
if kind=='bmw':s=length/4.60;mid=[0,.1179,.068]
if kind=='ferrari':mid=[-2.765,-.501,1.173]
# Deduplicate packed vertices; use existing 24-byte FIRCAR01 layout, indexed and glass range last.
vertices=[];mapping={};solid=[];glass=[]
for tri in raw:
 ix=[]
 for p,n,rgb,tag in tri:
  pos=[(p[k]-mid[k])*s for k in range(3)]
  key=struct.pack('<3f4h4B',*pos,*[round(max(-1,min(1,x))*32767) for x in n],29500,*rgb,tag)
  if key not in mapping:mapping[key]=len(vertices);vertices.append(key)
  ix.append(mapping[key])
 (glass if tri[0][3]%32==2 else solid).extend(ix)
assert glass,kind
data=struct.pack('<8s4I',b'FIRCAR01',len(vertices),len(solid)+len(glass),len(solid),24)+b''.join(vertices)+struct.pack('<%dI'%(len(solid)+len(glass)),*solid,*glass)
payload=gzip.compress(data,compresslevel=8,mtime=0);sha=hashlib.sha256(payload).hexdigest();name=kind+'-'+sha[:12]+'.bin.gz'
dest=out if kind in ('bmw','ferrari') else Path('traffic-input/private-models');dest.mkdir(exist_ok=True,parents=True)
(dest/name).write_bytes(payload)
meta=dict(id=kind,file='world-traffic/'+name,sha256=sha,vertices=len(vertices),triangles=(len(solid)+len(glass))//3,track=round((hi[0]-lo[0])*s*.405,3),half=round(length*.30,3),radius=round((hi[2]-lo[2])*s*.24,3),length=length,width=round((hi[0]-lo[0])*s,3),height=round((hi[2]-lo[2])*s,3),sourceSha256=hashlib.sha256(Path(path).read_bytes()).hexdigest())
if kind=='bmw':meta.update(track=.712*s,half=1.41*s,radius=.296*s,width=1.88,height=1.39)
if kind=='ferrari':meta.update(track=2.215*s,half=3.09*s,radius=.858*s)
(dest/(kind+'.json')).write_text(json.dumps(meta,indent=2));print(meta)

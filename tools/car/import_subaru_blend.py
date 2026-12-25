"""Convert the supplied CC BY-SA 3.0 Subaru Impreza WRX STI .blend model.
Usage: blender -b --disable-autoexec /path/to/subaru_impreza_wrx_sti_08.blend --python tools/car/import_subaru_blend.py
Derived model, material atlas and preview renders retain CC BY-SA 3.0.
Original: lubomircenovsky, Blend Swap /blends/view/47523.
The original driver cockpit, physics and four bind-pose pivots are not altered.
"""
from pathlib import Path
from mathutils import Vector, Matrix
from PIL import Image, ImageOps, ImageChops
import bpy,struct,gzip,hashlib,json,io,collections,math
ROOT=Path(__file__).resolve().parents[2]; ASSETS=ROOT/'dist'/'assets'
# Material atlas from only the packed textures actually used by the authored
# exterior. Reference photography/blueprints are not exported.
SIZE=2048;atlas=Image.new('RGBA',(SIZE,SIZE),(22,24,28,255));tiles={}
def packed(n):
 i=bpy.data.images.get(n)
 if not i or not i.packed_file:raise ValueError('Missing source packed image '+n)
 return Image.open(io.BytesIO(i.packed_file.data)).convert('RGBA')
def tile(name,img,x,y):
 w,h=img.size; assert x>=12 and y>=12 and x+w+12<=SIZE and y+h+12<=SIZE
 atlas.paste(img,(x,y));# twelve-pixel edge extension for mips
 atlas.paste(img.crop((0,0,1,h)).resize((12,h)),(x-12,y));atlas.paste(img.crop((w-1,0,w,h)).resize((12,h)),(x+w,y))
 atlas.paste(img.crop((0,0,w,1)).resize((w,12)),(x,y-12));atlas.paste(img.crop((0,h-1,w,h)).resize((w,12)),(x,y+h))
 for dx,px in [(-12,0),(w,w-1)]:
  for dy,py in [(-12,0),(h,h-1)]:
   atlas.paste(Image.new('RGBA',(12,12),img.getpixel((px,py))),(x+dx,y+dy))
 tiles[name]=(x,y,w,h)
tile('licence_plate',packed('licence_plate.jpg'),20,20)
tile('subaru_sign',packed('subaru_sign.png'),920,20)
tile('wheel_center',packed('wheel_sti.jpg'),1560,20)
marks=packed('marks_color.jpg');mask=ImageOps.invert(packed('marks_alpha.jpg').convert('L'));marks.putalpha(mask)
tile('subaru_marks',marks,20,470)
tile('chrome_strip_arch_front',packed('marks_color.jpg'),20,710)
# The authored grille UV repeats over multiple periods. Recreate its
# 1.5× mapping in a padded repeated chart, not across atlas boundaries.
grid=packed('expanded_metal_2.jpg').convert('L').resize((144,96),Image.Resampling.LANCZOS)
grid=ImageOps.colorize(grid,(15,17,19),(115,120,124)).convert('RGBA')
gridtil=Image.new('RGBA',(864,288))
for y in range(3):
 for x in range(6):gridtil.paste(grid,(x*144,y*96))
tile('expanded_metal',gridtil,920,390)
buf=io.BytesIO();atlas.save(buf,format='WEBP',lossless=True,method=6);paint=buf.getvalue();paint_sha=hashlib.sha256(paint).hexdigest()
paint_name='subaru-paint-'+paint_sha[:16]+'.webp'
(ASSETS/paint_name).write_bytes(paint)
# Preserve the old simulation pivots exactly. Source car has -Y forward,
# source wheels are posed for the Blender studio, with 20° front steering.
# Convert body coordinates and neutralize only the four wheel parent poses.
WHEEL_X=.785;HALF=1.275;RADIUS=.339
sx=WHEEL_X/.758;sy=(2*HALF)/(1.385-(-1.236));sz=RADIUS/.340
mid=(1.385+(-1.236))/2
body=Matrix(((-sx,0,0,0),(0,-sy,0,sy*mid),(0,0,sz,0),(0,0,0,1)))
# Explicit list is the visible authored car; hidden backup copies and
# lighting/ground planes are never exported.
scene=bpy.context.scene
objs=[o for o in scene.objects if o.type=='MESH' and o.name.startswith('subaru') and o.visible_get() and 'backup' not in o.name]
assert len(objs)==30,(len(objs),[o.name for o in objs])
# Ensure the outer shell keeps all curved panels, mirrors, lamps, glass and
# four wheel assemblies, without 2-level subdivisions on detailed tire treads.
for o in objs:
 for mod in o.modifiers:
  if mod.type=='SUBSURF':
   mod.levels=0 if 'wheel' in o.name or o.name=='subaru_interior' else 1
 # Selectively collapse only dense conforming details; the large shell and
 # badge/plate geometry retain all authored subdivided surfaces. The same
 # geometry is used everywhere, so there is no distance-dependent popping.
 ratio=.50 if 'wheel_tire' in o.name else .65 if o.name.startswith('subaru_wheel.') else {
  'subaru_windows':.50,'subaru_rearview_mirror':.65,'subaru_wipers':.65,
  'subaru_exhaust':.75,'subaru_lights_back':.75,'subaru_lights_front':.75
 }.get(o.name,1.)
 if ratio<1.:
  dec=o.modifiers.new('Fir Pass fixed detail budget','DECIMATE');dec.ratio=ratio;dec.use_collapse_triangulate=True

# The old binary's material IDs map to existing game PBR surfaces and lamps.
materials={
 'subaru_carpaint':(0,(17,72,171),.80),
 'black_plast':(1,(26,29,32),.71),
 'black_painted_metal':(1,(32,34,35),.71),
 'chrome':(3,(205,210,214),.82),
 'chrome_mate':(14,(162,166,174),.77),
 'chrome_yellow':(3,(204,172,90),.78),
 'rubber':(4,(25,25,26),.69),
 'glass':(2,(47,58,66),.80),
 'glass_pure':(2,(158,164,167),.86),
 'break_lights':(9,(211,17,13),.84),
 'red_glossy':(8,(151,17,13),.77),
 'car_light':(16,(225,224,211),.84),
 'car_light_orange':(11,(229,99,22),.82),
 'lights_back_interior':(14,(174,177,180),.78),
 'lights_back_interior_2':(14,(192,193,195),.80),
 'lights_back_interior_3':(14,(145,151,155),.71),
 'mirror':(14,(174,181,184),.85),
 'white_plast':(13,(226,226,223),.80),
 'interior':(1,(59,62,64),.64),
 'subaru_undercarriage':(6,(38,39,40),.56),
}
for n in tiles:materials[n]=(17,(128,128,128),.83)
packs=struct.Struct('<3f4h4B2f')
verts=bytearray();seen={};inds=[[],[]];components=[]
deps=bpy.context.evaluated_depsgraph_get()
def wheel_transform(o):
 parent=o.parent if 'wheel_tire' in o.name else o
 # Rim and child tyre share one local axle; subtract tyre centre so the
 # tyre, rim and hub spin at the same pre-existing physics pivot.
 suffix=parent.name.rsplit('.',2)[-2:]
 assert suffix[0] in ('B','F') and suffix[1] in ('L','R'),parent.name
 xsign=-1 if suffix[1]=='L' else 1
 ysign=-1 if suffix[0]=='B' else 1
 joint=(0 if ysign<0 else 2)+(1 if xsign<0 else 2)
 tire=next(c for c in parent.children if 'wheel_tire' in c.name)
 rel=parent.matrix_world.inverted_safe()@o.matrix_world
 ctr=(parent.matrix_world.inverted_safe()@tire.matrix_world).translation
 # Rigid neutral bind frame, independently of studio steering/camber.
 orient=Matrix.Diagonal((float(xsign),float(xsign),1.,1.))
 factor=RADIUS/.340
 orient=orient@Matrix.Diagonal((1.,factor,factor,1.))
 return Matrix.Translation(Vector((xsign*WHEEL_X,ysign*HALF,RADIUS)))@orient@Matrix.Translation(-ctr)@rel,joint
def uv_for(name,uv):
 if name not in tiles:return (0.5,0.5)
 x,y,w,h=tiles[name];u,v=uv
 if name=='expanded_metal':
  u=(u*1.5+2.)/6.;v=(v*1.5+1.)/3.
 else:
  u=min(1.,max(0.,u));v=min(1.,max(0.,v))
 return ((x+.5+u*(w-1))/SIZE,(y+.5+(1-v)*(h-1))/SIZE)
for obj in sorted(objs,key=lambda o:o.name):
 e=obj.evaluated_get(deps);mesh=e.to_mesh()
 matrix,joint=wheel_transform(obj) if (obj.name.startswith('subaru_wheel.') or 'subaru_wheel_tire' in obj.name) else (body@obj.matrix_world,0)
 nm=matrix.to_3x3().inverted_safe().transposed();mesh.calc_loop_triangles()
 uv=mesh.uv_layers.active.data if mesh.uv_layers.active else None
 lookup={};by_mat=collections.Counter();component_ids=collections.Counter();bounds=[]
 for tri in mesh.loop_triangles:
  mat=mesh.materials[tri.material_index];name=mat.name if mat else None
  if name not in materials:raise ValueError('Unmapped material '+str(name)+' on '+obj.name)
  part,rgb,ao=materials[name]
  indices=inds[int(part==2)]
  by_mat[name]+=1
  for loop in tri.loops:
   if loop not in lookup:
    v=matrix@mesh.vertices[mesh.loops[loop].vertex_index].co
    n=(nm@mesh.corner_normals[loop].vector).normalized()
    if not all(math.isfinite(a) for a in (*v,*n)):raise ValueError('Invalid vertex '+obj.name)
    uvv=uv_for(name,uv[loop].uv if uv else (0.,0.))
    key=packs.pack(*(round(a,6) for a in v),*(round(a*32767) for a in n),round(ao*32767),*rgb,part+joint*32,*uvv)
    if key not in seen:seen[key]=len(seen);verts.extend(key)
    lookup[loop]=seen[key];bounds.append(tuple(v));component_ids[part]+=1
   indices.append(lookup[loop])
 components.append({'object':obj.name,'joint':joint,'triangles':sum(by_mat.values()),'materials':dict(by_mat),'min':[round(min(v[i] for v in bounds),4) for i in range(3)],'max':[round(max(v[i] for v in bounds),4) for i in range(3)]})
 e.to_mesh_clear()
all_ix=inds[0]+inds[1];assert len(inds[0])%3==len(inds[1])%3==0 and inds[1]
raw=struct.pack('<8s4I',b'FIRCAR01',len(seen),len(all_ix),len(inds[0]),32)+verts+struct.pack('<%dI'%len(all_ix),*all_ix)
data=gzip.compress(raw,compresslevel=9,mtime=0);digest=hashlib.sha256(data).hexdigest();name='subaru-'+digest[:16]+'.bin.gz'
(ASSETS/name).write_bytes(data)
meta=dict(file=name,vertices=len(seen),triangles=len(all_ix)//3,bytes=len(data),sha256=digest,paint=paint_name,paintSha=paint_sha,track=WHEEL_X,half=HALF,radius=RADIUS)
(ROOT/'tools/car/subaru-current.json').write_text(json.dumps(meta,indent=2)+'\n')
(ROOT/'tools/car/subaru-conversion.json').write_text(json.dumps({'source':'Subaru Impreza WRX STI by lubomircenovsky, Blend Swap 47523, CC BY-SA 3.0','inputSha256':hashlib.sha256(Path(bpy.data.filepath).read_bytes()).hexdigest(),'model':meta,'bodyTransform': [list(row) for row in body], 'components':components,'notes':'Visible source exterior geometry and packed materials only. Four wheel assemblies neutralized to existing pivots; hidden reference/background/backup objects excluded. Source interior geometry only visible through exterior windows, existing FIRCOCK6 cockpit remains the playable view.'},indent=2)+'\n')
print('SUBARU_EXPORT',json.dumps(meta),len(components),'components')

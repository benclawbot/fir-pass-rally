"""Small geometry kit for the Fir Pass works saloon. In metres, +Y forward, +Z up."""
import math
from math import pi, sin, cos, sqrt
import bpy
from mathutils import Vector, Matrix, Euler

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 30
scene.frame_start, scene.frame_end = 1, 121
scene.unit_settings.system = 'METRIC'
parts = []
shaders = {}
rig = bpy.data.collections.new("01   /   Chassis and suspension")
scene.collection.children.link(rig)
collections = {}
def assembly(name):
    global collection
    if name not in collections:
        collection = bpy.data.collections.new(name)
        collections[name] = collection
        scene.collection.children.link(collection)
    collection = collections[name]
def joint(name, origin=(0,0,0), parent=None):
    o = bpy.data.objects.new(name, None)
    rig.objects.link(o)
    o.parent = parent
    o.empty_display_size = .12
    o.location = origin
    return o
root = joint('Velocity · direction of travel')
body = joint('Body · slip, pitch and spring travel', parent=root)
wheels = {}
for row in (-1,1):
    for side in (-1,1):
        index = 1 + (row>0)*2 + (side>0)
        pos = (side*.785, row*1.275, .339)
        name = ('Front' if row>0 else 'Rear') + (' L' if side<0 else ' R')
        swivel = joint(name+' · steering knuckle',pos,body)
        spin = joint(name+' · tyre rotation',parent=swivel)
        wheels[index]=(Vector(pos),swivel,spin)
bone=0
def bind(i):
    global bone
    bone=i

def linear(value):
    return value/12.92 if value<.04045 else ((value+.055)/1.055)**2.4
def shader(name, rgb, tag=0, metal=.0, rough=.40, coat=.0, emission=.0):
    color=bytes.fromhex(rgb)
    mat=bpy.data.materials.new(name)
    c=tuple(linear(k/255) for k in color)+(1.,)
    mat.diffuse_color=c
    mat.use_nodes=True
    tree=mat.node_tree
    p=tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=c
    p.inputs['Roughness'].default_value=rough
    p.inputs['Metallic'].default_value=metal
    p.inputs['Coat Weight'].default_value=coat
    p.inputs['Coat Roughness'].default_value=.15
    if emission>0:
        p.inputs['Emission Color'].default_value=c
        p.inputs['Emission Strength'].default_value=emission
    if tag==2:
        # Thin tinted competition polycarbonate with a Fresnel surface.
        film=tree.nodes.new('ShaderNodeBsdfTransparent')
        film.inputs[0].default_value=(.43,.52,.60,1.)
        fres=tree.nodes.new('ShaderNodeFresnel')
        fres.inputs['IOR'].default_value=1.47
        mix=tree.nodes.new("ShaderNodeMixShader")
        refl=tree.nodes.new("ShaderNodeBsdfAnisotropic")
        refl.inputs['Roughness'].default_value=.055
        tree.links.new(fres.outputs[0],mix.inputs[0])
        tree.links.new(film.outputs[0],mix.inputs[1])
        tree.links.new(refl.outputs[0],mix.inputs[2])
        tree.links.new(mix.outputs[0],tree.nodes.get('Material Output').inputs[0])
    shaders[mat.name]=(color,tag)
    return mat

paint=shader("Vermilion · two stage lacquer","c50817",0,.39,.266,.65)
ruby=shader("Vermilion · bumper mouldings","a10e1c",0,.2,.31,.58)
black=shader("Window surround · satin","191a20",1,.29,.32,.19)
carbon=shader("Charcoal composite","24252b",1,.46,.32,.32)
glass=shader("Smoke · 4 mm glazing","293442",2,.4,.115,.95)
chrome=shader("Nickel · polished","bbbdba",3,.93,.23)
metal=shader("Exhaust · blued titanium","78716a",3,.84,.294)
rubber=shader("Gravel carcass","222225",4,.01,.74)
tread=shader("Raised shoulder blocks","303030",4,.01,.74)
white=shader("Powdercoat · wheels","efece1",5,.30,.34,.3)
gap=shader("Panel line","09090b",6,.0,.82)
bucket=shader("Seat fabric","222532",7,.08,.92)
harness=shader("Harness","e0251a",7,.06,.64)
lamp=shader("Tail lamp · running","780411",8,.40,.245,.86,.04)
stop=shader("Tail lamp · brake","850314",9,.41,.195,.88,.055)
reverse=shader("Reverse light · reflector","b8c2b7",10,.58,.245,.6)
amber=shader("Indicator lens","9c6240",11,.42,.2,.8)
snow=shader("Ivory racing vinyl","fff9ec",12,.09,.29,.45)
gold=shader("Gold pinstripe","f1b452",12,.30,.35,.2)
ink=shader("Livery · midnight","192637",12,.30,.27,.4)
plate=shader("Prismatic · yellow","f2ae26",13,.16,.31,.31)
cage=shader("Powdercoat · cage","afb4ae",14,.47,.27,.4)
dark=shader("Black cherry · smoked lens","580f19",15,.39,.203,.87)
head=shader("Headlamp · reflector","ced3d5",16,.75,.215,.65)
rim=shader("Brake rotor","5d6063",3,.74,.45)
def finish(name,data,mat,origin=(0,0,0),rotation=None,bev=0,segments=3):
    o=bpy.data.objects.new(name,data)
    collection.objects.link(o)
    o.data.materials.append(mat)
    if bone:
        pivot,_,spin=wheels[bone]
        o.parent=spin
        o.location=Vector(origin)-pivot
    else:
        o.parent=body
        o.location=origin
    if rotation is not None:
        if isinstance(rotation,tuple):
            o.rotation_euler=rotation
        else:
            o.rotation_euler=rotation.to_euler()
    if bev:
        b=o.modifiers.new("Rolled edges",'BEVEL')
        b.width=bev
        b.segments=segments
        b.limit_method='ANGLE'
        b.harden_normals=True
        b.angle_limit=.47
        if segments>1:
            m=o.modifiers.new("Panel normals",'WEIGHTED_NORMAL')
            m.keep_sharp=True
    parts.append((o,bone))
    return o
def mesh(name,pts,faces,mat,smooth=False,**kwargs):
    data=bpy.data.meshes.new(name)
    data.from_pydata(pts,[],faces)
    data.update()
    if smooth:
        for q in data.polygons:q.use_smooth=True
    return finish(name,data,mat,**kwargs)
def patch(name, rows, material, flip=False, smooth=True, close=False):
    n=len(rows[0])
    faces=[]
    for j in range(len(rows)-1):
        for i in range(n if close else n-1):
            a=j*n+i
            b=j*n+(i+1)%n
            f=(a,b,b+n,a+n)
            faces.append(f[::-1] if flip else f)
    return mesh(name,[v for r in rows for v in r],faces,material,smooth=smooth)
def panel(name,vertices,offset,mat,bev=0,segments=3):
    n=len(vertices)
    fs=[list(reversed(range(n))),list(range(n,n*2))]
    for i in range(n):
        j=(i+1)%n
        fs.append([i,j,j+n,i+n])
    normal=(Vector(vertices[1])-Vector(vertices[0])).cross(Vector(vertices[2])-Vector(vertices[1]))
    if normal.dot(offset)<0:fs=[f[::-1] for f in fs]
    return mesh(name,vertices+[Vector(v)+Vector(offset) for v in vertices],fs,mat,bev=bev,segments=segments)
def box(name,pos,size,mat,bev=0,rotation=None,segments=3):
    x,y,z=(v/2 for v in size)
    v=[(a,b,c) for c in (-z,z) for b in (-y,y) for a in (-x,x)]
    return mesh(name,v,[(2,3,1,0),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)],
                mat,origin=pos,rotation=rotation,bev=bev,segments=segments)
def lathe(name, profile, mat, pos=(0,0,0), axis=(0,0,1), seg=24, smooth=True, end=True):
    # Each profile pair is (axial distance, radius).
    ps,fs=[],[]
    for z,r in profile:ps.extend((r*cos(2*pi*i/seg),r*sin(2*pi*i/seg),z) for i in range(seg))
    for j in range(len(profile)-1):
        for i in range(seg):
            a=j*seg+i;b=j*seg+(i+1)%seg
            fs.append((a,b,b+seg,a+seg))
    if end:
        fs.extend([tuple(reversed(range(seg))),tuple(range(len(ps)-seg,len(ps)))])
    rotation=Vector((0,0,1)).rotation_difference(Vector(axis).normalized())
    obj=mesh(name,ps,fs,mat,smooth,origin=pos,rotation=rotation)
    if end:
        obj.data.polygons[-1].use_smooth=False
        obj.data.polygons[-2].use_smooth=False
    return obj
def beam(name,a,b,r,mat,seg=12,tip=None):
    d=Vector(b)-Vector(a)
    return lathe(name,[(0,r),(d.length,r if tip is None else tip)],mat,a,d,seg)
def pipe(name,points,rad,mat,seg=8):
    # Continuous tube through the samples, parallel transport avoids twirls.
    rows=[];normal=None
    p=list(map(Vector,points))
    for i,v in enumerate(p):
        t=(p[min(i+1,len(p)-1)]-p[max(0,i-1)]).normalized()
        if normal is None:
            normal=t.orthogonal().normalized()
        normal=(normal-t*t.dot(normal)).normalized()
        up=t.cross(normal)
        rows.append([v+rad*(normal*cos(2*pi*j/seg)+up*sin(2*pi*j/seg)) for j in range(seg)])
    return patch(name,rows,mat,close=True)
def ellipsoid(name,pos,size,mat,seg=24,steps=12):
    x,y,z=size
    rows=[]
    for j in range(steps+1):
        a=(j/steps-.5)*pi*.99999
        rows.append([Vector(pos)+Vector((x*cos(a)*cos(2*pi*i/seg),y*cos(a)*sin(2*pi*i/seg),z*sin(a))) for i in range(seg)])
    return patch(name,rows,mat,close=True)
def typeface(name,words,pos,width,height,mat,face='back',slant=0,tilt=0):
    data=bpy.data.curves.new(name,'FONT')
    data.body=words
    data.align_x='CENTER'
    data.align_y='CENTER'
    data.shear=slant
    data.offset=.012
    data.resolution_u=3
    data.space_character=1.12
    angles={'back':(pi/2-tilt,0,0),'left':(pi/2+tilt,0,-pi/2),'right':(pi/2+tilt,0,pi/2),'roof':(tilt,0,0)}
    obj=finish(name,data,mat,origin=pos,rotation=angles[face])
    bpy.context.view_layer.update()
    coords=[Vector(p) for p in obj.bound_box]
    obj.scale=(width/max(.01,coords[6].x-coords[0].x),height/max(.01,coords[6].y-coords[0].y),1.)
    return obj
def seq(a,b,n):
    return [a+(b-a)*i/n for i in range(n+1)]
def lerp(x,stations):
    for (a,u),(b,v) in zip(stations,stations[1:]):
        if x<=b:return u+(v-u)*max(0,(x-a)/(b-a))
    return stations[-1][1]

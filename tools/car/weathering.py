"""Cycles detail for the editable photographic rig. The browser shades its own
surface-specific wetness and dirt on exactly the same geometry."""
import random
from studio import *

def op(tree,mode,a,b):
    node=tree.nodes.new('ShaderNodeMath')
    node.operation=mode
    for i,x in enumerate((a,b)):
        if isinstance(x,(float,int)):node.inputs[i].default_value=x
        else:tree.links.new(x,node.inputs[i])
    return node.outputs[0]
def mix(tree,a,b,t):
    node=tree.nodes.new('ShaderNodeMixRGB')
    tree.links.new(t,node.inputs[0])
    for i,x in enumerate((a,b)):
        if isinstance(x,tuple):node.inputs[i+1].default_value=x
        else:tree.links.new(x,node.inputs[i+1])
    return node.outputs[0]
def noise(tree,pos,k,detail=3):
    node=tree.nodes.new('ShaderNodeTexNoise')
    node.inputs['Scale'].default_value=k
    node.inputs['Detail'].default_value=detail
    node.inputs['Roughness'].default_value=.654
    tree.links.new(pos,node.inputs['Vector'])
    return node.outputs[0]
def coords(tree,target):
    node=tree.nodes.new('ShaderNodeTexCoord')
    if target:node.object=target
    return node.outputs['Object']
def layout(tree):
    # Place the generated network in columns so it remains editable.
    depth={}
    def visit(node,k):
        if k<=depth.get(node,-1):return
        depth[node]=k
        for port in node.inputs:
            for link in port.links:visit(link.from_node,k+1)
    visit(tree.nodes.get('Material Output'),0)
    rows={}
    for node in tree.nodes:
        x=depth.get(node,0)
        y=rows.get(x,0)
        node.location=(530-275*x,240-y)
        rows[x]=y+(470 if node.type in ('TEX_NOISE','BSDF_PRINCIPLED') else 290)

def patina():
    for mat in [paint,ruby,carbon,black,rubber,tread,snow,white,ink,gold,lamp,dark,reverse,stop,metal,plate]:
        tree=mat.node_tree
        p=tree.nodes.get("Principled BSDF")
        tag=shaders[mat.name][1]
        tyre=tag in (4,5)
        q=coords(tree,None if tyre else body)
        sep=tree.nodes.new('ShaderNodeSeparateXYZ')
        tree.links.new(q,sep.inputs[0])
        add=lambda a,b:op(tree,'ADD',a,b)
        mul=lambda a,b:op(tree,'MULTIPLY',a,b)
        z=.39 if tyre else sep.outputs[2]
        broad=noise(tree,q,5)
        fine=noise(tree,q,109,2)
        spray=noise(tree,q,38)
        height=add(add(mul(broad,.24),mul(spray,.28)),mul(fine,.15))
        mask=add(mul(z,-.1),height)
        dirt=mul(add(mask,-.289),24)
        haze=op(tree,'MAXIMUM',0,add(.215,mul(z,-.243)))
        fac=op(tree,'MINIMUM',.86,add(haze,mul(op(tree,'MAXIMUM',0,dirt),.74)))
        brown=mix(tree,(.071,.04,.021,1.),(.36,.214,.099,1.),mul(fine,fine))
        base=p.inputs['Base Color']
        tree.links.new(mix(tree,tuple(base.default_value),brown,fac),base)
        rough=p.inputs['Roughness']
        tree.links.new(add(rough.default_value,mul(.49,fac)),rough)
        bump=tree.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value=.37
        bump.inputs['Distance'].default_value=.0023
        tree.links.new(mul(fac,add(fine,.36)),bump.inputs['Height'])
        tree.links.new(bump.outputs[0],p.inputs['Normal'])
        layout(tree)

def landscape(collection,assets):
    # All of these are scenery, in world space, and excluded from the GPU export.
    rng=random.Random(74)
    def scenery(obj):
        obj.parent=None
        return obj
    wood=shader("Weathered chestnut","624530",7,0,.71)
    for m in [wood]:
        tree=m.node_tree
        p=tree.nodes.get("Principled BSDF")
        coord=coords(tree,None)
        mapping=tree.nodes.new("ShaderNodeMapping")
        mapping.inputs['Scale'].default_value=(1.4,.09,1)
        tree.links.new(coord,mapping.inputs[0])
        fac=noise(tree,mapping.outputs[0],33)
        tree.links.new(mix(tree,(.05,.035,.024,1),(.265,.184,.106,1),fac),p.inputs['Base Color'])
        layout(tree)
    for s in (-1,1):
        def fence(y):
            return (s*(5.15+.38*sin(y*.352))+.91*sin(.288*y),y,.17+.122*cos(y*.256))
        ylist=seq(-23,37,20)
        for y in ylist:
            x,_,z=fence(y)
            scenery(box('Post',(x,y,z+.308),(.16,.172,1.18),wood,.014,(.044,rng.uniform(-.112,.112),.04),2))
            if y!=ylist[-1]:
                a=Vector(fence(y));b=Vector(fence(y+3))
                for h in (.32,.687):
                    scenery(box('Rail',(a+b)*.5+Vector((-.088*s,0,h)),(.076,(b-a).length+.013,.122),wood,.014,((b-a).z/3,0,-math.atan2((b-a).x,3)),2))
    # Undulate the terrain outside the stage. The road and gravel stay level.
    field=shader('High pasture','676239',7,0,.94)
    if assets:
        tree=field.node_tree
        pos=coords(tree,None)
        scale=tree.nodes.new('ShaderNodeVectorMath')
        scale.operation='SCALE'
        scale.inputs['Scale'].default_value=.109
        tree.links.new(pos,scale.inputs[0])
        img=tree.nodes.new('ShaderNodeTexImage')
        img.image=bpy.data.images.load(str(assets/'aerial_grass_rock_Diffuse_1k.jpg'))
        tree.links.new(scale.outputs[0],img.inputs['Vector'])
        coarse=noise(tree,pos,.58)
        subtle=op(tree,'MULTIPLY',coarse,.31)
        tint=mix(tree,img.outputs[0],(.292,.224,.076,1.),subtle)
        tree.links.new(tint,tree.nodes.get('Principled BSDF').inputs['Base Color'])
        layout(tree)
    for s in (-1,1):
        rows=[]
        for y in seq(-27,39,155):
            row=[]
            for t in seq(0,37,80):
                x=s*(3.12+.29*sin(.37*y)+t)+.808*sin(.286*y)
                low=.108*sin(x*5.39+y*4.81)+.055*cos(y*2.93)
                z=(.29+.11*cos(y*.489)+.121*sin(x*2.11+y*.971)+low*.71)*min(t,1.)-.081
                z+=max(0,t-2.)*(.138+s*.102+.021*sin(.36*y+.288*x))
                row.append((x,y,z))
            rows.append(row)
        scenery(patch('Hillside',rows,field,s<0))
    # Clusters of back-lit wild grass on the verges.
    for j,rgb in enumerate(('a29950','b3a861','7b8039','69592c','555629')):
        grass=shader('Seed heads',rgb,7,0,.82)
        vs,fs=[],[]
        for i in range(2100):
            y=rng.uniform(-16,36);s=rng.choice([-1,1])
            x=s*(rng.uniform(3.05,6.45)+.36*sin(y*.352))+.82*sin(.288*y)
            base=rng.uniform(.16,.59)*(.66+.353*sin(1.82*y+x)+.119*cos(.38*x+3.25*y))
            for t in range(8):
                a=rng.uniform(0,2*pi)
                w=rng.uniform(.004,.015)
                n=len(vs)
                dx,dy=cos(a),sin(a)
                q=Vector((x+dx*.077,y+dy*.077,0))
                length=base*rng.uniform(.55,1.26)
                vs.extend([q+Vector((dy*w,-dx*w,0)),q+Vector((-dy*w,dx*w,0)),q+Vector((dx*.135,dy*.112,length))])
                fs.append((n,n+1,n+2))
        scenery(mesh('Tufts',vs,fs,grass))
    # Individual gravel grains provide contact shadows at tyre scale.
    for rgb in ('ab845d','806148','5a493c','a68c74'):
        rock=shader('Loose shale',rgb,7,0,.89)
        vs,fs=[],[]
        for j in range(1067):
            x,y=rng.uniform(-3.35,3.35),rng.uniform(-6,8)
            r=rng.uniform(.005,.027)*(.67+.28*abs(x))
            base=len(vs)
            vs.append((x+.22*r,y+.11*r,.73*r))
            for i in range(5):
                a=i*2*pi/5
                vs.append((x+r*cos(a),y+r*sin(a)*.79,r*rng.uniform(.08,.31)))
                fs.append((base,base+i+1,base+1+(i+1)%5))
            vs.append((x,y,-.62*r))
            for i in range(5):fs.append((base+6,base+1+(i+1)%5,base+i+1))
        scenery(mesh('Shale',vs,fs,rock))
    # A few irregular puffs of dust lit by the actual sun and HDR environment.
    haze=bpy.data.materials.new("Volumetric road dust")
    haze.use_nodes=True
    tree=haze.node_tree
    tex=tree.nodes.new('ShaderNodeTexCoord')
    v=tree.nodes.new('ShaderNodeVectorMath')
    v.operation='DISTANCE'
    v.inputs[1].default_value=(.5,.5,.5)
    tree.links.new(tex.outputs['Generated'],v.inputs[0])
    cloud=noise(tree,tex.outputs['Generated'],4.6)
    mask=op(tree,'MAXIMUM',0,op(tree,'SUBTRACT',.5,v.outputs[1]))
    density=op(tree,'MULTIPLY',op(tree,'MULTIPLY',mask,2.64),op(tree,'MULTIPLY',cloud,cloud))
    shader1=tree.nodes.new('ShaderNodeVolumeScatter')
    shader1.inputs['Color'].default_value=(.87,.64,.402,1.)
    shader1.inputs['Anisotropy'].default_value=.32
    tree.links.new(density,shader1.inputs['Density'])
    out=tree.nodes.get("Material Output")
    tree.links.remove(out.inputs['Surface'].links[0])
    tree.links.new(shader1.outputs[0],out.inputs['Volume'])
    layout(tree)
    for i in range(8):
        x=((-1)**i)*.84+.65
        y=-1.47-.55*(i//2)
        p=ellipsoid('Dust',(.0,.0,.0),(1,1,1),haze,14,9)
        p.parent=root
        for f,slide in [(1,0),(11,.02),(26,.42),(41,.9),(49,1),(63,.79),(80,.19),(96,-.05),(116,.0),(121,.0)]:
            v=.84*((-1)**i)+slide*(.637+.046*i)
            p.location=(v,y,.045+.046*i+.033*sin(f*.23+i))
            p.rotation_euler.z=f*.016+i
            grow=.65+slide*.35+.056*sin(.318*f+1.4*i)
            p.scale=(grow*(.76+.077*i),grow*(.91+.032*i),grow*(.46+i*.085))
            p.keyframe_insert('location',frame=f)
            p.keyframe_insert('rotation_euler',frame=f)
            p.keyframe_insert('scale',frame=f)

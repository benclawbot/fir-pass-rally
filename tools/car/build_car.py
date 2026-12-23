"""Run with Blender's bpy Python module, or blender -b --python build_car.py -- [options]."""
import sys, argparse, struct, hashlib, gzip, json, random
from pathlib import Path
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
from trim import *
from running_gear import running_gear
from weathering import patina, landscape
parser=argparse.ArgumentParser()
parser.add_argument('--export',action='store_true',help='Write the compressed dynamic GPU mesh and manifest.')
parser.add_argument('--assets',type=Path,help='Source directory for the three CC0 Poly Haven files.')
parser.add_argument('--blend',type=Path)
parser.add_argument('--still',type=Path)
parser.add_argument('--sequence',type=Path,help='Render 120 chase animation frames to a folder of PNGs.')
parser.add_argument('--frame',type=int,default=49)
parser.add_argument('--samples',type=int,default=12)
parser.add_argument('--size',type=int,default=1280)
parser.add_argument('--threads',type=int,default=8)
parser.add_argument('--angle',type=float,default=0)
args=parser.parse_args(sys.argv[(sys.argv.index('--')+1 if '--' in sys.argv else 1):])
if args.assets:args.assets=args.assets.resolve()

def export():
    """One interleaved draw per opacity class. All coordinates are body space in bind pose."""
    deps=bpy.context.evaluated_depsgraph_get()
    pack=struct.Struct('<3f4h4B').pack
    vertices=bytearray()
    order=[[],[]]
    seen={}
    for obj,joint_id in parts:
        # Sub-pixel heater traces and reflector flutes shimmer under motion.
        # In the browser the lens shader shades these lines with derivatives.
        if obj.hide_render or obj.name.startswith("Heater element"):continue
        o=obj.evaluated_get(deps)
        mesh=o.to_mesh()
        rgb,material=shaders[obj.data.materials[0].name]
        out=order[int(material==2)]
        mesh.calc_loop_triangles()
        matrix=o.matrix_world
        normal=matrix.to_3x3().inverted_safe().transposed()
        ns=mesh.corner_normals
        lookup={}
        for tri in mesh.loop_triangles:
            for n in tri.loops:
                if n not in lookup:
                    pt=matrix@mesh.vertices[mesh.loops[n].vertex_index].co
                    v=(normal@ns[n].vector).normalized()
                    key=pack(*(round(c,6) for c in pt),*(round(c*32767) for c in v),0,*rgb,material+joint_id*32)
                    if key not in seen:
                        seen[key]=len(seen)
                        vertices.extend(key)
                    lookup[n]=seen[key]
                out.append(lookup[n])
        o.to_mesh_clear()
    indices=order[0]+order[1]
    raw=struct.pack('<8s4I',b'FIRCAR01',len(seen),len(indices),len(order[0]),24)+vertices+struct.pack('<%dI'%len(indices),*indices)
    data=gzip.compress(raw,compresslevel=9,mtime=0)
    digest=hashlib.sha256(data).hexdigest()
    name='works-'+digest[:16]+'.bin.gz'
    directory=here.parents[1]/'dist'/'assets'
    (directory/name).write_bytes(data)
    meta={'file':name,'vertices':len(seen),'triangles':len(indices)//3,'bytes':len(data),'sha256':digest}
    (here/'current.json').write_text(json.dumps(meta,indent=2)+'\n',encoding='utf-8',newline='\n')
    print("GPU mesh",meta,flush=True)

def animation():
    # The parent travels straight through the demonstration shot. The body steps
    # out and countersteers. Live WebGL uses the same pivots with simulated inputs.
    for frame,yaw,steer,roll,dive,lift in [
        (1,0,0,0,0,.00),(14,.035,.126,.018,-.018,-.012),(27,.245,.09,.043,-.027,-.019),
        (40,.495,-.225,.066,-.012,.006),(49,.53,-.297,.057,.002,-.004),(61,.413,-.268,.046,.016,.011),
        (75,.185,-.18,.03,.011,.008),(90,-.071,.052,-.014,-.006,-.006),(106,.027,.025,.008,.006,.001),(121,0,0,0,0,0)]:
        travel=(frame-49)*.365
        root.location.y=travel
        root.keyframe_insert('location',frame=frame)
        body.rotation_euler=(dive,roll,yaw)
        body.location.z=lift
        body.keyframe_insert('rotation_euler',frame=frame)
        body.keyframe_insert('location',frame=frame)
        for k,(p,knuckle,tyre) in wheels.items():
            knuckle.location.z=p.z-lift+p.x*roll-p.y*dive
            knuckle.rotation_euler=(0,-roll,steer if k>=3 else .0)
            knuckle.keyframe_insert('rotation_euler',frame=frame)
            knuckle.keyframe_insert('location',frame=frame)
            tyre.rotation_euler.x=-travel/.339
            tyre.keyframe_insert('rotation_euler',frame=frame)
    for o in rig.objects:
        if not o.animation_data:continue
        for curve in o.animation_data.action.fcurves:
            for key in curve.keyframe_points:
                if o==root or o.name.endswith('rotation'):key.interpolation='LINEAR'
                else:key.handle_left_type=key.handle_right_type='AUTO_CLAMPED'
    for frame,label in [(1,'Approach'),(14,'Brake'),(27,'Turn in'),(49,'Opposite lock'),(75,'Unwind'),(106,'Grip')]:
        scene.timeline_markers.new(label,frame=frame)
    scene.frame_set(args.frame)
    # Corresponding brake pressure and wake. The tyre spray moves with the
    # car in path coordinates while the rear axle sweeps outward.
    emitter=stop.node_tree.nodes.get('Principled BSDF').inputs['Emission Strength']
    for f,value in [(1,.07),(11,.18),(15,1.45),(34,.95),(42,.09),(121,.055)]:
        emitter.default_value=value
        emitter.keyframe_insert('default_value',frame=f)

def setup():
    scene.render.engine='CYCLES'
    scene.render.threads_mode='FIXED'
    scene.render.threads=args.threads
    scene.cycles.samples=args.samples
    scene.cycles.use_denoising=True
    scene.cycles.max_bounces=6
    scene.cycles.transparent_max_bounces=7
    scene.cycles.sample_clamp_indirect=8
    scene.render.resolution_x=args.size
    scene.render.resolution_y=round(args.size*.5625)
    scene.render.resolution_percentage=100
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.view_settings.exposure=-.32
    world=bpy.data.worlds.new("Late afternoon · hillside")
    scene.world=world
    world.use_nodes=True
    tree=world.node_tree
    bg=tree.nodes.get("Background")
    assembly("09   /   Location · gravel test")
    if args.assets:
        coords=tree.nodes.new("ShaderNodeTexCoord")
        mapping=tree.nodes.new("ShaderNodeMapping")
        mapping.inputs['Rotation'].default_value[2]=1.91
        env=tree.nodes.new("ShaderNodeTexEnvironment")
        env.image=bpy.data.images.load(str(args.assets/'autumn_hill_view_hdri_4k.hdr'))
        tree.links.new(coords.outputs['Generated'],mapping.inputs[0])
        tree.links.new(mapping.outputs[0],env.inputs[0])
        tree.links.new(env.outputs[0],bg.inputs[0])
        bg.inputs[1].default_value=.886
    else:bg.inputs[0].default_value=(.39,.47,.65,1)
    sun=bpy.data.lights.new('Key','SUN')
    sun.angle=.07
    sun.energy=4.08
    sun.color=(1,.81,.565)
    light=bpy.data.objects.new('Late sun',sun)
    collection=bpy.data.collections["09   /   Location · gravel test"]
    collection.objects.link(light)
    light.rotation_euler=Vector((.85,.29,-.54)).to_track_quat('-Z','Y').to_euler()
    ground=shader("Broken gravel","927047",7,0,.83)
    road=mesh('Shakedown',[(-54,-44,0),(54,-44,0),(54,38,0),(-54,38,0)],[(0,1,2,3)],ground)
    road.parent=None
    if args.assets:
        tree=ground.node_tree
        p=tree.nodes.get("Principled BSDF")
        coord=tree.nodes.new('ShaderNodeTexCoord')
        mapping=tree.nodes.new('ShaderNodeMapping')
        mapping.inputs['Scale'].default_value=(.27,.28,.24)
        tree.links.new(coord.outputs['Object'],mapping.inputs[0])
        for kind in ['Diffuse','nor_gl']:
            texture=tree.nodes.new('ShaderNodeTexImage')
            texture.image=bpy.data.images.load(str(args.assets/('rocky_trail_02_'+kind+'_1k.jpg')))
            tree.links.new(mapping.outputs[0],texture.inputs[0])
            if kind=='Diffuse':tree.links.new(texture.outputs[0],p.inputs['Base Color'])
            else:
                texture.image.colorspace_settings.name='Non-Color'
                normal=tree.nodes.new("ShaderNodeNormalMap")
                normal.space='OBJECT'
                normal.inputs['Strength'].default_value=.76
                tree.links.new(texture.outputs[0],normal.inputs['Color'])
                tree.links.new(normal.outputs[0],p.inputs['Normal'])
    landscape(collection,args.assets)
    patina()
    camera=bpy.data.cameras.new('Tracking lens · 40 mm')
    cam=bpy.data.objects.new('Chase',camera)
    collection.objects.link(cam)
    cam.parent=root
    cam.location=(-.11+args.angle,-7.814,2.137)
    cam.rotation_euler=(Vector((-.912,.11,1.51))-cam.location).to_track_quat('-Z','Y').to_euler()
    camera.lens=33
    camera.dof.use_dof=True
    camera.dof.focus_distance=6.49
    camera.dof.aperture_fstop=2.8
    scene.camera=cam
    # Follow the velocity vector and ease into the yaw, retaining more of
    # the road on the inside of the turn. Use a short sports shutter.
    for f,lead,x,z in [(1,0,.0,2.39),(17,-.13,-.074,2.32),(35,-.725,-.158,2.114),
                      (49,-.912,-.11,2.137),(65,-.64,.04,2.24),
                      (86,.08,.064,2.3),(106,.027,.0,2.4),(121,.0,.0,2.39)]:
        cam.location=(x+args.angle,-7.814,z)
        cam.rotation_euler=(Vector((lead,.11,1.51))-cam.location).to_track_quat('-Z','Y').to_euler()
        cam.keyframe_insert('location',frame=f)
        cam.keyframe_insert('rotation_euler',frame=f)
    scene.render.use_motion_blur=True
    scene.render.motion_blur_shutter=.26
    scene.render.filepath='//renders/shakedown-'
    scene.frame_set(args.frame)

if __name__=='__main__':
    make_shell()
    make_cabin()
    finish_ends()
    running_gear()
    livery()
    bpy.context.view_layer.update()
    print("Components",len(parts),flush=True)
    if args.export:export()
    if args.still or args.blend or args.sequence:
        animation()
        setup()
        bpy.context.preferences.filepaths.save_version=0
        if args.blend:
            bpy.ops.file.pack_all()
            bpy.ops.wm.save_as_mainfile(filepath=str(args.blend.resolve()),compress=True)
        if args.still:
            scene.render.filepath=str(args.still.resolve())
            bpy.ops.render.render(write_still=True)
        if args.sequence:
            args.sequence.mkdir(parents=True,exist_ok=True)
            scene.frame_end=120
            scene.render.filepath=str(args.sequence.resolve()/'shakedown-')
            scene.render.use_persistent_data=True
            scene.render.use_overwrite=False
            bpy.ops.render.render(animation=True)

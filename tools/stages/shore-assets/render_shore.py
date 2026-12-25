#!/usr/bin/env python3
"""Blender scan-textured model QA, not an in-game screenshot."""
import bpy,math,numpy as np
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[3];out=ROOT/'qa-shore';source=out/'shore-qa.npz'
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
sc=bpy.context.scene;sc.render.engine='BLENDER_EEVEE_NEXT';sc.render.resolution_x=800;sc.render.resolution_y=530;sc.render.resolution_percentage=100;sc.eevee.taa_render_samples=20
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=-.10
sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs['Color'].default_value=(.50,.63,.75,1);sc.world.node_tree.nodes.get('Background').inputs['Strength'].default_value=.42
scenery=ROOT/'dist/assets/scenery'
def mat(tag):
 m=bpy.data.materials.new('Runtime tag '+str(tag));m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF');p.inputs['Roughness'].default_value=.74
 attr=n.new('ShaderNodeVertexColor');attr.layer_name='asset_rgb';l.new(attr.outputs['Color'],p.inputs['Base Color'])
 if tag in (21,22):
  tex=n.new('ShaderNodeTexImage');tex.extension='REPEAT';uv=n.new('ShaderNodeTexCoord');scale=n.new('ShaderNodeVectorMath');scale.operation='SCALE';scale.inputs[3].default_value=.65
  if tag==21:
   tex.image=bpy.data.images.load(str(next(scenery.glob('stone-*.webp'))),check_existing=True);tex.projection='BOX';tex.projection_blend=.22;l.new(uv.outputs['Object'],scale.inputs[0]);scale.inputs[3].default_value=2.1
  else:
   tex.image=bpy.data.images.load(str(out/'scan/wood.png'),check_existing=True);tex.image.colorspace_settings.name='Non-Color';l.new(uv.outputs['UV'],scale.inputs[0])
  l.new(scale.outputs['Vector'],tex.inputs['Vector'])
  sep=n.new('ShaderNodeSeparateColor');l.new(tex.outputs['Color'],sep.inputs['Color']);tone=n.new('ShaderNodeMath');tone.operation='MULTIPLY_ADD';tone.inputs[1].default_value=1.35;tone.inputs[2].default_value=.48;l.new(sep.outputs['Green'],tone.inputs[0]);mul=n.new('ShaderNodeMixRGB');mul.blend_type='MULTIPLY';mul.inputs[0].default_value=1;l.new(attr.outputs['Color'],mul.inputs[1]);l.new(tone.outputs[0],mul.inputs[2]);l.new(mul.outputs['Color'],p.inputs['Base Color'])
  bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.30 if tag==21 else .29;bump.inputs['Distance'].default_value=.019 if tag==21 else .009;l.new(sep.outputs['Green'],bump.inputs['Height']);l.new(bump.outputs['Normal'],p.inputs['Normal'])
  if tag==21:p.inputs['Roughness'].default_value=.54;p.inputs['Coat Weight'].default_value=.10
 elif tag==20:
  tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=68;tex.inputs['Detail'].default_value=2; bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.14;bump.inputs['Distance'].default_value=.003;l.new(tex.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs['Normal'],p.inputs['Normal'])
 return m
tags=[20,21,22];mats=[mat(t) for t in tags]
def light(name,type,loc,power,color,size):
 l=bpy.data.lights.new(name,type);o=bpy.data.objects.new(name,l);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector((0,0,.4))-o.location).to_track_quat('-Z','Y').to_euler();l.energy=power;l.color=color
 if type=='AREA':l.shape='DISK';l.size=size
 else:l.angle=size
 return o
light('Daylight','SUN',(5,-6,8),2.5,(1,.94,.78),.18);light('Skylight','AREA',(3,5,6),700,(.69,.85,1),7);light('Rim','AREA',(-5,-3,6),500,(1,.95,.84),6)
cam=bpy.data.cameras.new('QA');obj=bpy.data.objects.new('QA',cam);sc.collection.objects.link(obj);sc.camera=obj;cam.type='ORTHO'
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.06));ground=bpy.context.object;gm=bpy.data.materials.new('Natural shoreline gravel');gm.use_nodes=True;n=gm.node_tree.nodes;l=gm.node_tree.links;p=n.get('Principled BSDF');p.inputs['Base Color'].default_value=(.28,.24,.185,1);p.inputs['Roughness'].default_value=.81
uv=n.new('ShaderNodeTexCoord');scale=n.new('ShaderNodeVectorMath');scale.operation='SCALE';scale.inputs[3].default_value=.9;l.new(uv.outputs['Object'],scale.inputs[0]);te=n.new('ShaderNodeTexImage');te.image=bpy.data.images.load(str(next(scenery.glob('gravelly_sand-*.jpg'))));te.projection='BOX';te.image.colorspace_settings.name='Non-Color';l.new(scale.outputs['Vector'],te.inputs['Vector']);sep=n.new('ShaderNodeSeparateColor');l.new(te.outputs['Color'],sep.inputs['Color']);b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=.20;b.inputs['Distance'].default_value=.012;l.new(sep.outputs['Green'],b.inputs['Height']);l.new(b.outputs['Normal'],p.inputs['Normal']);ground.data.materials.append(gm)
arrays=dict(np.load(source))
for key,a in arrays.items():
 vertices=a[:,:,:3].reshape(-1,3);lo=vertices.min(0);hi=vertices.max(0);center=Vector((lo+hi)/2);extent=float(max(hi-lo))
 faces=[tuple(range(i*4,i*4+4)) for i in range(len(a))]
 mesh=bpy.data.meshes.new(key);mesh.from_pydata(vertices.tolist(),[],faces);mesh.update()
 color=mesh.color_attributes.new(name='asset_rgb',type='FLOAT_COLOR',domain='POINT');color.data.foreach_set('color',np.c_[np.power(np.clip(a[:,:,8:11].reshape(-1,3),0,1),2.2),np.ones(len(vertices))].astype('f4').ravel());mesh.color_attributes.active_color=color
 for m in mats:mesh.materials.append(m)
 mesh.polygons.foreach_set('material_index',np.array([tags.index(int(t)) for t in a[:,0,11]],dtype='i4'))
 uv=mesh.uv_layers.new(name='Metric UV');uv.data.foreach_set('uv',a[:,:,6:8].astype('f4').ravel())
 mesh.polygons.foreach_set('use_smooth',[True]*len(a));mesh.normals_split_custom_set_from_vertices(a[:,:,3:6].reshape(-1,3).tolist())
 prop=bpy.data.objects.new(key,mesh);sc.collection.objects.link(prop)
 obj.location=center+Vector((1,-.86,.68))*extent*2.4;obj.rotation_euler=(center-obj.location).to_track_quat('-Z','Y').to_euler();cam.ortho_scale=extent*1.77
 ground.location.z=-.02;sc.render.filepath=str(out/(key+'.png'));bpy.ops.render.render(write_still=True)
 bpy.data.objects.remove(prop,do_unlink=True);bpy.data.meshes.remove(mesh);print('QA',key,flush=True)

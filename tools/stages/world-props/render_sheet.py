#!/usr/bin/env python3
"""EEVEE PBR geometry QA from packed arrays, using existing licensed scan maps.
Generate atlas tile PNGs first with the optional scan_tiles.py helper.
"""
import bpy,math,os,sys
import numpy as np
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[3];source=ROOT/'dist/assets/openworld/props/props-qa.npz';out=ROOT/'qa'
out.mkdir(exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
sc=bpy.context.scene;sc.render.engine='BLENDER_EEVEE_NEXT';sc.render.resolution_x=700;sc.render.resolution_y=465;sc.render.resolution_percentage=100;sc.eevee.taa_render_samples=24
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.35
sc.world.color=(.30,.33,.37);sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs['Color'].default_value=(.53,.60,.68,1);sc.world.node_tree.nodes.get('Background').inputs['Strength'].default_value=.55
def mat(tag):
 m=bpy.data.materials.new('Runtime tag '+str(tag));m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF');p.inputs['Roughness'].default_value=.73
 attr=n.new('ShaderNodeVertexColor');attr.layer_name='asset_rgb'
 l.new(attr.outputs['Color'],p.inputs['Base Color'])
 if tag in (22,26,23,21,46):
  tile=0 if tag in (22,26) else 1 if tag in (21,23) else 5
  uv=n.new('ShaderNodeTexCoord');scale=n.new('ShaderNodeVectorMath');scale.operation='SCALE';scale.inputs[3].default_value=.63 if tile!=5 else .51;l.new(uv.outputs['UV'],scale.inputs[0])
  tex=n.new('ShaderNodeTexImage');tex.extension='REPEAT';tex.image=bpy.data.images.load(str(out/'scan'/f'tile-{tile}.png'),check_existing=True);tex.image.colorspace_settings.name='Non-Color';l.new(scale.outputs['Vector'],tex.inputs['Vector'])
  sep=n.new('ShaderNodeSeparateColor');l.new(tex.outputs['Color'],sep.inputs['Color']);mathn=n.new('ShaderNodeMath');mathn.operation='MULTIPLY_ADD';mathn.inputs[1].default_value=.92;mathn.inputs[2].default_value=.49;l.new(sep.outputs['Green'],mathn.inputs[0])
  mul=n.new('ShaderNodeMixRGB');mul.blend_type='MULTIPLY';mul.inputs[0].default_value=1;l.new(attr.outputs['Color'],mul.inputs[1]);l.new(mathn.outputs[0],mul.inputs[2]);l.new(mul.outputs['Color'],p.inputs['Base Color'])
  bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.36 if tag in (21,23) else .23;bump.inputs['Distance'].default_value=.038 if tag in (21,23) else .012;l.new(sep.outputs['Green'],bump.inputs['Height']);l.new(bump.outputs['Normal'],p.inputs['Normal'])
  if tag==46:p.inputs['Metallic'].default_value=.53;p.inputs['Roughness'].default_value=.39
 elif tag==25:
  p.inputs['Roughness'].default_value=.15;p.inputs['Metallic'].default_value=.22;p.inputs['Coat Weight'].default_value=.55;p.inputs['Transmission Weight'].default_value=.28
 elif tag==20:
  tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=65;tex.inputs['Detail'].default_value=3.0;bump=n.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.007;bump.inputs['Strength'].default_value=.16;l.new(tex.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs['Normal'],p.inputs['Normal'])
 return m
tags=[20,21,22,23,25,26,46];mats=[mat(t) for t in tags]
cam=bpy.data.cameras.new('QA');obj=bpy.data.objects.new('QA',cam);sc.collection.objects.link(obj);sc.camera=obj;cam.type='ORTHO'
# soft daylight with defined direction, indirect-looking broad fill.
def light(name,type,loc,power,color,size):
 l=bpy.data.lights.new(name,type);o=bpy.data.objects.new(name,l);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector((0,0,.65))-o.location).to_track_quat('-Z','Y').to_euler();l.energy=power;l.color=color
 if type=='AREA':l.shape='DISK';l.size=size
 else:l.angle=size
 return o
sun=light('Soft sun','SUN',(5,-6,8),2.1,(1,.93,.82),.13)
light('Sky fill','AREA',(3,5,6),1000,(.71,.84,1),8)
light('Rim','AREA',(-5,-3,6),700,(1,.91,.80),6)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.09));ground=bpy.context.object;ground.name='Matte textured QA base'
gm=bpy.data.materials.new('Neutral ground');gm.use_nodes=True;n=gm.node_tree.nodes;p=n.get('Principled BSDF');p.inputs['Base Color'].default_value=(.20,.205,.195,1);p.inputs['Roughness'].default_value=.88
tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=135;tex.inputs['Detail'].default_value=3.2;bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.28;bump.inputs['Distance'].default_value=.035;gm.node_tree.links.new(tex.outputs['Fac'],bump.inputs['Height']);gm.node_tree.links.new(bump.outputs['Normal'],p.inputs['Normal']);ground.data.materials.append(gm)
for key,a in np.load(source).items():
 vertices=a[:,:,:3].reshape(-1,3);lo=vertices.min(0);hi=vertices.max(0);center=Vector((lo+hi)/2);extent=float(max(hi-lo))
 face=[tuple(range(i*4,i*4+4)) for i in range(len(a))]
 mesh=bpy.data.meshes.new(key);mesh.from_pydata(vertices.tolist(),[],face);mesh.update()
 color=mesh.color_attributes.new(name='asset_rgb',type='FLOAT_COLOR',domain='POINT');color.data.foreach_set('color',np.c_[a[:,:,8:11].reshape(-1,3),np.ones(len(vertices))].astype('f4').ravel());mesh.color_attributes.active_color=color
 for m in mats:mesh.materials.append(m)
 mesh.polygons.foreach_set('material_index',np.array([tags.index(int(t)) for t in a[:,0,11]],dtype='i4'))
 uv=mesh.uv_layers.new(name='Metric UV');uv.data.foreach_set('uv',a[:,:,6:8].astype('f4').ravel())
 mesh.polygons.foreach_set('use_smooth',[True]*len(a));mesh.normals_split_custom_set_from_vertices(a[:,:,3:6].reshape(-1,3).tolist())
 prop=bpy.data.objects.new(key,mesh);sc.collection.objects.link(prop)
 obj.location=center+Vector((1,-.86,.56))*extent*2.1;obj.rotation_euler=(center-obj.location).to_track_quat('-Z','Y').to_euler();cam.ortho_scale=extent*(1.54 if key=='roadside_dry_stone_wall' else 1.65)
 ground.location.z=min(-.02,float(lo[2])+.015)
 sc.render.filepath=str(out/(key+'.png'));bpy.ops.render.render(write_still=True)
 bpy.data.objects.remove(prop,do_unlink=True);bpy.data.meshes.remove(mesh)
 print('QA',key,flush=True)

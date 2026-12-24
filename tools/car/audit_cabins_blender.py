"""Offline cutaway from actual shipped meshes; no invented geometry. Run Blender -b --python this-file."""
import bpy, gzip, struct, numpy as np, os
from pathlib import Path
from mathutils import Vector
root=Path(__file__).resolve().parents[2]; A=root/'dist/assets'; out=Path(os.getenv('RALLY_AUDIT_OUT','/tmp/rally-cabins-audit'));out.mkdir(exist_ok=True)
carFiles=dict(i20='i20-2db412106d90.bin.gz',gr='gr-9d1c7f9d772a.bin.gz',a3='a3-158bed89f3da.bin.gz')
def meshdata(p):
 r=gzip.decompress(p.read_bytes());n,nix,solid,stride=struct.unpack_from('<IIII',r,8); f=np.ndarray((n,3),'<f4',r,24,strides=(stride,4)); norm=np.ndarray((n,3),'<i2',r,36,strides=(stride,2)).astype('f4')/32767; tags=np.ndarray(n,np.uint8,r,47,strides=(stride,));ix=np.frombuffer(r,'<u4',nix,24+n*stride).reshape(-1,3); rgb=np.ndarray((n,3),'u1',r,44,strides=(stride,1)).astype('f4')/255;uv=np.ndarray((n,2),'<f4',r,48,strides=(stride,4)) if stride==32 else None; return f,norm,tags,ix,rgb,uv
for car,file in carFiles.items():
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 p,n,tag,ix,col,uv=meshdata(A/file)
 v=p[ix];T=tag[ix[:,0]]%32;centre=v.mean(1)
 # Clip down to beltline, exclude floor far away. The interior cutaway excludes outer shell and tinted panes.
 keep=(tag[ix[:,0]]<32)&(T!=2)&(T!=18)&(np.max(abs(v[:,:,0]),axis=1)<.738)&(v[:,:,1].min(1)>-1.2)&(v[:,:,1].max(1)<1.15)&(v[:,:,2].max(1)<1.32)&(v[:,:,2].min(1)>.42)
 faces=ix[keep]; ids,remap=np.unique(faces,return_inverse=True);xyz=p[ids];c=col[ids];uvw=uv[ids];t=tag[ids]
 # Workbench rasterized vertex colors sampled from the original paint atlas, preserving UVs.
 image=bpy.data.images.load(str(A/(car+'-paint.webp'))); iw,ih=image.size[:]; pixels=np.array(image.pixels[:],dtype=np.float32).reshape((ih,iw,4));x=(uvw[:,0]%1*(iw-1)).round().astype('i4');y=(uvw[:,1]%1*(ih-1)).round().astype('i4');mapped=pixels[y,x,:3];c=np.where((t==17)[:,None],mapped,np.maximum(c,.04));c=np.clip(c,.002,1.)
 m=bpy.data.meshes.new(car+' actual cutaway');m.from_pydata(xyz.tolist(),[],remap.reshape(-1,3).tolist());m.update();ob=bpy.data.objects.new(car,m);bpy.context.collection.objects.link(ob)
 color=m.color_attributes.new(name='sourcecolor',type='FLOAT_COLOR', domain='POINT'); rgba=np.ones((len(ids),4),dtype=np.float32);rgba[:,:3]=c;color.data.foreach_set('color',rgba.ravel());m.color_attributes.active_color=color
 scene=bpy.context.scene;scene.render.engine='BLENDER_WORKBENCH';scene.display.shading.light='STUDIO';scene.display.shading.color_type='VERTEX';scene.display.shading.show_shadows=True;scene.display.shading.show_cavity=True;scene.display.shading.cavity_type='BOTH';scene.display.shading.show_specular_highlight=True;scene.display.shading.background_type='WORLD';scene.world.color=(.10,.11,.13);scene.render.resolution_x=1000;scene.render.resolution_y=720;scene.render.resolution_percentage=100
 bpy.ops.object.camera_add(location=(2.55,-3.0,3.7));cam=bpy.context.object;scene.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=3.5;cam.rotation_euler=(Vector((0,0,.8))-cam.location).to_track_quat('-Z','Y').to_euler();scene.render.filepath=str(out/(car+'-cut.png'));bpy.ops.render.render(write_still=True)
 print(car,'actual source cutaway',len(faces),'triangles',flush=True)

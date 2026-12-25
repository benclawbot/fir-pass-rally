import bpy,sys,json,numpy as np
from pathlib import Path
from mathutils import Vector
p=sys.argv[-1]
with bpy.data.libraries.load(p,link=False) as(d,t):t.objects=d.objects;t.materials=d.materials;t.images=d.images
for o in list(bpy.context.scene.objects):bpy.data.objects.remove(o,do_unlink=True)
objs=[]
for o in t.objects:
 if not o or o.type!='MESH' or o.name in ('Ground','Windscreen_for_lattice') or o.name.startswith('Duplication_'):continue
 bpy.context.collection.objects.link(o);objs.append(o)
names=sorted({m.name for o in objs for m in o.data.materials if m});matid={n:i for i,n in enumerate(names)}
texs=['']+sorted({nd.image.name for o in objs for m in o.data.materials if m and m.use_nodes and m.node_tree for nd in m.node_tree.nodes if nd.type=='TEX_IMAGE' and nd.image})
for i,n in enumerate(texs):
 if i and bpy.data.images[n].packed_file:Path('tex-'+str(i)+'.png').write_bytes(bpy.data.images[n].packed_file.data)
def props(m):
 if not m:return -1,0
 tex=next((nd.image.name for nd in m.node_tree.nodes if nd.type=='TEX_IMAGE' and nd.image),'') if m.use_nodes and m.node_tree else ''
 return matid.get(m.name,-1),texs.index(tex)
wobjs={'Rim','Rim_cap','Tyre'}
for o in objs:
 for mod in o.modifiers:
  if mod.type=='SUBSURF':mod.levels=0 if o.name in wobjs else min(mod.render_levels,1)
bpy.context.view_layer.update();g=bpy.context.evaluated_depsgraph_get();allpos=[];allnorm=[];alluv=[];allmat=[];alltex=[];alljoint=[];allobj=[];summary=[]
for oi,o in enumerate(objs):
 e=o.evaluated_get(g);me=e.to_mesh();me.calc_loop_triangles();N=len(me.loop_triangles)
 if not N:e.to_mesh_clear();continue
 vid=np.empty(N*3,dtype='i4');me.loop_triangles.foreach_get('vertices',vid);vid=vid.reshape(-1,3)
 lid=np.empty(N*3,dtype='i4');me.loop_triangles.foreach_get('loops',lid);lid=lid.reshape(-1,3)
 area=np.empty(N,dtype='f4');me.loop_triangles.foreach_get('area',area);mi=np.empty(N,dtype='i4');me.loop_triangles.foreach_get('material_index',mi)
 pv=np.empty(len(me.vertices)*3,dtype='f4');me.vertices.foreach_get('co',pv);pv=pv.reshape(-1,3);M=np.array(o.matrix_world,dtype='f4');pv=pv@M[:3,:3].T+M[:3,3]
 ln=np.empty(len(me.corner_normals)*3,dtype='f4');me.corner_normals.foreach_get('vector',ln);ln=ln.reshape(-1,3);NM=np.array(o.matrix_world.to_3x3().inverted_safe().transposed(),dtype='f4');ln=ln@NM.T;ln/=np.maximum(np.linalg.norm(ln,axis=1)[:,None],1e-12)
 luv=np.zeros((len(me.loops),2),dtype='f4')
 if me.uv_layers.active:me.uv_layers.active.data.foreach_get('uv',luv.reshape(-1))
 mp=np.asarray([props(x) for x in me.materials] or [(-1,0)],dtype='i4');pos=pv[vid];norm=ln[lid];uv=luv[lid];m=mp[np.minimum(mi,len(mp)-1)];valid=area>=1e-9
 if o.name in wobjs:
  center=pos.mean(1);valid&=(abs(center[:,1]+1.528)<=.43)&(abs(center[:,2]-.363)<=.43)&(abs(center[:,0]-.712)<=.30)
 pos=pos[valid];norm=norm[valid];uv=uv[valid];m=m[valid];count=len(pos)
 for refl,dy,joint in ([(1,0,0)] if o.name not in wobjs else [(1,0,3),(-1,0,4),(1,2.82,1),(-1,2.82,2)]):
  q=pos.copy();n=norm.copy();u=uv.copy();q[:,:,0]*=refl;n[:,:,0]*=refl;q[:,:,1]+=dy;q[:,:,:2]*=-1;n[:,:,:2]*=-1;q=(q-np.asarray([0,.1179,.068],dtype='f4'))*(4.67/4.60)
  if refl<0:q=q[:,[0,2,1]];n=n[:,[0,2,1]];u=u[:,[0,2,1]]
  allpos.append(q);allnorm.append(n);alluv.append(u);allmat.append(m[:,0].astype('i2'));alltex.append(m[:,1].astype('u1'));alljoint.append(np.full(count,joint,dtype='u1'));allobj.append(np.full(count,oi,dtype='u1'))
 summary.append({'name':o.name,'triangles':count*(4 if o.name in wobjs else 1),'materialNames':sorted({names[k] for k in np.unique(m[:,0]) if k>=0})});e.to_mesh_clear()
out={k:np.concatenate(v) for k,v in [('pos',allpos),('normal',allnorm),('uv',alluv),('mat',allmat),('tex',alltex),('joint',alljoint),('obj',allobj)]};out.update(names=np.asarray(names),texs=np.asarray(texs),objects=np.asarray([o.name for o in objs]))
np.savez_compressed('source-budget.npz',**out);Path('source-budget-report.json').write_text(json.dumps(summary,indent=2));print(len(out['pos']))

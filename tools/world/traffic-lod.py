"""V62 QEM traffic LODs; preserve material ranges and actual joint indices.
Authentic street player geometry remains byte-identical to V61. Generic
close meshes already have reasonable budgets; far LODs reduce visible cost.
"""
import bpy,struct,gzip,json,hashlib
from pathlib import Path
root=Path('dist/assets/world-traffic')
def lod(k,meta,groups,target,label):
 verts=[];faces=[[],[]]
 for key,tri in groups.items():
  if not tri:continue
  idx={};positions=[];local=[]
  for f in tri:
   ix2=[]
   for j in f:
    p=tuple(round(x,5) for x in vv[j][:3])
    if p not in idx:idx[p]=len(positions);positions.append(p)
    ix2.append(idx[p])
   if len(set(ix2))==3:local.append(ix2)
  if not local:continue
  mesh=bpy.data.meshes.new('lod');mesh.from_pydata(positions,[],local);mesh.update()
  obj=bpy.data.objects.new('lod',mesh);bpy.context.collection.objects.link(obj);bpy.context.view_layer.objects.active=obj
  part,*rgb=key;floor=42 if part%32 in [0,2,8,9] else 12
  mod=obj.modifiers.new('QEM','DECIMATE');mod.ratio=min(1.0,max(floor/len(local),target/meta['triangles']));bpy.context.view_layer.update()
  e=obj.evaluated_get(bpy.context.evaluated_depsgraph_get());me=e.to_mesh();me.calc_loop_triangles();base=len(verts)
  for v in me.vertices:verts.append(struct.pack('<3f4h4B',*v.co,*[round(x*32767) for x in v.normal],29500,*rgb,part))
  for t in me.loop_triangles:faces[part%32==2].extend([base+j for j in t.vertices])
  e.to_mesh_clear();bpy.data.objects.remove(obj,do_unlink=True);bpy.data.meshes.remove(mesh)
 n=len(faces[0])+len(faces[1]);data=struct.pack('<8s4I',b'FIRCAR01',len(verts),n,len(faces[0]),24)+b''.join(verts)+struct.pack('<%dI'%n,*faces[0],*faces[1])
 payload=gzip.compress(data,compresslevel=8,mtime=0);sha=hashlib.sha256(payload).hexdigest();name=k+'-'+label+'-'+sha[:12]+'.bin.gz';(root/name).write_bytes(payload)
 return {'file':'world-traffic/'+name,'sha256':sha,'vertices':len(verts),'triangles':n//3}
for k in ('bmw','ferrari'):
 meta=json.loads((root/(k+'.json')).read_text());raw=gzip.decompress((Path('dist/assets')/meta['file']).read_bytes());_,nv,ni,ns,stride=struct.unpack_from('<8s4I',raw)
 vv=[struct.unpack_from('<3f4h4B',raw,24+i*stride) for i in range(nv)];ix=struct.unpack_from('<%dI'%ni,raw,24+nv*stride)
 groups={}
 for i in range(0,ni,3):
  a,b,c=ix[i:i+3];key=(vv[a][10],vv[a][7],vv[a][8],vv[a][9]);groups.setdefault(key,[]).append((a,b,c))
 if k in ('bmw','ferrari'):meta['npc']=lod(k,meta,groups,48000,'npc-close')
 meta['npcFar']=lod(k,meta,groups,7500,'npc-far')
 (root/(k+'.json')).write_text(json.dumps(meta,indent=2));print(k,meta.get('npc'),meta['npcFar'],flush=True)

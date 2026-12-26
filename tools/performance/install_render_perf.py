#!/usr/bin/env python3
"""Exact roof-camera geometry and zero-weight reflection savings. No LoD/quality changes.
Use: python render-perf-patch.py --bundle dist/rally.js [--out candidate.js] [--assets dist/assets]
Rebuilds immutable, per-source/axle/page bounding boxes from the six actual packed meshes.
"""
import argparse, base64, gzip, hashlib, json, re, struct
from pathlib import Path
from array import array
import sys
a=argparse.ArgumentParser();a.add_argument('--bundle',required=True,type=Path);a.add_argument('--out',type=Path);a.add_argument('--assets',type=Path);a=a.parse_args()
s=a.bundle.read_text(); assets=a.assets or a.bundle.parent/'assets'; dest=a.out or a.bundle
if 'RALLY_BAKED_BODY_BOUNDS_V75' in s: print('already installed'); sys.exit()
def one(old,new):
 global s
 if s.count(old)!=1: raise ValueError('Missing or duplicate anchor: '+old[:95])
 s=s.replace(old,new,1)
def load(p):return json.loads(re.search(p,s,re.S)[1])
models={'works':load(r'const works=(\{.*?\});\nconst fleet='),**load(r'const fleet=\{works,\.\.\.(\{.*?\})\};\n'),**load(r'const streetFleet=(\{.*?\});if\(RallyWorld.enabled\(\)\)')}
tables={}
for name,row in models.items():
 raw=(assets/row['file']).read_bytes()
 if hashlib.sha256(raw).hexdigest()!=row['sha256']: raise ValueError('Asset digest mismatch: '+name)
 b=gzip.decompress(raw); nv,ni,solid,stride=struct.unpack_from('<IIII',b,8)
 assert b[:8]==b'FIRCAR01' and nv==row['vertices'] and ni==row['triangles']*3 and solid%3==0
 pos=[struct.unpack_from('<fff',b,24+j*stride) for j in range(nv)]
 axle=[b[47+j*stride]>>5 for j in range(nv)]
 ix=array('I');ix.frombytes(b[24+nv*stride:]); assert len(ix)==ni
 if sys.byteorder!='little':ix.byteswap()
 enc=bytearray()
 for start,end in [(0,solid),(solid,ni)]:
  for first in range(start,end,2304):
   buckets=[[],[],[],[],[]]
   for j in ix[first:min(end,first+2304)]:buckets[axle[j] if axle[j]<5 else 0].append(pos[j])
   mask=sum((bool(q)<<k) for k,q in enumerate(buckets));enc.append(mask)
   for q in buckets:
    if q:
     x,y,z=zip(*q);enc.extend(struct.pack('<6f',min(x),min(y),min(z),max(x),max(y),max(z)))
 tables[row['sha256']]=[nv,ni,solid,base64.b64encode(enc).decode()]
 print(f'{name}: {ni//3} tris, {len(enc)} baked bytes')
fn="""
// RALLY_BAKED_BODY_BOUNDS_V75. Each row is keyed by the production mesh digest,
// not model name. Bounds are lossless float32 extrema of the original vertices,
// for each original index page and its separately animated axles. No mesh rewrite.
const bodyBoundsV75=TABLE;
function loadBodyBoundsV75(buffers,src){
 const row=bodyBoundsV75[src?.sha256];
 if(!row||row[0]!==buffers.vertices.byteLength/buffers.stride||row[1]!==buffers.index.length||row[2]!==buffers.solid)return null;
 const payload=row[3],abc="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
 const size=payload.length*3/4-(payload.endsWith("==")?2:payload.endsWith("=")?1:0);
 const b=new Uint8Array(size);let bits=0,val=0,offset=0;
 for(let k=0;k<payload.length;k++){const q=abc.indexOf(payload[k]);if(q<0)break;
   val=(val<<6)|q;bits+=6;if(bits>=8){bits-=8;b[offset++]=(val>>bits)&255;}}
 if(offset!==size)return null;
 const dv=new DataView(b.buffer);let o=0;const pages=[];
 for(const [begin,end] of [[0,buffers.solid],[buffers.solid,buffers.index.length]]){
  const page=[];pages.push(page);
  for(let first=begin;first<end;first+=2304){if(o>=size)return null;const mask=b[o++],active=[];
   for(let a=0;a<5;a++)if(mask&(1<<a)){if(o+24>size)return null;const bounds=[];
    for(let j=0;j<6;j++,o+=4)bounds.push(dv.getFloat32(o,true));active.push([a,bounds]);}
   if(!active.length)return null;page.push({first,last:Math.min(end,first+2304),active});
  }
 }
 return o===size?pages:null;
}
""".replace("TABLE",json.dumps(tables,separators=(',',':')))
one('function roofCullRanges(buffers){',fn+'\nfunction roofCullRanges(buffers,src){')
one(' const pages=[];\n function make(start,end){',' const cached=loadBodyBoundsV75(buffers,src),pages=cached||[];\n function make(start,end){')
one(' if(!batches(0,buffers.solid)||!batches(buffers.solid,buffers.index.length))return null;',' if(!cached&&(!batches(0,buffers.solid)||!batches(buffers.solid,buffers.index.length)))return null;')
if 'stage?.world?roofCullRanges(buffers):null;' in s:
 one('stage?.world?roofCullRanges(buffers):null;', 'roofCullRanges(buffers,'+('spec' if 'function stageBody(bytes,spec)' in s else 'sedan')+');')
else:raise ValueError('unexpected roof dispatch')
one(' const prior=sampledProbe(' if ' const prior=sampledProbe(' in s else ' vec3 prior=sampledProbe(',''' if(probeBlend.x==0.)return sampledProbe(oldProbe,previousOrigin.xyz,pos,dir,wetRoughness);
 if(probeBlend.x==1.)return sampledProbe(probe,currentOrigin.xyz,pos,dir,wetRoughness);
 vec3 prior=sampledProbe(''')
# These uniforms are constant across the complete draw; no derivative discontinuity
# (and the cubemap sampling is explicit LOD). Nobody changes temporal blending.
for old,new in [
 ('mix(textureLod(oldProbe,at,4.).rgb,textureLod(probe,at,4.).rgb,probeBlend.x)',
  '(probeBlend.x==1.?textureLod(probe,at,4.).rgb:probeBlend.x==0.?textureLod(oldProbe,at,4.).rgb:mix(textureLod(oldProbe,at,4.).rgb,textureLod(probe,at,4.).rgb,probeBlend.x))'),
 ('mix(textureLod(npcPrevious,q,lod).rgb,textureLod(npcLive,q,lod).rgb,npcProbe.y)','(npcProbe.y==1.?textureLod(npcLive,q,lod).rgb:npcProbe.y==0.?textureLod(npcPrevious,q,lod).rgb:mix(textureLod(npcPrevious,q,lod).rgb,textureLod(npcLive,q,lod).rgb,npcProbe.y))'),
 ('mix(textureLod(roadOld,at,level).rgb,textureLod(roadLive,at,level).rgb,roadCapture.x)','(roadCapture.x==1.?textureLod(roadLive,at,level).rgb:roadCapture.x==0.?textureLod(roadOld,at,level).rgb:mix(textureLod(roadOld,at,level).rgb,textureLod(roadLive,at,level).rgb,roadCapture.x))')
]:one(old,new)
# Unconditionally computed very expensive analytic HDRI landscape contributes zero
# on completely dry open-world roads. This is a draw-uniform skip, not a threshold.
one('if(tag>=50&&tag<=58){vec3 rr=reflect(normalize(ray),normalize(n));float glint=', 'if(worldSky.y>0.&&tag>=50&&tag<=58){vec3 rr=reflect(normalize(ray),normalize(n));float glint=')
# Light passes, source vertex stream, car shading, camera and framebuffer dimensions unchanged.
dest.write_text(s); print('Wrote',dest)

#!/usr/bin/env python3
"""Merge the original world asset kit and separately authored original prop kit.
The existing FIRASSET loader can verify every offset, bound and digest.
"""
import argparse,gzip,hashlib,json,struct
from pathlib import Path
ap=argparse.ArgumentParser();ap.add_argument('base_manifest',type=Path);ap.add_argument('prop_manifest',type=Path);ap.add_argument('out',type=Path)
a=ap.parse_args()
keys={
 'roadside_bus_shelter':'prop_bus_shelter','roadside_direction_post':'prop_direction_sign',
 'roadside_dry_stone_wall':'prop_stone_wall','roadside_culvert_grate':'prop_culvert',
 'roadside_wooden_bench':'prop_bench','roadside_mailbox':'prop_mailbox',
 'village_produce_kiosk':'prop_market_kiosk','farm_timber_shed':'prop_farm_shed','farm_produce_crates':'prop_produce_crates'}
models={};raw=bytearray();schema=None;layout=None
for p,is_prop in [(a.base_manifest,False),(a.prop_manifest,True)]:
 m=json.loads(p.read_text());packed=(p.parent/m['pack']).read_bytes()
 assert hashlib.sha256(packed).hexdigest()==m['sha256']
 b=gzip.decompress(packed);assert b[:8]==b'FIRASSET';h,n=struct.unpack_from('<II',b,8);j=json.loads(b[16:16+h]);payload=b[16+h:];assert n==len(payload)
 if schema is None:schema=j['schema'];layout=j['layout']
 assert j['schema']==schema and j['layout']==layout
 for k,v in j['models'].items():
  dest=keys[k] if is_prop else k
  assert dest not in models
  start=v['byteOffset'];length=v['byteLength'];assert length==v['quads']*192
  models[dest]={**v,'byteOffset':len(raw)}
  raw.extend(payload[start:start+length])
h=json.dumps({'schema':schema,'layout':layout,'models':models},separators=(',',':')).encode()
full=b'FIRASSET'+struct.pack('<II',len(h),len(raw))+h+raw
gz=gzip.compress(full,compresslevel=9,mtime=0);sha=hashlib.sha256(gz).hexdigest();pack=f'world-assets-{sha[:14]}.bin.gz'
a.out.mkdir(parents=True,exist_ok=True);(a.out/pack).write_bytes(gz)
manifest={'schema':schema,'layout':layout,'pack':pack,'sha256':sha,'bytes':len(gz),'rawBytes':len(full),'models':models}
(a.out/'world-assets.json').write_text(json.dumps(manifest,indent=2)+'\n');print(len(models),'models;',sum(v['quads'] for v in models.values()),'quads;',len(gz),'bytes;',pack)

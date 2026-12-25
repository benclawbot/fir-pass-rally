#!/usr/bin/env python3
"""Merge immutable V62 world asset and original shoreline packs; verify offsets and hashes."""
import argparse,gzip,hashlib,json,struct
from pathlib import Path
ap=argparse.ArgumentParser();ap.add_argument('base',type=Path);ap.add_argument('shore',type=Path);ap.add_argument('out',type=Path);a=ap.parse_args()
models={};raw=bytearray();schema=None;layout=None
for p in [a.base,a.shore]:
    m=json.loads(p.read_text());packed=(p.parent/m['pack']).read_bytes()
    assert hashlib.sha256(packed).hexdigest()==m['sha256']
    b=gzip.decompress(packed);assert b[:8]==b'FIRASSET'
    h,n=struct.unpack_from('<II',b,8);j=json.loads(b[16:16+h]);payload=b[16+h:];assert n==len(payload)
    if schema is None:schema=j['schema'];layout=j['layout']
    assert j['schema']==schema and j['layout']==layout
    for k,v in j['models'].items():
        assert k not in models and (p==a.base or k.startswith('prop_shore_'))
        start=v['byteOffset'];length=v['byteLength'];assert length==v['quads']*192
        models[k]={**v,'byteOffset':len(raw)}
        raw.extend(payload[start:start+length])
h=json.dumps({'schema':schema,'layout':layout,'models':models},separators=(',',':')).encode()
full=b'FIRASSET'+struct.pack('<II',len(h),len(raw))+h+raw
gz=gzip.compress(full,compresslevel=9,mtime=0);sha=hashlib.sha256(gz).hexdigest();pack=f'world-assets-{sha[:14]}.bin.gz'
a.out.mkdir(parents=True,exist_ok=True);(a.out/pack).write_bytes(gz)
manifest={'schema':schema,'layout':layout,'pack':pack,'sha256':sha,'bytes':len(gz),'rawBytes':len(full),'models':models}
(a.out/'world-assets.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(len(models),'models;',sum(v['quads'] for v in models.values()),'quads;',len(gz),'bytes;',pack)

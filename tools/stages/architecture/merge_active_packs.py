"""Merge ONLY the new Blender house geometry into active immutable V55 stage blobs.
The source generator's recovered geometry is checked against live content; preserve newer
hand-authored sign directions, all non-building scenery, road samples, collisions and foliage.
"""
import argparse,pathlib,json,gzip,struct,hashlib,collections,numpy as np
p=argparse.ArgumentParser();p.add_argument('active');p.add_argument('generated');p.add_argument('out');a=p.parse_args()
B=pathlib.Path(a.active);N=pathlib.Path(a.generated);O=pathlib.Path(a.out);O.mkdir(parents=True,exist_ok=True)
old={d['id']:d for d in json.load(open(B/'manifest.json'))};new={d['id']:d for d in json.load(open(N/'manifest.json'))}
models=json.load(open(pathlib.Path(__file__).parent.parent/'house-models.json'))['models']
expected={
 'ouninpohja':{548:(114,'finland_yellow_farm'),1196:(114,'finland_falu_barn')},
 'monte-lerno':{836:(62,'sardinia_lookout')},
 'turini-entrevaux':{k:(114,'alpine_chalet') for k in [308,524,740,1004,1460,1820]},
 'sweet-lamb':{908:(90,'welsh_stone_cottage')}
}
def get(p):
 b=gzip.decompress(p.read_bytes());assert b[:8]==b'FIRTOUR1';n,g,t=struct.unpack_from('<III',b,8);assert 20+n+g+t==len(b)
 return json.loads(b[20:20+n]),np.frombuffer(b,'<f4',g//4,20+n).reshape(-1,4,12),b[20+n+g:]
def tag(r):return int(np.frombuffer(r,'<f4')[11])
reports={}
for id,cells in expected.items():
 m,oldgeo,fol=get(B/old[id]['pack']);q,newgeo,nfol=get(N/new[id]['pack'])
 assert m['course']==q['course'] and m['groups']==q['groups'],id
 ac={r[0]:oldgeo[r[1]//4:(r[1]+r[3])//4] for r in m['ranges']};bc={r[0]:newgeo[r[1]//4:(r[1]+r[3])//4] for r in q['ranges']}
 assert ac.keys()==bc.keys(),id
 updated={};report={'old':old[id]['pack'],'stageCourseIdentical':True,'foliageBytesPreserved':len(fol),'houseCells':{}}
 for k,(expected_remove,model) in cells.items():
  ar=ac[k];br=bc[k];x=collections.Counter(r.tobytes() for r in ar);y=collections.Counter(r.tobytes() for r in br)
  rem=collections.Counter({r:c for r,c in (x-y).items() if tag(r)!=34});add=collections.Counter({r:c for r,c in (y-x).items() if tag(r)!=34})
  assert sum(rem.values())==expected_remove,(id,k,sum(rem.values()))
  assert sum(add.values())==models[model]['quads'],(id,k,sum(add.values()),models[model]['quads'])
  appropriate={20,22,23,24,25,26,27,28,31,36,44,46,47}
  assert all(tag(r) in appropriate for r in list(rem)+list(add)),(id,k)
  keep=[];rm=rem.copy()
  for r in ar:
   b=r.tobytes()
   if rm[b]>0:rm[b]-=1
   else:keep.append(r)
  assert sum(rm.values())==0
  fresh=[];ad=add.copy()
  for r in br:
   b=r.tobytes()
   if ad[b]>0:ad[b]-=1;fresh.append(r)
  assert sum(ad.values())==0
  ret=np.concatenate([np.asarray(keep),np.asarray(fresh)]).astype('<f4');updated[k]=ret
  report['houseCells'][str(k)]={'model':model,'removedOldBuildingQuads':expected_remove,'insertedModelQuads':len(fresh),'preservedOtherQuads':len(keep),'oldTag34Preserved':sum(int(r[0,11])==34 for r in ar)}
 # Reassemble active cells in original order, individual unaffected geometry exactly equal.
 ranges=[];allcells=[];nv=0
 for r in m['ranges']:
  k=r[0];v=updated.get(k,ac[k]); nr=list(r);nr[1]=nv;nr[3]=len(v)*4
  if k in updated and len(r)>=8:nr[4:8]=[*v[:,:,:2].reshape(-1,2).min(0).round().astype(int).tolist(),*v[:,:,:2].reshape(-1,2).max(0).round().astype(int).tolist()]
  if k not in updated:assert v.tobytes()==ac[k].tobytes()
  assert v[:r[2]//4].tobytes()==ac[k][:r[2]//4].tobytes(),'paved geometry changed'
  ranges.append(nr);allcells.append(v);nv+=len(v)*4
 m['ranges']=ranges;g=np.concatenate(allcells).tobytes();meta=json.dumps(m,separators=(',',':'),ensure_ascii=False).encode()
 raw=b'FIRTOUR1'+struct.pack('<III',len(meta),len(g),len(fol))+meta+g+fol
 zz=gzip.compress(raw,compresslevel=5,mtime=0);sha=hashlib.sha256(zz).hexdigest();name=id+'-'+sha[:14]+'.bin.gz';(O/name).write_bytes(zz)
 old[id].update(pack=name,sha=sha,geometryVertices=nv)
 # Strong final round-trip check
 actual,ag,af=get(O/name);assert actual['course']==q['course'] and af==fol and len(ag)*4==nv
 report.update(new=name,oldGeometryQuads=len(oldgeo),newGeometryQuads=len(ag),nonhouseCellsBitIdentical=len(ranges)-len(cells),foliageHash=hashlib.sha256(fol).hexdigest(),packBytes=len(zz))
 reports[id]=report
(O/'manifest.json').write_text(json.dumps(list(old.values()),indent=2,ensure_ascii=False)+'\n')
(O/'house-pack-verification.json').write_text(json.dumps(reports,indent=2))
print(json.dumps(reports,indent=2))

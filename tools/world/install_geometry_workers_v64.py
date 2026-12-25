#!/usr/bin/env python3
"""Patch only mesh intake and embed bounded pool. Build worker from the exact
final bundle's WorldGeography/WorldLake/WorldRender module bytes. No stale
standalone source or loss of V63 lake/contact hooks. Run AFTER all installers.
"""
from pathlib import Path
import sys,argparse,hashlib,re
p=argparse.ArgumentParser(description=__doc__);p.add_argument('targets',nargs='+',type=Path);p.add_argument('--worker',type=Path,required=True);a=p.parse_args();here=Path(__file__).resolve().parent
def once(s,o,n):
 if n in s:return s
 if s.count(o)!=1:raise SystemExit('unrecognized/duplicate anchor: '+o[:100])
 return s.replace(o,n,1)
def patch_load(s):
 s=once(s,'function gridTile(i,j,detail){return makeMesh(gl,makeTerrain(world,i,j,detail,true),!mayClipTile(i,j));}','function gridTile(i,j,detail,provided=null){return makeMesh(gl,provided??makeTerrain(world,i,j,detail,true),!mayClipTile(i,j));}')
 s=once(s,'function load(ix,iz,detail){','function load(ix,iz,detail,generated=null){')
 s=once(s,'terrain:gridTile(ix,iz,detail),road:makeMesh(gl,makeRoad(world,ix,iz))','terrain:gridTile(ix,iz,detail,generated?.terrain),road:makeMesh(gl,generated?.road??makeRoad(world,ix,iz))')
 s=once(s,'tile.terrain=gridTile(ix,iz,detail);','tile.terrain=gridTile(ix,iz,detail,generated?.terrain);')
 return s
def extract(s,token,ret):
 j=s.index(token);start=s.rfind('(function(root,factory)',0,j)
 end=s.index(ret,j)+len(ret)
 tail=s.index('\n});',end)+4
 assert start>=0 and tail>start
 return s[start:tail]+'\n'
bundle=None
for path in a.targets:
 s=patch_load(path.read_text())
 if path.name.startswith('rally'):
  # Remove old embedded pool if re-running, then extract exact modules.
  s=re.sub(r'/\* WORLD_GEOMETRY_WORKERS_V64:.*?/\* END_WORLD_GEOMETRY_WORKERS_V64 \*/\n?', '',s,flags=re.S)
  geo=extract(s,'else root.WorldGeography=api;','return {create,drawMap,loadMapTerrain,terrainColor,SURFACES};')
  lake=extract(s,'root.WorldLake=a;','return {build,create,shade,reflectedMatrix,landVertex,contact,convexHull,visibleHull};')
  render=extract(s,'root.WorldRender=api;','return {create,shade,vertexShader,driveHeight,colliders,layout:houses,makeTerrain,makeRoad,features,lattice,roadSupport,SHOULDER};')
  modules=geo+lake+render
  assert 'WorldLake?.contact' in render and 'WORLD_GRID_V64' in render and 'GEO_DIRECT_NEAREST_V64' in geo,'worker must use actual optimized bundle and lake contact'
  digest=hashlib.sha256(modules.encode()).hexdigest()
  pool=(here/'geometry-workers-v64.js').read_text().replace('__GEOMETRY_FINGERPRINT_V64__',digest)
  body=(here/'geometry-worker-body-v64.js').read_text().replace('__GEOMETRY_FINGERPRINT_V64__',digest)
  marker=s.index('(function(root,factory)',s.index('/* WORLD_LAKE_V63 */'))
  s=s[:marker]+pool+'\n'+s[marker:]
  a.worker.write_text('// Exact runtime geometry modules, SHA-256 '+digest+'\n'+modules+body)
  bundle=digest
 path.write_text(s);print('patched geometry worker intake',path)
if not bundle:raise SystemExit('must provide final rally.js bundle')
print('worker module fingerprint',bundle,a.worker)

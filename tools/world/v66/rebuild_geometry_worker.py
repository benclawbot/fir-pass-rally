#!/usr/bin/env python3
"""Extract the *final* runtime's authoritative geometry and bind an immutable worker.
Old releases retain their own worker and never accept mismatched geometry.
"""
import argparse, hashlib, re
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('runtime',type=Path)
args=p.parse_args()
here=Path(__file__).resolve().parent.parent
s=args.runtime.read_text()
s,n=re.subn(r'/\* WORLD_GEOMETRY_WORKERS_V64:.*?/\* END_WORLD_GEOMETRY_WORKERS_V64 \*/\n?', '',s,flags=re.S)
assert n==1,"Expected one existing worker pool"
def module(token):
    j=s.index(token)
    start=s.rfind('(function(root,factory)',0,j)
    end=s.index('\n});',j)+4
    assert 0<=start<j<end
    return s[start:end]+'\n'
geo=module('else root.WorldGeography=api;')
lake=module('root.WorldLake=a;')
render=module('root.WorldRender=api;')
assert 'return {create,drawMap,loadMapTerrain,terrainColor,SURFACES' in geo
assert 'return {build,create,shade,reflectedMatrix,landVertex,contact' in lake
assert 'return {create,shade,vertexShader,driveHeight,colliders' in render
assert 'WorldLake?.contact' in render and 'WORLD_GRID_V64' in render and 'GEO_DIRECT_NEAREST_V64' in geo
modules=geo+lake+render
digest=hashlib.sha256(modules.encode()).hexdigest()
worker='world-geometry-worker-'+digest[:16]+'.js'
pool=(here/'geometry-workers-v64.js').read_text().replace('__GEOMETRY_FINGERPRINT_V64__',digest).replace('world-geometry-worker-v64.js',worker)
body=(here/'geometry-worker-body-v64.js').read_text().replace('__GEOMETRY_FINGERPRINT_V64__',digest)
marker=s.index('(function(root,factory)',s.index('/* WORLD_LAKE_V63 */'))
s=s[:marker]+pool+'\n'+s[marker:]
dst=args.runtime.parent/worker
dst.write_text('// Exact runtime geometry modules, SHA-256 '+digest+'\n'+modules+body)
args.runtime.write_text(s)
print(worker,digest,hashlib.sha256(dst.read_bytes()).hexdigest(),sep='\n')

#!/usr/bin/env python3
"""Avoid explicit array constructors on mobile GLSL ES drivers.
Keep exactly seven original physical weights and constant lookup values."""
from pathlib import Path
import re,sys
p=Path(sys.argv[1]);s=p.read_text()
old='float weights[7]=float[7](worldRoadA.x,worldRoadA.y,worldRoadA.z,worldRoadA.w,worldRoadB.x,worldRoadB.y,worldRoadB.z);'
assert s.count(old)==1
s=s.replace(old,'/* MOBILE_GLSL_ARRAY_COMPAT: retain all seven weights without array constructor. */',1)
assert s.count('float w=max(0.,weights[i]);')==1
s=s.replace('float w=max(0.,weights[i]);','float w=max(0.,i==0?worldRoadA.x:i==1?worldRoadA.y:i==2?worldRoadA.z:i==3?worldRoadA.w:i==4?worldRoadB.x:i==5?worldRoadB.y:worldRoadB.z);',1)
assert s.count('(weights[0]+weights[1])/total')==1
s=s.replace('(weights[0]+weights[1])/total','(worldRoadA.x+worldRoadA.y)/total',1)
# A second float array constructor in the same shader is unnecessary.
# Values are exact scalars, indexed with the original tile.
regex=r'const vec4 averages\[(\d+)\]=vec4\[\1\]\((.*?)\);'
m=re.search(regex,s)
assert m
v=re.findall(r'vec4\([^()]*\)',m[2]);assert len(v)==int(m[1])
s=s[:m.start()]+('vec4 average= '+''.join(f'tile=={i}?{a}:' for i,a in enumerate(v[:-1]))+v[-1]+';')+s[m.end():]
assert s.count('averages[tile]')==2
s=s.replace('averages[tile]','average')
# Cabin stopwatch masks, exact same values and no explicit array constructor.
old='const int mask[10]=int[10](119,36,93,109,46,107,123,37,127,111);'
assert s.count(old)==1
s=s.replace(old,'int digitMask=digit==0?119:digit==1?36:digit==2?93:digit==3?109:digit==4?46:digit==5?107:digit==6?123:digit==7?37:digit==8?127:111;',1)
assert s.count('mask[digit]')==1
s=s.replace('mask[digit]','digitMask',1)
p.write_text(s)
print('Replaced float/vec4/int array constructors with exact scalar lookups',p)

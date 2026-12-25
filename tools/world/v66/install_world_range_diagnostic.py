#!/usr/bin/env python3
"""Explicit local diagnostic URL flags; defaults bit-identical to V65.2.
worldRange controls draw visibility; worldResident controls retention independently.
No terrain/LOD/texture/resolution/physics edits. Experimental reduced horizon.
"""
from pathlib import Path
import sys
for arg in sys.argv[1:]:
 p=Path(arg);s=p.read_text()
 if 'WORLD_RANGE_DIAGNOSTIC_V66' in s:continue
 def replace(old,new):
  global s
  assert s.count(old)==1,(old[:110],s.count(old));s=s.replace(old,new,1)
 replace('stats={tiles:0,quads:0,bytes:0,draws:0},farRadius=4100,nearRadius=small?650:850;','''stats={tiles:0,quads:0,bytes:0,draws:0},nearRadius=small?650:850;
 // WORLD_RANGE_DIAGNOSTIC_V66: opt-in comparison only, no default change.
 const rangeQuery=typeof location!=='undefined'?new URLSearchParams(location.search):null;
 const askedDraw=Number(rangeQuery?.get('worldRange')||4100),farRadius=[2100,2900,4100].includes(askedDraw)?askedDraw:4100;
 const askedResident=Number(rangeQuery?.get('worldResident')||farRadius),baseResident=[2100,2900,4100].includes(askedResident)?Math.max(farRadius,askedResident):farRadius;
 stats.drawRange=farRadius;stats.residentRange=baseResident+370;''')
 replace('residentRadius=farRadius+370,span=','residentRadius=baseResident+370,span=')
 if 'observe(ms){const next=rallyResolutionStep(' in s:
  replace('function Hs(r,e){const worldMode=!!e["course.json"]?.world;', 'function Hs(r,e){const worldMode=!!e["course.json"]?.world,perfFixedWorld=worldMode&&new URLSearchParams(typeof location!=="undefined"?location.search:"").get("perfFixed")==="1";')
  replace('observe(ms){const next=rallyResolutionStep(', 'observe(ms){if(perfFixedWorld)return;const next=rallyResolutionStep(')
 if 'function snapshot(){const f=median' in s:
  replace('worldDraws:s.world?.draws,opticalFaces:', 'worldDraws:s.world?.draws,worldBytes:s.world?.bytes,worldDrawRange:s.world?.drawRange,worldResidentRange:s.world?.residentRange,opticalFaces:')
  replace("'World tiles '+q.worldTiles+' / pending '+q.worldPending+' · terrain draws '+q.worldDraws", "'World tiles '+q.worldTiles+' / pending '+q.worldPending+' · terrain draws '+q.worldDraws+' · mesh '+((q.worldBytes||0)/1048576).toFixed(1)+' MiB'+'\\nRange draw '+q.worldDrawRange+'m / resident '+q.worldResidentRange+'m'")
 p.write_text(s)

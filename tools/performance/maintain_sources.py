#!/usr/bin/env python3
"""Synchronize source templates with the already integrated resident-car candidate.
Usage: python apply-source-maintenance.py /path/to/Rally-World/repo
Does not edit dist/rally.js, asset bytes, physics, or release entry.
"""
import sys, re
from pathlib import Path
root=Path(sys.argv[1]).resolve()
candidate=(root/'dist/rally.js').read_text()
start=candidate.index('class RallyRecordedEngine',candidate.index('/* RECORDED_DRIVETRAIN */'))
stop=candidate.index('/* END_RECORDED_DRIVETRAIN */',start)
class_body=candidate[start:stop].strip()
checks=[
'const comp=this.compressor=ctx.createDynamicsCompressor();comp.threshold.value=-8;',
"if(ctx.state==='closed'||this.disposed)return;",
"if(ctx.state!=='closed'&&!this.disposed){this.ready=true;onReady();}",
'dispose(){\n  this.disposed=true;this.ready=false;',
]
assert all(k in class_body for k in checks),'Candidate lacks expected resident-car recorded-audio lifecycle changes'
recorded=root/'tools/audio/recorded_engine.js'
old=recorded.read_text()
head=old[:old.index('class RallyRecordedEngine')]
assert 'const rallyRecordedProfiles=__RECORDINGS__;' in head,'Unexpected source template format'
new_recorded=head+class_body+'\n'
patch=root/'tools/performance/install_car_hot_swap.py'
p=patch.read_text()
sentinel='# The recorded-engine source template may already carry the lifecycle guards.'
if sentinel not in p:
 a=p.index("rep('const comp=ctx.createDynamicsCompressor();comp.threshold.value=-8;'")
 b=p.index('rep("const names=[car,',a)
 original=p[a:b].rstrip('\n')
 guard=(
  sentinel+'\n'+
  "rec=s[s.index('class RallyRecordedEngine',s.index('/* RECORDED_DRIVETRAIN */')):s.index('/* END_RECORDED_DRIVETRAIN */')]\n"+
  'rec_guards='+repr(checks)+'\n'+
  'rec_present=[k in rec for k in rec_guards]\n'+
  'if any(rec_present) and not all(rec_present): raise ValueError("Partially upgraded RallyRecordedEngine template")\n'+
  'if not all(rec_present):\n'+'\n'.join(' '+line for line in original.splitlines())+'\n'
 )
 p=p[:a]+guard+p[b:]
 # IMPORTANT: indenting multiline literal source text above would alter its
 # actual JS. Revert the leading space in the inside triple-quoted payload,
 # while keeping Python's rep-call opening and surrounding code indented.
 lines=p.splitlines(keepends=True)
 marker=next(i for i,l in enumerate(lines) if 'if not all(rec_present)' in l)
 inside=False
 for j in range(marker+1,len(lines)):
  if 'rep("const names=[car,' in lines[j]: break
  if inside: 
   assert lines[j].startswith(' ')
   lines[j]=lines[j][1:]
  if lines[j].count("'''")%2: inside=not inside
 p=''.join(lines)
 compile(p,str(patch),'exec')
test=root/'tools/test_brake_lamps.cjs'
t=test.read_text()
updated=t.replace(r'assert.match(src,/const id=sedan.id\|\|"works"/);',r'assert.match(src,/const id=sedan(?:Spec)?\.id\|\|"works"/);')
assert updated!=t or r'const id=sedan(?:Spec)?\.id' in t,'Missing brake-lamp static fixture anchor'
assert 'function vehicleFS(k,sedanSpec=sedan)' in candidate and r'const id=sedanSpec.id||"works";' in candidate,'Unexpected current shader layout'
for path,value in [(recorded,new_recorded),(patch,p),(test,updated)]:
 if path.read_text()!=value:path.write_text(value);print('Updated',path.relative_to(root))
 else:print('Already aligned',path.relative_to(root))

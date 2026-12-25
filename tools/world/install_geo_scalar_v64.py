"""Exact scalar geographic cache, reused in physics, mesh and road building."""
from pathlib import Path
import sys
for f in sys.argv[1:]:
 p=Path(f);s=p.read_text()
 if '/* PERF_SCALAR_GEO_V64 */' in s:continue
 def rep(a,b):
  global s
  assert s.count(a)==1,(a[:75],s.count(a))
  s=s.replace(a,b,1)
 rep('function regionAt(x,z){let r=regions[0]', '/* PERF_SCALAR_GEO_V64 */const memoRegionV64=exact2(regionAtRawV64,16384);function regionAt(x,z){return memoRegionV64(x,z);}function regionAtRawV64(x,z){let r=regions[0]')
 rep('function roadHeight(x,z){let north=', 'const memoRoadHeightV64=exact2(roadHeightRawV64,24576);function roadHeight(x,z){return memoRoadHeightV64(x,z);}function roadHeightRawV64(x,z){let north=')
 rep('function natural(x,z){let m=', 'const memoNaturalV64=exact2(naturalRawV64,24576);function natural(x,z){return memoNaturalV64(x,z);}function naturalRawV64(x,z){let m=')
 rep('function legacyLakeAt(x,z){let best=null,q=Infinity;for(const lake of lakes)', 'function legacyLakeAt(x,z){let best=null,q=Infinity;const v=1+(n(x,z,205,119)-.5)*.13+(n(x,z,72,120)-.5)*.05;for(const lake of lakes)')
 rep('d*=1+(n(x,z,205,119)-.5)*.13+(n(x,z,72,120)-.5)*.05;', 'd*=v;')
 p.write_text(s);print('exact height and region cache installed',p)

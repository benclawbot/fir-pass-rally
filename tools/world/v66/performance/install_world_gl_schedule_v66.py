"""World only: exact camera shader selection and desktop GL cache:
plus exact duplicate uniform and active-program writes on the private GL context.
WRC camera modes, shaders and native GL state unchanged; no Android/iOS method wrappers."""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text();cache='--schedule-only' not in sys.argv
if 'const worldChaseProgramsV66=' in s:raise SystemExit('already installed')
def rep(a,b):
 global s
 assert s.count(a)==1,(s.count(a),a[:120]);s=s.replace(a,b)
rep('let probePrograms=[u,b,f,d,p];function I(x,which=S){', 'let probePrograms=worldMode?[u,b,f,p]:[u,b,f,d,p];const worldChaseProgramsV66=[u,b,f,p,tracking],worldInteriorProgramsV66=[u,b,f,p,g,m,_,y];function I(x,which=worldMode?(x.chase?worldChaseProgramsV66:worldInteriorProgramsV66):S){')
if cache:
 mod=Path(__file__).with_name('world_gl_cache_v66.cjs').read_text().replace("if(typeof module!=='undefined')module.exports=RallyWorldGLCacheV66;",'')
 rep('function Hs(r,e){',mod+'\nfunction Hs(r,e){')
 rep('o=matchMedia("(pointer:coarse)").matches||a<=4096,l=s||o,', 'o=matchMedia("(pointer:coarse)").matches||a<=4096,glCacheV66=worldMode&&!o&&!/Android|iPhone|iPad|iPod/i.test(globalThis.navigator?.userAgent||\"\")?RallyWorldGLCacheV66(t,r):null,l=s||o,')
 rep('optical:{faces:worldProbeFaces,full:worldProbeFull,phase}', 'optical:{faces:worldProbeFaces,full:worldProbeFull,phase},glCache:glCacheV66?{...glCacheV66}:null')
p.write_text(s);print('World-only active program scheduling'+(' + exact GL cache' if cache else '')+' installed:',p)

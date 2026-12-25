from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
if 'const RallyPerfV64=' in s:raise SystemExit('already installed')
def rep(a,b):
 global s
 assert s.count(a)==1,(a[:80],s.count(a))
 s=s.replace(a,b,1)
rep('function Hs(r,e){',(Path(__file__).parent/'perf_overlay_v64.js').read_text()+'\nfunction Hs(r,e){')
rep('let photoExposure=null;function lakeReflection','let photoExposure=null;const perfV64=RallyPerfV64.make(t,i,s?"software":o?"touch":"desktop");function lakeReflection')
# Decorated paint sees the same actual renderer stats object as the public getter.
rep('return{paint:js,cpu:s,resize:$t,','return{paint:perfV64?function(x){perfV64.begin();try{js(x)}finally{perfV64.end(this.stats)}}:js,cpu:s,resize:$t,')
rep('function Ks(r){let e=Zs(),elapsed=Math.max(0,(r-Tt)*.001),t=Math.min(elapsed,.115);','function Ks(r){let e=Zs(),elapsed=Math.max(0,(r-Tt)*.001),t=Math.min(elapsed,.115);if(RallyPerfV64.enabled)RallyPerfV64.frame(elapsed*1000);')
rep('contact=0;for(let s=0;s<i&&!T.done;s++){','contact=0,perfPhysicsStart=RallyPerfV64.enabled?performance.now():0;for(let s=0;s<i&&!T.done;s++){')
rep('rallyTape?.capture(T)}contact>0?','rallyTape?.capture(T)}if(RallyPerfV64.enabled)RallyPerfV64.physics(performance.now()-perfPhysicsStart);contact>0?')
p.write_text(s)

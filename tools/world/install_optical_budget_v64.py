"""V64: world-only cubemap/mirror/rigid-shadow budget. Preserve WRC scheduling."""
import sys
from pathlib import Path
here=Path(__file__).resolve().parent
p=Path(sys.argv[1])
s=p.read_text()
if '/* WORLD_OPTICAL_BUDGET_V64 */' in s:print('already installed');sys.exit(0)
def rep(a,b):
 global s
 if s.count(a)!=1:raise ValueError(f'unmatched optical anchor ({s.count(a)}): {a[:100]!r}')
 s=s.replace(a,b,1)
rep('function Hs(r,e){','/* WORLD_OPTICAL_BUDGET_V64 */\n'+(here/'optical-budget-v64.js').read_text()+'\nfunction Hs(r,e){')
rep('let sun=null;\n function pose(prog,x,view){','let sun=null,shadowCache=null;\n function pose(prog,x,view){')
rep('sun=clip.clone().multiply(aim.invert()).elements;\n  gl.bindFramebuffer(gl.FRAMEBUFFER,target);','''sun=clip.clone().multiply(aim.invert()).elements;
  if(stage?.world){
   const sourceArray=source.toArray();
   if(RallyOpticalBudget.sameCaster(shadowCache,x,sourceArray,shadowFar))return;
   shadowCache=RallyOpticalBudget.casterSnapshot(x,sourceArray,shadowFar);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,target);''')
rep('let probeOld=0,probeLive=0,probeBuild=1,phase=0,snapshot=null,origins=[null,null,null];','''let probeOld=0,probeLive=0,probeBuild=1,phase=0,snapshot=null,origins=[null,null,null];
let worldProbeLast=null,worldPublished=null,worldProbeFaces=0,worldProbeFull=0;''')
rep('function advanceProbe(x,cut){\n if(cut||phase===0){','''function advanceProbe(x,cut){
 const policy=worldMode?RallyOpticalBudget:null;
 // Mode swaps can reuse a complete world-space atlas. Restart only the
 // private, incomplete scratch atlas so it remains a coherent six-face pose.
 if(policy&&!cut&&phase&&!!x.chase!==!!snapshot.chase)phase=0;
 const centreNow=policy&&x.chase?new C(0,0,.86).applyMatrix4(new O().fromArray(x.vehicle.model)).toArray():x.probeWorldOrigin;
 const refresh=!policy||cut||phase!==0||policy.probeNeeded(x,centreNow,worldProbeLast);
 if(refresh){
 if(cut||phase===0){''')
rep('stop=cut?6:Math.min(6,phase+(x.chase?1:2)),dest=','stop=cut?6:Math.min(6,phase+(worldMode||x.chase?1:2)),dest=')
rep('phase=stop;\n if(phase===6){','phase=stop;if(policy){worldProbeFaces+=stop-start;if(cut)worldProbeFull++;}\n if(phase===6){')
rep('texture.filter();origins[dest]=snapshot.probeWorldOrigin;phase=0;','texture.filter();origins[dest]=snapshot.probeWorldOrigin;phase=0;if(policy){worldProbeLast=snapshot;worldPublished=x.t;}')
rep('}\n I(x);\n if(trafficRender)trafficRender.setProbe','''}
 }
 const probeMix=probeOld===probeLive?1:policy?policy.blend(x,worldPublished,phase):phase/6;
 I(x);
 if(trafficRender)trafficRender.setProbe''')
# Only the three active readers use the same completed atlas blend.
a=s.index('function advanceProbe(x,cut){');b=s.index('const worldLens=',a)
z=s[a:b];assert z.count('probeOld===probeLive?1:phase/6')==3
s=s[:a]+z.replace('probeOld===probeLive?1:phase/6','probeMix')+s[b:]
rep('if(worldLens)worldLens.step(x,cut,l,ot);','const probeCut=worldMode?RallyOpticalBudget.hardCut(x,je):cut;\n if(worldLens)worldLens.step(x,cut,l,ot);')
rep('exterior.prepare(x);advanceProbe(x,cut||!je?.chase);','exterior.prepare(x);advanceProbe(x,worldMode?probeCut:cut||!je?.chase);')
rep('advanceProbe(x,cut||!!je?.chase);','advanceProbe(x,worldMode?probeCut:cut||!!je?.chase);')
# Keep the same atlas and render target. WorldLake.plan uses its own matrix,
# movement and weather test instead of a periodic refresh regardless of error.
a='now=f.t||0,changed=!capture||capture.lake!==active||cut||now<capture.t||Math.hypot(f.eye[0]-capture.eye[0],f.eye[1]-capture.eye[1],f.eye[2]-capture.eye[2])>(small?2.4:1.15)||now-capture.t>(small?.09:.055)||matrix.some((v,i)=>i<12&&Math.abs(v-capture.matrix[i])>.015);'
b='now=f.t||0,changed=RallyOpticalBudget.lakeNeeded(f,matrix,capture,active,small,cut);'
rep(a,b)
assert s.count('if(worldMode)lakeReflection(x,cut)')==2
s=s.replace('if(worldMode)lakeReflection(x,cut)','if(worldMode)lakeReflection(x,probeCut||!!x.chase!==!!je?.chase)')
rep('world:worldRender.stats,lakes:lakeRender.stats','world:worldRender.stats,lakes:lakeRender.stats,optical:{faces:worldProbeFaces,full:worldProbeFull,phase}')
p.write_text(s)
print('World optical refresh/cache policy installed',p)

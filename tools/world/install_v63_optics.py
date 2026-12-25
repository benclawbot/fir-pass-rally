"""Install world-only optics on the current integrated V62+ runtime. Idempotent.
Never renames public assets, publishes, or edits the WRC shader generation path.
"""
from pathlib import Path
import sys
here=Path(__file__).resolve().parent
p=Path(sys.argv[1]) if len(sys.argv)>1 else here.parents[1]/'dist/rally.js'
s=p.read_text();mark='/* WORLD_V63_VEHICLE_OPTICS */'
if mark in s:
 # Refresh only our named module if a previous private V63 checkpoint was installed.
 a=s.index('/* World-only vehicle optics.');end='return {shade,camera};\n})();';b=s.index(end,a)+len(end)
 replacement=(here/'optics-v63.js').read_text().strip()
 if s[a:b]!=replacement:p.write_text(s[:a]+replacement+s[b:]);print('Updated existing world-only optics module:',p)
 else:print('World optics already installed:',p)
 sys.exit(0)
def rep(a,b):
 global s
 if s.count(a)!=1:raise ValueError(f'Optics anchor missing / ambiguous: {a[:120]!r} ({s.count(a)})')
 s=s.replace(a,b,1)
a=s.index('/* NPC mesh GPU renderer:');b=s.index('\n})();',s.index('return {draw,traffic};',a))+len('\n})();')
s=s[:a]+(here/'traffic-render.js').read_text().strip()+s[b:]
rep('function Hs(r,e){',mark+'\n'+(here/'optics-v63.js').read_text()+'\nfunction Hs(r,e){')
rep('E=rallyLensAA(x,rallyHdrShader(x,E,hdr));','if(worldMode)E=RallyWorldOptics.shade(x,E);E=rallyLensAA(x,rallyHdrShader(x,E,hdr));')
rep('e.worldTraffic,{small:l,hdr}', 'e.worldTraffic,{small:l,hdr,shadowUnit:c.indexOf("sunDepth"),probeUnit:c.indexOf("probe")}')
rep('I(x);\n if(x.chase){\n  const travel=', '''I(x);
 if(trafficRender)trafficRender.setProbe(probeSlots[probeLive],probeSlots[probeOld],probeOld===probeLive?1:phase/6,We,origins[probeLive],c.indexOf("sunDepth"),solar.matrix);
 if(x.chase){
  const travel=''')
# Outside scene needs sampleable depth for the cockpit-only exterior optical pass:
# use the EXISTING sceneDepth sampler unit, rebinding it for windscreen then
# restoring full-frame depth. No extra framebuffer, sampler slot or depth copy.
rep('sampleDepth=x==="frameTex",A=', 'sampleDepth=x==="frameTex"||(worldMode&&x==="outsideTex"),A=')
rep('return{resize:Z,use:de,filter:ht,get samples()', 'return{resize:Z,use:de,filter:ht,bindOpticsDepth(){if(depthMap){$e("sceneDepth");t.bindTexture(U,depthMap);}},get samples()')
rep('let photoExposure=null;', 'const worldLens=worldMode?RallyWorldOptics.camera(O):null;let photoExposure=null;')
# Advance camera once per presented frame, never per reflection or sky pass.
rep('>6;\n if(x.chase){\n  exterior.prepare(x);','>6;\n if(worldLens)worldLens.step(x,cut,l,ot);\n if(x.chase){\n  exterior.prepare(x);')
rep('M(_.u.vp,x.view);background(_);','M(_.u.vp,x.view);if(worldLens){It.bindOpticsDepth();worldLens.write(t,_.u);}background(_);if(worldLens)Nn.bindOpticsDepth();')
rep('t.uniform4f(output.u.photoOptics,','if(worldLens&&x.chase)worldLens.write(t,output.u);\n t.uniform4f(output.u.photoOptics,')
p.write_text(s);print('World-only vehicle optics installed:',p)

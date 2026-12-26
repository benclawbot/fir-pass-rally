#!/usr/bin/env python3
"""Install full-only engine smoke and contact particles in a Rally World candidate."""
import sys
from pathlib import Path
p=Path(sys.argv[1]);s=p.read_text();module=(Path(__file__).parent/'effects.js').read_text()
def once(a,b):
 global s
 c=s.count(a);assert c==1,(a[:150],c)
 s=s.replace(a,b)
if '// V77_FULL_DAMAGE_FX:' in s: raise RuntimeError('Already installed; apply once on clean Full candidate')
once('function Hs(r,e){',module+'\nfunction Hs(r,e){')
once('const syncYielding=worldMode?()=>{}:RallyBarriers.propRenderer(t,earthVBO,e["earth.raw"]);function js(x){','const damageFX=rallyFullDamageFX(t);\nconst syncYielding=worldMode?()=>{}:RallyBarriers.propRenderer(t,earthVBO,e["earth.raw"]);function js(x){')
once('exterior.paint(x,solar.matrix,cut||!je?.chase);','exterior.paint(x,solar.matrix,cut||!je?.chase);damageFX.draw(x,cut);')
once('It.use();kn(x,x.world,0);Ni.use();Bi(x,!0);','It.use();kn(x,x.world,0);damageFX.draw(x,cut);Ni.use();Bi(x,!0);')
once('cpu:s,hdr,probes:Bn,drops:At.beads.length,','cpu:s,hdr,probes:Bn,drops:At.beads.length,damageFX:damageFX.stats,')
# Cabin agent provides this anchor; install standalone if absent, but avoid
# duplicates in integrated builds. Current physics candidate is chase-only.
if 'It.cabinDamage=' not in s:
 once('if(chase)RallyStage.chaseFrame(It,this,e,feedback);','if(!chase)It.cabinDamage=RallyDamagePrototype.state(this);if(chase)RallyStage.chaseFrame(It,this,e,feedback);')
p.write_text(s)
print('Installed Full-only smoke and high-severity live contact effects')

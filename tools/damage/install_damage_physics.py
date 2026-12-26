#!/usr/bin/env python3
"""Install isolated Surface prototype in a COPY of V75 rally.js. No publish."""
from pathlib import Path
import argparse
p=argparse.ArgumentParser()
p.add_argument('source',type=Path)
p.add_argument('output',type=Path)
a=p.parse_args()
assert a.source.resolve()!=a.output.resolve(),'Use a separate output (no canonical edits)'
s=a.source.read_text()
assert 'RW DAMAGE PROTOTYPE' not in s
core=Path(__file__).with_name('damage-core.js').read_text()
def rep(old,new):
 global s
 if s.count(old)!=1: raise RuntimeError(f'Patch anchor count {s.count(old)}: {old[:130]}')
 s=s.replace(old,new,1)
rep('const RallyWorld=(()=>{',core+'\nconst RallyWorld=(()=>{')
rep("map(c=>({kind:'traffic',x:c.x,z:c.z,heading:c.heading,r:c.width*.5,length:c.length,speed:c.speed}))",
    "map(c=>({kind:'traffic',id:c.id,vehicleKind:c.kind,trafficHeading:c.heading,x:c.x,z:c.z,heading:c.heading,r:c.width*.5,length:c.length,speed:c.speed}))")
rep('for(const o of [...(cache.objects||[]),...trafficContacts]){','const contactObjects=[...(cache.objects||[]),...trafficContacts];\n if(RallyDamagePrototype.active(car))RallyDamagePrototype.worldObserve(car,origin,contactObjects,p.heading+car.yaw);\n for(const o of contactObjects){')
rep('if(!hit)continue;const {ux,uy,pen,along}=hit;car.lat+=pen*',
    'if(!hit)continue;const {ux,uy,pen,along}=hit;if(RallyDamagePrototype.active(car))RallyDamagePrototype.worldContact(car,o,x,y,origin[2],heading,along,ux,uy,pen);car.lat+=pen*')
rep('return insert(index,p,tag);','const o=insert(index,p,tag);o.damageId="face:"+i;return o;')
rep("o={b,kind:'trunk',x,y,r};","o={b,kind:'trunk',x,y,r,damageId:'trunk:'+j};")
rep('r._barrierStart=[p[0],p[1],r.airborne&&Number.isFinite(r.airWorld)?r.airWorld:p[2]+(r.heave||0),p[3]+r.yaw,r.d];}',
    '''r._barrierStart=[p[0],p[1],r.airborne&&Number.isFinite(r.airWorld)?r.airWorld:p[2]+(r.heave||0),p[3]+r.yaw,r.d];
  if(RallyDamagePrototype.active(r))RallyDamagePrototype.observe(r,r._barrierStart,(ep,p)=>{
   if(RallyDamagePrototype.stageGap(ep,p))return true;
   if(ep.shape?.p||Number.isFinite(ep.shape?.r)){const dims=dimensions[RallyStage.sedan.id]||dimensions.works;
    return !sweep(p,[0,0],body(p[3],dims),ep.shape,p[2]+.055,p[2]+dims[3]-.03,.25);}
   return false;
  });
 }''')
rep('const impulse=Math.min(g.fold?1.75:4.6,closing/(1+1250/g.mass+lever*lever*invI));',
    '''const impulse=Math.min(g.fold?1.75:4.6,closing/(1+1250/g.mass+lever*lever*invI));
      if(RallyDamagePrototype.active(r))RallyDamagePrototype.stageContact(r,best.o,[p[0],p[1],z0],armX,armY,n[0],n[1],alpha,vx,vy,r.slip||0,impulse,g);''')
rep('const drag=(net?.34:.16)*impulse,friction=clamp(-(vx*tangent[0]+vy*tangent[1]),-drag,drag);',
    '''const drag=(net?.34:.16)*impulse,friction=clamp(-(vx*tangent[0]+vy*tangent[1]),-drag,drag);
     if(RallyDamagePrototype.active(r))RallyDamagePrototype.stageContact(r,best.o,[p[0],p[1],z0],arm[0],arm[1],n[0],n[1],alpha,vx,vy,r.slip||0,impulse);''')
rep('car.lastLanding=impact;car.lastLandingTime=car.t;',
    'if(car.airTime>.065&&RallyDamagePrototype.active(car))RallyDamagePrototype.landing(car,impact);car.lastLanding=impact;car.lastLandingTime=car.t;')
rep('this.c.world&&RallyWorld.reset(this),e?rallyPreviewStart(this):this.tick(0,{})}',
    'this.c.world&&RallyWorld.reset(this),RallyDamagePrototype.reset(this,e),e?rallyPreviewStart(this):this.tick(0,{})}')
# A phase-2/3 visual prototype must not display live's old dents on an
# unrelated replay. Actual time-indexed replay damage is a later phase.
rep('activateVehicle(spec){sedan=spec}', 'activateVehicle(spec){sedan=spec;RallyDamagePrototype.activateVehicle(spec.id)}')
rep('grip:surface(stage,car.d).grip,soilState:rallyDirtRead(car)};',
    'grip:surface(stage,car.d).grip,soilState:rallyDirtRead(car),damage:RallyDamagePrototype.state(car)};')
a.output.parent.mkdir(parents=True,exist_ok=True)
a.output.write_text(s)
print(f'Candidate: {a.output} ({len(s):,} chars)')

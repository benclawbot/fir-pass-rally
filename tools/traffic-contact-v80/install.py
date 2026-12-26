#!/usr/bin/env python3
"""Generate moving-traffic V80 candidate from canonical V79; never edit source."""
from pathlib import Path
import argparse
p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('output',type=Path);a=p.parse_args()
assert a.source.resolve()!=a.output.resolve()
s=a.source.read_text();assert 'V80 moving-traffic contact' not in s
def rep(old,new):
 global s
 if s.count(old)!=1:raise RuntimeError(f'Anchor {s.count(old)}: {old[:130]}')
 s=s.replace(old,new,1)
rep('const RallyWorld=(()=>{',Path(__file__).with_name('traffic-contact.js').read_text()+'\nconst RallyWorld=(()=>{')
rep("classification:e.massB?'kinematic':'static',","classification:e.classification??(e.massB?'kinematic':'static'),")
rep("impulse:null,solverImpulseDeltaV:e.impulse??null,","impulse:e.impulseNs??null,tangentImpulse:e.tangentImpulseNs??null,angularB:e.angularB??null,solverImpulseDeltaV:e.impulse??null,")
rep("if(o){if(!worldNear(o,p,heading))ep.separated=true;}","if(o){if(!(o.kind==='traffic'?RallyTrafficContact.near(car,p,heading,o):worldNear(o,p,heading)))ep.separated=true;}")
start=s.index(' function contact(car,dt){')
end=s.index(' function roadFeel(car,speed)',start)
old=s[start:end];head=old[:old.index(' const trafficContacts=')]
body=old[old.index(' for(const o of contactObjects)'):].replace('for(const o of contactObjects)','for(const o of objects)',1)
new=head+''' const traffic=RallyWorldTraffic.active(c.world),trafficContacts=traffic.contacts(origin[0],origin[1],origin[2],10).map(o=>({...o,heading:-o.heading,bounds:[[-o.r,-o.length*.5,0],[o.r,o.length*.5,1.8]],scale:1}));
 const objects=cache.objects||[];
 if(RallyDamagePrototype.active(car))RallyDamagePrototype.worldObserve(car,origin,[...objects,...trafficContacts],p.heading+car.yaw);
 staticContacts(car,c,p,origin,objects);
 if(RallyTrafficContact.solve(car,trafficContacts,traffic,dt))staticContacts(car,c,p,point(c,car.d,car.lat),objects);
 }
 function staticContacts(car,c,p,origin,objects){
'''+body
rep(old,new)
rep("if(!c||Math.hypot(c.x-p.x,c.z-p.z)>claim.radius+c.length*.5+2)holds.delete(node);","if(!c||c.impact||Math.hypot(c.x-p.x,c.z-p.z)>claim.radius+c.length*.5+2)holds.delete(node);")
rep("for(const c of cars){const end=c.dir>0?c.edge.length-c.s:c.s,node=c.dir>0?c.edge.b:c.edge.a,radius=conflictRadius(node,c.edge);","for(const c of cars){if(c.impact)continue;const end=c.dir>0?c.edge.length-c.s:c.s,node=c.dir>0?c.edge.b:c.edge.a,radius=conflictRadius(node,c.edge);")
rep("o.id=c.id;o.edge=c.edge;o.dir=c.dir;o.s=c.s;o.x=c.x;o.z=c.z;","o.id=c.id;o.edge=c.impact?null:c.edge;o.dir=c.dir;o.s=c.s;o.x=c.x;o.z=c.z;o.impacting=!!c.impact;o.vx=c.vx;o.vz=c.vz;")
rep("const front=o.heading===undefined?0:Math.cos(wrap(o.heading-c.heading))*(o.speed||0);","const front=o.impacting&&Number.isFinite(o.vx)&&Number.isFinite(o.vz)?o.vx*Math.sin(c.heading)+o.vz*Math.cos(c.heading):o.heading===undefined?0:Math.cos(wrap(o.heading-c.heading))*(o.speed||0);")
rep("for(const c of cars){\n    let desired=c.target;","for(const c of cars){\n    if(c.impact&&RallyTrafficContact.advanceNPC(c,dt,world,cars,player))continue;\n    const oldX=c.x,oldZ=c.z,oldHeading=c.heading;\n    let desired=c.target;")
rep("c.heading=wrap(c.heading+yaw);c.x=p.x;c.z=p.z;c.y=p.y;","c.heading=wrap(c.heading+yaw);c.x=p.x;c.z=p.z;c.y=p.y;\n    c.vx=(c.x-oldX)/dt;c.vz=(c.z-oldZ)/dt;c.omega=wrap(c.heading-oldHeading)/dt;")
rep("length:c.length,speed:c.speed}));}","length:c.length,width:c.width,speed:c.speed,...RallyTrafficContact.motion(c)}));}")
a.output.parent.mkdir(parents=True,exist_ok=True);a.output.write_text(s);print('Candidate',a.output,len(s))

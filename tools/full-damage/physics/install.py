#!/usr/bin/env python3
"""Generate V77 Full damage candidate from a separate V76 source. No publish."""
from pathlib import Path
import argparse
p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('output',type=Path);a=p.parse_args()
assert a.source.resolve()!=a.output.resolve(),'Use a separate output'
s=a.source.read_text()
assert 'V77 FULL DAMAGE' not in s
def rep(old,new):
 global s
 n=s.count(old)
 if n!=1:raise RuntimeError(f'V76 anchor count={n}: {old[:160]}')
 s=s.replace(old,new,1)
m=Path(__file__).with_name('full-methods.js').read_text()
rep('/* RW DAMAGE PROTOTYPE: isolated Surface-only telemetry. Never writes chassis state. */','/* V77 FULL DAMAGE: existing collision and rendering geometry retained; healthy and Surface exact. */')
# Insert before zero initialization; helper bodies resolve run state after initialization.
rep('function blank(id=0,p=profile){',m+'\nfunction blank(id=0,p=profile){')
rep("mode:'off',roofSupported:false};","mode:'off',roofSupported:false,wrecked:false,wreckTime:null,failure:'none',catastrophicZone:null,catastrophicSeverity:0,criticalImpact:false,health:{...HEALTHY}};")
rep('Object.freeze(zero.events);Object.freeze(zero);','Object.freeze(zero.events);Object.freeze(zero.health);Object.freeze(zero);')
rep("try{if(new URLSearchParams(location.search).get('damage')==='off')mode='off';}catch{}","try{const requested=new URLSearchParams(location.search).get('damage');if(['off','surface','full'].includes(requested))mode=requested;}catch{}")
rep('const s=getRun(car)?.s;return s&&s.profile.id===vehicleId()?s:zero;','const s=replayStates.get(car)||getRun(car)?.s;return s&&s.profile.id===vehicleId()?s:zero;')
rep("return s?.mode==='surface'&&!car.demo&&s.profile.id===vehicleId();","return (s?.mode==='surface'||s?.mode==='full')&&!car.demo&&s.profile.id===vehicleId();")
rep("if(m!=='off'&&m!=='surface')throw Error('Cosmetic damage supports Off and Surface only');mode=m;","if(!['off','surface','full'].includes(m))throw Error('Unknown damage mode');mode=m;")
rep("if(applyNow&&player?.c?.world&&getRun(player)?.s.mode!==m)reset(player,false);","if(applyNow&&player?.c?.world&&!eventTimed(player)&&getRun(player)?.s.mode!==m)reset(player,false);")
rep('function reset(car,preview=false){','function reset(car,preview=false,chosenMode=mode){')
rep("const s=blank(++instance,p);s.mode=mode;","const s=blank(++instance,p);s.mode=chosenMode;car.damageDNF=false;")
rep('function activateVehicle(id){if(player&&!player.demo&&getRun(player)?.s.profile.id!==id)reset(player,false);}', 'function activateVehicle(id){if(player&&!player.demo&&getRun(player)?.s.profile.id!==id){const prior=getRun(player)?.s;reset(player,false,eventTimed(player)&&prior?prior.mode:mode);}}')
# Actual wheel evidence only from low geometry height and wheel footprint.
rep("const vn=closing(vx,vy,0,0,nx,ny,omega,ax,ay);\n recordContact(car,{bodyB,shape,", "const vn=closing(vx,vy,0,0,nx,ny,omega,ax,ay),wheel=wheelEvidence(o,prop,p,heading);\n recordContact(car,{bodyB,shape,zone:wheel?.zone,wheelEvidence:wheel,")
rep("const vn=closing(vx,vy,bx,by,nx,ny,car.slip||0,ax,ay);\n recordContact(car,{bodyB:worldId(o),", "const vn=closing(vx,vy,bx,by,nx,ny,car.slip||0,ax,ay),wheel=!moving&&o.bounds&&Number.isFinite(o.y)?wheelEvidence(o,null,[x,y,z],heading,true):null;\n recordContact(car,{bodyB:worldId(o),zone:wheel?.zone,wheelEvidence:wheel,")
rep("zone:k,episode:q.id,severity:d,delta,preTotal:s.total,estimated:e.massB>0,physicalTransfer:e.physicalTransfer!==false};", "zone:k,wheelEvidence:e.wheelEvidence??null,episode:q.id,severity:d,delta,preTotal:s.total,estimated:e.massB>0,physicalTransfer:e.physicalTransfer!==false};")
rep("if(e.zone!=='wheels'){","if(['front','rear','left','right','roof'].includes(e.zone)){")
# Actual severe impact flag only from receiving energy at threshold, not cumulative total.
rep("s.total=clamp(s.total+d);s.sequence++;setTime(s,e);",'''s.total=clamp(s.total+d);s.sequence++;setTime(s,e);
 if(s.total>=1-1e-9){s.total=1;if(!s.wrecked){s.wrecked=true;s.wreckTime=e.time;s.failure='wrecked';}}
 if(e.criticalImpact&&['front','rear','left','right'].includes(e.zone)){
  s.criticalImpact=true;s.catastrophicZone=e.zone;s.catastrophicSeverity=1;
 }
 deriveHealth(s);''')
rep("zone:k,wheelEvidence:e.wheelEvidence??null,episode:q.id,severity:d,delta,preTotal:s.total,estimated:e.massB>0,physicalTransfer:e.physicalTransfer!==false};","zone:k,wheelEvidence:e.wheelEvidence??null,episode:q.id,severity:d,delta,preTotal:s.total,estimated:e.massB>0,physicalTransfer:e.physicalTransfer!==false,criticalImpact:(e.factor??1)*energy>=.5*s.profile.mass*(s.profile.vWreck/3.6)**2-1e-6};")
# Stronger contact within an already saturated episode can pass hard reference
# after its previous d=1. Mark distinct visual catastrophic flag without double
# counting energy or total; increment sequence for deterministic replay.
rep("if(delta>0)append(s,out,delta,{[k]:1});return out;","if(delta>0)append(s,out,delta,{[k]:1});else if(out.criticalImpact&&['front','rear','left','right'].includes(k)&&!s.criticalImpact){s.criticalImpact=true;s.catastrophicZone=k;s.catastrophicSeverity=1;s.sequence++;setTime(s,out);}return out;")
rep("setMode,getMode:()=>mode,recordContact","setMode,getMode:()=>mode,mechanical,applyWreck,repairWorld,snapshot,bindReplay,eventTimed,recordContact")
# Correct event score handling for WRC and the shipped optional Greenvale Sprint.
rep("function recover(car){const c=car.c,p=c.pose,road=c.world.nearestRoad(p.x,p.y,2500);","function recover(car,verifiedPose=null){const c=car.c,p=c.pose,road=verifiedPose||c.world.nearestRoad(p.x,p.y,2500);")
rep("if(Greenvale.active)Greenvale.tick(car,old,nx,ny,dt);","if(Greenvale.active&&!car.damageDNF)Greenvale.tick(car,old,nx,ny,dt);")
rep("height(c,nx-Math.cos(heading)*.85,ny+Math.sin(heading)*.85))/1.7,-.34,.34);}","height(c,nx-Math.cos(heading)*.85,ny+Math.sin(heading)*.85))/1.7,-.34,.34);RallyDamagePrototype.repairWorld(car);}")
# A running timed Open World event cannot clear damage or change its locked mode
# by replacing the car. The existing garage catches this rejection in the UI.
rep('if(RallyStage.sedan.id===id)return Promise.resolve(false);','if(RallyStage.sedan.id===id)return Promise.resolve(false);\n if(Greenvale.active&&Greenvale.state.next>0&&RallyDamagePrototype.activeMode(T)==="full")return Promise.reject(Error("Restart the sprint before changing a Full-damage race car"));')
# Score mode on Greenvale is based on the next-run requested setting during reset.
rep("const key='rallyWorld.greenvale.310.v1';","const key='rallyWorld.greenvale.310.v1';let recordKey=key;")
rep("try{best=Number(localStorage.getItem(key))||0}catch{}","recordKey=key+(RallyDamagePrototype.getMode()==='full'?'.full':'');try{best=Number(localStorage.getItem(recordKey))||0}catch{}")
rep("localStorage.setItem(key,String(elapsed))","localStorage.setItem(recordKey,String(elapsed))")
# Skid solver uses real axle capacity multipliers, never velocity clamps.
rep("const {steer,drive,pedal,pressure,grip,rough,grade,resist,assist=true,balance=0,powerTurn=0}=cmd;","const {steer,drive,pedal,pressure,grip,rough,grade,resist,assist=true,balance=0,powerTurn=0}=cmd;const damage=cmd.damage||RallyDamagePrototype.mechanical(car);")
rep("const cf=9.81*(.945+(-.021+.111*bite)*roadBalance+.045*pressure)","let cf=9.81*(.945+(-.021+.111*bite)*roadBalance+.045*pressure)")
rep("const stiffnessF=(9.2+2.7*bite*roadBalance)*(1+.16*axleTune);","if(damage.affected){cf*=damage.frontGrip;cr*=damage.rearGrip;}\n  const stiffnessF=(9.2+2.7*bite*roadBalance)*(1+.16*axleTune);")
# Main solver: add derived control/torque/resistance only when relevant.
rep("const f=rallyDrive(),scale=f.scale,top=f.gears.length-1;","const f=rallyDrive(),scale=f.scale,top=f.gears.length-1,damage=RallyDamagePrototype.mechanical(this);")
rep("const response=Math.exp(.18*sensitivity);","const response=Math.exp(.18*sensitivity)*(damage.affected?damage.steeringResponse:1);")
rep("i=rallySteeringDemand(i,sensitivity);\n this.rackTrim=0;","i=rallySteeringDemand(i,sensitivity);\n if(damage.immobilized){t=n=i=s=o=0;a=false;}\n this.rackTrim=0;")
rep("const legacyCd=.00219-.00052*Y((c*3.6-100)/100,0,1);","if(damage.affected)p*=damage.engineTorque;\n const legacyCd=.00219-.00052*Y((c*3.6-100)/100,0,1);")
rep("const resistance=.21+c*c*cd+(1-grip)*(.22+c*.009)+h*(.81+c*.3)+(1-t)*.56;","const resistance=.21+c*c*cd+(1-grip)*(.22+c*.009)+h*(.81+c*.3)+(1-t)*.56+(damage.affected?damage.rollingResistance:0);")
rep("let w=this.steer/1.43*I,yawStep;","let w=this.steer/1.43*I,yawStep;\n const damagePull=damage.affected?Y(damage.steeringPull*Y(c/3,0,1),-.55*I,.55*I):0;\n if(damagePull&&!this.skid){w=Y(w+damagePull,-I,I);this.rackTrim=Y(1.43*w/I,-1.43,1.43)-this.steer;}")
rep("const last=this.roadWheelAngle??w;","if(damagePull)target=Y(target+damagePull,-travel,travel);\n  const last=this.roadWheelAngle??w;")
rep("if(this.skid.entrySpeed>0)this.rackTrim=Y(1.43*w/travel,-1.43,1.43)-this.steer;","if(this.skid.entrySpeed>0||damagePull)this.rackTrim=Y(1.43*w/travel,-1.43,1.43)-this.steer;")
rep("grade,resist:resistance,assist,balance,powerTurn});","grade,resist:resistance,assist,balance,powerTurn,damage});")
rep("steadyLimit=15.8*grip/ge(2,c)*(1+.10*setup);","steadyLimit=15.8*grip/ge(2,c)*(1+.10*setup)*(damage.affected?Math.min(damage.frontGrip,damage.rearGrip):1);")
rep("const ordinarySide=-(.019+.12*(1-grip)+.072*h)*ordinaryRate*this.vel*(1+.42*setup);","const ordinarySide=-(.019+.12*(1-grip)+.072*h)*ordinaryRate*this.vel*(1+.42*setup)*(damage.affected?1+.55*(1-damage.rearGrip):1);")
rep("const g=resistance+n*13.8*grip*contact*rallyBrakeLongGrip(this.c,n)+s*4.8*grip*contact*(1-.7*n),b=","const g=resistance+n*13.8*grip*contact*rallyBrakeLongGrip(this.c,n)*(damage.affected?.65*damage.frontGrip+.35*damage.rearGrip:1)+s*4.8*grip*contact*(1-.7*n)*(damage.affected?damage.rearGrip:1),b=")
rep("U=(15.8-h*7)*grip/ge(2,c)*(1+.10*setup);","U=(15.8-h*7)*grip/ge(2,c)*(1+.10*setup)*(damage.affected?Math.min(damage.frontGrip,damage.rearGrip):1);")
rep("this.slip*this.vel*(1+.42*setup),1-yt(-r*(12.5-6.3*h)*grip));","this.slip*this.vel*(1+.42*setup)*(damage.affected?1+.55*(1-damage.rearGrip):1),1-yt(-r*(12.5-6.3*h)*grip));")
# Pure Surface parity also includes shift, rerouting and manual recovery.
rep("change(e,t=!1){return as.call(this,e,t)}recover(){return this.c.world?RallyWorld.recover(this):os.call(this)}","change(e,t=!1){if(RallyDamagePrototype.mechanical(this).immobilized)return false;return as.call(this,e,t)}recover(){if(RallyDamagePrototype.mechanical(this).immobilized)return false;return this.c.world?RallyWorld.recover(this):os.call(this)}")
rep("}else{RallyBarriers.begin(this);ls.call(this,e,t);}\n const travel=","}else{RallyBarriers.begin(this);ls.call(this,e,t);RallyDamagePrototype.applyWreck(this);}\n const travel=")
# Preserve the event mode and prohibit DNF records in the real finish path.
rep('function Vl(){rallyTape?.seal(T);let r=T.c.stage?"firPass.tour.v1."+T.c.stage.id:"firPass.v1",e=0;try{e=parseFloat(localStorage.getItem(r))||0,(!e||T.clock<e)&&localStorage.setItem(r,T.clock)}catch{}V("result").textContent=Di(T.clock),V("best").textContent=(e&&e<=T.clock?"Best  "+Di(e):"Personal best")+"   /   "+T.hits+" barrier contacts   /   Press Enter or A to drive again",Ce(),ee.update(T,!0),Ln(.48,165)}',
'''function rallyDamageRecordKey(course,mode){return (course.stage?"firPass.tour.v1."+course.stage.id:"firPass.v1")+(mode==="full"?".full":"")}
function Vl(){rallyTape?.seal(T);const full=RallyDamagePrototype.activeMode(T)==="full";
 if(T.damageDNF){V("result").textContent="DNF";V("best").textContent="Vehicle wrecked   /   "+T.hits+" barrier contacts   /   No personal best · Press Enter or A to retry";Ce();ee.update(T,!0);Ln(.48,165);return;}
 let r=rallyDamageRecordKey(T.c,full?"full":"surface"),e=0;try{e=parseFloat(localStorage.getItem(r))||0,(!e||T.clock<e)&&localStorage.setItem(r,T.clock)}catch{}
 V("result").textContent=Di(T.clock),V("best").textContent=(e&&e<=T.clock?"Best  "+Di(e):"Personal best")+(full?" (Full damage)":"")+"   /   "+T.hits+" barrier contacts   /   Press Enter or A to drive again",Ce(),ee.update(T,!0),Ln(.48,165)
}''')
rep('localStorage.getItem(it.id==="fir-pass"?"firPass.v1":"firPass.tour.v1."+it.id)','localStorage.getItem((it.id==="fir-pass"?"firPass.v1":"firPass.tour.v1."+it.id)+(RallyDamagePrototype.getMode()==="full"?".full":""))')
# Damage replay checkpoints; each stores exact persistent state and deterministic stamps,
# no per-frame copies if unchanged, bounded memory, no live object mutation on seek.
rep('this.origin=null;this.sealed=false;this.overflow=false;this.invalid=false;','this.origin=null;this.sealed=false;this.overflow=false;this.invalid=false;this.damageMode=RallyDamagePrototype.activeMode(car);this.damageTimeline=[{t:car.t,state:RallyDamagePrototype.snapshot(car)}];this.resultDNF=false;')
rep('if(c>=rallyReplayMaxChunks){this.overflow=true;this.chunks=[];this.length=0;this.pending=null;return;}','if(c>=rallyReplayMaxChunks){this.overflow=true;this.chunks=[];this.length=0;this.pending=null;this.damageTimeline=[];return;}')
rep('const next=this.read(car);\n  if(this.origin===null){','''const next=this.read(car);
  const d=RallyDamagePrototype.state(car),lastDamage=this.damageTimeline.at(-1)?.state;
  if(d.sequence!==lastDamage?.sequence||d.id!==lastDamage?.id){
   if(this.damageTimeline.length>=4096){this.invalid=true;return;}
   this.damageTimeline.push({t:car.t,state:RallyDamagePrototype.snapshot(car)});
  }
  if(this.origin===null){''')
rep('this.resultClock=car.clock;this.resultHits=car.hits;','this.resultClock=car.clock;this.resultHits=car.hits;this.resultDNF=!!car.damageDNF;')
rep('get bytes(){return this.chunks.length*rallyReplayChunk*(16+4*rallyReplayStride);}','''get bytes(){return this.chunks.length*rallyReplayChunk*(16+4*rallyReplayStride);}
 // Separate bounded compact JS checkpoint estimate, not GPU memory.
 get damageBytes(){return this.damageTimeline.length*512;}
 damageAt(t){const a=this.damageTimeline;if(!a.length)return null;let lo=0,hi=a.length;while(lo<hi){const mid=(lo+hi)>>1;if(a[mid].t<=t+1e-8)lo=mid+1;else hi=mid;}return a[Math.max(0,lo-1)].state;}''')
rep('if(prior!==undefined&&prior!==sample.recoveries)this.resetHistory();','RallyDamagePrototype.bindReplay(this.state,this.tape.damageAt(sample.t));this.state.damageDNF=this.tape.resultDNF&&this.time>=this.tape.duration-1e-8;\n  if(prior!==undefined&&prior!==sample.recoveries)this.resetHistory();')
# Stage-test diagnostics expose real, locked session state and DNF replay metadata.
rep('playable:rallyTape.playable,bytes:rallyTape.bytes','playable:rallyTape.playable,bytes:rallyTape.bytes,damageMode:rallyTape.damageMode,damageBytes:rallyTape.damageBytes,resultDNF:rallyTape.resultDNF')
rep('paused:Se,hits:T.hits,yaw:T.yaw,','paused:Se,hits:T.hits,damageDNF:!!T.damageDNF,damageMode:RallyDamagePrototype.activeMode(T),yaw:T.yaw,')
a.output.parent.mkdir(parents=True,exist_ok=True);a.output.write_text(s);print('Candidate:',a.output,len(s))

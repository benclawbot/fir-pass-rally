#!/usr/bin/env python3
"""Apply the speed/drivetrain-only source changes; fail closed on nonunique anchors.
Usage: python speed-profiles-patch.py SOURCE [OUTPUT]  (dist/rally.js, not a stale hash)
"""
import argparse
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('source',type=Path)
p.add_argument('output',nargs='?',type=Path)
a=p.parse_args()
s=a.source.read_text()
def rep(old,new):
    global s
    n=s.count(old)
    if n!=1:raise ValueError(f'Expected one source anchor, found {n}: {old[:95]}')
    s=s.replace(old,new)
if '/* VEHICLE_SPEED_ENVELOPES */' in s:
    raise SystemExit('Already applied: no changes.')
rep('rl=[0,40,54,70,92,125,192],rallyDemoRatios=', 'rl=[0,40,54,70,92,125,224],rallyDemoRatios=') # shared approved short sprint + longer 6th
rep('rallyRawRPM=(r,e)=>_e(r)*3.6/(e<0?36:rl[e])*8200,Mt=(r,e)=>Y(rallyRawRPM(r,e),1150,8900),','''/* VEHICLE_SPEED_ENVELOPES */
rallySprintSpeeds=Object.freeze(rl),
// Normalised reference speeds per forward gear at 8,200/8,900 of the car's
// redline. Aero in m^-1 (acceleration = aero*v^2); street wheel power in W/kg.
// A reference isn't a velocity clamp. Only the production M4 uses a governor.
rallyDriveProfiles=Object.freeze({
 works:{ref:232,gears:rallySprintSpeeds,scale:1,aero:.001415},
 a3:{ref:226,gears:rallySprintSpeeds,scale:1,aero:.0014936},
 i20:{ref:205,gears:[0,40,54,70,92,125,196.0],scale:1,aero:.00167},
 gr:{ref:201,gears:[0,40,59,85,126,190.35],scale:1,aero:.00167},
 // Measured F82 DCT gear ratios, 3.462 final drive. Effective 2.05 m wheel rollout.
 bmw:{ref:250,gears:[0,...[4.806,2.593,1.701,1.277,1,.844,.671].map(r=>2.05*.06*(8200*7600/8900)/(3.462*r))],scale:7600/8900,aero:.000302,wheelPower:175,launchAccel:7.75,firstForce:15.6,governor:250},
 ferrari:{ref:350,gears:[0,76,108,146,187,232,285,345],scale:9250/8900,aero:.0003907,wheelPower:370,launchAccel:10.4,firstForce:20}
}),rallyDrive=()=>rallyDriveProfiles[RallyStage.sedan.id]||rallyDriveProfiles.works,
rallyRawRPM=(r,e)=>{const f=rallyDrive();return _e(r)*3.6/(e<0?36:f.gears[Math.min(Math.max(1,e),f.gears.length-1)])*(8200*f.scale)},
Mt=(r,e)=>Y(rallyRawRPM(r,e),1150,8900*rallyDrive().scale),''')
rep('t>6||t<-1||(t===-1||this.gear===-1)&&_e(this.vel)>.58||rallyRawRPM(this.vel,t)>8900','t>=rallyDrive().gears.length||t<-1||(t===-1||this.gear===-1)&&_e(this.vel)>.58||rallyRawRPM(this.vel,t)>8900*rallyDrive().scale')
rep('const speed=Math.hypot(u,v),scaleMax=Math.min(1,(200/3.6)/Math.max(speed,.01));\n car.vel=u*scaleMax;car.side=v*scaleMax;car.slip=rate;', '''// A tyre slide, descent or collision cannot teleport velocity to an
 // electronic limit. Speed control belongs to the drivetrain, not the axle.
 car.vel=u;car.side=v;car.slip=rate;''')
rep('function ls(r,e){let{gas:', '''function ls(r,e){
 const f=rallyDrive(),scale=f.scale,top=f.gears.length-1;
 // In-place vehicle changes preserve world momentum. A 7->5 gear transition
 // remaps only an unavailable gear; it never zeros, clamps or snaps chassis speed.
 if(this.gear>top){this.gear=top;this.shift=0;this.dir=0;this.override=0;}
 let{gas:''')
rep('t*rl[this.gear]*.30','t*f.gears[this.gear]*.30')
rep('this.override===0||this.rev>8650','this.override===0||this.rev>8650*scale')
rep('if(this.gear<6&&n<.1&&rallyRawRPM(c,this.gear)>8500)','''// Street DCTs can select their overdrive ratios while cruising; at wide
   // open throttle hold the performance gear to its shift point. Hysteresis
   // below prevents a light-throttle upshift from instantly bouncing down.
  const upPoint=f.wheelPower&&t>.04?ne(5300,8500,Y((t-.20)/.72,0,1)):8500;
  if(this.gear<top&&n<.1&&rallyRawRPM(c,this.gear)>upPoint*scale)''')
rep('rallyRawRPM(c,this.gear-1)<(n>.2?8200:6790)&&(n>.2||Mt(c,this.gear)<4930)','rallyRawRPM(c,this.gear-1)<(n>.2?8200:Math.min(6790,.8*upPoint))*scale&&(n>.2||Mt(c,this.gear)<4930*scale)')
rep('''let d=this.gear<0,p=(this.rev>=8820?0:t)*(this.shift>.044?.19:1)*(d?-6.8:10.7*RallyStage.sedan.power/(1+.16*(this.gear-1)))*Y(1-(this.rev-(this.gear<0?7920:8560))/425,0,1)*(1-.25*h)*(this.c.stage?Math.pow(grip,.62)*contact:1);
 const resistance=.21+c*c*(.00219-.00052*Y((c*3.6-100)/100,0,1))+(1-grip)*(.22+c*.009)+h*(.81+c*.3)+(1-t)*.56;''','''let d=this.gear<0;
 const shiftDrive=this.shift>.044?.19:1,revN=this.rev/scale;
 const available=!d&&f.wheelPower?Math.min(f.launchAccel,f.firstForce*f.gears[1]/f.gears[this.gear]*(.55+.45*Y((revN-1100)/3000,0,1)),f.wheelPower/ge(c,1)):(d?-6.8:10.7*RallyStage.sedan.power/(1+.16*(this.gear-1)));
 const effectiveGrip=f.wheelPower?Math.min(grip,1):grip;
 let p=(revN>=8820?0:t)*shiftDrive*available*Y(1-(revN-(d?7920:8560))/425,0,1)*(1-.25*h)*(this.c.stage?Math.pow(effectiveGrip,.62)*contact:1);
 // Sprint acceleration/drag is exactly unchanged below the old 5->6 shift
 // for the Subaru and Audi; only the high-speed aero and 6th gear differ from V73.
 const legacyCd=.00219-.00052*Y((c*3.6-100)/100,0,1);
 const mixCd=Y((c*3.6-134)/66,0,1),cd=d?legacyCd:f.wheelPower?f.aero:ne(legacyCd,f.aero,mixCd*mixCd*(3-2*mixCd));
 const resistance=.21+c*c*cd+(1-grip)*(.22+c*.009)+h*(.81+c*.3)+(1-t)*.56;
 // A real speed governor reduces positive wheel torque smoothly, rather
 // than braking the car or discarding sideways velocity when it cuts in.
 if(!d&&f.governor&&p>0)p=Math.min(p,Math.max(0,resistance+(f.governor/3.6-c)*2.4));''')
rep('d?this.vel=ge(-9.5,this.vel):this.vel=kt(this.vel,200/3.6);','if(d)this.vel=ge(-9.5,this.vel);')
rep('this.rev=ne(this.rev,Math.min(8900,this.burnSpeed?','const rpmScale=rallyDrive().scale;this.rev=ne(this.rev,Math.min(8900*rpmScale,this.burnSpeed?')
rep('(this.shift>0&&this.dir<0?320:0)+(this.airborne?this.gas*700:0)','(this.shift>0&&this.dir<0?320*rpmScale:0)+(this.airborne?this.gas*700*rpmScale:0)')
rep('this.rev>=(this.limiting?8390:8600);','this.rev>=(this.limiting?8390:8600)*rpmScale;')
rep('if(gear<1||gear>6||!Number.isInteger(gear)||d.airborne','if(gear<1||gear>7||!Number.isInteger(gear)||d.airborne')
(a.output or a.source).write_text(s)

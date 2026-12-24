// Fir Pass: output-only. These tables are created once on the rendering thread.
// Gear, weather and surface texture are band-limited and use smooth envelopes.
const TABLE_SIZE=2048, SINE=new Float32Array(TABLE_SIZE+1), FIRING=new Float32Array(TABLE_SIZE+1);
for(let i=0;i<=TABLE_SIZE;i++){
 const x=2*Math.PI*i/TABLE_SIZE, s=2*x;
 SINE[i]=Math.sin(x);
 FIRING[i]=.71*(Math.sin(2*s)+.27*Math.sin(4*s+.1)+.39*Math.sin(6*s+.45)+.22*Math.sin(8*s+.70)+.128*Math.sin(10*s+.49)+.115*Math.sin(12*s+.24))+.39*Math.sin(s)+.27*Math.sin(x);
}
function look(t,p){const f=p*TABLE_SIZE,j=f|0;return t[j]+(t[j+1]-t[j])*(f-j);}
function step(p,s){p+=s;return p>=1?p-1:p;}
function clip(x){if(x>3)return 1;if(x< -3)return -1;const t=x*x;return x*(27+t)/(27+9*t);}
function bounded(n,lo,hi,d){return Number.isFinite(n)?Math.min(hi,Math.max(lo,n)):d;}
// Original V9-based grouped cockpit. No recordings or extracts from game footage.
const TAU=2*Math.PI;
// The induction bark is phase-locked to the original V9 engine, not a repitched recording.
const INTAKE=new Float32Array(TABLE_SIZE+1);
for(let i=0;i<=TABLE_SIZE;i++){
 const q=TAU*i/TABLE_SIZE;
 INTAKE[i]=.22*Math.sin(8*q-.12)+.31*Math.sin(12*q+.21)+.35*Math.sin(16*q-.39)+.27*Math.sin(20*q+.57)+.22*Math.sin(24*q+.76)+.18*Math.sin(28*q-.34)+.14*Math.sin(32*q+.28)+.085*Math.sin(36*q-.53)+.10*Math.sin(10*q+.45)+.065*Math.sin(14*q+.21);
}

function twice(p){return p<.5?p*2:p*2-1;}
function safety(x){const a=Math.abs(x);if(a<=.68)return x;const y=.68+.23*(1-Math.exp(-(a-.68)/.23));return x<0?-y:y;}
class RallySynth{
 constructor(rate){
  this.rate=rate;this.dt=1/rate;const pole=k=>1-Math.exp(-k/rate);
  this.ctrl=pole(25);this.noiseSlow=pole(1150);this.noiseFast=pole(7600);this.noiseAir=pole(3300);
  this.noiseRoad=pole(285);this.bodyLP=pole(2800);this.toneLP=pole(10500);this.fastLP=pole(7600);
  this.ground=this.groundGoal=1;this.groundLP=pole(38);this.landingAge=1;this.landingLevel=0;this.landingPhase=0;this.landingSerial=0;
  this.impactAttack=pole(132);this.impactDecay=Math.exp(-23/rate);this.impactLP=pole(1100);this.hitPhase=0;
  this.wet=this.wetGoal=1;this.rough=this.roughGoal=this.soft=this.softGoal=0;this.materialLP=pole(10);
  this.material=false;
  this.phase=this.whine=this.motion=this.wipe=this.gritPhase=this.drift=0;
  this.low=this.fast=this.air=this.road=this.body=this.out=this.hitNoise=this.impact=this.envelope=0;
  // No new oscillator ever starts with a hard edge, including lift-off events.
  this.shaft=this.meshPhase=this.turboPhase=this.chassisPhase=this.clackPhase=0;
  this.exLo=pole(TAU*820);this.exHi=pole(TAU*1180);this.exhaust=0;
  this.metalHI=pole(TAU*3050);this.metalLO=pole(TAU*880);this.metalA=this.metalB=0;
  this.roadHi=pole(TAU*2300);this.roadLo=pole(TAU*510);this.wideHi=this.wideLo=0;
  this.sideSeed=9817339;this.flutterAge=this.popAge=1;this.liftStrength=0;this.antiCount=0;
  this.gateArmed=false;this.cooldown=0;this.boost=0;this.boostUp=pole(8.2);this.boostDown=pole(7.1);
  this.blipAge=this.catchAge=1;this.limitPhase=0;this.catchLoad=0;
  this.intakeTap=0;this.intakeHigh=pole(TAU*3250);
  this.spoolLow=this.spoolHigh=0;this.spoolLC=pole(TAU*1160);this.spoolHC=pole(TAU*3720);
  this.sampleEngine=this.sampleWhine=this.sampleRelease=this.sampleTurbo=0;
  this.sampleEngineGoal=this.sampleWhineGoal=this.sampleReleaseGoal=this.sampleTurboGoal=0;
  this.sampleLP=pole(34);
  this.debugMuteTurbo=false;this.debugMuteIntake=false;this.blipCount=0;
  this.meshIn=1;this.cutEnv=0;this.cutRise=pole(158);this.cutRelease=Math.exp(-17/rate);this.cutRaw=0;
  this.duckRaw=this.duck=0;this.duckP=pole(108);this.duckFall=Math.exp(-13.5/rate);
  this.clankRaw=this.clank=0;this.clankP=pole(245);this.clankFall=Math.exp(-27/rate);
  this.caseHP=0;this.caseLP=pole(TAU*175);this.roomLP=pole(TAU*1870);this.roomPrev=0;
  this.room=new Float32Array(1<<Math.ceil(Math.log2(.056*rate+8)));
  this.roomMask=this.room.length-1;this.roomPos=0;
  this.taps=[.0077,.0121,.0189,.0267,.0383,.0461].map(x=>Math.round(x*rate));
  this.compEnv=0;this.compAttack=pole(170);this.compRelease=pole(11);
  this.debugBedOnly=false;this.debugMuteWhine=false;this.debugMuteLift=false;this.debugMuteCabin=false;
  this.eventCounts={shift:0,lift:0,anti:0,impact:0,landing:0};this.rpm=this.rev=1250;this.speed=this.gas=this.velocity=this.pedal=0;this.gear=null;this.serial=0;this.seed=72;
 }
 set(data){
  const a=data.sampleMix||{};this.sampleEngineGoal=bounded(a.engine,0,1,0);this.sampleWhineGoal=bounded(a.whine,0,1,0);this.sampleReleaseGoal=bounded(a.release,0,1,0);this.sampleTurboGoal=bounded(a.turbo,0,1,0);
  this.rev=bounded(data.rpm,450,9200,1250);this.velocity=bounded(Math.abs(data.vel)*.029,0,2.2,0);
  const oldPed=this.pedal;this.pedal=data.shift>.04?.08:bounded(data.gas,0,1,0);
  let gear=bounded(data.gear,-1,9,1),serial=bounded(data.hitSerial,0,1e12,0);
  const changing=this.gear!==null&&gear!==this.gear;
  const landingSerial=bounded(data.landingSerial,0,1e12,0);
  if(this.gear!==null&&landingSerial>this.landingSerial&&data.active!==false){
   this.landingLevel=bounded(data.landingImpact/7,.09,1,.22);this.landingAge=0;this.landingPhase=0;
   this.duckRaw=Math.max(this.duckRaw,.75*this.landingLevel);this.eventCounts.landing++;
  }
  this.landingSerial=landingSerial;this.groundGoal=data.airborne?.055:1;
  if(this.gear!==null){
   const hit=serial>this.serial;
   const impact=hit?.87:changing?.35:0;
   if(impact)this.impact=Math.max(this.impact,impact);
   if(changing){
    if(gear>0&&this.gear>0&&this.speed>.16&&this.rpm>3450){
      if(gear<this.gear){this.blipAge=0;this.blipCount++;}
      else{this.catchAge=0;this.catchLoad=this.gas;}
    }
    if(this.antiCount>0&&this.popAge<.046){this.antiCount=0;this.eventCounts.anti--;}this.cutRaw=.97;this.clankRaw=Math.max(this.clankRaw,.57);this.eventCounts.shift++;}
   if(hit){this.duckRaw=.96;this.clankRaw=Math.max(this.clankRaw,.88);this.eventCounts.impact++;}
  }
  if(this.pedal>.68&&this.boost>.33&&this.rpm>3700&&this.speed>.13)this.gateArmed=true;
  if(this.gateArmed&&oldPed>=.45&&this.pedal<.45&&this.cooldown<=0){
   this.liftStrength=Math.min(1,.33+this.boost*.77);this.flutterAge=0;this.eventCounts.lift++;
   // An off-throttle overrun gets two brief pressure bursts; upshift unload normally gets
   // only flutter/clack. No periodic random trigger and never any pop parked at idle.
   if(!changing&&this.cutEnv<.26&&this.cutRaw<.20&&this.rpm>4250&&this.speed>.22){
    this.popAge=0;this.antiCount=this.boost>.58?2:1;this.eventCounts.anti++;
   }
   this.gateArmed=false;this.cooldown=.22;
  }
  this.gear=gear;this.serial=serial;
  const m=data.tyres;
  this.wetGoal=m?bounded(m.wet,0,1,1):1;this.roughGoal=m?bounded(m.rough,0,1,0):0;this.softGoal=m?bounded(m.soft,0,1,0):0;
  this.material=!!m||Math.abs(1-this.wet)+this.rough+this.soft>.00001;
 }
 fill(l,r){
  const n=l.length,dt=this.dt,p=this.ctrl;
  for(let i=0;i<n;i++){
   this.seed=(Math.imul(1664525,this.seed)+1013904223)>>>0;const noise=this.seed/2147483648-1;
   this.low+=(noise-this.low)*this.noiseSlow;this.fast+=(noise-this.fast)*this.noiseFast;
   this.air+=(noise-this.air)*this.noiseAir;this.road+=(noise-this.road)*this.noiseRoad;
   this.rpm+=(this.rev-this.rpm)*p;this.speed+=(this.velocity-this.speed)*p;this.gas+=(this.pedal-this.gas)*p;
   let blip=0;
   if(this.blipAge<.157){
    const age=this.blipAge,attack=Math.min(1,age/.019),rel=Math.max(0,age-.039)/.049,tail=Math.min(1,(.157-age)/.021);
    blip=attack*attack*(3-2*attack)*Math.exp(-rel*rel)*tail;this.blipAge+=dt;
   }
   const breath=Math.max(this.gas,blip*.96);
   this.drift=step(this.drift,dt*5.8);const hz=this.rpm/60*(1+.045*this.low+.007*look(SINE,this.drift));
   this.phase=step(this.phase,dt*hz*.5);this.whine=step(this.whine,dt*(this.speed*510+2.62*hz+24));
   this.motion=step(this.motion,dt*(28+this.speed*30));this.wipe=step(this.wipe,dt/1.625);this.gritPhase=step(this.gritPhase,dt*(4.5+this.speed*185));
   const body=clip(look(FIRING,this.phase)*(.72+.82*breath)+this.low*1.42)*(.5+.5*Math.min(1,this.rpm/4800))*(.34+.60*breath);
   this.body+=(body-this.body)*this.bodyLP;
   // Keep the original V9 exhaust and smooth it like a mic inside a closed cockpit.
   this.exhaust+=(body-this.exhaust)*(this.exLo+(this.exHi-this.exLo)*breath);
   this.cooldown=Math.max(0,this.cooldown-dt);
   this.cutRaw*=this.cutRelease;this.cutEnv+=(this.cutRaw-this.cutEnv)*this.cutRise;
   this.duckRaw*=this.duckFall;this.duck+=(this.duckRaw-this.duck)*this.duckP;
   this.clankRaw*=this.clankFall;this.clank+=(this.clankRaw-this.clank)*this.clankP;
   const speed01=Math.min(1.45,this.speed),turns=this.rpm/60;
   this.shaft=step(this.shaft,dt*turns);
   const meshHz=105+(7.55+.055*Math.min(6,Math.abs(this.gear||1)))*turns+100*speed01;
   // Fine roughness and modulation sidebands come from actual shaft and wheel speeds.
   // A single continuous mesh phase carries through both cuts and shifts.
   this.meshPhase=step(this.meshPhase,dt*meshHz*(1+.0035*this.road+.0021*look(SINE,this.motion)));
   const ms=look(SINE,this.meshPhase),mh=look(SINE,twice(this.meshPhase)),shaft=look(SINE,this.shaft);
   this.metalA+=(noise-this.metalA)*this.metalHI;this.metalB+=(noise-this.metalB)*this.metalLO;
   const metal=this.metalA-this.metalB, load=this.gas;
   const driveGain=Math.min(1,speed01*1.65)*(1-.85*this.cutEnv);
   const mesh=(ms*(.75+.14*shaft+.06*look(SINE,this.motion))+.18*mh+.16*metal*(.7+.3*ms));
   const whine=this.debugMuteWhine?0:mesh*driveGain*(.051+.069*load+.014*Math.min(1,this.rpm/7200));
   const boostGoal=load*Math.min(1,Math.max(0,(this.rpm-2500)/3800))*Math.min(1,speed01*2);
   this.boost+=(boostGoal-this.boost)*(boostGoal>this.boost?this.boostUp:this.boostDown);
   this.spoolLow+=(noise-this.spoolLow)*this.spoolLC;this.spoolHigh+=(noise-this.spoolHigh)*this.spoolHC;
   const intakeAir=this.spoolHigh-this.spoolLow;
   this.turboPhase=step(this.turboPhase,dt*(1020+1120*this.boost+2.25*turns+22*speed01)*(1+.005*this.low));
   const turboTone=look(SINE,this.turboPhase);
   // Rising boost is an overtone and a rush of air, not a dominant synth sine.
   let turbo=this.boost*this.boost*((.044*turboTone+.007*look(SINE,twice(this.turboPhase)))*(.93+.07*shaft)+.32*intakeAir+.10*metal);
   // A 4 ms fade on every pressure-release pulse; finite events and no zipper noise.
   const fa=this.flutterAge;let fenv=0;
   if(fa<.245){const interval=.036+.04*fa, ph=(fa/interval)%1;
    const h=Math.sin(Math.PI*ph);fenv=h*h*Math.exp(-12*fa)*this.liftStrength;
    const attack=Math.min(1,fa/.006);fenv*=attack*attack*(3-2*attack);this.flutterAge+=dt;
   }
   const flutter=fenv*(.75*metal+.27*intakeAir+.092*look(SINE,this.turboPhase));
   let pop=0;const pa=this.popAge, amount=this.liftStrength;
   if(pa<.187){for(let j=0;j<this.antiCount;j++){
    const u=pa-(j?.115:.047);if(u>=0&&u<.057){const attack=Math.min(1,u/.0048), tail=Math.min(1,(.057-u)/.012);
      const e=attack*attack*(3-2*attack)*tail*tail*Math.exp(-58*u)*amount*(j?.51:1);
      pop+=e*(.38*this.low+.79*metal+.105*look(SINE,this.hitPhase));
    }
   }this.popAge+=dt;}
   if(this.debugMuteLift){turbo=0;pop=0;}
   this.chassisPhase=step(this.chassisPhase,dt*(139+31*this.clank));
   this.clackPhase=step(this.clackPhase,dt*(461-72*this.clank));
   const clack=this.clank*(.087*look(SINE,this.chassisPhase)+.076*look(SINE,this.clackPhase)+.255*metal);

   let roll=(this.road*1.76+.064*look(SINE,this.gritPhase))*(.17+this.speed)+(.045+.15*this.speed)*look(SINE,this.motion);
   // Diffuse wet-pavement air and a slow wiper wash replace the unwindowed
   // random high-frequency "drop" impulses. No RNG trigger steps the output.
   const wiper=look(SINE,this.wipe);let air=this.air*(.17+.22*this.speed+.067*wiper*wiper)+this.fast*(.059+.072*this.speed);
   if(this.material){
    this.wet+=(this.wetGoal-this.wet)*this.materialLP;this.rough+=(this.roughGoal-this.rough)*this.materialLP;this.soft+=(this.softGoal-this.soft)*this.materialLP;
    const moving=Math.min(this.speed,1.65),grain=(this.fast-this.road)*(.67+.27*look(SINE,this.gritPhase)) + .28*(this.air-this.low);
    // Stones and fractured gravel make a continuous, correlated band of tread noise,
    // never discrete spike events. Packed snow/ice absorbs the bright rolling band.
    roll=roll*(1-.70*this.soft)+moving*this.rough*.74*grain;
    air-= (1-this.wet)*((.135+.075*this.speed+.067*wiper*wiper)*this.air+(.047+.025*this.speed)*this.fast);
    air*=1-.62*this.soft;
   }
   this.ground+=(this.groundGoal-this.ground)*this.groundLP;roll*=this.ground;
   let landing=0;
   if(this.landingAge<.34){
    const age=this.landingAge,attack=Math.min(1,age/.007),env=attack*attack*(3-2*attack);
    this.landingPhase=step(this.landingPhase,dt*(43+24*Math.exp(-age*16)));
    const sub=.72*look(SINE,this.landingPhase)*Math.exp(-age*12);
    const tyre=.37*this.hitNoise*Math.exp(-age*26);
    const cabin=.18*(this.fast-this.road)*Math.exp(-age*35)+.11*metal*Math.exp(-age*10);
    const rebound=.18*look(SINE,this.hitPhase)*Math.exp(-Math.pow((age-.105)/.038,2));
    landing=this.landingLevel*env*(sub+tyre+cabin+rebound);this.landingAge+=dt;
   }
   this.impact*=this.impactDecay;this.envelope+=(this.impact-this.envelope)*this.impactAttack;
   this.hitNoise+=(noise-this.hitNoise)*this.impactLP;this.hitPhase=step(this.hitPhase,dt*(41+20*this.envelope));
   const thud=this.envelope*(.51*look(SINE,this.hitPhase)+.28*this.hitNoise);
   this.sideSeed=(Math.imul(1664525,this.sideSeed)+1013904223)>>>0;
   const other=this.sideSeed/2147483648-1;this.wideHi+=(other-this.wideHi)*this.roadHi;this.wideLo+=(other-this.wideLo)*this.roadLo;
   const gravel=this.rough*Math.min(this.speed,1.55)*(1-.74*this.soft)*(.67+.33*look(SINE,this.gritPhase));
   const stones=gravel*(this.wideHi-this.wideLo)*this.ground;
   const top=Math.min(1,Math.max(0,(this.rpm-4600)/3700));
   const high=top*top*(3-2*top);
   const intakeWave=look(INTAKE,this.phase)*(.80+.08*shaft);
   let catchP=0;if(this.catchAge<.155){const age=this.catchAge,u=(age-.087)/.05;
    if(u>0&&u<1){const s=Math.sin(Math.PI*u);catchP=s*s*this.catchLoad;}
    this.catchAge+=dt;
   }
   // A stronger acoustic load contrast without shortening the physical shift or the acoustic envelope.
   this.limitPhase=step(this.limitPhase,dt*(12.1+.55*look(SINE,this.drift)));
   const atLimit=Math.max(0,Math.min(1,(this.rpm-8580)/175))*Math.max(0,Math.min(1,(breath-.76)/.22));
   // Controlled high-rev torque modulation, never discrete impulses or parked crackle.
   const limiterPump=.5+.5*look(SINE,this.limitPhase);
   const shiftGate=Math.max(.22,1-.92*this.cutEnv*(1-.85*blip))*(1-.27*atLimit*limiterPump*limiterPump);
   const bark=this.debugMuteIntake?0:(intakeWave*(.31+.24*blip)+intakeAir*.20)*high*(.15+.85*breath)*shiftGate;
   this.intakeTap+=(bark-this.intakeTap)*this.intakeHigh;
   const engine=(this.exhaust*.30+this.body*.15)*shiftGate+this.intakeTap+catchP*(.091*metal+.039*intakeWave);
   if(this.debugMuteTurbo)turbo=0;
   const release=this.debugMuteLift?0:(this.debugMuteTurbo?0:flutter)+pop;
   this.sampleEngine+=(this.sampleEngineGoal-this.sampleEngine)*this.sampleLP;
   this.sampleWhine+=(this.sampleWhineGoal-this.sampleWhine)*this.sampleLP;
   this.sampleRelease+=(this.sampleReleaseGoal-this.sampleRelease)*this.sampleLP;
   this.sampleTurbo+=(this.sampleTurboGoal-this.sampleTurbo)*this.sampleLP;
   const drive=engine*(1-this.sampleEngine)+whine*(1-this.sampleWhine)+turbo*(1-this.sampleTurbo)+release*(1-this.sampleRelease);
   const originalBed=roll*.61+air+thud+landing;
   const mixed=this.debugBedOnly?originalBed:((drive+roll*.61+air)*(1-.125*this.duck)+thud+clack+landing);
   const target=clip(1.22*mixed);
   this.out+=(target-this.out)*this.toneLP;
   const baseSide=this.air*.028;
   if(this.debugBedOnly){l[i]=this.out*.88-baseSide;r[i]=this.out*.88+baseSide;continue;}
   // Early, damped steel/glass returns only; single taps, no feedback, all gone in <50 ms.
   const roomIn=drive+clack+thud+stones*.13+landing;
   this.caseHP+=(roomIn-this.caseHP)*this.caseLP;this.roomPrev+=((roomIn-this.caseHP)-this.roomPrev)*this.roomLP;
   const j=this.roomPos,m=this.roomMask,D=this.room,U=this.taps;D[j]=this.roomPrev;
   const leftTap=.095*D[(j-U[0])&m]-.050*D[(j-U[3])&m]+.031*D[(j-U[4])&m];
   const rightTap=.084*D[(j-U[1])&m]-.048*D[(j-U[2])&m]+.030*D[(j-U[5])&m];
   this.roomPos=(j+1)&m;
   const side=baseSide+whine*(1-this.sampleWhine)*.035+stones*.19+clack*.015;
   const centre=this.out*.88+this.intakeTap*(1-this.sampleEngine)*.095,lev=Math.abs(centre);this.compEnv+=(lev-this.compEnv)*(lev>this.compEnv?this.compAttack:this.compRelease);
   const trim=1/(1+.90*Math.max(0,this.compEnv-.47));
   l[i]=safety((centre-side+(this.debugMuteCabin?0:leftTap))*trim);
   r[i]=safety((centre+side+(this.debugMuteCabin?0:rightTap))*trim);
  }
 }
}
registerProcessor('fir-pass-drive',class extends AudioWorkletProcessor{
 constructor(){super();this.synth=new RallySynth(sampleRate);this.ready=false;this.quiet=0;this.active=false;this.port.onmessage=e=>{
  const d=e.data;if(!d)return;this.synth.set(d);this.ready=true;if(d.active){this.quiet=0;this.active=true;}else if(this.active){this.active=false;this.quiet=Math.ceil(sampleRate*.20);}
 };}
 process(_,output){const pair=output[0];if(!pair||pair.length<2)return true;
  if(this.ready&&(this.active||this.quiet>0)){this.synth.fill(pair[0],pair[1]);if(!this.active)this.quiet-=pair[0].length;}
  return true;
 }
});

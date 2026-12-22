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
class RallySynth{
 constructor(rate){
  this.rate=rate;this.dt=1/rate;const pole=k=>1-Math.exp(-k/rate);
  this.ctrl=pole(25);this.noiseSlow=pole(1150);this.noiseFast=pole(7600);this.noiseAir=pole(3300);
  this.noiseRoad=pole(285);this.bodyLP=pole(2800);this.toneLP=pole(10500);this.fastLP=pole(7600);
  this.impactAttack=pole(132);this.impactDecay=Math.exp(-23/rate);this.impactLP=pole(1100);this.hitPhase=0;
  this.wet=this.wetGoal=1;this.rough=this.roughGoal=this.soft=this.softGoal=0;this.materialLP=pole(10);
  this.material=false;
  this.phase=this.whine=this.motion=this.wipe=this.gritPhase=this.drift=0;
  this.low=this.fast=this.air=this.road=this.body=this.out=this.hitNoise=this.impact=this.envelope=0;
  this.rpm=this.rev=1250;this.speed=this.gas=this.velocity=this.pedal=0;this.gear=null;this.serial=0;this.seed=72;
 }
 set(data){
  this.rev=bounded(data.rpm,450,9200,1250);this.velocity=bounded(Math.abs(data.vel)*.029,0,2.2,0);
  this.pedal=data.shift>.04?.08:bounded(data.gas,0,1,0);
  let gear=bounded(data.gear,-1,9,1),serial=bounded(data.hitSerial,0,1e12,0);
  if(this.gear!==null){const impact=serial>this.serial?.87:gear!==this.gear?.35:0;if(impact)this.impact=Math.max(this.impact,impact);}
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
   this.drift=step(this.drift,dt*5.8);const hz=.895*this.rpm/60*(1+.045*this.low+.007*look(SINE,this.drift));
   this.phase=step(this.phase,dt*hz*.5);this.whine=step(this.whine,dt*(this.speed*510+2.62*hz+24));
   this.motion=step(this.motion,dt*(28+this.speed*30));this.wipe=step(this.wipe,dt/1.625);this.gritPhase=step(this.gritPhase,dt*(4.5+this.speed*185));
   const body=clip(look(FIRING,this.phase)*(.72+.8*this.gas)+this.low*1.53)*(.5+.5*Math.min(1,this.rpm/4800))*(.35+.57*this.gas);
   this.body+=(body-this.body)*this.bodyLP;
   const whine=look(SINE,this.whine)*(.015+.07*this.gas)*this.speed;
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
   this.impact*=this.impactDecay;this.envelope+=(this.impact-this.envelope)*this.impactAttack;
   this.hitNoise+=(noise-this.hitNoise)*this.impactLP;this.hitPhase=step(this.hitPhase,dt*(41+20*this.envelope));
   const thud=this.envelope*(.51*look(SINE,this.hitPhase)+.28*this.hitNoise);
   const target=clip(1.22*(body*.24+this.body*.21+whine*.72+roll*.61+air+thud));
   this.out+=(target-this.out)*this.toneLP;
   const side=this.air*.028+whine*.047;
   l[i]=this.out*.88-side;r[i]=this.out*.88+side;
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

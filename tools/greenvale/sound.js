// Web Audio runs these samples on the audio thread. Original recorded RPM banks,
// rev limiter, worklet and native fallback remain available beneath this layer.
class RallySceneSound {
 constructor(ctx,destination,car){
  this.ctx=ctx;this.car=car;this.bank={};this.events=[];this.voices=new Set();
  this.previous=null;this.lastHit=-10;this.lastJump=-10;
  this.ambient=ctx.createBiquadFilter();this.ambient.type='lowpass';this.ambient.Q.value=.45;
  this.ambient.frequency.value=15500;this.ambient.connect(destination);
  this.out=destination;
  const names=[car,'jump','land','crash','scrape','gravel','snow','wind','rain','meadow','spray','skid'];
  this.loaded=Promise.allSettled(names.map(async name=>{
   const r=await fetch('assets/scene-sound-v1/'+name+'.wav');
   if(!r.ok)throw Error(name);
   const buffer=await ctx.decodeAudioData(await r.arrayBuffer());
   if(ctx.state==='closed')return;
   const rec=this.bank[name]={buffer};
   if(['jump','land','crash','scrape'].includes(name))return;
   const s=rec.node=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffer;s.loop=true;
   g.gain.value=0;rec.gain=g.gain;
   if(name===car){
    const f=ctx.createBiquadFilter();f.type='lowpass';f.Q.value=.5;
    rec.filter=f.frequency;s.connect(f);f.connect(g);g.connect(destination);
   }else{s.connect(g);g.connect(this.ambient)}
   s.start();
  })).then(res=>{this.failed=res.filter(r=>r.status==='rejected').length});
 }
 cue(name,gain,rate,now){
  const rec=this.bank[name];if(!rec||this.voices.size>=6)return;
  const c=this.ctx,s=c.createBufferSource(),g=c.createGain();
  s.buffer=rec.buffer;s.playbackRate.value=rate;s.connect(g);g.connect(this.out);g.gain.value=gain;
  this.voices.add(s);s.onended=()=>{s.disconnect();g.disconnect();this.voices.delete(s)};
  s.start(now);this.events.push(name);if(this.events.length>20)this.events.shift();
 }
 loop(name,level,rate,now,tau=.045){
  const b=this.bank[name];if(!b?.node)return;
  if(b.level===undefined||Math.abs(level-b.level)>.002||(!level&&b.level)){
   b.gain.setTargetAtTime(level,now,tau);b.level=level;
  }
  if(b.rate===undefined||Math.abs(b.rate-rate)>.002){
   b.node.playbackRate.setTargetAtTime(rate,now,name===this.car?.014:.065);b.rate=rate;
  }
 }
 update(d,now=this.ctx.currentTime){
  const p=this.previous;this.previous=d;
  if(!d.active){
   if(p?.active){
    for(const b of Object.values(this.bank))if(b.node){b.gain.setTargetAtTime(0,now,.012);b.level=0}
    for(const s of this.voices)s.stop(now+.05);
   }
   return;
  }
  const sat=x=>Math.max(0,Math.min(1,x||0)),velocity=d.vel||0,speed=sat(velocity/44),roll=sat(velocity/5)*(.23+.77*Math.sqrt(speed)),touch=d.airborne?0:roll;
  const id=this.car,b=this.bank[id],rpm=d.rpm||1200,gas=d.shift>.04?.06:sat(d.gas),rev=sat((rpm-1000)/7400);
  if(b?.node){
   const reference={works:3200,i20:5700,gr:4650,a3:4130,bmw:2450,ferrari:6300}[id];
   const mix=d.sampleMix??={engine:0,whine:0,turbo:0,release:0,limiter:0};
   const main=id==='bmw'||id==='ferrari';
   const load=(.49+.51*gas)*(.76+.24*rev)*(d.shift>.04?.5:1)*(d.limiting?.45:1);
   const rate=Math.max(.19,Math.min(3.7,rpm/reference));
   this.loop(id,load*(main?1.13:.23),rate,now,.024);
   const cutoff=(d.inside?6400:12000)*(.19+.81*gas)*(.53+.47*rev);
   if(!b.cutoff||Math.abs(b.cutoff-cutoff)>40){b.filter.setTargetAtTime(cutoff,now,.035);b.cutoff=cutoff}
   if(main){
    mix.engine=.90;mix.whine=.72;
    if(id==='ferrari'){mix.turbo=1;mix.release=1}
   }
  }
  if(this.inside!==d.inside){this.inside=d.inside;this.ambient.frequency.setTargetAtTime(d.inside?4100:15500,now,.05)}
  const wet=sat(d.wet),snow=sat(d.snow),loose=sat(d.loose)*(1-snow),rain=sat(d.rain);
  const rate=.61+speed*.75;
  this.loop('meadow',.135*(1-rain)*(1-snow)*(1-speed)**3*(d.birds??1),1,now,.40);
  this.loop('wind',(.012+.255*speed**1.6+(d.airborne?.14:0))*(d.inside?.56:1),.76+.44*speed,now,.12);
  this.loop('rain',Math.sqrt(rain)*(d.inside?.95:.72),.94+.12*speed,now,.18);
  this.loop('spray',touch*wet*(1-snow)*.45,rate,now,.07);
  this.loop('snow',touch*snow*.98,rate*.97,now,.04);
  this.loop('gravel',touch*loose*(.78+.31*gas)*(1-.26*wet),rate*1.19,now,.035);
  this.loop('skid',touch*sat(d.sliding)*.35*(1-snow)*(1-.9*loose)*(1-.53*wet),.83+.25*speed,now,.044);
  if(!p?.active||d.clock<p.clock)return;
  if(!p.airborne&&d.airborne&&velocity>4&&now-this.lastJump>.32){
   this.cue('jump',.38+.27*speed,1.04-.16*speed,now);this.lastJump=now
  }
  if(d.landingSerial>p.landingSerial){
   const k=sat(d.landingImpact/7);
   this.cue('land',.20+.58*k,1.14-.34*k,now);
  }
  if((d.impact>p.impact||d.hitSerial>p.hitSerial)&&now-this.lastHit>.21){
   const k=sat(d.strength||.24+speed*.45),hard=k>.47;
   this.cue(hard?'crash':'scrape',.23+.68*k,1.19-.34*k,now);
   this.lastHit=now;
  }
 }
}
function rallySceneState(d,e){
 const c=e.c||{},w=c.weather||{},m=c.stage?.worldMaterial||{},s=c.sample||{},ty=d.tyres||{};
 const sw=s.surfaceWeights||{},snow=Math.max(m.snow||0,sw.snow||0,sw.ice||0,ty.soft>.77?ty.soft:0,c.stage?.typ==='swe'?1:0);
 d.rain=w.rain??(c.stage?.rain===true||!c.stage?.world&&c.stage?.typ==='fir'?.68:0);
 d.wet=Math.max(ty.wet||0,d.rain,sw.water||0);
 d.snow=snow;
 d.loose=c.world?Math.min(1,(sw.gravel||0)+(sw.dirt||0)*.77+(sw.sand||0)*.34+(sw.grass||0)*.24+(s.surface==='gravel'&&!sw.gravel?1:0)):Math.min(1,(ty.rough||0)*1.4);
 d.birds=(s.biome==='desert'||s.biome==='canyon'||w.daylight<.25)?0:1;
 d.clock=e.clock||0;d.impact=e.impactSerial||0;d.strength=e.lastImpactStrength||0;
 d.sliding=Math.max(0,(Math.abs(e.side||0)-1.4)/5,e.handPressure||0,(e.burnSpeed||0)/20);
 d.inside=typeof ze!=='undefined'&&typeof ze==='boolean';
}

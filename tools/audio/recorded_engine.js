// Profile data is generated from the user's WAV files. Demo runs are provenance
// only, never full backing tracks mixed under arbitrary gameplay.
const rallyRecordedProfiles=__RECORDINGS__;
class RallyRecordedEngine {
 constructor(ctx,out,id,onReady){
  this.ctx=ctx;this.id=id;this.definition=rallyRecordedProfiles[id];this.tracks=new Map();
  this.events=[];this.voices=new Set();this.bangIndex=0;this.flutterIndex=0;this.boost=0;
  this.prevGear=null;this.prevPedal=0;this.lastEvent=-10;this.lastTick=null;this.armed=false;
  this.bus=ctx.createGain();this.bus.gain.value=1;
  if(ctx.createDynamicsCompressor){const comp=ctx.createDynamicsCompressor();comp.threshold.value=-8;comp.knee.value=9;
   comp.ratio.value=3;comp.attack.value=.005;comp.release.value=.085;this.bus.connect(comp);comp.connect(out);}
  else this.bus.connect(out);
  const records=(this.definition?.tracks||[]).filter(t=>t.asset);
  this.loading=Promise.allSettled(records.map(async t=>{
    const response=await fetch('assets/recorded-engine/'+t.asset);
    if(!response.ok)throw Error('Could not load '+t.name);
    const b=await ctx.decodeAudioData(await response.arrayBuffer());if(ctx.state==='closed')return;
    const entry={...t,buffer:b};
    if(t.loop){
     const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.loop=true;g.gain.value=0;
     if(t.kind==='power'&&ctx.createBiquadFilter){
      const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=9500;f.Q.value=.65;
      s.connect(f);f.connect(g);entry.filter=f.frequency;entry.lastCutoff=9500;
     }else s.connect(g);g.connect(this.bus);
     s.start();entry.source=s;entry.gain=g.gain;entry.lastGain=0;entry.lastRate=1;
    }
    this.tracks.set(t.name,entry);
   })).then(result=>{
    this.failed=result.filter(r=>r.status==='rejected').length;
    if(ctx.state!=='closed'){this.ready=true;onReady();}return this;
   });
 }
 get(kind){return Array.from(this.tracks.values()).filter(t=>t.kind===kind);}
 clamp(v,a=0,b=1){return Math.min(b,Math.max(a,v));}
 smooth(x){x=this.clamp(x);return x*x*(3-2*x);}
 bind(t,gain,rate,now,cutoff=9500){
  if(!t?.source)return;
  if(Math.abs(gain-t.lastGain)>.001){t.lastGain=gain;t.gain.setTargetAtTime(gain,now,.028);}
  if(Math.abs(rate-t.lastRate)>.001){t.lastRate=rate;t.source.playbackRate.setTargetAtTime(rate,now,.025);}
  if(t.filter&&Math.abs(cutoff-t.lastCutoff)>4){t.lastCutoff=cutoff;t.filter.setTargetAtTime(cutoff,now,.050);}
 }
 one(t,volume,now){
  if(!t||this.ctx.state==='closed')return;
  // The uploaded flutter clips have low RMS despite identical peaks to
  // the pshh clips. Apply a modest measured gain trim, retaining source
  // dynamics/headroom instead of replacing or layering a fabricated event.
  const ref=t.kind==='flutter'?.055:t.kind==='psh'?.090:t.kind==='bang'?.235:t.rms;
  volume=Math.min(volume*this.clamp(ref/Math.max(.016,t.rms),.78,1.30),.82/Math.max(.05,t.peak));
  const c=this.ctx,s=c.createBufferSource(),g=c.createGain();s.buffer=t.buffer;s.connect(g);g.connect(this.bus);
  g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(volume,now+.003);
  const end=now+t.buffer.duration;
  g.gain.setValueAtTime(volume,Math.max(now+.004,end-.006));g.gain.linearRampToValueAtTime(0,end);
  const voice={s,g};this.voices.add(voice);s.onended=()=>{s.disconnect();g.disconnect();this.voices.delete(voice)};
  s.start(now);
  this.events.push({kind:t.kind,name:t.name,at:now,volume});
  if(this.events.length>32)this.events.shift();
 }
 // Give the nearest measured band bounded pitch correction. With a missing
 // neighbor, expose the uncovered interval to V30's existing sound rather
 // than extending a single idle file into an invented high-load engine.
 bands(list,rpm){
  list=list.filter(t=>t.rpm).sort((a,b)=>a.rpm-b.rpm);if(!list.length)return [];
  let lo=null,hi=null;for(const t of list){if(t.rpm<=rpm)lo=t;if(!hi&&t.rpm>=rpm)hi=t;}
  const edge=t=>{const ratio=rpm/t.rpm,derived=t.kind==='power'&&t.edit;
    const coast=t.kind==='coast'&&t.edit;
    const low=derived?.15:coast?.55:.62,rise=derived?.13:coast?.19:.22;
    return {t,w:Math.min(this.smooth((ratio-low)/rise),this.smooth((1.65-ratio)/.27))};};
  if(!lo||!hi||lo===hi)return [edge(lo||hi)];
  const mix=this.clamp(Math.log(rpm/lo.rpm)/Math.log(hi.rpm/lo.rpm));
  return [{t:lo,w:edge(lo).w*(1-mix)},{t:hi,w:edge(hi).w*mix}];
 }
 update(d){
  const empty={engine:0,whine:0,release:0,limiter:0,turbo:0};
  if(!this.ready)return empty;
  const now=this.ctx.currentTime,dt=this.lastTick===null?0:Math.min(.15,Math.max(0,now-this.lastTick));this.lastTick=now;
  const gear=d.gear||1,rpm=this.clamp(d.rpm||1250,850,9000),pedal=this.clamp(d.gas||0),
        speed=Math.abs(d.vel||0),changing=this.prevGear!==null&&this.prevGear!==gear,
        shift=(d.shift||0)>.04,effective=shift?.06:pedal;
  const plan=new Map();
  const put=(t,w,amp,rate,cutoff=9500)=>{if(!t||w<.0001)return;const old=plan.get(t);plan.set(t,{w:w+(old?.w||0),amp,rate,cutoff});};
  if(!d.active){
   for(const t of this.tracks.values())this.bind(t,0,t.lastRate||1,now);
   for(const voice of this.voices){try{const g=voice.g.gain;if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(now);else g.cancelScheduledValues(now);g.setTargetAtTime(0,now,.008);voice.s.stop(now+.060);}catch{}}
   this.armed=false;this.prevGear=null;this.prevPedal=0;this.boost=0;return empty;
  }
  const idle=this.get('idle')[0],limiter=this.get('limiter')[0];
  // The launch clip is a limiter, not a backing track for the entire rev
  // rise. Play the actual power bands until physical redline, then crossfade.
  const limMix=limiter&&d.limiting?1:0;
  const load=this.smooth((effective-.08)/.46);
  // A labeled idle clip is appropriate near idle, not under a racing load.
  const idleMix=idle?this.smooth((2300-rpm)/740)*(1-this.smooth((speed-3)/7)*load*.64):0;
  put(idle,idleMix*(1-limMix),.17+.05*load,this.clamp(rpm/(idle?.rpm||1250),.72,1.44));
  const power=this.bands(this.get('power'),rpm),coast=this.bands(this.get('coast'),rpm);
  const driveMix=(1-idleMix)*(1-limMix);
  const realCoast=this.clamp(coast.reduce((sum,p)=>sum+p.w,0))*(1-load);
  // When no isolated off-load recording exists, use the same genuine
  // accelerating source at a softer level and filter its upper harmonics.
  const throttleGain=shift?.48:1;
  for(const p of power)put(p.t,p.w*driveMix*(1-realCoast),(.14+.135*load)*throttleGain,
   this.clamp(rpm/p.t.rpm,p.t.edit?.23:.65,1.55),980+11200*load);
  // Genuine falling-pitch source material now covers the lift/partial-load
  // range for all four. Keep the selected profile's spectrum intact.
  for(const p of coast)put(p.t,p.w*driveMix*(1-load),.155*throttleGain,this.clamp(rpm/p.t.rpm,p.t.edit?.55:.70,1.55));
  put(limiter,limMix,.255,this.clamp(rpm/(limiter?.rpm||8500),.72,2.05));
  let coverage=0;
  for(const p of plan.values())coverage+=p.w;
  const whine=this.get('gearbox')[0],meshMix=whine?this.smooth((speed-.45)/3):0;
  // The gearbox recording follows shaft speed; a real shift unloads it in
  // the same time window as the actual drivetrain, with a short gain ramp.
  // The supplied 1.4 kHz whine is byte-identical for A3, Yaris and i20.
  // Subordinate that shared tone to the genuine combustion recording,
  // especially on-throttle, rather than inventing a distinct transmission.
  put(whine,meshMix,.024+Math.min(1,speed/32)*(.028+.018*load)*(shift?.30:1),
   this.clamp((rpm/5200)*(.86+.035*Math.max(1,gear)),.46,1.82));
  const hybrid=this.get('hybrid')[0],elec=hybrid?this.smooth((speed-1)/3)*this.smooth((pedal-.1)/.56):0;
  put(hybrid,elec,.022+Math.min(1,speed/35)*.043,this.clamp(.68+speed/38,.58,1.7));
  for(const t of this.tracks.values()){
   if(!t.source)continue;const p=plan.get(t);
   const w=p?(t.kind==='gearbox'||t.kind==='hybrid'?p.w:Math.sqrt(p.w)):0;
   const gain=p?Math.min(1.55,p.amp/Math.max(.025,t.rms))*w:0;
   this.bind(t,gain,p?.rate||t.lastRate||1,now,p?.cutoff||9500);
  }
  const boostGoal=pedal*this.smooth((rpm-2400)/2200)*this.smooth(speed/4);
  this.boost+=(boostGoal-this.boost)*(1-Math.exp(-Math.max(.003,dt)*(boostGoal>this.boost?8.2:6.6)));
  const pops=this.get('bang'),flutter=this.get('flutter')[0],psh=this.get('psh')[0],recordRelease=!!(flutter||psh||pops.length);
  if(pedal>.65&&this.boost>.34&&rpm>3500&&speed>4&&!shift)this.armed=true;
  if(this.armed&&(effective<.40||changing)&&this.prevPedal>.45&&now-this.lastEvent>.22){
   this.armed=false;this.lastEvent=now;
   const event=changing?(psh||flutter):(this.flutterIndex++%2===0?(flutter||psh):(psh||flutter)),strength=.44+this.boost*.42;
   this.one(event,strength,now);
   if(!changing&&!shift&&rpm>4300&&speed>8&&pops.length){
    this.one(pops[this.bangIndex++%pops.length],strength*.77,now+.048);
    if(this.boost>.60)this.one(pops[this.bangIndex++%pops.length],strength*.36,now+.17);
   }
  }
  this.prevPedal=effective;this.prevGear=gear;
  return {engine:this.clamp(coverage),whine:whine?meshMix:this.clamp(coverage)*this.smooth(speed/4)*(1-.3*limMix),release:recordRelease?1:0,limiter:limMix,turbo:this.clamp(coverage)*.92};
 }
}

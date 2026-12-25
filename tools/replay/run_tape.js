/* Player-run recorder. Raw physics state, not the canned attract film.
 * Nothing in playback calls tick/recover/change or writes the live Sn object.
 * The compact chunked tape has a 48 MiB ceiling (roughly 30+ minutes at 120Hz).
 * It never presents a truncated run as a completed replay.
 */
const rallyReplayFields=["clock","d","lat","yaw","slip","vel","side","steer","roadWheelAngle",
 "rearLock","handPressure","brake","gas","frontSpin","rearSpin","burnSpeed","limiting","landingCount",
 "lastLanding","landingShake","bumpV","air","airTrim","airborne","bump","airPitch","airPitchV","airV",
 "roll","pitch","gear","shift","dir","rev","hits","crash","deny","off","heave","grade","crossfall",
 "rough","recoveries","running","done","skidWheel","skidFront","skidPresent","rackTrim"];
const rallyReplayFlags=new Set(["limiting","airborne","running","done","skidPresent"]);
const rallyReplayDiscrete=new Set(["gear","dir","hits","landingCount","recoveries",...rallyReplayFlags]);
const rallyReplayAngles=new Set(["frontSpin","rearSpin"]);
const rallyReplayStride=rallyReplayFields.length, rallyReplayChunk=1024;
const rallyReplayMaxChunks=Math.floor(48*1024*1024/(rallyReplayChunk*(16+4*rallyReplayStride)));
class RallyRunTape {
 constructor(car){
  this.course=car.c;this.propRun=car._propRun;this.carId=RallyStage.sedan.id;this.stageId=car.c.stage?.id||"fir-pass";
  this.chunks=[];this.length=0;this.duration=0;this.resultClock=0;this.resultHits=0;
  this.origin=null;this.sealed=false;this.overflow=false;this.invalid=false;
  this.pending=this.read(car);
 }
 read(car){
  const v=new Float32Array(rallyReplayStride);
  for(let j=0;j<v.length;j++){
   const name=rallyReplayFields[j];
   const x=name==="skidWheel"?car.skid?.wheel??car.vel*(1-car.rearLock):
     name==="skidFront"?car.skid?.frontWheel??car.vel:name==="skidPresent"?!!car.skid:car[name];
   v[j]=name==="roadWheelAngle"&&!Number.isFinite(x)?NaN:
     (rallyReplayFlags.has(name)?+!!x:Number.isFinite(x)?x:0);
  }
  // Retain the exact run clock at each stored timestamp (race-time rounding
  // near a hundredth must agree with the real result).
  return {t:car.t,clock:car.clock||0,v};
 }
 append(snapshot){
  const i=this.length,c=Math.floor(i/rallyReplayChunk),j=i%rallyReplayChunk;
  if(c>=rallyReplayMaxChunks){this.overflow=true;this.chunks=[];this.length=0;this.pending=null;return;}
  if(!this.chunks[c])this.chunks[c]={time:new Float64Array(rallyReplayChunk),clock:new Float64Array(rallyReplayChunk),values:new Float32Array(rallyReplayChunk*rallyReplayStride)};
  const chunk=this.chunks[c];chunk.time[j]=snapshot.t;chunk.clock[j]=snapshot.clock;chunk.values.set(snapshot.v,j*rallyReplayStride);
  this.length++;this.duration=Math.max(0,snapshot.t-this.origin);
 }
 row(i){const c=this.chunks[Math.floor(i/rallyReplayChunk)],j=i%rallyReplayChunk;return{t:c.time[j],clock:c.clock[j],v:c.values.subarray(j*rallyReplayStride,(j+1)*rallyReplayStride)};}
 timeAt(i){return this.chunks[Math.floor(i/rallyReplayChunk)].time[i%rallyReplayChunk];}
 capture(car,boundary=false){
  if(this.sealed||this.overflow||this.invalid||car.demo)return;
  if(!Number.isFinite(car.t)||!Number.isFinite(car.d)||!Number.isFinite(car.vel)){this.invalid=true;return;}
  const next=this.read(car);
  if(this.origin===null){
   // Skip indefinite parked waiting before the first driving/pre-launch
   // input. Keep the last authentic idle pose so the actual rev rise starts.
   if(!(car.running||car.gas>.12||car.burnSpeed>.01||Math.abs(car.vel)>.05||car.done)){this.pending=next;return;}
   this.origin=this.pending?.t??next.t;this.append(this.pending||next);this.pending=null;
  }
  if(this.overflow)return;
  const last=this.length?this.timeAt(this.length-1):-Infinity;
  if(next.t<last-1e-7){this.invalid=true;return;}
  if(next.t>last||boundary||car.done)this.append(next);
 }
 seal(car){
  if(this.sealed)return this.playable;
  this.capture(car,true);this.sealed=true;this.pending=null;this.completed=!!car.done;
  this.resultClock=car.clock;this.resultHits=car.hits;
  return this.playable;
 }
 get playable(){return this.sealed&&this.completed&&!this.overflow&&!this.invalid&&this.length>=2&&this.duration>0;}
 get bytes(){return this.chunks.length*rallyReplayChunk*(16+4*rallyReplayStride);}
 // Pure, O(log N) sample; a separate object for each call. Discrete events
 // use the preceding sample, not fractional gears/hit counts. Duplicate
 // timestamps intentionally preserve both sides of an explicit recovery.
 sample(seconds){
  if(!this.length||this.origin===null)return null;
  const rel=Math.min(this.duration,Math.max(0,Number.isFinite(seconds)?seconds:0)),target=this.origin+rel;
  let lo=0,hi=this.length;
  while(lo<hi){const mid=(lo+hi)>>1;if(this.timeAt(mid)<=target+1e-8)lo=mid+1;else hi=mid;}
  const a=this.row(Math.max(0,lo-1)),b=lo<this.length?this.row(lo):a;
  const rec=rallyReplayFields.indexOf("recoveries"),discontinuity=b.v[rec]!==a.v[rec];
  const f=!discontinuity&&b.t>a.t?Math.min(1,Math.max(0,(target-a.t)/(b.t-a.t))):0;
  const out={t:target,clock:a.clock+(b.clock-a.clock)*f,demo:false};
  for(let k=0;k<rallyReplayStride;k++){
   const n=rallyReplayFields[k];if(n==="clock")continue;
   const x=a.v[k],y=b.v[k];let v=x;
   if(!rallyReplayDiscrete.has(n)&&Number.isFinite(x)&&Number.isFinite(y)){
    const delta=rallyReplayAngles.has(n)?Math.atan2(Math.sin(y-x),Math.cos(y-x)):y-x;
    v=x+delta*f;
   }
   out[n]=n==="roadWheelAngle"&&!Number.isFinite(v)?null:rallyReplayFlags.has(n)?!!v:v;
  }
  out.skid=out.skidPresent?{wheel:out.skidWheel,frontWheel:out.skidFront}:null;
  delete out.skidWheel;delete out.skidFront;delete out.skidPresent;return out;
 }
}
const rallyReplayViews=Object.freeze(["cinematic","chase","driver","behind","roof"]);
class RallyReplaySession {
 constructor(tape){
  if(!tape.playable)throw Error("No complete player run to replay");
  this.tape=tape;this.time=0;this.playing=true;this.view="cinematic";
  this.seekSerial=1;this.visualReset=true;this.audioReset=true;
  this.state=Object.create(Sn.prototype);this.state.c=tape.course;
  this.refresh();
 }
 refresh(){
  const prior=this.state.recoveries,sample=this.tape.sample(this.time);
  Object.assign(this.state,sample,{replayTime:this.time,replayDuration:this.tape.duration,
   replayTimeline:this.tape,replaySeekSerial:this.seekSerial,replaySeeking:this.visualReset});
  if(prior!==undefined&&prior!==sample.recoveries)this.resetHistory();
 }
 resetHistory(){this.seekSerial++;this.visualReset=this.audioReset=true;this.state.replaySeekSerial=this.seekSerial;this.state.replaySeeking=true;}
 seek(seconds){this.time=Math.max(0,Math.min(this.tape.duration,Number.isFinite(seconds)?seconds:0));this.resetHistory();this.refresh();if(this.time>=this.tape.duration)this.playing=false;}
 advance(dt){
  if(!this.playing||!(dt>0))return false;
  this.time=Math.min(this.tape.duration,this.time+dt);this.refresh();
  if(this.time>=this.tape.duration)this.playing=false;return true;
 }
 setView(view){
  if(!rallyReplayViews.includes(view)||view===this.view)return;
  this.view=view; // Camera selection does not change the physical timeline.
 }
 frame(aspect,settings,interior){
  this.state.chaseSettings=settings;this.state.interiorSettings=interior;const view=this.view==="driver"?true:this.view==="behind"?false:this.view;
  const frame=this.state.frame(aspect,view);
  frame.replayReset=this.visualReset;frame.replay=true;frame.replayTime=this.time;
  this.visualReset=false;this.state.replaySeeking=false;return frame;
 }
}

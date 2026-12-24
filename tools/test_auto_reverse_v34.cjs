/* Auto direction request regression, actual Sn.tick and shipped stage surfaces.
 * Exercise both persisted brake modes, analog and digital pressures, moving
 * direction changes, stationary launch blips and deliberate manual reverse. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const entry=fs.readFileSync('dist/index.html','utf8').match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1];
const old=fs.readFileSync('dist/rally-fafe891656d2a9de.js','utf8'),src=fs.readFileSync(process.env.RALLY_TEST_SOURCE||'dist/'+entry,'utf8');
const ids=['works','a3','gr','i20'],surfaces=[['fir-pass',100],['turini-entrevaux',217],['ouninpohja',100],['vargasen',150],['turini-entrevaux',737]];
function load(code,id){
 const env={TextDecoder,URLSearchParams,console,location:{search:'?car='+id}};
 vm.runInNewContext(code.slice(0,code.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,RallyStage};})();',env);const q=env.qa;q.cache=new Map;return q;
}
function surface(q,id){
 if(q.cache.has(id))return q.cache.get(id);
 const st=q.RallyStage.find(id);let c;
 if(id==='fir-pass')c=JSON.parse(fs.readFileSync('dist/assets/course.json'));
 else{const b=zlib.gunzipSync(fs.readFileSync('dist/assets/stage-tour/'+st.pack));c=q.RallyStage.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),st)['course.json'];}
 const flat={...c,length:3000,road:Array.from({length:3300},(_,i)=>[0,i-50,0,0,0,96]),solid:[]};q.cache.set(id,flat);return flat;
}
function make(q,id,d,kmh=0,gear=1){const t=new q.Sn(surface(q,id));t.reset(false);t.d=d;t.vel=kmh/3.6;t.gear=gear;return t;}
const speed=t=>Math.hypot(t.vel,t.side);
function run(t,sec,cmd,hz=120,watch){
 let ticks=Math.round(sec*hz),elapsed=0;
 for(let f=0;f<ticks;f++){
  // Exactly the same fixed maximum 120Hz simulation subdivision as Ks.
  const sub=Math.ceil(120/hz);
  for(let j=0;j<sub;j++){const dt=1/(hz*sub),before={d:t.d,gear:t.gear,speed:speed(t),vel:t.vel,side:t.side,airborne:t.airborne};
   t.tick(dt,cmd);elapsed+=dt;watch?.(t,before,elapsed);assert(Number.isFinite(t.d+t.vel+t.side+t.rev));}
 }
}
function request(t,brake,turn,assist,hz=120,sec=1.15,gas=0){
 let switched=null,atSpeed=null;
 run(t,sec,{brake,gas,turn,auto:true,brakeAssist:assist},hz,(car,was,elapsed)=>{
  if(was.gear>0&&car.gear<0){switched=elapsed;atSpeed=was.speed;assert(was.speed<.270001&&!was.airborne,'reverse selected before chassis stopped');}
 });
 return {switched,atSpeed,kph:t.vel*3.6,gear:t.gear};
}
// Required original V33 reproduction; no claims based on recreated solver.
const prior=load(old,'works');
for(const [pedal,turn] of [[1,.65],[.18,0]]){const p=make(prior,'fir-pass',100);run(p,2,{gas:0,brake:pedal,turn,auto:true});assert.equal(p.gear,1);}
const frozen=make(prior,'fir-pass',100);run(frozen,1.3,{gas:1,brake:1,auto:true});run(frozen,3,{brake:1,auto:true});assert(frozen.launchHold&&frozen.gear===1&&frozen.vel===0);
const report=[];
for(const id of ids){
 const q=load(src,id);assert.equal(q.RallyStage.sedan.id,id);
 for(const assist of [true,false]){
  const rows=[];
  for(const [stage,d] of surfaces){
   const analog=make(q,stage,d),full=make(q,stage,d),mirror=make(q,stage,d);
   const b=request(analog,.18,0,assist),c=request(full,1,.65,assist),other=request(mirror,1,-.65,assist);
   for(const a of [b,c,other])assert(a.gear===-1&&a.switched>=.33&&a.switched<.36&&a.kph<=0);
   assert(c.kph<0&&other.kph<0);
   // On polished ice a very light reverse throttle may be below the road's
   // modeled resistance. Direction still engages; increasing the trigger
   // moves the car without changing its existing traction or gearbox tune.
   if(b.kph===0){run(analog,.6,{brake:.35,auto:true,brakeAssist:assist});assert(analog.vel<0);}
   assert(b.kph>c.kph,'partial trigger must reverse more gently than full brake');
   assert(Math.abs(full.yaw+mirror.yaw)<1e-8&&Math.abs(full.lat+mirror.lat)<1e-8);
   // Opposite direction needs the same safety check; throttle first brakes
   // reverse motion, then smoothly engages a forward gear.
   let forwardAt=null;run(full,3,{gas:1,brake:0,turn:0,auto:true,brakeAssist:assist},120,(t,p,elapsed)=>{
    if(p.gear<0&&t.gear>0){forwardAt=elapsed;assert(p.speed<.270001&&!p.airborne,'forward selected while backing at speed');}
   });assert(forwardAt!==null&&full.gear>0&&full.vel>1);
   // Braking from real rolling forward motion, including steering held.
   const rolling=make(q,stage,d,45,3);let reversed=null;
   run(rolling,4,{gas:0,brake:1,turn:.2,auto:true,brakeAssist:assist},120,(t,p,elapsed)=>{
    if(p.gear>0&&t.gear<0){assert(p.speed<.270001&&!p.airborne);reversed=elapsed;}
   });assert(reversed!==null&&rolling.vel<0,'rolling brake failed to reverse after settling '+id+' '+stage);
   // Real brake-first overlap: stationary after the previous backward drive,
   // redline once both are held, short gaps remain staged, and deliberate
   // longer brake-only hold returns to reverse without another button.
   const launch=make(q,stage,d);run(launch,.65,{brake:1,auto:true,brakeAssist:assist});
   assert.equal(launch.gear,-1);let holdD=null;
   run(launch,2.25,{gas:1,brake:1,turn:.25,auto:true,brakeAssist:assist},120,(t,p)=>{
    if(p.gear<0&&t.gear>0)assert(p.speed<.350001);
    if(t.launchHold){if(holdD===null)holdD=t.d;assert.equal(t.d,holdD);assert.equal(t.vel,0);assert.equal(t.side,0);}
   });
   assert(holdD!==null&&launch.gear===1&&launch.limiting&&launch.rev>8600);
   const redline=launch.rev;run(launch,1,{brake:1,turn:.25,auto:true,brakeAssist:assist});assert(launch.launchHold&&launch.gear===1&&launch.vel===0&&launch.d===holdD);
   run(launch,1.2,{gas:1,brake:1,turn:.25,auto:true,brakeAssist:assist});assert(launch.limiting&&launch.gear===1&&launch.d===holdD);
   let postHold=null;run(launch,2,{brake:1,turn:.25,auto:true,brakeAssist:assist},120,(t,p,elapsed)=>{if(p.gear>0&&t.gear<0){postHold=elapsed;assert.equal(p.speed,0);}});
   assert(postHold>=1.34&&postHold<1.38&&launch.gear===-1&&launch.vel<0);
   // Same inputs at different render frame rates use identical subdivision.
   for(const hz of [30,60]){const t=make(q,stage,d),p=request(t,.18,.45,assist,hz);assert(p.gear===-1&&Math.abs(p.switched-b.switched)<1e-7);}
   // Brief brake taps and pedal dead-zone must not initiate reverse.
   const tap=make(q,stage,d);run(tap,.25,{brake:1,auto:true,brakeAssist:assist});assert.equal(tap.gear,1);run(tap,.1,{brake:0,auto:true});run(tap,.25,{brake:1,auto:true});assert.equal(tap.gear,1);run(tap,2,{brake:.10,auto:true});assert.equal(tap.gear,1);
   // A physical steering input and gas residual <=5% still count as brake
   // alone, but deliberately overlapping >12% throttle stages instead.
   const noise=make(q,stage,d);const nr=request(noise,.45,-.4,assist,120,1.1,.03);assert(nr.gear===-1);
   // Manual mode brake-only never changes direction or turns brake into gas.
   const manual=make(q,stage,d);run(manual,2,{brake:1,turn:.6,auto:false,brakeAssist:assist});assert.equal(manual.gear,1);assert.equal(manual.vel,0);
   assert(manual.change(-1));run(manual,.8,{gas:.6,auto:false,brakeAssist:assist});assert(manual.vel<0&&manual.gear===-1&&!manual.reverseByBrake);
   rows.push({stage,d,partialReverseSec:+b.switched.toFixed(3),fullReverseSec:+c.switched.toFixed(3),partialKmh:+b.kph.toFixed(2),fullKmh:+c.kph.toFixed(2),reverseFromMovingSec:+reversed.toFixed(3),forwardAgainSec:+forwardAt.toFixed(3),postLaunchReverseSec:+postHold.toFixed(3),stationaryRedline:Math.round(redline)});
  }
  // Even a very slow airborne car cannot choose a direction from the
  // road brake. When grounded, the normal reverse timer can begin.
  const flying=make(q,'fir-pass',100);flying.airWorld=9;flying.air=9;flying.airV=0;flying.airborne=true;flying.lastGroundY=0;
  run(flying,.6,{brake:1,turn:.3,auto:true,brakeAssist:assist});assert(flying.airborne&&flying.gear===1);
  // Releasing brake then pressing it is an explicit new brake-only request:
  // no launch-grace delay, even after reaching limiter.
  const fresh=make(q,'fir-pass',100);run(fresh,1.3,{gas:1,brake:1,auto:true,brakeAssist:assist});assert(fresh.limiting);run(fresh,.10,{gas:0,brake:0,auto:true,brakeAssist:assist});assert(!fresh.launchHold);
  const r=request(fresh,.8,.4,assist);assert(r.gear===-1&&r.switched>=.33&&r.switched<.36);
  report.push({id,assist,rows});
 }
}
console.log(JSON.stringify(report,null,2));
console.log('PASS 4 chassis × 2 brake assists × 5 real surface stations; full/partial auto brake-to-R with steering, moving-stop direction safety, manual reverse, blips/redline, brake reapplication, airborne guard and 30/60/120Hz.');

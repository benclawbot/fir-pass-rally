/* Actual production JS. Controlled flat-road performance, plus live Open World
   and real-stage smoke. No browser/GPU/physical-car results are claimed. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path'),zlib=require('node:zlib');
const src=fs.readFileSync(process.argv[2]||'dist/rally.js','utf8');
const dist=path.resolve(process.argv[3]||'dist'), split=src.indexOf(';function Es(r,e,t)');assert(split>0);
const wrap=src.slice(0,split)+';globalThis.q={Sn,Mt,RallyStage,RallyWorld,rallyDrive,rallyRawRPM};})();';
const base=JSON.parse(fs.readFileSync(path.join(dist,'assets/course.json'))),road=Array.from({length:17100},(_,i)=>[0,i-50,0,0,0,25]);
const dry={world:true,worldMaterial:{grip:.99,rough:.06}}, snow={world:true,worldMaterial:{grip:.47,rough:.24}};
const specs={works:[232,6],a3:[226,6],gr:[201,5],i20:[205,6],bmw:[250,7],ferrari:[350,7]};
const ids=Object.keys(specs),round=n=>+n.toFixed(3);
function kit(id){
 const ctx={TextDecoder,URLSearchParams,console,location:{search:'?mode=world&car='+id},performance,matchMedia:()=>({matches:false}),innerWidth:1280,innerHeight:720,devicePixelRatio:1};
 vm.runInNewContext(wrap,ctx);
 assert.equal(ctx.q.RallyStage.sedan.id,id);return ctx.q;
}
function start(q,stage=dry){const g=new q.Sn({...base,stage,length:17000,road,solid:[]});g.reset(false);g.d=65;return g;}
function wot(q,stage,hz,seconds=115){
 const g=start(q,stage),shift=[],times={};let max=0,maxRpm=0;
 for(let k=0;k<hz*seconds;k++){
  const old=g.gear,shaft=q.rallyRawRPM(g.vel,old);
  g.tick(1/hz,{gas:1,auto:true});
  assert(g.hits===0&&!g.done&&Number.isFinite(g.vel)&&Number.isFinite(g.rev));
  assert(g.rev<=8900*q.rallyDrive().scale+1e-8);
  max=Math.max(max,g.vel*3.6);maxRpm=Math.max(maxRpm,g.rev);
  if(g.gear!==old){assert.equal(g.gear,old+1);assert(shaft>8000*q.rallyDrive().scale);shift.push({from:old,to:g.gear,kmh:round(g.vel*3.6),t:round(k/hz)});}
  for(const n of [100,150,200,220,249,300,345])if(!times[n]&&g.vel*3.6>=n)times[n]=round(k/hz);
 }
 return {car:g,v:round(max),maxRpm:round(maxRpm),shift,times};
}
function park(q,hz=120){
 const g=start(q);for(let k=0;k<3*hz;k++)g.tick(1/hz,{auto:true,gas:1,brake:1});
 assert(g.gear===1&&g.vel===0&&g.limiting&&g.rev>8500*q.rallyDrive().scale);
 const limiter=round(g.rev);for(let k=0;k<2*hz;k++)g.tick(1/hz,{auto:true,gas:1});
 assert(g.vel>5&&g.gear>=1);
 const r=start(q);for(let k=0;k<2*hz;k++)r.tick(1/hz,{auto:true,brake:1});
 assert(r.gear===-1&&r.vel<-.1&&r.vel>=-9.501);
 for(let k=0;k<4*hz;k++)r.tick(1/hz,{auto:true,gas:1});assert(r.gear>0&&r.vel>1);
 return limiter;
}
function shiftTest(q,id,g){
 const top=q.rallyDrive().gears.length-1;
 // In the M4 WOT correctly holds 5th at the factory governor; 6th and 7th
 // are real, available ratios, not fake sequential steps forced before 250.
 g.vel=specs[id][0]/3.6;g.gear=top;g.rev=q.Mt(g.vel,g.gear);g.shift=0;
 assert.equal(g.change(1,true),false);g.vel=32/3.6;assert.equal(g.change(-1,true),true);assert.equal(g.shift,.164);
 assert.equal(g.change(1,true),false);for(let i=0;i<24;i++)g.tick(1/120,{gas:0,auto:false});
 assert.equal(g.change(1,true),true);
 // The candidate must NOT clutch a wildly over-revving next gear.
 g.shift=0;g.gear=2;g.vel=160/3.6;assert.equal(g.change(-1,true),false);
 const r=start(q);r.gear=top;r.vel=specs[id][0]/3.6;r.rev=q.Mt(r.vel,top);let down=[],blip=false,left=null;
 for(let i=0;i<18*120;i++){
  const gear=r.gear,before=r.rev,oldV=r.vel;r.tick(1/120,{brake:.8,auto:true});
  if(r.gear<gear&&r.gear>0){down.push(r.gear);const target=q.rallyRawRPM(oldV,r.gear)/q.rallyDrive().scale;
   // Highest available ratio might be a motorway overdrive; first downshift may be early.
   assert(target<8430,'unsafe downshift into '+target);left={count:0,before};}
  if(left){left.count++;if(left.count<=12&&r.rev>left.before+120)blip=true;if(left.count>12)left=null;}
 }
 assert.equal(down.length,top-1);assert(blip,'no rev-matched downshift');
 return down;
}
let report={fixture:'long level road / tarmac grip 0.99; physical Sn.tick, no traffic',flat:{},smoke:{},hotSwap:{}};
const kits={};
for(const id of ids){
 const q=kits[id]=kit(id),f=q.rallyDrive(),[target,top]=specs[id];assert.equal(f.gears.length-1,top);assert.equal(f.ref,target);
 const a=wot(q,dry,120),b=wot(q,dry,30),c=wot(q,snow,60,40);
 assert(Math.abs(a.v-target)<1.6,id+' dry actual '+a.v+' vs '+target);
 assert(Math.abs(b.v-a.v)<.16,id+' refresh-rate sensitivity');
 assert(c.v<a.v-1.0,id+' no snow consequence');
 const down=shiftTest(q,id,a.car),limiter=park(q);
 if(id==='bmw'){
  const g=start(q);g.vel=235/3.6;g.gear=5;g.rev=q.Mt(g.vel,g.gear);
  const changes=[];for(let i=0;i<6*120;i++){const gear=g.gear;g.tick(1/120,{auto:true,gas:.34});if(g.gear!==gear)changes.push(g.gear);}
  assert.deepEqual(changes,[6,7],'M4 DCT must settle into 7th on a light-throttle cruise without hunting');
 }
 // Exercise both tyre branches above the old ceiling; especially important when
 // moving into a different car on a downhill. No instantaneous vector clipping.
 for(const brake of [0,.65]){
   const t=start(q);t.vel=240/3.6;t.side=brake?3.7:0;t.gear=top;t.rev=q.Mt(t.vel,top);
   t.tick(1/120,{gas:0,brake,auto:false});
   assert(t.vel>238/3.6&&Number.isFinite(t.side));
   if(brake)assert(t.skid,'did not enter skid solver');
 }
 const mini=wot(q,dry,60,8);
 for(const v of mini.shift)assert(v.t>=0&&v.kmh>0);
 report.flat[id]={target,peakKmh:a.v,peak30Hz:b.v,flatSnow40s:c.v,availableGears:top,
    wotUps:a.shift.map(e=>e.to),down,zeroTo100s:a.times[100],zeroTo200s:a.times[200],parkedLimiterRPM:limiter};
}
const q=kits.works,old=q.RallyStage.sedan;
q.RallyStage.activateVehicle(q.RallyStage.describeVehicle('a3'));
const audi=q.rallyDrive().gears;q.RallyStage.activateVehicle(old);
assert.equal(q.rallyDrive().gears,audi,'entire approved Subaru/Audi sprint gearset must stay shared');
{
 const q=kits.ferrari,c=q.RallyWorld.createCourse(),car=new q.Sn(c);car.reset(false);
 for(let i=0;i<120;i++)car.tick(1/120,{gas:.45,auto:true});
 assert(car.worldDistance>0&&Number.isFinite(c.pose.x)&&car.vel>0);
 const before={pose:c.pose,clock:car.clock,world:c.world,distance:car.worldDistance};
 q.RallyStage.activateVehicle(q.RallyStage.describeVehicle('gr'));
 car.gear=7;car.vel=6;car.rev=2200;car.tick(1/120,{auto:false});
 assert(car.gear===5&&Number.isFinite(car.rev)&&car.vel>5.5,'7->5 swap clamped momentum/bad RPM');
 assert(c.world===before.world&&car.worldDistance>=before.distance&&car.clock>before.clock);
 q.RallyStage.activateVehicle(q.RallyStage.describeVehicle('bmw'));car.tick(1/120,{auto:false});assert.equal(q.rallyDrive().governor,250);assert.equal(q.rallyDrive().gears.length-1,7);
 report.hotSwap={actualWorldMotion:true,sevenToFive:true,worldIdentityPreserved:true,changedProfiles:true};
}
for(const id of ['works','a3','gr','i20']){
 const q=kits[id],st=q.RallyStage.find('panzerplatte'),data=zlib.gunzipSync(fs.readFileSync(path.join(dist,'assets/stage-tour',st.pack)));
 const course=q.RallyStage.parse(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),st)['course.json'];
 const car=new q.Sn(course);car.reset(false);const start=car.d;
 for(let i=0;i<180;i++)car.tick(1/120,{gas:.6,auto:true});
 assert(car.d>start+1&&!car.done&&Number.isFinite(car.vel)&&car.hits===0);
 report.smoke[id]={stage:st.id,metres:round(car.d-start),speedKmh:round(car.vel*3.6)};
}
console.log(JSON.stringify(report,null,2));

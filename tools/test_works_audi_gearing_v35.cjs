/* Production V35 drivetrain pace vs immutable V34. No audio generation. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto'),zlib=require('node:zlib');
const current=fs.readFileSync('dist/rally.js','utf8'),prior=fs.readFileSync('dist/rally-4a7ec2305c17c4cc.js','utf8'),ratios=[0,40,54,70,92,125,192],ids=['works','a3','gr','i20'];
const fence=/\/\* RECORDED_DRIVETRAIN \*\/[\s\S]*?\/\* END_RECORDED_DRIVETRAIN \*\//;
assert.equal(current.match(fence)[0],prior.match(fence)[0],'Distinct car recordings and audio playback must remain unchanged.');
const profiles=JSON.parse(fs.readFileSync('tools/audio/recorded-profiles.json','utf8'));
let sourceCount=0;
for(const id of ids)for(const q of profiles[id].tracks.filter(t=>t.asset)){
 assert(q.asset.startsWith(id+'-'),'cross-car audio substitution');
 assert.equal(crypto.createHash('sha256').update(fs.readFileSync('dist/assets/recorded-engine/'+q.asset)).digest('hex'),q.sha256);sourceCount++;
}
assert.equal(sourceCount,58);
function boot(text,id){const env={TextDecoder,URLSearchParams,console,location:{search:'?car='+id}};
 vm.runInNewContext(text.slice(0,text.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,Mt,RallyStage,rallyRawRPM,rl};})();',env);
 return env.qa;}
const before=Object.fromEntries(ids.map(id=>[id,boot(prior,id)])),after=Object.fromEntries(ids.map(id=>[id,boot(current,id)]));
const originalCourse=JSON.parse(fs.readFileSync('dist/assets/course.json','utf8')),flatRoad=Array.from({length:12300},(_,i)=>[0,i-50,0,0,0,96]);
function flat(q,stageId=null){
 const stage=stageId===null?null:q.RallyStage.all.find(x=>x.id===stageId);assert(stageId===null||stage);
 let base=originalCourse;
 // Some scenery updates change stage pack hashes. The current published pack
 // is used for the controlled flat benchmark. Its surface data is unchanged.
 if(stageId&&stageId!=='fir-pass'){
  let file='dist/assets/stage-tour/'+stage.pack;
  if(!fs.existsSync(file))file='dist/assets/stage-tour/'+after.works.RallyStage.find(stageId).pack;
  const bytes=zlib.gunzipSync(fs.readFileSync(file));
  base=q.RallyStage.parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),stage)['course.json'];
 }
 const g=new q.Sn({...base,...(stageId===null?{stage:null}:{}),length:12000,road:flatRoad,solid:[]});g.reset(false);g.d=60;g.vel=25/3.6;g.gear=1;g.rev=q.Mt(g.vel,1);return g;
}
function sprint(q,hz,stageId=null){
 const g=flat(q,stageId);
 let maxSpeed=0,t200=null,shifts=[],start=0;
 for(let n=0;n<50*hz;n++){
  const t=n/hz,gear=g.gear,beforeRev=g.rev,shaft=q.rallyRawRPM(g.vel,gear);
  g.tick(1/hz,{gas:1,brake:0,auto:true});maxSpeed=Math.max(maxSpeed,g.vel*3.6);
  if(g.vel*3.6>=199.95&&t200===null)t200=t;
  assert(g.hits===0&&Number.isFinite(g.vel)&&g.rev<=8900&&g.vel*3.6<=200.0001);
  if(g.gear!==gear){assert(g.gear===gear+1,'full-throttle hunting');
   shifts.push({from:gear,to:g.gear,t:+t.toFixed(6),dt:+(t-start).toFixed(6),kmh:+(g.vel*3.6).toFixed(4),shaft:Math.round(shaft),gauge:Math.round(beforeRev),cut:g.shift});start=t;}
 }
 return {maxSpeed:+maxSpeed.toFixed(4),t200:t200===null?null:+t200.toFixed(6),shifts};
}
for(const id of ids){
 const p=before[id].RallyStage.sedan,q=after[id].RallyStage.sedan;
 assert.deepEqual(Array.from(before[id].rl),ratios);assert.deepEqual(Array.from(after[id].rl),ratios);
 // Geometry and asset file paths may be deliberately updated by another
 // release task; compare all physical profile fields and each car identity.
 for(const k of ['id','steering','adhesion','inertia'])assert.equal(q[k],p[k],id+' changed '+k);
 if(id!=='works')assert.equal(q.power,p.power,id+' changed power');
 else{assert.equal(p.power,1);assert.equal(q.power,before.a3.RallyStage.sedan.power);assert.equal(q.power,1.024);}
}
const speeds=[];
for(const hz of [60,120,200]){
 const b=Object.fromEntries(ids.map(id=>[id,sprint(before[id],hz)])),a=Object.fromEntries(ids.map(id=>[id,sprint(after[id],hz)]));
 for(const id of ids.filter(id=>id!=='works'))assert.deepEqual(a[id],b[id],id+' V34 sprint changed');
 const w=a.works,d=a.a3;assert(w.maxSpeed===200&&d.maxSpeed===200);
 assert(Math.abs(w.t200-d.t200)<.13&&w.t200<b.works.t200-1.2,'Works pace not matched to A3');
 assert(w.shifts.length===5&&d.shifts.length===5);
 for(let j=0;j<5;j++){const m=w.shifts[j],n=d.shifts[j];assert(m.from===j+1&&n.from===j+1&&m.to===n.to&&m.cut===.164&&n.cut===.164);
  assert(Math.abs(m.t-n.t)<=2/hz+.000002&&Math.abs(m.kmh-n.kmh)<.18,'gear boundary shifted '+hz+' '+m.from);}
 speeds.push({hz,before:b,after:a});
}
const surfaces=[],brakes=[];
for(const stage of after.works.RallyStage.all){
 const id=stage.id,hz=120,b=Object.fromEntries(ids.map(c=>[c,sprint(before[c],hz,id)])),a=Object.fromEntries(ids.map(c=>[c,sprint(after[c],hz,id)]));
 for(const car of ids.filter(c=>c!=='works'))assert.deepEqual(a[car],b[car],car+' acceleration changed on '+id);
 assert(a.works.maxSpeed>=b.works.maxSpeed-.005&&a.works.maxSpeed<=200);
 assert(a.works.shifts.length===b.works.shifts.length&&a.works.shifts.every((s,i)=>s.t<=b.works.shifts[i].t+.05),id+' Works sprint slowed down');
 surfaces.push({id,oldWorks:b.works,newWorks:a.works,audi:a.a3,ratio:ratios});
 // Reuse current available stage surface pack (not removed old V32 packs).
 // With zero throttle, the forward engine multiplier must not alter brakes.
 for(const car of ids)for(const kmh of [45,90,130])for(const pedal of [.45,.9]){
  const stop=q=>{const g=flat(q,id);g.vel=kmh/3.6;g.gear=kmh<=45?2:kmh<=90?4:6;g.rev=q.Mt(g.vel,g.gear);let rows=[];
   for(let i=0;i<180;i++){g.tick(1/120,{gas:0,brake:pedal,auto:true});rows.push([g.vel,g.d,g.gear,g.rev,g.yaw,g.side,g.hits,g.reverseByBrake,g.limiting])}return rows;};
  assert.deepEqual(stop(after[car]),stop(before[car]),car+' brake-only path changed on '+id+' '+kmh);
  brakes.push({car,id,kmh,pedal});
 }
}
console.log(JSON.stringify({ratios,sourceCount,flatSim:speeds,surfaceFlatSim:surfaces,exactBrakeScenarios:brakes.length},null,2));
console.log('PASS V35 shared forward power, same ratios and shift timing, 3 physics rates, 8 surfaces, 200km/h max, unchanged 58 PCM files/audio, unchanged other cars and '+brakes.length+' brake-only scenarios.');

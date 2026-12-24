/* V36: actual menu preview uses production player physics, no recorded pose. */
'use strict';
const fs=require('fs'),vm=require('vm'),zlib=require('zlib'),assert=require('node:assert/strict');
const old=fs.readFileSync('dist/rally-4a0978772bb3d35e.js','utf8'),src=fs.readFileSync('dist/rally.js','utf8'),ids=['works','a3','gr','i20'];
function boot(code,id){const c={console,TextDecoder,URLSearchParams,location:{search:'?car='+id}};vm.runInNewContext(code.slice(0,code.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,ie,RallyStage,rallyRawRPM'+(code.includes('function rallyPreviewInput')?',rallyPreviewInput':'')+'};})();',c);return c.qa}
function course(q,stage){const st=q.RallyStage.find(stage),dir='dist/assets/',raw=f=>{const b=zlib.gunzipSync(fs.readFileSync(dir+f));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};const data=stage==='fir-pass'?{'course.json':JSON.parse(fs.readFileSync(dir+'course.json')),'earth.raw':raw('earth.raw.gz'),'grove.raw':raw('grove.raw.gz'),'grove.json':JSON.parse(fs.readFileSync(dir+'grove.json'))}:q.RallyStage.parse(raw('stage-tour/'+st.pack),st);q.RallyStage.prepareBackdrop(data);return data['course.json']}
const metrics=[];
for(const car of ids){const q=boot(src,car),prior=boot(old,car);
 for(const st of q.RallyStage.all){
  const c=course(q,st.id),demo=new q.Sn(c),ref=new q.Sn(c);assert(demo.demo);
  // Match initial physical rolling start, then feed identical normal player controls.
  Object.assign(ref,demo);ref.demo=false;ref.cells=demo.cells;ref.skid=null;
  const same=['d','lat','yaw','vel','steer','side','slip','gear','shift','rev','roll','pitch','brake','gas','roadWheelAngle','air','airborne','frontSpin','rearSpin','hits'];
  let maxLat=0,maxYaw=0,travel=0,largestStep=0,steerMotion=0,brake=0,maxSpeed=0,d0=demo.d;
  const oldg=new prior.Sn(c);let oldMismatch=0,oldBeyond=0;
  for(let i=0;i<2390;i++){
   const dt=1/120,before=demo.d,angle=demo.steer,t=demo.t;
   const input=q.rallyPreviewInput(demo);demo.tick(dt,{});ref.tick(dt,input);
   assert(demo.demo&&!demo.done,'preview entered finish');
   if(demo.t<t)throw Error('unexpected preview cut before 19.9s '+car+' '+st.id);
   for(const key of same){const a=demo[key],b=ref[key];if(typeof a==='number' && typeof b==='number')assert(Math.abs(a-b)<1e-8,car+' '+st.id+' '+key+' '+a+' vs '+b);else assert.equal(a,b);}
   assert.equal(demo.hits,0,car+' '+st.id+' impact '+demo.d);assert.equal(demo.recoveries,0);
   maxLat=Math.max(maxLat,Math.abs(demo.lat));maxYaw=Math.max(maxYaw,Math.abs(demo.yaw));
   travel+=Math.max(0,demo.d-before);largestStep=Math.max(largestStep,Math.abs(demo.d-before));steerMotion=Math.max(steerMotion,Math.abs(demo.steer-angle));brake=Math.max(brake,demo.brake);maxSpeed=Math.max(maxSpeed,demo.vel*3.6);
   oldg.tick(dt,{});if(oldg.d>c.length)oldBeyond++;
   if(i%12===0){for(const mode of [true,false,'chase']){const f=demo.frame(16/9,mode),r=ref.frame(16/9,mode);
    assert.deepEqual(Array.from(f.parts[1]),Array.from(r.parts[1]),'wheel rig differs from actual drive');assert.deepEqual(Array.from(f.view),Array.from(r.view),'camera differs from actual drive');assert(f.parts.flat().every(Number.isFinite));}
    if(oldg.roadWheelAngle===null)oldMismatch++;
   }
  }
  assert(travel>80);assert(maxLat<3);assert(largestStep<.5);assert(steerMotion<.20);
  // Loop cut occurs deliberately (no finish state, recoveries or leaked player progress).
  for(let i=0;i<24&&demo.t>19;i++)demo.tick(1/120,{});
  assert(demo.demo&&!demo.done&&demo.t<.2);assert(Math.abs(demo.d-d0)<3);
  demo.reset(false);assert(!demo.demo&&!demo.done&&demo.d===0&&demo.clock===0&&demo.hits===0);
  metrics.push({car,stage:st.id,start:d0,travel:+travel.toFixed(2),maxLat:+maxLat.toFixed(3),maxYaw:+maxYaw.toFixed(3),maxSpeed:+maxSpeed.toFixed(2),maxStep:+largestStep.toFixed(3),maxSteerStep:+steerMotion.toFixed(4),brake:+brake.toFixed(3),oldMissingSteeredRoadWheels:oldMismatch,oldPastFinishTicks:oldBeyond});
 }
}
console.log(JSON.stringify(metrics,null,2));console.log('PASS all 32 previews track genuine normal physics, exact wheel/camera matrices, no impacts, no leaked player progress.');

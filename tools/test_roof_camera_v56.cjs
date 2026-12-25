'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib');
const src=fs.readFileSync(process.env.RALLY_TEST_SOURCE||'dist/rally.js','utf8');
const cut=src.indexOf('var Cn=');
const open=car=>{const ctx={console,TextDecoder,URLSearchParams,location:{search:'?car='+car},matchMedia:()=>({matches:false})};vm.runInNewContext(src.slice(0,cut)+';globalThis.qa={Sn,RallyStage,O,C};})();',ctx);return ctx.qa;};
const cars=['works','a3','gr','i20'],mounts={works:[.42,1.55],a3:[.42,1.46],gr:[.60,1.50],i20:[.39,1.48]};let n=0;
for(const car of cars){const {Sn,RallyStage,O,C}=open(car);for(const stage of RallyStage.all){
 let course;if(stage.id==='fir-pass')course=JSON.parse(fs.readFileSync('dist/assets/course.json'));else{const b=zlib.gunzipSync(fs.readFileSync('dist/assets/stage-tour/'+stage.pack));course=RallyStage.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),stage)['course.json'];}
 for(const aspect of [16/9,19.5/9,9/16,4/3])for(const velocity of [0,20,55])for(const yaw of [-.42,0,.42]){
  const g=new Sn(course);g.reset(false);g.d=Math.min(415,course.length-20);g.vel=velocity;g.yaw=yaw;g.air=velocity===55?.8:0;g.airborne=!!g.air;g.pitch=.07;g.roll=.1;
  const state=[g.d,g.vel,g.yaw,g.air,g.pitch,g.roll,g.steer,g.rev,g.gear];
  const f=g.frame(aspect,'roof'),chase=g.frame(aspect,'chase');
  assert(f.roof&&f.chase&&!f.fp&&f.world.every(Number.isFinite)&&f.inv.every(Number.isFinite));
  assert.equal(JSON.stringify(f.vehicle.model),JSON.stringify(chase.vehicle.model));
  const camera=new C(...f.eye.slice(0,3)).applyMatrix4(new O().fromArray(f.vehicle.model).invert());
  assert(Math.abs(camera.x)<1e-6&&Math.abs(camera.y-mounts[car][0])<1e-6&&Math.abs(camera.z-mounts[car][1])<1e-6);
  assert.deepEqual([g.d,g.vel,g.yaw,g.air,g.pitch,g.roll,g.steer,g.rev,g.gear],state);
  n++;
 }
}}
assert(src.includes('cinematic==2?smoothstep(.22,.48,abs(away.x))'));
assert(src.includes('x.cinematic?1:x.roof?2:0'));
assert(src.includes('ze===false?"roof":"chase"'));
assert(fs.readFileSync('dist/index.html','utf8').includes('id="replay-view-roof"'));
console.log('PASS',n,'real mounted roof-camera poses; four cars, eight stages, four viewport ratios, velocity, roll, airtime, yaw; state unchanged.');

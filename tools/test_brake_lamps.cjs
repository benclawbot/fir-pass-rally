// The actual released physics/vehicle frame and selected chassis resources.
// Native image QA additionally renders the same station/pose at 0/35/100%.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const src=fs.readFileSync(process.env.RALLY_TEST_SOURCE||'dist/rally.js','utf8'),results=[];
for(const id of ['works','a3','gr','i20']){
 const ctx={TextDecoder,URLSearchParams,console,location:{search:'?car='+id}};
 vm.runInNewContext(src.slice(0,src.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,RallyStage};})();',ctx);
 const {Sn,RallyStage}=ctx.qa;assert.equal(RallyStage.sedan.id,id);
 const c=JSON.parse(fs.readFileSync('dist/assets/course.json')),car=new Sn(c);
 const frames=[],mesh=zlib.gunzipSync(fs.readFileSync('dist/assets/'+RallyStage.sedan.file)),n=mesh.readUInt32LE(8),stride=mesh.readUInt32LE(20);
 let l=0,r=0;
 for(let k=0;k<n;k++){
  const i=24+k*stride,x=mesh.readFloatLE(i),y=mesh.readFloatLE(i+4),z=mesh.readFloatLE(i+8),tag=mesh[i+23]%32,cR=mesh[i+20],cG=mesh[i+21],cB=mesh[i+22];
  const lamp=id==='works'?tag===9&&y<-1.50&&z>.65:tag===18&&y<-.9&&z>.65&&cR>Math.max(cG,cB)*1.2;
  if(lamp){if(x<-.2)l++;if(x>.2)r++;}
 }
 assert(l>10&&r>10,id+' actual rear lamp vertices missing');
 for(const brake of [0,.35,1,0]){
  car.reset(false);car.d=220;car.vel=20;car.gear=3;
  car.tick(1/120,{brake,gas:0,turn:0,auto:false});
  const f=car.frame(1100/650,'chase');
  assert(f.chase&&f.vehicle.brake>=brake-1e-10,id+' pedal was not connected');assert(f.vehicle.brake<=1.001);
  if(brake===0)assert.equal(f.vehicle.brake,0);
  frames.push(f.vehicle.brake);
 }
 // Source mask is keyed by selected car's genuine lens/glass materials,
 // not arbitrary red livery or a full screen overlay.
 assert.match(src,/const id=sedan(?:Spec)?\.id\|\|"works"/);
 assert.match(src,/float lit=emissive\*stop/);
 results.push({id,redLensVertices:{left:l,right:r},brakeFrames:frames});
}
console.log(JSON.stringify(results,null,2));
console.log('PASS all actual chassis rear lens meshes and analogue brake → chase lamp uniforms; release restores zero emission.');

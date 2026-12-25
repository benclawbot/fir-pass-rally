'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {loadQA,car,course}=require('./test_handbrake_rotation.cjs');
const old=loadQA('dist/rally-0bfb74cc38696c41.js'),now=loadQA(),a=old.RallyStage,b=now.RallyStage;
const plain=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x)),sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const stage=b.find('panzerplatte'),prior=a.find('panzerplatte');
assert.equal(stage.surface,'Tarmac');assert.equal(stage.pack,prior.pack);assert.equal(stage.sha,prior.sha);
assert.equal(sha('dist/assets/stage-tour/'+stage.pack),prior.sha);
assert(b.maps(stage).roadScan.includes('worn_asphalt'));
const road=b.shade('Asphalt','',stage);assert(!road.includes('float block=floor((p.y+8.)/5.8)'));assert(!road.includes('float seam=1.-smoothstep(.012,.032'));assert(road.includes('float resurfaced='));
const co=course(now,stage.id),oo=course(old,stage.id);assert.equal(co.stage.surface,'Tarmac');
assert.deepEqual(plain(co.road),plain(oo.road));assert.deepEqual(plain(co.solid),plain(oo.solid));assert.deepEqual(plain(co.roadside),plain(oo.roadside));
const t=car(now,co,0,72),u=car(old,oo,0,72);let oldJoints=0,realBumps=0;
for(let i=0;i<=8000;i++){
 const d=i/4;t.d=u.d=d;const p=b.roadFeelProfile(t,20),q=a.roadFeelProfile(u,20);
 assert.equal(p.joint,0);assert(p.texture<=.10501);assert.deepEqual(plain(a.surface(oo.stage,d)),plain(b.surface(co.stage,d)));assert.equal(p.bump,q.bump);if(q.joint>.5)oldJoints++;if(p.bump>.2)realBumps++;
}
assert(oldJoints>100&&realBumps>0);
for(const other of b.all.filter(s=>s.id!==stage.id)){
 const x=a.find(other.id);assert.equal(b.shade('Asphalt','',other),a.shade('Asphalt','',x));assert.deepEqual(plain(b.maps(other)),plain(a.maps(x)));
}
const art=fs.readFileSync('dist/rally.js','utf8').match(/"panzerplatte":\["([a-f0-9]+)","([a-f0-9]+)"/);
assert(art);for(const [kind,part] of [['scene',art[1]],['index',art[2]]])assert.equal(sha('dist/assets/stage-tour/roadbook/panzerplatte-'+kind+'-'+part+'.webp').slice(0,12),part);
console.log('PASS all 8001 Panzerplatte samples: zero slab impulses, '+oldJoints+' obsolete pulses removed, '+realBumps+' real bump samples preserved. Identical grip, course, obstacles, all other stage shaders and maps.');

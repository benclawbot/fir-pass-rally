/* Handbrake regression on the shipped runtime: rear lock, controllable oversteer and
   restoration of rear traction. A flat wide road isolates yaw from road curvature;
   additional checks use the actual packed stage geometry. */
'use strict';
const fs=require('fs'),vm=require('vm'),zlib=require('zlib'),assert=require('assert/strict');
const html=fs.readFileSync('dist/index.html','utf8'),entry=html.match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1];
function load(file){const s=fs.readFileSync(file,'utf8'),c={TextDecoder,URLSearchParams,console};vm.createContext(c);vm.runInContext(s.slice(0,s.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,ie,RallyStage};})();',c);return c.qa}
const prior=load('dist/rally-15fc0fff4739cec8.js'),v19=load('dist/rally-c545ca0b9634702b.js'),current=load(process.env.RALLY_TEST_SOURCE||'dist/'+entry);
function course(q,id){if(id==='fir-pass')return JSON.parse(fs.readFileSync('dist/assets/course.json'));const desc=q.RallyStage.find(id),b=zlib.gunzipSync(fs.readFileSync('dist/assets/stage-tour/'+desc.pack));return q.RallyStage.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),desc)['course.json']}
function car(q,c,pos,speed){let t=new q.Sn(c);t.reset(false);t.d=pos;t.vel=speed/3.6;t.gear=3;return t}
const flat=c=>({...c,length:2200,road:Array.from({length:2400},(_,i)=>[0,i-50,0,0,0,90]),solid:[]});
const deg=r=>r*180/Math.PI;
const snap=t=>({yaw:deg(t.yaw),rate:t.slip,angle:deg(Math.atan2(-t.side,Math.max(.1,Math.abs(t.vel)))),lat:t.lat,speed:t.vel*3.6,lock:t.rearLock||0,hits:t.hits});
function pulse(q,c,pos,speed,slide,turn,hz=120){let t=car(q,c,pos,speed);let out={};for(let k=0;k<Math.round(1.65*hz);k++){let time=k/hz;t.tick(1/hz,{gas:.12,turn:time<.6?turn:time<1.1?-.85*turn:0,slide:time<.6?slide:0,auto:false});if(k+1===Math.round(.6*hz))out.locked=snap(t);if(k+1===Math.round(1.1*hz))out.counter=snap(t)}out.released=snap(t);return out}
const profiles=[['fir-pass',400],['ouninpohja',100],['monte-lerno',100],['turini-entrevaux',217],['vargasen',150],['turini-entrevaux',737],['panzerplatte',220],['sweet-lamb',525],['fafe',1600]];
const rows=[];
for(const [id,pos] of profiles){let c=flat(course(current,id));for(let speed of [40,70,100]){
 const normal=pulse(current,c,pos,speed,0,1),normalOld=pulse(prior,c,pos,speed,0,1),normalV19=pulse(v19,c,pos,speed,0,1);
 // V19 promised a handbrake-only change; keep that historical contract exact.
 // Current everyday handling is covered quantitatively by test_handling_v30.cjs.
 for(let k of ['locked','counter','released'])for(let f of ['yaw','rate','angle','lat','speed','hits'])assert.ok(Math.abs(normalV19[k][f]-normalOld[k][f])<1e-8,id+' changed normal handling '+f);
 const old=pulse(prior,c,pos,speed,1,1),v=pulse(current,c,pos,speed,1,1),left=pulse(current,c,pos,speed,1,-1);
 assert.ok(v.locked.lock>.99,id+' rear not locked');
 assert.ok(v.locked.yaw>old.locked.yaw*1.35,id+' did not rotate more than V18');
 // A 40 km/h rolling turn on polished ice need not cross the same angular
 // threshold as a 100 km/h dry-asphalt slide. Require genuine extra yaw-slip
 // relative to the equivalent normal turn, not a surface-independent animation.
 assert.ok(v.locked.angle>Math.max(4,normal.locked.angle*1.5),id+' insufficient sideslip');
 assert.ok(v.locked.speed>speed*.55,id+' handbrake stops car rather than drifting');
 assert.ok(Math.abs(v.locked.yaw+left.locked.yaw)<.001,id+' asymmetric yaw');
 assert.ok(Math.abs(v.locked.angle+left.locked.angle)<.001,id+' asymmetric slip');
 // V21 immediately forced every slide back onto the new facing direction.
 // Catch effort has a finite force budget. At 100 km/h the 0.5s countersteer
 // must arrest angular velocity but need not reverse it before neutral steer.
 assert.ok(v.counter.lock<.03&&v.counter.rate<v.locked.rate*.50,id+' countersteer/release ineffective');
 assert.ok(v.released.lock<.01,id+' rear wheel did not resume rolling');
 if(speed<=70)assert.ok(Math.abs(v.released.angle)<3,id+' ordinary entry did not recover');
 // A separate 100 km/h closed-loop catch with the actual steering input,
 // across tarmac, gravel, snow and ice, lives in test_handbrake_rotation.cjs.
 for(let hz of [60,200]){const q=pulse(current,c,pos,speed,1,1,hz);assert.ok(Math.abs(q.locked.angle-v.locked.angle)<1.6,id+' angle varies with step');assert.ok(Math.abs(q.locked.yaw-v.locked.yaw)<1.8,id+' yaw varies with step')}
 const straight=pulse(current,c,pos,speed,1,0);assert.ok(Math.abs(straight.locked.yaw)<.001&&Math.abs(straight.locked.angle)<.001,id+' phantom spin with centered steering');
 rows.push({id,pos,speed,oldYaw:+old.locked.yaw.toFixed(1),newYaw:+v.locked.yaw.toFixed(1),drift:+v.locked.angle.toFixed(1),speedAfter:+v.locked.speed.toFixed(1)})
}}
for(const [id,mark] of [['turini-entrevaux',284],['ouninpohja',565],['panzerplatte',360],['monte-lerno',1508]]){
 const c=course(current,id);let pos=mark-10,sign=Math.sign(current.ie(c,mark+12)[3]-current.ie(c,mark-12)[3])||1;
 const t=car(current,c,pos,45);for(let i=0;i<72;i++)t.tick(1/120,{gas:.15,turn:sign*.8,slide:1,auto:false});
 console.log(id,"actual",snap(t));assert.ok(t.rearLock>.98&&Math.abs(deg(Math.atan2(-t.side,t.vel)))>3,id+' actual course does not drift');
 assert.equal(t.hits,0,id+' initial drift hit obstacle');
}
const rec=car(current,flat(course(current,'fir-pass')),300,60);for(let i=0;i<50;i++)rec.tick(1/120,{turn:1,slide:1});assert.ok(rec.rearLock>.99);rec.recover();assert.equal(rec.rearLock,0);assert.equal(rec.side,0);assert.equal(rec.slip,0);
console.log(JSON.stringify(rows,null,2));console.log('27 surface/speed cases, left/right symmetry, V19 normal handling parity, three tick rates, centered braking, countersteer, release, four real routes and recovery passed.');

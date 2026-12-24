const {course,car}=require('./test_handbrake_rotation.cjs'),fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('dist/rally.js','utf8');
const scores={};
for(const id of ['works','i20','gr','a3']){
 const box={TextDecoder,URLSearchParams,console,location:{search:'?car='+id}};
 vm.runInNewContext(src.slice(0,src.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,ie,RallyStage};})();',box);
 const q=box.qa;q.cache=new Map();
 assert.equal(q.RallyStage.sedan.id,id);
 const c=course(q,'fir-pass',true),t=car(q,c,100,0);t.gear=1;
 for(let i=0;i<120;i++)t.tick(1/120,{gas:1});
 const u=car(q,c,100,70);
 for(let i=0;i<48;i++)u.tick(1/120,{turn:.65});
 scores[id]=[t.vel*3.6,u.yaw*180/Math.PI];
 for(const sign of [-1,1])for(const stage of ['fir-pass','ouninpohja','vargasen','monte-lerno','panzerplatte','fafe','turini-entrevaux','sweet-lamb']){
  const b=car(q,course(q,stage,true),100,80);
  for(let i=0;i<120;i++)b.tick(1/120,{brake:1,turn:sign});
  assert(b.lat*sign>0&&b.yaw*sign>0&&b.vel<80/3.6,id+' '+stage);
 }
}
console.table(scores);
assert(scores.gr[0]>scores.works[0]&&scores.works[0]>scores.i20[0]);
assert(scores.i20[1]>scores.works[1]&&scores.works[1]>scores.a3[1]);

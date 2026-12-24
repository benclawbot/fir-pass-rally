const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{course,car}=require('./test_handbrake_rotation.cjs');
const original=fs.readFileSync('dist/rally-f757b5fb6ad3d8ac.js','utf8'),candidate=fs.readFileSync(process.env.RALLY_TEST_SOURCE||'dist/rally.js','utf8');
const prof=[['wet','fir-pass',100],['gravel','ouninpohja',100],['tarmac','turini-entrevaux',217],['snow','vargasen',150],['ice','turini-entrevaux',737],['concrete','panzerplatte',220],['rock','monte-lerno',100],['mud','sweet-lamb',525]];
function boot(src,id){let c={TextDecoder,URLSearchParams,location:{search:'?car='+id}};vm.runInNewContext(src.slice(0,src.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,ie,RallyStage};})();',c);c.qa.cache=new Map;return c.qa}
function turn(q,stage,d,kph,brake,steer=.8,hz=120){let g=car(q,course(q,stage,true),d,kph);g.gear=kph>100?5:kph>85?4:3;let peak=0,lock=0,meanFront=0,progress=0;
 for(let j=0;j<.8*hz;j++){
   g.tick(1/hz,{brake,turn:steer,auto:true,brakeAssist:true});let speed=Math.hypot(g.vel,g.side);if(speed>5)peak=Math.max(peak,Math.abs(Math.atan2(g.side,g.vel)*180/Math.PI));if(g.skid){let s=g.skid;lock=Math.max(lock,Math.abs(s.frontContact-s.frontWheel)/Math.max(3.8,Math.abs(s.frontContact)));meanFront+=Math.abs(s.frontLateral);}
 }
 return {yaw:+(g.yaw*180/Math.PI).toFixed(2),rate:+(g.slip*180/Math.PI).toFixed(2),beta:+peak.toFixed(2),lock:+lock.toFixed(2),dist:+(g.d-d).toFixed(2),speed:+(Math.hypot(g.vel,g.side)*3.6).toFixed(2),front:+(meanFront/(.8*hz)).toFixed(2)};
}
const rows=[],mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
for(const id of ['works','a3','gr','i20']){const a=boot(original,id),b=boot(candidate,id);for(const [name,stage,d] of prof)for(const kph of [85,105,125]){
 const brake=[.45,.75,1],old=brake.map(x=>turn(a,stage,d,kph,x)),current=brake.map(x=>turn(b,stage,d,kph,x));
 for(const r of current)assert(r.lock<.4&&r.beta<9&&Number.isFinite(r.yaw));
 rows.push({id,name,kph,old,current});
}}
const summary=Array.from({length:3},(_,j)=>({pedal:[.45,.75,1][j],oldHeadingDeg:mean(rows.map(r=>r.old[j].yaw)),currentHeadingDeg:mean(rows.map(r=>r.current[j].yaw)),oldExitKmh:mean(rows.map(r=>r.old[j].speed)),currentExitKmh:mean(rows.map(r=>r.current[j].speed))}));
for(const s of summary)assert(s.currentHeadingDeg>s.oldHeadingDeg*1.03);
console.log(JSON.stringify({trials:rows.length*3,summary,rows},null,2));console.log('PASS three brake pressures, three speeds, real surfaces and all four cars.');

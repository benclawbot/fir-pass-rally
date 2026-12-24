/* V46: actual axle simulation under throttle, not a scripted yaw boost. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{course,car}=require('./test_handbrake_rotation.cjs');
const base=fs.readFileSync('dist/rally-f757b5fb6ad3d8ac.js','utf8'),now=fs.readFileSync(process.env.RALLY_TEST_SOURCE||'dist/rally.js','utf8');
const prof=[['wet','fir-pass',100],['gravel','ouninpohja',100],['tarmac','turini-entrevaux',217],['snow','vargasen',150],['ice','turini-entrevaux',737],['concrete','panzerplatte',220],['rock','monte-lerno',100],['mud','sweet-lamb',525]],ids=['works','a3','gr','i20'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),round=x=>+x.toFixed(3),mean=a=>a.reduce((t,x)=>t+x,0)/a.length;
function boot(src,id){let c={TextDecoder,URLSearchParams,location:{search:'?car='+id}};vm.runInNewContext(src.slice(0,src.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,ie,RallyStage};})();',c);c.qa.cache=new Map;return c.qa;}
function budgets(g){if(!g.skid?.frontCapacity)return;const s=g.skid;assert(Math.hypot(s.frontForce/s.longGripScale,s.frontLateral)<=s.frontCapacity+1e-7);assert(Math.hypot(s.rearForce/s.longGripScale,s.rearLateral)<=s.rearCapacity+1e-7);}
function turn(q,stage,d,kph,gas,steer=.65,hz=120){const g=car(q,course(q,stage,true),d,kph);g.gear=kph>100?4:3;let yaw=0,beta=0,peakRate=0,rearSlip=0,power=0;for(let j=0;j<Math.round(1.4*hz);j++){
 const t=j/hz,cmd=t<.3?{gas:.18,turn:steer}:t<1.1?{gas,turn:steer}:{gas:.1,turn:0};g.tick(1/hz,{...cmd,auto:true});budgets(g);
 assert(Number.isFinite(g.vel+g.side+g.yaw)&&!g.hits);
 if(t<1.1){beta=Math.max(beta,Math.abs(Math.atan2(-g.side,Math.max(.01,g.vel))*180/Math.PI));peakRate=Math.max(peakRate,Math.abs(g.slip*180/Math.PI));yaw=g.yaw*180/Math.PI;rearSlip=Math.max(rearSlip,(g.skid?.wheel-g.vel)/Math.max(3.8,Math.abs(g.vel))||0);power=Math.max(power,g.skid?.powerTurn||0);}
 }
 return{yaw:round(yaw),beta:round(beta),rate:round(peakRate),speed:round(g.vel*3.6),rearSlip:round(rearSlip),power:round(power)};
}
function recovery(q,stage,d){const g=car(q,course(q,stage,true),d,85);g.gear=4;let peak=0,catchAt=null;for(let i=0;i<420;i++){const sec=i/120,beta=Math.atan2(-g.side,Math.max(.01,g.vel))*180/Math.PI,rate=g.slip*180/Math.PI;let cmd=sec<.3?{gas:.18,turn:.65}:sec<1.1?{gas:1,turn:.65}:{gas:.28,turn:clamp(-(beta*.041+rate*.009),-.85,.85)};
 g.tick(1/120,{...cmd,auto:true});budgets(g);peak=Math.max(peak,Math.abs(beta));if(sec>1.2&&Math.abs(beta)<2&&Math.abs(rate)<10&&catchAt===null)catchAt=sec-1.1;assert(!g.hits);
 }
 const exit=Math.atan2(-g.side,Math.max(.01,g.vel))*180/Math.PI;
 assert(catchAt!==null&&catchAt<1.8&&Math.abs(exit)<1&&peak<25,'power-on slide failed to recover with actual countersteer');return{peak:round(peak),catchAt:round(catchAt),exit:round(exit)};
}
function straight(q,stage,d){const g=car(q,course(q,stage,true),d,60);let out=[];for(let j=0;j<180;j++){g.tick(1/120,{gas:1,turn:0,auto:true});out.push([g.vel,g.side,g.yaw,g.d,g.gear,g.rev,g.frontSpin,g.rearSpin]);}return out;}
const cases=[],catches=[];let mirrored=0,straightUnchanged=0;
for(const id of ids){const a=boot(base,id),b=boot(now,id);for(const [surface,stage,d] of prof){
 assert.deepEqual(straight(a,stage,d),straight(b,stage,d));straightUnchanged++;
 for(const speed of [55,75,95]){
 const before=turn(a,stage,d,speed,1),partial=turn(b,stage,d,speed,.65),current=turn(b,stage,d,speed,1),mirror=turn(b,stage,d,speed,1,-.65);
 assert(current.beta>before.beta+.25&&current.beta>partial.beta+.15,id+' '+surface+' pedal response');
 assert(current.beta<20&&current.power>.45&&current.rearSlip>.03);
 assert(Math.abs(current.yaw+mirror.yaw)<.01&&Math.abs(current.beta-mirror.beta)<.01);mirrored++;
 cases.push({id,surface,speed,before,partial,current});
 }
 catches.push({id,surface,...recovery(b,stage,d)});
}}
const summary={cases:cases.length,mirrored,straightUnchanged,catches:catches.length,worstCatch:Math.max(...catches.map(x=>x.catchAt)),worstRecoveredSlip:Math.max(...catches.map(x=>Math.abs(x.exit))),surfaces:Object.fromEntries(prof.map(([name])=>{const x=cases.filter(y=>y.surface===name);return[name,{V45meanSideslip:round(mean(x.map(y=>y.before.beta))),V46meanSideslip:round(mean(x.map(y=>y.current.beta))),meanYawBefore:round(mean(x.map(y=>y.before.yaw))),meanYawAfter:round(mean(x.map(y=>y.current.yaw))),midPedalSideslip:round(mean(x.map(y=>y.partial.beta)))}]})),casesDetail:cases,recoveryDetail:catches};
console.log(JSON.stringify(summary,null,2));console.log('PASS V46 power-on side slip follows torque and surface, real axle friction budget, mirrored behavior, exact straight acceleration, and recoverable slides.');

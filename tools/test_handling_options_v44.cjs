const fs=require('node:fs'),vm=require('node:vm'),assert=require('assert/strict');
const {course,car}=require('./test_handbrake_rotation.cjs');
const current=fs.readFileSync(process.env.RALLY_TEST_SOURCE||'dist/'+fs.readFileSync('dist/index.html','utf8').match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1],'utf8'),prior=fs.readFileSync('dist/rally-c386468ee3565643.js','utf8'),profiles=[['wet','fir-pass',100],['gravel','ouninpohja',100],['fafe','fafe',1500],['sardinia','monte-lerno',100],['concrete','panzerplatte',220],['welsh','sweet-lamb',525],['snow','vargasen',150],['ice','turini-entrevaux',737],['dry','turini-entrevaux',217]],rad=Math.PI/180;
function boot(src,id){const c={TextDecoder,URLSearchParams,location:{search:'?car='+id}};vm.runInNewContext(src.slice(0,src.indexOf(';function Es(r,e,t)'))+';globalThis.vehicle={Sn,ie,RallyStage};})();',c);c.vehicle.cache=new Map;return c.vehicle}
function run(q,id,station,caseName,sense=0,balance=0,sign=1,assist=true){
 let [kph,turn,n,slide,duration]=({analog:[70,.5,0,0,.8],digital:[65,1,0,0,.22],cruise:[60,.32,0,0,.8],trail:[65,.55,.5,0,.8],hard:[85,.75,.7,0,.75],lever:[65,.65,0,1,.45],tap:[80,.65,.15,1,.28],straight:[100,0,1,0,.9]})[caseName];
 const g=car(q,course(q,id,true),station,kph);let peak=0,heading=0,steer=0,held=0,locked=0,rolling=0,record=[];
 for(let j=0;j<Math.round((duration+.8)*120);j++){
  const oldF=g.frontSpin,oldR=g.rearSpin,active=j<Math.round(duration*120),input=active?{turn:turn*sign,brake:n,slide,gas:n||slide?0:.3}:{turn:0,gas:.3};g.tick(1/120,{...input,steeringSensitivity:sense,handlingBalance:balance,auto:false,brakeAssist:assist});
  if(active){steer=g.roadWheelAngle/rad*sign;heading=g.yaw/rad*sign;held=Math.abs(Math.atan2(-g.side,g.vel)/rad);locked=Math.max(locked,g.rearLock)}
  if(active&&slide&&!n&&g.skid){assert.equal(g.skid.frontBrakeTorque,0);if(g.rearLock>.999&&oldR===g.rearSpin&&Math.abs(oldF-g.frontSpin)>.001)rolling++;}
  if(g.skid?.frontCapacity){const a=g.skid;assert(Math.hypot(a.frontForce/a.longGripScale,a.frontLateral)<=a.frontCapacity+1e-7);assert(Math.hypot(a.rearForce/a.longGripScale,a.rearLateral)<=a.rearCapacity+1e-7)}
  assert.equal(g.hits,0);assert(Number.isFinite(g.vel+g.side+g.slip+g.yaw));
  peak=Math.max(peak,Math.abs(Math.atan2(-g.side,g.vel)/rad));record.push([g.vel,g.side,g.slip,g.yaw,g.d,g.lat,g.rev,g.gear,g.steer,g.roadWheelAngle,g.rearLock,g.rackTrim]);
 }
 return{steer,heading,held,peak,locked,rolling,record}
}
const values=[-2,-1,0,1,2],cars=["works","a3","gr","i20"],metrics={analog:[],digital:[],cruise:[],hard:[],lever:[],tap:[]};let defaults=0,straight=0,mirrors=0,locks=0,curves=0;
const sorted=(a,k)=>assert(a.every((x,j)=>j===0||x[k]>a[j-1][k]+1e-5),k+' non-monotonic '+a.map(x=>x[k]));
for(const carId of cars){
 const q=boot(current,carId),p=boot(prior,carId);
 for(const [surface,id,d] of profiles){
  for(const mode of ['analog','digital','cruise','trail','hard','lever','tap','straight']){if(['analog','digital','cruise','lever'].includes(mode)){assert.deepEqual(run(q,id,d,mode).record,run(p,id,d,mode).record);defaults++;}}
  for(const sense of [-2,0,2])for(const balance of values)for(const assist of [true,false]){
   assert.deepEqual(run(q,id,d,'straight',sense,balance,1,assist).record,run(q,id,d,'straight',0,0,1,assist).record);
   straight++;
  }
  for(const mode of ['analog','digital']){
   const results=values.map(s=>run(q,id,d,mode,s,0));sorted(results,'steer');sorted(results,'heading');
   metrics[mode].push(results.map(x=>x.heading));curves++;
  }
  for(const mode of ['cruise','hard','lever','tap']){
   const results=values.map(v=>run(q,id,d,mode,0,v));sorted(results,'heading');
   if(mode!=='cruise')sorted(results,'peak');
   if(mode==='cruise')assert(Math.abs(results[0].steer-results[4].steer)<1e-9,'balance must not alter the ordinary steering rack');
   if(mode==='lever')for(const x of results){assert(x.locked>.999&&x.rolling>2);locks++;}
   metrics[mode].push(results.map(x=>mode==='cruise'?x.heading:x.peak));curves++;
   const right=run(q,id,d,mode,1,2),left=run(q,id,d,mode,1,2,-1);
   assert(Math.abs(right.heading-left.heading)<1e-7&&Math.abs(right.peak-left.peak)<1e-7);mirrors++;
  }
 }
}
const mean=a=>a.reduce((n,x)=>n+x,0)/a.length;
const result={carSurfacePairs:cars.length*profiles.length,exactDefaultCases:defaults,exactStraightBrakeCases:straight,monotonicCurves:curves,fullLeverRearLocks:locks,mirrors,meanDegrees:Object.fromEntries(Object.entries(metrics).map(([k,v])=>[k,values.map((_,j)=>+mean(v.map(row=>row[j])).toFixed(3))]))};
console.log(JSON.stringify(result,null,2));console.log("PASS V44 independent steering sensitivity and handling balance, unchanged ordinary/lever default behavior and setting-independent straight stops.");

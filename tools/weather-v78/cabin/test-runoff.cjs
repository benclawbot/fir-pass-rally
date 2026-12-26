'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path'),{performance}=require('node:perf_hooks');
const o=fs.readFileSync(path.resolve(__dirname,'../../../dist/rally-571cf4e9646fdaf6.js'),'utf8'),n=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../../../dist/rally.js'),'utf8');
function load(src,id='works'){
 const ctx={TextDecoder,URLSearchParams,console,location:{search:'?car='+id},performance,innerWidth:1000,innerHeight:600,devicePixelRatio:1,matchMedia:()=>({matches:false}),document:{createElement(){return{getContext(){return{}}}}}};
 vm.runInNewContext(src.slice(0,src.indexOf('var Cn='))+';globalThis.qa={Tn,Sn,RallyStage,nt,rallyWiperContacts,rallyWiperExtension,rallyWiperPeriod};})();',ctx);return ctx.qa;
}
const original=load(o),current=load(n),scenarios=[
 ['stationary',{forward:0,side:0,yawRate:0,roll:0,steer:0}],
 ['fast',{forward:42,side:0,yawRate:0,roll:0,steer:0}],
 ['reverse',{forward:-12,side:0,yawRate:0,roll:0,steer:0}],
 ['left-drift',{forward:32,side:-8,yawRate:-.45,roll:-.04,steer:-.5}],
 ['right-drift',{forward:32,side:8,yawRate:.45,roll:.04,steer:.5}],
 ['light-rain',{forward:24,side:0,yawRate:0,roll:0,steer:0},.24],
 ['dry',{forward:42,side:0,yawRate:0,roll:0,steer:0},0],
 ];
const mean=a=>a.reduce((s,v)=>s+v,0)/Math.max(1,a.length);
const quantile=(a,q)=>{const s=a.slice().sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(s.length*q))]||0};
function run(q,m,intensity){
 const r=new q.Tn(true);r.intensity=intensity;
 let out,dx=[],dy=[],count=[],trail=[],elong=[],occupancy=[],frameMs=[],allPacked=0,finite=true;
 const speed=Math.hypot(m.forward,m.side);
 // Reproducible steady wind and weather. All measurements derive from the
 // actual 60Hz rain updater and its real outgoing instance buffer.
 for(let i=1;i<=360;i++){
  const begin=performance.now();out=r.advance(i/60,speed,m.steer,m);const ms=performance.now()-begin;
  if(i>=240){frameMs.push(ms);count.push(r.beads.length);const tracked=r.beads.filter(b=>Math.abs(b.x)<.28&&!b.side&&!b.trail&&Math.hypot(b.dx,b.dy)>.014);dx.push(mean(tracked.map(b=>b.dx)));dy.push(mean(tracked.map(b=>b.dy)));
   trail.push(r.beads.filter(b=>b.trail).length);let a=0,spans=[];
   for(let j=0;j<out.length;j+=8){assert(Math.hypot(out[j+4],out[j+5])>=.999&&Math.hypot(out[j+4],out[j+5])<=1.001);assert(out[j+2]>0&&out[j+3]>=1&&out[j+6]>=0&&out[j+6]<=1);a+=Math.PI*out[j+2]**2*out[j+3]*out[j+6];spans.push(out[j+2]*out[j+3]*2)}
   elong.push(quantile(spans,.90));occupancy.push(a);allPacked+=out.length/8;
  }
 }
 finite=out.every(Number.isFinite);assert(finite);assert(out.length<=16384*8);
 return {meanCount:mean(count),meanTrails:mean(trail),meanCentralMobileDX:mean(dx),meanCentralMobileDY:mean(dy),p90MetricMajorAxisM:mean(elong),weightedQuadAreaProxy:mean(occupancy),medianStepMs:quantile(frameMs,.5),p95StepMs:quantile(frameMs,.95),frames:frameMs.length,allPacked};
}
const results={};
for(const [id,m,intensity=.9] of scenarios){
 const before=run(original,m,intensity),after=run(current,m,intensity);
 results[id]={before,after};
 console.log(id,JSON.stringify(results[id]));
 if(id==='dry')assert.equal(after.meanCount,0);else assert(after.meanCount>0);
}
const r=id=>results[id].after;
assert(r('stationary').meanCentralMobileDY<-.018,'gravity at rest');
assert(r('fast').meanCentralMobileDY>.035,'forward airflow lifts runnels');
assert(r('reverse').meanCentralMobileDY<-.018,'reverse must not fake forward airflow');
assert(r('left-drift').meanCentralMobileDX>.035&&r('right-drift').meanCentralMobileDX<-.035,'signed actual slip and yaw deflect runoff');
assert(r('fast').p90MetricMajorAxisM>results.fast.before.p90MetricMajorAxisM*1.18,'elongation regression');
assert(r('light-rain').meanCount<r('fast').meanCount,'rain intensity response');
console.log('PASS motion, direction, gravity, bounded actual atlas instances and dry weather.');
fs.writeFileSync(path.join(__dirname,'runoff-results.json'),JSON.stringify(results,null,2));

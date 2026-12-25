'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('dist/rally.js','utf8'),ctx={console,TextDecoder,URLSearchParams,location:{search:'?mode=world&x=0&z=0'}};
vm.runInNewContext(source.slice(0,source.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,RallyWorld,RallyWorldWeather};})();',ctx);
const {Sn,RallyWorld}=ctx.qa,w=RallyWorld.get(),c=RallyWorld.createCourse(),car=new Sn(c);c.weatherElapsed=247;
let count=0,mixed=0,max={};
for(const e of w.edges.filter(e=>e.length>60)){
 const node=w.nodes[e.a];if(new Set(node.links.map(j=>w.edges[j].surface)).size<2)continue;
 const p=e.points;let prev=null;
 for(let d=0;d<=Math.min(e.length*.45,35);d+=.25){
  let i=1;while(i<p.length-1&&p[i].distance<d)i++;let a=p[i-1],b=p[i],t=(d-a.distance)/Math.max(.00001,b.distance-a.distance),x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;
  c.spawn=w.spawn(x,z);RallyWorld.reset(car,true);
  const m=c.stage.worldMaterial,weights=c.sample.surfaceWeights;assert(Object.values(weights).reduce((a,b)=>a+b,0)>.99999);
  for(const k of ['grip','rough','texture','density','snow','soft','wet']){assert(Number.isFinite(m[k]));if(prev){const dif=Math.abs(m[k]-prev[k]);max[k]=Math.max(max[k]||0,dif);}}
  if(Object.keys(weights).filter(k=>weights[k]>.01).length>1)mixed++;
  prev={...m};count++;
 }
 if(count>15000)break;
}
assert(count>500&&mixed>400);for(const k of ['grip','rough','texture','density','snow','soft','wet'])assert(max[k]<.18,k+' blend discontinuity '+max[k]);console.log('PASS',count,'actual runtime samples;',mixed,'mixed surface points; max 0.25m parameter deltas:',max);

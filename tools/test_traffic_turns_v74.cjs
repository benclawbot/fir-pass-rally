const fs=require('fs'),src=fs.readFileSync('dist/rally.js','utf8');
const geo=src.slice(src.indexOf('(function(root,factory){const api=factory();if(typeof module'),src.indexOf('var RallyWorldAssets='));
const world=Function('module',geo+';return module.exports.create(61)')({exports:{}});
require(process.cwd()+'/tools/world/traffic.js');
const traffic=RallyWorldTraffic;
let edges=world.edges,delta=0,max=0,jumps=0,count=0,fast=0,worst=null,moved=0;
for(const e of edges){
 if(e.length<10)continue;
 const sim=traffic.create(world),c=sim.add(e,e.length-Math.min(50,e.length*.55),1,'bmw');
 for(let i=0;i<600;i++){
  let {x,z,heading}=c;
  sim.update(1/60);let step=Math.hypot(c.x-x,c.z-z),angle=Math.abs(Math.sin(c.heading-heading));
  if(step>max){max=step;worst=[e.id,i,step,c.speed,heading,c.heading,e.length,c.plan?.angle]}
  if(step>.51)jumps++;
  if(step>c.speed/60*1.5+.04)fast++;
  delta=Math.max(delta,angle);count++;
  if(sim.stats().transitions&&!c.exitTurn){moved++;break}
 }
}
console.log({moved,delta,max,jumps,fast,count,worst})
const assert=require('node:assert/strict');
assert.ok(moved>500,'expected junction coverage');
assert.equal(jumps,0,'NPC movement exceeds 51 cm in a 60 Hz step');

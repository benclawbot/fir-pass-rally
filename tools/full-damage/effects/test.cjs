'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'effects.js'),'utf8'),calls=[],shaders={};let pending=null,l,created=0;
const gl=new Proxy({VERTEX_SHADER:35633,FRAGMENT_SHADER:35632,COMPILE_STATUS:35713,LINK_STATUS:35714,
 createShader:id=>({id}),shaderSource:(s,source)=>shaders[s.id]=source,getShaderParameter:()=>true,getProgramParameter:()=>true,
 createProgram:()=>({}),createBuffer:()=>{created++;return{}},createVertexArray:()=>{created++;return{}},getUniformLocation:(_,n)=>n,
 bufferSubData:(target,offset,a,start,count)=>{pending=Array.from(a.subarray(start,start+count));},
 drawArraysInstanced:(primitive,start,vertices,count)=>{calls.push({count,data:pending});}
},{get:(o,k)=>k in o?o[k]:k===k.toUpperCase()?k:()=>{}});
const c={console,Float32Array,Float64Array,Int16Array};vm.createContext(c);vm.runInContext(src+';globalThis.fx=rallyFullDamageFX;',c);
const fx=c.fx(gl),I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],damage={id:42,mode:'full',front:0,total:0,seed:0,sequence:0,events:[],health:{engineSmoke:false},profile:{dims:[.9,2,1.8]}};
const f={t:1,eye:[0,-4,3],inv:I,world:I,ambient:.75,vehicle:{model:I,velocity:0,damage}};
function draw(){fx.draw(f);return fx.stats;}
for(let i=0;i<3000;i++)draw();assert.equal(calls.length,0);assert.equal(created,2);
damage.total=damage.front=.69;damage.health.engineSmoke=true;draw();assert.equal(calls.length,0,'front threshold');
damage.total=damage.front=.85;damage.mode='surface';draw();assert.equal(calls.length,0,'Surface unaffected');
damage.mode='off';draw();assert.equal(calls.length,0,'Off unaffected');
damage.mode='full';draw();assert.equal(calls.length,1);assert(fx.stats.smoke>0&&fx.stats.smoke<=16);assert.equal(fx.stats.debris,0);
const emit1=calls.at(-1).data;draw();assert.deepEqual(calls.at(-1).data,emit1,'smoke time/pose deterministic');
const snapshots={vs:shaders[35633],fs:shaders[35632],chase:{instances:calls.at(-1).data}};
delete f.vehicle;f.cabinDamage=damage;f.chassis=I.slice();f.chassis[12]=.137;f.chassis[13]=-.43;f.chassis[14]=1.334;
f.eye=[-.30,0,1.49];draw();assert(fx.stats.smoke>0&&fx.stats.smoke<=16);snapshots.driver={instances:calls.at(-1).data};
f.vehicle={model:I,velocity:0,damage};f.eye=[0,-4,3];f.t+=.015;
damage.sequence++;damage.events.push({time:f.t,sequence:damage.sequence,zone:'front',type:'guardrail',physicalTransfer:false,criticalImpact:true,delta:.3,localX:.6,localY:1.8,worldPoint:[.8,1.8,.65],normal:[-1,0,0],severity:1,closing:34});
draw();assert.equal(fx.stats.debris,0,'no fake transfer');
f.t+=.015;damage.sequence++;damage.events.push({...damage.events[0],time:f.t,sequence:damage.sequence,physicalTransfer:true,criticalImpact:false,closing:4,severity:.1,delta:.03});draw();assert.equal(fx.stats.debris,0,'no weak sparks');
f.t+=.015;damage.sequence++;damage.events.push({...damage.events[0],time:f.t,sequence:damage.sequence,physicalTransfer:true,criticalImpact:true,closing:32,severity:1,delta:.3});draw();assert(fx.stats.debris>0&&fx.stats.debris<=20);
f.t+=.085;draw();snapshots.impact={instances:calls.at(-1).data};assert(fx.stats.peak<=36);assert(fx.stats.uploadBytes<=1728);
const count=fx.stats.debris;draw();assert.equal(count,fx.stats.debris,'sequence deduplication');
f.t+=.8;draw();assert.equal(fx.stats.debris,0,'particles expired');
f.replayReset=true;damage.events=[];f.t=.5;draw();assert.equal(fx.stats.debris,0,'rewind no fake particles');
damage.health.engineSmoke=false;damage.front=damage.total=0;const old=calls.length;draw();assert.equal(old,calls.length,'repair clears all effects');
assert.equal(created,2,'no render-time allocation');
fs.writeFileSync(path.join(__dirname,'shader-fixtures.json'),JSON.stringify(snapshots));console.log(JSON.stringify({healthyFrames:3000,healthyDraws:0,smokeCap:16,fragmentCap:20,peak:fx.stats.peak,maxBytes:36*12*4,cockpit:true,gates:['Off','Surface','<70%','no impulse','weak impact','rewind','repair'],determinism:true,persistentAllocation:2},null,2));

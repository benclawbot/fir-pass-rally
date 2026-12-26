'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const source=fs.readFileSync(process.argv[2]||(fs.existsSync(path.join(__dirname,'candidate.js'))?path.join(__dirname,'candidate.js'):'dist/rally.js'),'utf8');
const a=source.indexOf('function sprayMaterial('),b=source.indexOf('const dryRain=',a);
const ctx={console,RallyWorldWeather:{uniforms(){}}};vm.createContext(ctx);vm.runInContext(source.slice(a,b)+';globalThis.trail=makeTrail;',ctx);
const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function run(heading,wind,accelerating=false,throttle=1,snow=false){
 let rows=[],draws=0,drawCap=0,maxCount=0,clock=0;
 const gl={FLOAT:1,ARRAY_BUFFER:2,DYNAMIC_DRAW:3,TRIANGLE_STRIP:4,createVertexArray:()=>({}),createBuffer:()=>({}),bindVertexArray(){},bindBuffer(){},bufferData(){},enableVertexAttribArray(){},vertexAttribPointer(){},vertexAttribDivisor(){},bufferSubData(b,o,a,st,n){rows=[];for(let i=st;i<st+n;i+=12)rows.push(Array.from(a.subarray(i,i+12)))},useProgram(){},uniformMatrix4fv(){},uniform4f(){},drawArraysInstanced(a,b,c,n){draws++;maxCount=Math.max(maxCount,n);assert.equal(n,rows.length);}};
 const paint=ctx.trail(gl,snow?'swe':'sar',false,()=>({p:{},u:{vp:1,worldFromView:2,groundPlane:3}}));let dist=0,samples=[];
 for(let i=0;i<=80;i++){
  const t=i/60,forward=accelerating?6+8*t:12,h=heading,c=Math.cos(h),s=Math.sin(h);dist+=forward/60;
  const v={speed:forward,velocity:forward,rearWheelSpeed:forward*(throttle>.9?1.075:1),frontWheelSpeed:forward,side:0,slip:0,rearLock:0,off:0,rough:.65,grip:snow?.57:.75,grounded:true,angle:h,throttle,pivots:[[-.785,-1.275,0],[.785,-1.275,0],[-.785,1.275,0],[.785,1.275,0]].map(([x,y,z])=>[x*c+(dist+y)*s,(dist+y)*c-x*s,z]),sprayGround:()=>0};
  const before=draws;
  rows=[];paint({t,world:I,inv:I,eye:[dist*s-6*s,dist*c-6*c,2,0],ambient:.72,weather:{extreme:{wind}},vehicle:v},i===0);
  drawCap=Math.max(drawCap,draws-before);assert(rows.every(p=>p.every(Number.isFinite)));
  if(i>52&&i%4===0)samples.push(rows.map(r=>[r[0]-dist*s,r[1]-dist*c,...r.slice(2)]));
 }
 const samplesFlat=samples.flat(), broad=samplesFlat.filter(p=>p[10]===5),fine=samplesFlat.filter(p=>p[10]!==0&&p[10]!==5),avg=(p,k)=>p.reduce((v,a)=>v+a[k],0)/p.length;
 return {broad:broad.length/samples.length,fine:fine.length/samples.length,broadX:avg(broad,0),broadY:avg(broad,1),fineX:avg(fine,0),fineY:avg(fine,1),size:avg(broad,3),drawCap,maxCount};
}
const calm=run(0,[0,0]),east=run(0,[12,0]),west=run(0,[-12,0]),turn=run(Math.PI/2,[0,0]),accel=run(0,[0,0],true),coast=run(0,[0,0],false,0),snow=run(0,[10,0],false,1,true);
assert(east.broadX>calm.broadX+.5,'broad plume carries wind');assert(west.broadX<calm.broadX-.5,'reversed wind reverses plume');assert(turn.broadX<-1&&Math.abs(turn.broadY)<1.4,'trail rotates with real turning chassis');assert(accel.fine>coast.fine,'powered accelerating tyre transport emits more fine material than coasting');assert(accel.broad>0&&snow.broad>0);
for(const r of [east,west,calm,turn,coast,accel,snow])assert(r.maxCount<=640&&r.drawCap===1);
console.log(JSON.stringify({calm,east,west,turn,accel,coast,snow},null,2));

/* Compare V35's submitted particles with the immutable public V34 JS. The
 * original V33 broad layer must coexist with V34 fine cores and visibly
 * denser, smaller debris. No pose mutation or texture-generated test images. */
'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const source=process.argv[2]||'dist/rally.js',previous=process.argv[3]||'dist/rally-4a7ec2305c17c4cc.js';
function load(file){const s=fs.readFileSync(file,'utf8'),c={console};vm.createContext(c);
 vm.runInContext(s.slice(s.indexOf('function sprayMaterial('),s.indexOf('const dryRain='))+';globalThis.qa={makeTrail,sprayMaterial};',c);return c.qa;}
const Q=load(source),old=load(previous),I=Array(16).fill(0);for(let i=0;i<16;i+=5)I[i]=1;
const basic=(ex={})=>({speed:17,velocity:17,rearWheelSpeed:17,frontWheelSpeed:17,side:0,slip:0,rearLock:0,angle:0,off:0,rough:.65,grip:.78,grounded:true,throttle:1,
 pivots:[[-.785,-1.275,0],[.785,-1.275,0],[-.785,1.275,0],[.785,1.275,0]],sprayGround:()=>0,...ex});
function run(q,k,small,v){let rows=[],draws=0,bytes=0,peak=0,maxDraws=0;
 const gl={FLOAT:1,ARRAY_BUFFER:2,DYNAMIC_DRAW:3,TRIANGLE_STRIP:4,createVertexArray:()=>({}),createBuffer:()=>({}),
 bindVertexArray(){},bindBuffer(){},bufferData(a,n){bytes=n;},enableVertexAttribArray(){},vertexAttribPointer(){},vertexAttribDivisor(){},bufferSubData(_b,_o,arr,start,len){rows=[];for(let i=start;i<start+len;i+=12)rows.push(Array.from(arr.subarray(i,i+12)));},
 useProgram(){},uniformMatrix4fv(){},uniform4f(){},drawArraysInstanced(_m,_s,_c,n){assert.equal(rows.length,n);draws++;peak=Math.max(peak,n);assert(n*48<=bytes);}};
 const paint=q.makeTrail(gl,k,small,()=>({p:{},u:{vp:1,worldFromView:2,groundPlane:3}}));let samples=[];
 for(let tick=0;tick<=90;tick++){
  const t=tick/60,before=draws;rows=[];
  paint({t,world:I,inv:I,eye:[0,-6,2,0],ambient:.72,vehicle:{...v,pivots:v.pivots.map(([x,y,z])=>[x+t*v.side,y+t*v.velocity,z])}},tick===0);
  assert(rows.every(p=>p.every(Number.isFinite)&&p[2]>=0&&p[7]>=0&&p[7]<=1));maxDraws=Math.max(maxDraws,draws-before);
  if(tick>=42&&tick%6===0)samples.push(rows);
 }
 const fine=r=>r.filter(p=>p[10]>=1&&p[10]<=4),cloud=r=>r.filter(p=>p[10]===0),broad=r=>r.filter(p=>p[10]===5);
 const avg=f=>samples.reduce((n,r)=>n+f(r).length,0)/samples.length;
 const grain=samples.flatMap(fine),oldLayer=samples.flatMap(broad);
 return {fine:avg(fine),cloud:avg(cloud),broad:avg(broad),fineMean:grain.reduce((n,p)=>n+p[3],0)/Math.max(1,grain.length),
  broadMean:oldLayer.reduce((n,p)=>n+p[3],0)/Math.max(1,oldLayer.length),peak,maxDraws,bufferBytes:bytes};
}
const report=[];
for(const [label,k,input] of [['gravel','sar',basic()],['snow','swe',basic({grip:.57,rough:.24})],['rain-film','fir',basic()],['mud','wal',basic()],['ford','wal',basic({ford:true,sprayDepth:.19})]]){
 for(const mobile of [true,false]){
  const a=run(old,k,mobile,input),b=run(Q,k,mobile,input);
  assert(b.cloud>0&&b.broad>8&&b.broadMean>.26,label+' lost distinct legacy and fine volumes');
  const den=b.fine/a.fine,scale=b.fineMean/a.fineMean;
  assert(den>(label==='ford'?1.32:1.50),label+' fine population insufficient: '+den);
  assert(scale<.78,label+' particles are not finer: '+scale);
  assert(b.maxDraws===1&&b.peak<=(mobile?320:640)&&b.bufferBytes===(mobile?320:640)*48);
  report.push({surface:label,mobile,previous:a,current:b,density:+den.toFixed(2),sizeRatio:+scale.toFixed(2)});
 }}
for(const k of ['ger','alp','por']){const n=run(Q,k,true,basic({grip:.95,rough:.2}));assert(n.peak===0&&n.maxDraws===0,k+' fake clean-dry plumes')}
const airborne=run(Q,'swe',true,basic({grounded:false})),stationary=run(Q,'sar',true,basic({speed:0,velocity:0}));assert(airborne.peak===0&&stationary.peak===0);
console.log(JSON.stringify(report,null,2));
console.log('PASS actual V33-style broad layer + V34 core simultaneously visible; denser/finer than V34, caps, single draw, no fake dry/airborne/stationary spray');
if(process.env.SPRAY_COMPARE_REPORT)fs.writeFileSync(process.env.SPRAY_COMPARE_REPORT,JSON.stringify(report,null,2));

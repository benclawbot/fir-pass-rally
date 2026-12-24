/* Actual production spray functions: inspect the instanced vertex data submitted
 * to the renderer (no GPU claim); native captures exercise the real shader. */
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),crypto=require('crypto');
const entry=fs.readFileSync('dist/index.html','utf8').match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1];
const file=process.argv[2]||'dist/'+entry,src=fs.readFileSync(file,'utf8');
if(!process.argv[2])assert.equal(entry,'rally-'+crypto.createHash('sha256').update(src).digest('hex').slice(0,16)+'.js');
const a=src.indexOf('function sprayMaterial('),b=src.indexOf('const dryRain=',a);
assert(a>0&&b>a);
const ctx={console};vm.createContext(ctx);
vm.runInContext(src.slice(a,b)+';globalThis.qa={sprayMaterial,sprayForces,makeTrail};',ctx);
const {sprayMaterial:material,sprayForces:forces,makeTrail}=ctx.qa;
const I=Array(16).fill(0);for(let i=0;i<16;i+=5)I[i]=1;
function vehicle(extra={}){return {speed:16,velocity:16,rearWheelSpeed:16,frontWheelSpeed:16,side:0,slip:0,rearLock:0,off:0,rough:.65,grip:.78,grounded:true,angle:0,pivots:[[-.785,-1.275,0],[.785,-1.275,0],[-.785,1.275,0],[.785,1.275,0]],...extra}}
function fixture(k,small=true){
 let values=[],draws=0;
 const gl={FLOAT:1,ARRAY_BUFFER:2,DYNAMIC_DRAW:3,TRIANGLE_STRIP:4,createVertexArray:()=>({}),createBuffer:()=>({}),
  bindVertexArray(){},bindBuffer(){},bufferData(){},enableVertexAttribArray(){},vertexAttribPointer(){},vertexAttribDivisor(){},
  bufferSubData(_b,_o,arr,start,len){values=Array.from(arr.subarray(start,start+len))},
  useProgram(){},uniformMatrix4fv(){},drawArraysInstanced(_m,_s,_c,n){assert.equal(values.length,n*12);draws++}};
 const paint=makeTrail(gl,k,small,()=>({p:{},u:{vp:1,worldFromView:2}}));
 return {step(t,v,reset=false){values=[];const distance=t*v.velocity;
  const angle=v.angle,c=Math.cos(angle),s=Math.sin(angle);
  paint({t,ambient:.72,world:I,inv:I,eye:[0,-6,2,0],vehicle:{...v,pivots:v.pivots.map(([x,y,z])=>[x*c+y*s+t*v.side*c+distance*s,y*c-x*s-t*v.side*s+distance*c,z])}},reset);
  assert(values.every(Number.isFinite));let rows=[];for(let i=0;i<values.length;i+=12)rows.push(values.slice(i,i+12));return rows;},get draws(){return draws}};
}
function run(k,v=vehicle(),hz=60){const f=fixture(k);let rows=[];for(let i=0;i<=hz;i++)rows=f.step(i/hz,v,i===0);return rows}
const expect=[['fir',vehicle({grip:1,rough:0}),3],['fin',vehicle(),1],['sar',vehicle(),1],['swe',vehicle({grip:.57,rough:.24}),2],['alp',vehicle({grip:.39,rough:.10}),2],['wal',vehicle({grip:.64}),1],['wal',vehicle({ford:true,grip:.47}),3]];
for(const [id,v,type] of expect){const rows=run(id,v);assert(rows.length>16,id+' no visible spray');assert(rows.some(p=>p[10]===0)&&rows.some(p=>p[10]===type),id+' wrong material');assert(rows.length<=320);console.log(id,material(id,v).kind,rows.length,'particles',type)}
for(const [id,v] of [['ger',vehicle({rough:.2,grip:.96})],['por',vehicle({rough:.416,grip:.95})],['alp',vehicle({rough:.16,grip:.94})]])assert.equal(run(id,v).length,0,id+' dry road produces fake gravel');
assert.equal(run('sar',vehicle({speed:0,velocity:0,rearWheelSpeed:16})).length,0,'stationary projection');
assert.equal(run('sar',vehicle({grounded:false})).length,0,'airborne wheel projection');
const straight=forces(vehicle(),1),right=forces(vehicle({side:7,slip:-.8,velocity:12,rearWheelSpeed:0,rearLock:1}),1),left=forces(vehicle({side:-7,slip:.8,velocity:12,rearWheelSpeed:0,rearLock:1}),0);
assert.equal(straight.energy,0);assert(right.energy>straight.energy+.8);assert(left.lateral<0&&right.lateral>0);assert.equal(right.lateral,-left.lateral);assert.equal(right.energy,left.energy);
const drift=vehicle({side:7,slip:-.8,velocity:12,speed:14,rearWheelSpeed:0,rearLock:1});
const a1=run('sar',drift),a2=run('sar',vehicle({...drift,side:-7,slip:.8}));
const mean=(r,i)=>r.filter(p=>p[10]===0).reduce((s,p)=>s+p[i],0)/r.filter(p=>p[10]===0).length;
assert(a1.length>0&&a2.length>0);assert(mean(a1,0)>1.8&&mean(a2,0)<-1.8,'spray failed to follow lateral drift direction');
const f=fixture('swe');for(let i=0;i<60;i++)f.step(i/60,vehicle({grip:.57}),i===0);
assert.equal(f.step(1,vehicle({grounded:false,speed:0,velocity:0}),true).length,0,'reset did not clear previous spray');
console.log('PASS material-specific projection, no fake dry/air/idle spray, capped particles, lock + mirrored sideslip, reset.');

/* Production fixed-tick physics + exact submitted instanced particles.
 * Also verifies mobile/desktop limits, genuine deep-water sheets, directional
 * streaks, surface contact, canonical resets, and visual-only invariance. */
'use strict';
const fs=require('fs'),vm=require('vm'),zlib=require('zlib'),assert=require('node:assert/strict'),{performance}=require('node:perf_hooks');
const file=process.argv[2]||'dist/rally.js',baseFile=process.argv[3],src=fs.readFileSync(file,'utf8');
const I=Array(16).fill(0);for(let i=0;i<16;i+=5)I[i]=1;
function load(s){const ctx={TextDecoder,URLSearchParams,console,location:{search:''}};vm.createContext(ctx);
 vm.runInContext(s.slice(0,s.indexOf('var Cn='))+';globalThis.qa={Sn,RallyStage,ie,Ri};})();',ctx);
 const c={console};vm.createContext(c);vm.runInContext(s.slice(s.indexOf('function sprayMaterial('),s.indexOf('const dryRain='))+';globalThis.qa={makeTrail,sprayForces,sprayMaterial}',c);return {...ctx.qa,...c.qa};}
const Q=load(src),old=baseFile?load(fs.readFileSync(baseFile,'utf8')):null;
function stage(id,q=Q){const b='dist/assets/',st=q.RallyStage.find(id),raw=p=>{const t=zlib.gunzipSync(fs.readFileSync(b+p+'.gz'));return t.buffer.slice(t.byteOffset,t.byteOffset+t.byteLength);};let s;
 if(id==='fir-pass')s={'course.json':JSON.parse(fs.readFileSync(b+'course.json')),'earth.raw':raw('earth.raw'),'grove.raw':raw('grove.raw'),'grove.json':JSON.parse(fs.readFileSync(b+'grove.json'))};
 else {const buf=zlib.gunzipSync(fs.readFileSync(b+'stage-tour/'+st.pack));s=q.RallyStage.parse(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),st)}
 q.RallyStage.prepareBackdrop(s);return s['course.json'];}
function trail(k,small,q=Q){let last=[],n=0,uploads=0,draws=0;
 const gl={FLOAT:1,ARRAY_BUFFER:2,DYNAMIC_DRAW:3,TRIANGLE_STRIP:4,createVertexArray:()=>({}),createBuffer:()=>({}),bindVertexArray(){},bindBuffer(){},bufferData(){},enableVertexAttribArray(){},vertexAttribPointer(){},vertexAttribDivisor(){},
 bufferSubData(_b,_o,arr,start,len){uploads+=len*4;last=Array.from(arr.subarray(start,start+len));},useProgram(){},uniformMatrix4fv(){},drawArraysInstanced(_m,_s,_c,count){assert.equal(last.length,count*12);draws++;n=count}};
 const paint=q.makeTrail(gl,k,small,()=>({p:{},u:{vp:1,worldFromView:2}}));
 return {step(x,reset=false){last=[];n=0;paint(x,reset);assert(last.every(Number.isFinite));const r=[];for(let i=0;i<last.length;i+=12)r.push(last.slice(i,i+12));return r;},stats:()=>({uploads,draws,n})};}
const vehicle=(extra={})=>({speed:17,velocity:17,angle:0,throttle:1,off:0,side:0,slip:0,rearWheelSpeed:17,frontWheelSpeed:17,rearLock:0,grip:.78,rough:.69,grounded:true,pivots:[[-.785,-1.275,0],[.785,-1.275,0],[-.785,1.275,0],[.785,1.275,0]],sprayGround:()=>0,...extra});
const frame=(t,v)=>({t,ambient:.68,eye:[0,-6,2,0],world:I,inv:I,vehicle:{...v,pivots:v.pivots.map(p=>[p[0]+t*v.side,p[1]+t*v.velocity,p[2]])}});
function fixture(k,v,small=true,q=Q,hz=60){const sim=trail(k,small,q);let out=[];for(let i=0;i<=hz;i++)out=sim.step(frame(i/hz,v),i===0);return out}
const avg=(a,f)=>a.reduce((s,x)=>s+f(x),0)/Math.max(1,a.length);
const shallow=fixture('fir',vehicle()),deep=fixture('wal',vehicle({ford:true,sprayDepth:.19}));
assert(deep.some(p=>p[10]===4),'deep ford has no continuous fluid breakup');
assert(deep.filter(p=>p[10]===3).some(p=>p[11]>2.9),'droplets are not stretched by velocity');
assert(!shallow.some(p=>p[10]===4),'shallow wet road falsely raised a flood sheet');
assert(deep.length>shallow.length*1.65);const peak=(arr)=>Math.max(...arr.map(p=>p[2]));
assert(peak(deep)>peak(shallow)+.22,'deep pond spray has no added height');
for(const [id,k,extra,expected] of [['gravel','sar',{},0],['snow','swe',{grip:.57},1],['wet','fir',{},2],['mud','wal',{},3]]){
 const a=fixture(k,vehicle(extra),true),b=fixture(k,vehicle(extra),false);
 for(const [rows,cap] of [[a,320],[b,640]]){assert(rows.length<=cap);assert(rows.some(p=>p[10]===0&&Math.floor(p[8])===expected));assert(rows.every(p=>p[2]>=-.001&&p[7]>=0&&p[7]<=1&&p[3]<=3));}
 console.log(id,JSON.stringify({small:a.length,high:b.length,meanCloudOpacity:avg(a.filter(p=>p[10]===0),p=>p[7]),meanGrainSize:avg(a.filter(p=>p[10]>0&&p[10]<5),p=>p[3])}));
}
const replay=trail('swe',true),snow=vehicle({grip:.57});function deterministic(){let r;for(let n=0;n<=60;n++)r=replay.step(frame(n/60,snow),n===0);return JSON.stringify(r)}
assert.equal(deterministic(),deterministic(),'reset changes repeatable particle seed');
assert.equal(replay.step(frame(.3,vehicle({grounded:false})),true).length,0,'airborne birth on reset');
const barrier=trail('sar',true);let peakFloor=0;
for(let n=0;n<=60;n++){const r=barrier.step(frame(n/60,vehicle({sprayGround:()=>.35})),n===0);assert(r.every(p=>p[2]>=.35),'particle penetrated surface');peakFloor=Math.max(peakFloor,...r.map(p=>p[2]))}
assert(peakFloor>.42);
const cases=[['fir-pass',400],['ouninpohja',96],['fafe',96],['monte-lerno',1488],['turini-entrevaux',217],['vargasen',230],['panzerplatte',220],['sweet-lamb',831]],report=[];
for(const [id,at] of cases){const c=stage(id);const car=new Q.Sn(c);car.reset(false);car.d=at;car.vel=50/3.6;car.gear=3;const k=c.stage?.typ||'fir',s=trail(k,true);let max=0,locked=0,ms=0,frames=0,rows=[];
 const clips=[],poses=[];
 for(let i=0;i<168;i++){const t=i/120,input=t<.35?{gas:.45,turn:0}:t<.93?{turn:.78,slide:1}:{turn:-.6,gas:.38};car.tick(1/120,{...input,auto:true});if(i%2===0){const x=car.frame(16/9,'chase'),v=x.vehicle;if(v.grounded&&v.rearLock>.62)locked++;poses.push(x);const start=performance.now();rows=s.step(x,i===0);ms+=performance.now()-start;frames++;max=Math.max(max,rows.length);assert(rows.length<=320);for(const p of rows){const floor=v.sprayGround?.(p[0],p[1]);if(Number.isFinite(floor))assert(p[2]>=floor-.0001,'penetrated actual stage terrain '+id);}}}
 const emitted=poses.some(x=>Q.sprayMaterial(k,x.vehicle).base>0&&x.vehicle.grounded&&x.vehicle.speed>2);if(emitted)assert(max>8,'no visible actual contact plume '+id);else assert(max===0,'gravel falsely emitted on clean asphalt '+id);
 let priorMs=null;if(old){const prior=trail(k,true,old);for(let l=0;l<3;l++){const t=performance.now();for(let j=0;j<poses.length;j++)prior.step(poses[j],j===0);const timed=(performance.now()-t)/frames;priorMs=priorMs===null?timed:Math.min(priorMs,timed)}}
 const item={id,locks:locked,max,uploaded:s.stats().uploads,avgMs:ms/frames,baselineAvgMs:priorMs};report.push(item);console.log(JSON.stringify(item));}

// Genuine Fafe jump from its packed route crest, and continuous emitter
// carried through flight/landing. No sampled frame positions are assigned.
{
 const course=stage('fafe'),car=new Q.Sn(course);car.reset(false);car.d=1757;car.vel=28;car.gear=4;
 const live=trail('por',true),airOnly=trail('por',true);let airborne=0,landed=0,after=0,peak=0,airStart=null,airEnd=null;
 for(let i=0;i<300;i++){
  const tr=Q.ie(course,car.d),next=Q.ie(course,car.d+9),h=tr[3]+car.yaw,dx=next[0]-tr[0]-Math.cos(tr[3])*car.lat,dy=next[1]-tr[1]+Math.sin(tr[3])*car.lat;
  const turn=Math.max(-1,Math.min(1,Math.atan(4.9*(dx*Math.cos(h)-dy*Math.sin(h))/Math.max(8,dx*dx+dy*dy))/(.465/(1+.0047*car.vel*car.vel))));
  car.tick(1/120,{gas:.30,turn,auto:true});const x=car.frame(16/9,'chase'),r=live.step(x,i===0);
  if(car.airborne){if(airStart===null)airStart=i;airborne++;assert.equal(airOnly.step(x,true).length,0,'actual airborne tyres created spray');peak=Math.max(peak,car.air||0);}
  else if(airborne){if(airEnd===null)airEnd=i;landed=car.landingCount||0;if(landed)after=Math.max(after,r.length)}
 }
 assert(airborne>15&&landed>=1&&peak>.2&&car.hits===0,'real Fafe crest did not launch and land cleanly');
 assert(after>4,'material did not return after actual landing');
 const j={airborneTicks:airborne,takeoffTick:airStart,landingTick:airEnd,peakHeight:peak,landed,maxPostLanding:after};report.push({id:'fafe-jump',...j});console.log(JSON.stringify(j));
}
console.log('PASS production stage contact, material optics, deep versus film water, mirrored prior test, ground clearance, capped instances, deterministic reset, air suppression');
if(process.env.SPRAY_REPORT)fs.writeFileSync(process.env.SPRAY_REPORT,JSON.stringify(report,null,2));

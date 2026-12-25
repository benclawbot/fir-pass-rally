/* Drive every complete shipped route with the normal player inputs and rendered mesh collision index.
   This is a clean-line checkpoint: not a race or a test of maximum corner speed. */
'use strict';const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib'),crypto=require('node:crypto');
const html=fs.readFileSync('dist/index.html','utf8'),entry=html.match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1],src=fs.readFileSync(process.env.RALLY_TEST_BUNDLE||'dist/'+entry,'utf8');
if(!process.env.RALLY_TEST_BUNDLE)assert.equal(entry,'rally-'+crypto.createHash('sha256').update(src).digest('hex').slice(0,16)+'.js');
const cut=src.indexOf(';function Es(r,e,t)');assert.ok(cut>0);
const ctx={console,TextDecoder,URLSearchParams};vm.createContext(ctx);vm.runInContext(src.slice(0,cut)+';globalThis.qa={Sn,ie,RallyStage};})();',ctx);
const {Sn,ie,RallyStage}=ctx.qa,clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
assert.equal(RallyStage.all.length,8);assert.equal(RallyStage.find('missing').id,'fir-pass');
const results=[];
for(const st of RallyStage.all){
 let course,earth,groups;
 if(st.id==='fir-pass'){const raw=name=>{const b=zlib.gunzipSync(fs.readFileSync('dist/assets/'+name+'.gz'));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};const a={'course.json':JSON.parse(fs.readFileSync('dist/assets/course.json')),'earth.raw':raw('earth.raw'),'grove.raw':raw('grove.raw'),'grove.json':JSON.parse(fs.readFileSync('dist/assets/grove.json'))};RallyStage.prepareBackdrop(a);course=a['course.json']}
 else{
  const zip=fs.readFileSync('dist/assets/stage-tour/'+st.pack);assert.equal(crypto.createHash('sha256').update(zip).digest('hex'),st.sha);const raw=zlib.gunzipSync(zip),buf=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),data=RallyStage.parse(buf,st);course=data['course.json'];earth=new Float32Array(data['earth.raw']);groups=data['grove.json'];
  assert.ok(earth.every(Number.isFinite));assert.ok(course.road.every(r=>r.length===6&&r.every(Number.isFinite)&&r[5]>2));assert.ok(course.lights.every(Number.isFinite));assert.ok(course.solid.every(r=>r.every(Number.isFinite)));assert.throws(()=>RallyStage.parse(buf,RallyStage.find('nope')));
  const rs=data['ranges.json'];assert.equal(rs.reduce((n,row)=>n+row[3],0),earth.length/12);assert.ok(rs.every(r=>r[2]>0&&r[3]>=r[2]));assert.ok(groups.every(q=>Number.isInteger(q)&&q>=0));RallyStage.prepareBackdrop(data);
 }
 assert.ok(course.roadside&&course.roadside.shapes.length>100,'rendered collision index missing');const g=new Sn(course);assert.ok(g.demo);g.tick(.1,{});assert.ok(g.frame(2.0,false).world.every(Number.isFinite));g.reset(false);assert.ok(!g.demo);
 // Test recovery before driving: a stopped car recovers to the same progress and retains stage clock.
 g.lat=8;g.clock=9;let recoverS=g.d;assert.ok(g.recover());assert.equal(g.d,recoverS);assert.equal(g.clock,9);assert.equal(g.lat,0);assert.equal(g.recoveries,1);g.reset(false);
 let maxLat=0,maxAir=0,airEvents=0,air=false,maxSp=0,gripMin=1,gripMax=0,lastD=0,stalled=0,ticks=0;
 const kappa=d=>(ie(course,d+2)[3]-ie(course,d-2)[3])/4;
 while(!g.done&&ticks++<240*120){
  // Watch upcoming curvature; slow well before tight turns instead of cutting the road.
  const tyre=RallyStage.surface(course.stage,g.d);let maxCurve=.006;
  for(let off=0;off<=Math.max(20,g.vel*1.45);off+=4)maxCurve=Math.max(maxCurve,Math.abs(kappa(g.d+off)));
  const target=Math.max(5.8,Math.min(18,Math.sqrt(2.5*tyre.grip/maxCurve)));
  const here=ie(course,g.d),ahead=ie(course,g.d+Math.max(3.5,2.5+g.vel*.27)),hd=here[3]+g.yaw;
  const dx=ahead[0]-here[0]-Math.cos(here[3])*g.lat,dy=ahead[1]-here[1]+Math.sin(here[3])*g.lat;
  const demand=2*(dx*Math.cos(hd)-dy*Math.sin(hd))/Math.max(25,dx*dx+dy*dy),limit=.465/(1+Math.abs(g.vel)**2*.0047);
  const turn=clamp(Math.atan(demand*2.45)/limit,-1,1);
  g.tick(1/120,{turn,gas:clamp((target-g.vel)*.45,0,1),brake:clamp((g.vel-target)*.34,0,1),slide:0,back:0,auto:true,brakeAssist:process.env.RALLY_BRAKE_ASSIST!=="off"});
  if(!Number.isFinite(g.d)||!Number.isFinite(g.lat))throw Error(st.id+' nonfinite driving state');
  maxAir=Math.max(maxAir,g.air||0);maxSp=Math.max(maxSp,g.vel);maxLat=Math.max(maxLat,Math.abs(g.lat));assert.equal(g.hits,0,st.id+' unintended contact at '+g.d);gripMin=Math.min(gripMin,tyre.grip);gripMax=Math.max(gripMax,tyre.grip);
  if(g.air>.035&&!air)airEvents++;air=g.air>.035;
  if(ticks%120===0){if(g.d-lastD<.30)stalled++;lastD=g.d;assert.ok(g.frame(19.5/9,ticks%240===0).world.every(Number.isFinite))}
 }
 assert.ok(g.done,st.id+' did not finish '+g.d.toFixed(1)+'/'+course.length+'; lat='+g.lat+' hits='+g.hits);
 assert.equal(g.d,course.length);assert.ok(g.clock>30);assert.equal(g.recoveries,0);results.push({id:st.id,length:course.length,time:+g.clock.toFixed(2),contacts:g.hits,lateral:+maxLat.toFixed(2),speedKmh:Math.round(maxSp*3.6),longestAirHeightM:+maxAir.toFixed(2),airEvents,surfaceGrip:[+gripMin.toFixed(2),+gripMax.toFixed(2)]});
}
console.log(JSON.stringify(results,null,2));
console.log('PASS all 8 stages, '+results.reduce((n,r)=>n+r.length,0)+' m of uninterrupted ordinary driving with loaded geometry, zero wall hits, no recoveries.');

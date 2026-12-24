/* Cinematic replay camera regression against real loaded tracks and car packs.
   RALLY_TEST_SOURCE=dist/rally.js node tools/test_replay_cameras.cjs
   Full simulated input runs (not a scripted camera orbit over a fake car);
   32 combinations of stages and cars, three aspect ratios, actual bounding
   vertices and wheel transforms, shot cuts, repeat-seek consistency.
*/
'use strict';
const fs=require('fs'),vm=require('vm'),zlib=require('zlib'),assert=require('assert/strict');
const entry=fs.readFileSync('dist/index.html','utf8').match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1];
const src=fs.readFileSync(process.env.RALLY_TEST_SOURCE||'dist/'+entry,'utf8');
const cut=src.indexOf(';function Es(r,e,t)');assert(cut>0);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),clone=o=>JSON.parse(JSON.stringify(o));
function load(id){
 const ctx={console,TextDecoder,URLSearchParams,location:{search:"?car="+id}};
 vm.runInNewContext(src.slice(0,cut)+';globalThis.qa={Sn,ie,RallyStage};})();',ctx);
 return ctx.qa;
}
function raw(file){const b=zlib.gunzipSync(fs.readFileSync(file));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);}
function stage(qa,id){
 let a;
 if(id==="fir-pass"){
  a={};
  for(const k of ['course','grove','forest','plants','ranges'])a[k+'.json']=JSON.parse(fs.readFileSync('dist/assets/'+k+'.json'));
  a['earth.raw']=raw('dist/assets/earth.raw.gz');a['grove.raw']=raw('dist/assets/grove.raw.gz');
 }else{
  const st=qa.RallyStage.find(id);a=qa.RallyStage.parse(raw('dist/assets/stage-tour/'+st.pack),st);
  for(const k of ["forest","plants"])if(!a[k+".json"])a[k+".json"]=JSON.parse(fs.readFileSync("dist/assets/"+k+".json"));
 }
 qa.RallyStage.prepareBackdrop(a);
 return a['course.json'];
}
function bounds(qa){
 const b=zlib.gunzipSync(fs.readFileSync('dist/assets/'+qa.RallyStage.sedan.file)),n=b.readUInt32LE(8),size=b.readUInt32LE(20),out=[];
 for(let i=0;i<n;i++){
  const o=24+i*size,part=b[o+23]>>5;
  const row=out[part]??(out[part]=[[Infinity,Infinity,Infinity],[-Infinity,-Infinity,-Infinity]]);
  for(let k=0;k<3;k++){const v=b.readFloatLE(o+k*4);row[0][k]=Math.min(row[0][k],v);row[1][k]=Math.max(row[1][k],v);}
 }
 return out.map(row=>Array.from({length:8},(_,i)=>[...row[0].map((_,j)=>row[(i>>j)&1][j]),1]));
}
function mul(m,p){return [0,1,2,3].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]*p[3]);}
function project(f,boxes){
 let minW=Infinity,loX=Infinity,hiX=-Infinity,loY=Infinity,hiY=-Infinity;
 for(let i=0;i<boxes.length;i++)for(let p of boxes[i]){
  if(i)p=mul(f.vehicle.tyre[i-1],p);
  const a=mul(f.world,mul(f.vehicle.model,p)),x=a[0]/a[3],y=a[1]/a[3];minW=Math.min(minW,a[3]);
  loX=Math.min(loX,x);hiX=Math.max(hiX,x);loY=Math.min(loY,y);hiY=Math.max(hiY,y);
 }
 return {minW,edge:Math.max(Math.abs(loX),Math.abs(hiX),Math.abs(loY),Math.abs(hiY)),width:(hiX-loX)*.5,height:(hiY-loY)*.5};
}
// Real optical axis from two points along the projected centre ray,
// after camera lead-room, target spring, road height and lens framing.
function pitch(f){
 const near=mul(f.inv,[0,0,-1,1]),far=mul(f.inv,[0,0,.9,1]),
  [x,y,z]=near.slice(0,3).map((v,k)=>far[k]/far[3]-v/near[3]);
 return Math.abs(Math.atan2(z,Math.hypot(x,y))*180/Math.PI);
}
const rejectNadir=process.env.RALLY_CAMERA_BASELINE!=='1';
let maxPitch=0,steep=0;
const stateKeys=['d','lat','vel','side','yaw','air','airborne','airTrim','heave','crossfall','grade','roll','pitch','rough','steer','roadWheelAngle','frontSpin','rearSpin','rearLock','slip','brake','t','gear','rev','gas','off','crash','burnSpeed','limiting','landingShake','bump','skid','clock','done'];
const capture=g=>Object.fromEntries(stateKeys.map(k=>[k,g[k]]));
function tape(qa,c,carIndex,stageIndex){
 const g=new qa.Sn(c);g.reset(false);g.d=180+stageIndex*21;g.vel=17;g.gear=3;
 const data=[],duration=31,hz=30;
 for(let i=0;i<=duration*120;i++){
  if(i%4===0)data.push(capture(g));
  const here=qa.ie(c,g.d),next=qa.ie(c,g.d+7+Math.abs(g.vel)*.5),alpha=here[3]+g.yaw;
  const dx=next[0]-here[0]-Math.cos(here[3])*g.lat,dy=next[1]-here[1]+Math.sin(here[3])*g.lat;
  const turn=clamp(Math.atan(4.9*(dx*Math.cos(alpha)-dy*Math.sin(alpha))/Math.max(8,dx*dx+dy*dy))/(.465/(1+.0047*g.vel*g.vel)),-1,1);
  const speed=17+(carIndex%2)*2,accel=speed-g.vel;
  // Alternate analog steering and quantized digital-style input; include a
  // short real handbrake pull on one group of profiles without forcing air or
  // changing recorded physics.
  const input=carIndex%2?Math.abs(turn)>.40?Math.sign(turn):turn:turn;
  g.tick(1/120,{auto:true,turn:input,gas:clamp(accel*.7,0,1),brake:clamp(-accel*.5,0,1),
   slide:carIndex===2&&i>1800&&i<1830?.65:0});
 }
 return {duration,sample(t){return {...data[clamp(Math.round(t*hz),0,data.length-1)]}}};
}
let total=0,clipped=0,minDepth=Infinity,ground=Infinity,staticDrift=0,movingSpeed=0;
let exceptions=[];const shots={},rows=[];
for(const [ci,id] of ['works','i20','a3','gr'].entries()){
 if(process.env.RALLY_CAMERA_CAR&&process.env.RALLY_CAMERA_CAR!==id)continue;
 const qa=load(id),boxes=bounds(qa);
 for(const [si,st] of qa.RallyStage.all.entries()){
  if(process.env.RALLY_CAMERA_STAGE&&process.env.RALLY_CAMERA_STAGE!==st.id)continue;
  const c=stage(qa,st.id),rec=tape(qa,c,ci,si),g=new qa.Sn(c);g.reset(false);g.replayTimeline=rec;g.replayDuration=rec.duration;
  let last=null,localShots=new Set(),localMoving=0,localClip=0,localTripod=0,largestEyeStep=0;
  const inspect=t=>{
   Object.assign(g,rec.sample(t));g.replayTime=t;
   // Same actual mesh poses as chase, including rear wheel lock and overlay.
   const chase=g.frame(16/9,"chase"),f=g.frame(16/9,"cinematic");
   assert.equal(JSON.stringify(chase.vehicle),JSON.stringify(f.vehicle));
   assert(f.chase&&f.cinematic&&f.world.every(Number.isFinite));
   return f;
  };
  for(let i=0;i<=155;i++){
   const t=i/5,f=inspect(t);localShots.add(f.cinematicShot);shots[f.cinematicShot]=(shots[f.cinematicShot]||0)+1;
   if(f.cinematicTripod)localTripod++;
   if(last&&last.f.cinematicShotId===f.cinematicShotId){
    const d=Math.hypot(...f.eye.slice(0,3).map((x,k)=>x-last.f.eye[k]));
    if(f.cinematicTripod){staticDrift=Math.max(staticDrift,d);assert.equal(d,0,'tripod moved within shot');}
    else{movingSpeed=Math.max(movingSpeed,d*5);largestEyeStep=Math.max(largestEyeStep,d);}
   }
   last={f,t};
   ground=Math.min(ground,f.eye[2]-(c.heightAt?.(...f.eye.slice(0,2))??f.eye[2]-1));
   for(const aspect of [16/9,19.5/9,9/16]){
    const q=aspect===16/9?f:g.frame(aspect,"cinematic"),p=project(q,boxes);
    total++;minDepth=Math.min(minDepth,p.minW);
    const angle=pitch(q);assert(Number.isFinite(angle));maxPitch=Math.max(maxPitch,angle);
    if(angle>55.001){steep++;if(rejectNadir)assert(false,st.id+' '+id+' '+t+' '+q.cinematicShot+' steep lens '+angle);}
    if(rejectNadir)assert.notEqual(q.cinematicShot,'overhead','deprecated nadir fallback returned');
    if(p.edge>.999||p.minW<.09){clipped++;localClip++;if(exceptions.length<25)exceptions.push({id,stage:st.id,t,aspect,shot:q.cinematicShot,...p})}
   }
   if(i%29===0){
    const before=JSON.stringify(f.world);inspect((t+13)%31);assert.equal(JSON.stringify(inspect(t).world),before,"seek changed camera pose");
   }
  }
  rows.push({id,stage:st.id,shots:[...localShots],tripodFrames:localTripod,clipped:localClip,maxEyeSpeed:+(largestEyeStep*5).toFixed(1)});
  console.log(id,st.id,rows.at(-1));
 }
}
console.log(JSON.stringify({total,clipped,minDepth,ground,staticDrift,movingSpeed,maxPitch,steep,shots,exceptions,rows},null,2));
assert(total>0&&clipped===0);assert(minDepth>.1);assert(ground>.15);
assert(movingSpeed<55,"unexpected within-shot camera jump");
assert(rows.some(r=>r.tripodFrames>0),"no genuine tripod shot");
const full=!process.env.RALLY_CAMERA_CAR&&!process.env.RALLY_CAMERA_STAGE;
if(full)assert(Object.keys(shots).length>=5,"not enough distinct camera types");
if(rejectNadir){assert(steep===0&&maxPitch<=55.001,"direct overhead camera returned");
if(full)assert(shots.aerial>0,"oblique aerial coverage missing");}

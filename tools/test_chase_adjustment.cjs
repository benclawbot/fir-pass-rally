/* Project the actual car meshes and animated wheel boxes through the released
   camera. No fabricated mesh or narrower-FOV simulation.
   RALLY_TEST_SOURCE=dist/rally.js node tools/test_chase_closeup.cjs */
'use strict';
const fs=require('fs'),vm=require('vm'),zlib=require('zlib'),assert=require('assert/strict');const {course}=require('./test_handbrake_rotation.cjs');
const entry=fs.readFileSync('dist/index.html','utf8').match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1];
const BASE='dist/rally-5ae5bfbe703d8e7a.js',NEXT=process.env.RALLY_TEST_SOURCE||'dist/'+entry;
const clip=x=>Math.round(x*100)/100;
function load(f,id){const s=fs.readFileSync(f,'utf8'),q={console,TextDecoder,URLSearchParams,location:{search:'?car='+id}};vm.runInNewContext(s.slice(0,s.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,ie,RallyStage};})();',q);q.qa.cache=new Map();return q.qa;}
function points(q){let b=zlib.gunzipSync(fs.readFileSync('dist/assets/'+q.RallyStage.sedan.file)),n=b.readUInt32LE(8),step=b.readUInt32LE(20),start=24;
 assert([24,28,32].includes(step));assert.equal(24+n*step+4*b.readUInt32LE(12),b.length);const parts={};for(let i=0;i<n;i++){const o=start+i*step,a=b[o+23]>>5;const p=[b.readFloatLE(o),b.readFloatLE(o+4),b.readFloatLE(o+8)];assert(Math.max(...p.map(Math.abs))<5);let box=parts[a]||(parts[a]=[[Infinity,Infinity,Infinity],[-Infinity,-Infinity,-Infinity]]);for(let k=0;k<3;k++){box[0][k]=Math.min(box[0][k],p[k]);box[1][k]=Math.max(box[1][k],p[k]);}}
 return Object.entries(parts).map(([i,b])=>[+i,Array.from({length:8},(_,j)=>[...Array.from({length:3},(_,k)=>b[(j>>k)&1][k]),1])]);}
function mul(m,p){return [0,1,2,3].map(i=>m[i]*p[0]+m[i+4]*p[1]+m[i+8]*p[2]+m[i+12]*p[3])}
function bounds(f,pts){const nd=[];let minW=99;for(const [i,verts] of pts)for(let p of verts){if(i>0)p=mul(f.vehicle.tyre[i-1],p);p=mul(f.vehicle.model,p);p=mul(f.world,p);minW=Math.min(minW,p[3]);nd.push([p[0]/p[3],p[1]/p[3],p[2]/p[3]])}const a=[0,1].map(j=>nd.map(p=>p[j]));return {w:Math.max(...a[0])-Math.min(...a[0]),h:Math.max(...a[1])-Math.min(...a[1]),edge:Math.max(...a.flat().map(Math.abs)),minW,bottom:Math.min(...a[1])}}
// Full car mesh AABBs through all extreme camera settings, including jumps.
const tuneCases=[];
for(const yaw of [-.48,.48])for(const pitch of [-.13,.22])for(const distance of [.78,1.48])for(const offset of [-.8,.8])tuneCases.push({yaw,pitch,distance,offset});
const setup=[
 {yaw:0,side:0,slip:0,air:0,lat:0,vel:26},
 {yaw:.25,side:-1.9,slip:.2,air:0,lat:1,vel:17},
 {yaw:.8,side:-5.3,slip:.75,air:0,lat:-.6,vel:14},
 {yaw:.10,side:-.5,slip:.05,air:1.9,lat:.12,vel:28,airTrim:-.12,airborne:true}];
let total=0,failures=[],minW=Infinity;
for(const id of ['works','i20','a3','gr']){
 const q=load(NEXT,id),pts=points(q),adj=q.RallyStage.adjustChase,base=q.RallyStage.normalizeChase();
 const eq=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b));
 eq(adj(base,.09,-.12,.033,'angle'),base);
 let a=base;
 for(let i=0;i<60;i++)a=adj(a,1,-1,1/60,'angle');
 assert(a.yaw>.4&&a.pitch>.2&&a.distance===1&&a.offset===0);
 let b=base;for(let i=0;i<60;i++)b=adj(b,1,1,1/60,'position');
 assert(b.distance>1.4&&b.offset>.7&&b.yaw===0&&b.pitch===0);
 for(const st of q.RallyStage.all){
  const c=course(q,st.id),car=new q.Sn(c);
  for(let d=50;d<c.length-20;d+=250)for(const aspect of [16/9,19.5/9,9/16,4/3])for(const pose of setup){
    car.reset(false);Object.assign(car,{d,t:1,roadWheelAngle:.11,frontSpin:1.3,rearSpin:2.1},pose);
    car.chaseSettings=base;const f0=car.frame(aspect,'chase'),fp=car.frame(aspect,true).world,bh=car.frame(aspect,false).world;
    for(const tune of tuneCases){
      car.chaseSettings=tune;
      const f=car.frame(aspect,'chase'),p=bounds(f,pts);total++;
      eq(f.vehicle.model,f0.vehicle.model);
      minW=Math.min(minW,p.minW);
      if(p.edge>1.001||p.minW<1.1||!p.w||!f.world.every(Number.isFinite)){if(failures.length<10)failures.push({id,stage:st.id,d,aspect,pose,tune,p});}
    }
    eq(fp,car.frame(aspect,true).world);eq(bh,car.frame(aspect,false).world);
  }
 }
}
console.log({total,minW,failures});
assert.equal(failures.length,0,'extreme adjustment clips vehicle');
console.log('PASS safe right-stick orbit/elevation/distance/pan across all cars, stages, jumps, and screen ratios.');

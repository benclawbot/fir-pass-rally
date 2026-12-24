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
const results=[];let clipped=0,normalClips=0,ground=Infinity,minW=Infinity,total=0;const extremes=[];
const setup=[
 {label:'normal',yaw:0,side:0,slip:0,air:0,lat:0,vel:26},
 {label:'bend',yaw:.25,side:-1.9,slip:.2,air:0,lat:1,vel:17},
 {label:'slide',yaw:.8,side:-5.3,slip:.75,air:0,lat:-.6,vel:14},
 {label:'jump',yaw:.10,side:-.5,slip:.05,air:1.9,lat:.12,vel:28,airTrim:-.12,airborne:true}
];
for(const id of ['works','i20','a3','gr']){
 const a=load(BASE,id),b=load(NEXT,id),pts=points(b);for(const st of a.RallyStage.all){const c=course(a,st.id),e=course(b,st.id),A=new a.Sn(c),B=new b.Sn(e);for(let d=40;d<Math.min(c.length-20,1500);d+=97){for(const aspect of [16/9,19.5/9,9/16,4/3])for(const pose of setup){
  A.reset(false);B.reset(false);for(const car of [A,B])Object.assign(car,{d,t:1,roadWheelAngle:.11,frontSpin:1.3,rearSpin:2.1},pose);
  const x=A.frame(aspect,'chase'),y=B.frame(aspect,'chase'),aa=bounds(x,pts),bb=bounds(y,pts),ratio=bb.w/aa.w;total++;
  if(pose.label==='normal'){results.push([ratio,bb.h/aa.h,bb.edge]);if(bb.edge>1)normalClips++;}
  if(bb.edge>1){clipped++;if(extremes.length<16)extremes.push({id,stage:st.id,d,aspect,pose:pose.label,prior:clip(aa.edge),candidate:clip(bb.edge)});}
  minW=Math.min(minW,bb.minW);assert(y.world.every(Number.isFinite));
  if(pose.label==='normal'&&aspect>1){for(const cam of [true,false])assert(JSON.stringify(A.frame(aspect,cam).world)===JSON.stringify(B.frame(aspect,cam).world));}
 }}}
}
const avg=k=>results.reduce((s,r)=>s+r[k]/results.length,0);
console.log({total,ratioWidth:avg(0),ratioHeight:avg(1),normalClips,clipped,minW});
assert(total===8192 && normalClips===0 && clipped===0);
assert(avg(0)>.73&&avg(0)<.85,'chase width should be about 15% larger than first V32 proposal');
assert(avg(1)>.6&&avg(1)<1.08);
assert(minW>1.8,'mesh near-plane clearance regressed');
console.log({total,normal:results.length,ratioWidth:avg(0),ratioHeight:avg(1),normalClips,allClips:clipped,minW,extremes});
console.log('PASS all four mesh bounds, smaller projection, full bumper/tyres, unchanged driver and rear cockpit views.');

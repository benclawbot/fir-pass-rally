/* V35 physical connection: actual packed source and production rig matrices, not screenshot-only checks. */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict'),zlib=require('zlib'),crypto=require('crypto');
const root=path.resolve(__dirname,'../dist'),source=fs.readFileSync(process.env.RALLY_TEST_SOURCE||path.join(root,fs.readFileSync(path.join(root,'index.html'),'utf8').match(/<script src="(rally-[^"]+\.js)"/)[1]),'utf8');
const context=vm.createContext({console,TextDecoder,URLSearchParams,location:{search:''},matchMedia:()=>({matches:false})});
vm.runInContext(source.slice(0,source.indexOf('var Cn='))+';globalThis.qa={Sn,O,C,cabinView,parseCockpitPack,parseCockpitVariant,inspectCabinMount,cabinSeatingMatrix,cabinPodFit,cabinMountRanges,cockpitVariants,activate:id=>activeCockpitVariant=id};})();',context);
const qa=context.qa,assets=path.join(root,'assets'),buf=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),base=source.match(/cockpit-[a-f0-9]{16}\.bin\.gz/)[0],raw=zlib.gunzipSync(fs.readFileSync(path.join(assets,base))),data=qa.parseCockpitPack(buf(raw)),v=new Float32Array(data['cabin.raw']),i=new Uint32Array(data['indices.raw']),counts=data['cabin.json'];
const mount=qa.inspectCabinMount(v,i);assert(mount);assert.equal(mount.shaft.size,432);assert.equal(mount.receiver.size,1376);assert.equal(mount.pod.size,4288);
const axis=new qa.C(0,Math.cos(.237),-Math.sin(.237)),pivot=new qa.C(-.518,1,-.315);
const point=(verts,id)=>new qa.C(...verts.slice(id*16,id*16+3)),normal=(verts,id)=>new qa.C(...verts.slice(id*16+3,id*16+6));
const axial=(p,center=pivot,n=axis)=>p.clone().sub(center).dot(n);
const radius=(p,center=pivot,n=axis)=>p.clone().sub(center).addScaledVector(n,-axial(p,center,n)).length();
const diff=(p,q)=>p.distanceTo(q);
const rawWheel=Array.from(new Set(i.slice(counts[0],counts[0]+counts[1])));
// Original rotating back hub: only the annular centre rear component at 23–82 mm
// along the positive steering axis. Excludes rotating spokes, rim and front cap.
const coupling=rawWheel.filter(id=>{const p=point(v,id),u=axial(p),r=radius(p);return v[id*16+11]===12&&u>.022&&u<.085&&r<=.057});
assert(coupling.length>100);
const u0=coupling.map(id=>axial(point(v,id))),rec0=Array.from(mount.receiver,id=>axial(point(v,id)));
const originalOverlap=Math.min(Math.max(...u0),Math.max(...rec0))-Math.max(Math.min(...u0),Math.min(...rec0));assert(originalOverlap>.012);
const course=JSON.parse(fs.readFileSync(path.join(assets,'course.json'))),run=new qa.Sn(course);run.reset(false);run.d=20;run.vel=18;run.t=3;run.gear=3;
let report=[];
for(const id of ['works','i20','gr','a3']){
 const desc=qa.cockpitVariants[id];let output;
 if(desc){const bytes=fs.readFileSync(path.join(assets,desc.file));assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),desc.sha256);output=qa.cabinView({...data,'cabin.variant':qa.parseCockpitVariant(buf(zlib.gunzipSync(bytes)),id)});}else{qa.activate(null);output=qa.cabinView(data)}
 const fitted=output.vertices||v,G=qa.cabinSeatingMatrix(id),p0=pivot.clone().applyMatrix4(G),a0=axis.clone().transformDirection(G);
 const oldOffset=radius(p0),recFit=Array.from(mount.receiver,k=>point(fitted,k)),recAx=recFit.map(p=>axial(p,p0,a0));
 let maxReceiverError=0,maxRearError=0,maxMatingError=0,minOverlap=Infinity,closestSeam=Infinity;
 for(const k of mount.receiver){
  const from=point(v,k),to=point(fitted,k);maxReceiverError=Math.max(maxReceiverError,diff(to,from.clone().applyMatrix4(G)));
  assert(Math.abs(radius(to,p0,a0)-radius(from))<2e-7);
  assert(Math.abs(axial(to,p0,a0)-axial(from))<2e-7);
  assert(diff(normal(fitted,k).normalize(),normal(v,k).transformDirection(G))<1e-6)
 }
 for(const k of mount.shaft){const from=point(v,k),to=point(fitted,k),u=axial(from);
  if(u<=.18)assert(diff(to,from.clone().applyMatrix4(G))<2e-7,'shaft front detached');
  if(u>=.320)maxRearError=Math.max(maxRearError,diff(to,id==="works"?from.clone().applyMatrix4(G):from));
 }
 assert(maxReceiverError<2e-7);assert(maxRearError<2e-7);
 const expectedX=p0.x,oldMin=[Infinity,Infinity,Infinity],newMin=[Infinity,Infinity,Infinity],newMax=[-Infinity,-Infinity,-Infinity];
 let moved=null;
 const staticSet=new Set(output.indices.subarray(0,output.groups[0]));
 for(const k of [...mount.shaft,...mount.receiver,...mount.pod])assert(staticSet.has(k),'mount triangle removed');
 for(const k of mount.pod){
  let p=point(fitted,k),o=point(v,k),delta=p.clone().sub(o);if(!moved)moved=delta;else assert(diff(delta,moved)<2e-7,'pod geometry split');
  for(let j=0;j<3;j++){let x=p.toArray()[j];newMin[j]=Math.min(newMin[j],x);newMax[j]=Math.max(newMax[j],x);}
  for(let j=3;j<16;j++)assert.equal(fitted[k*16+j],v[k*16+j],'live display normal, UV, tags or occlusion changed');
 }
 assert(Math.abs((newMin[0]+newMax[0])*.5-expectedX)<.004);
 assert(newMin[1]>1.10&&newMax[1]<1.25&&newMin[2]>-.36&&newMax[2]<-.22,'live display not recessed behind wheel');
 assert(output.referenceDetail.removed>1000);
 assert.deepEqual(output.groups.slice(2),counts.slice(2));
 assert(Buffer.from(output.indices.subarray(output.groups[0]+output.groups[1]).buffer, output.indices.subarray(output.groups[0]+output.groups[1]).byteOffset).equals(Buffer.from(i.subarray(counts[0]+counts[1]).buffer,i.subarray(counts[0]+counts[1]).byteOffset)),'moving glove, wiper, helmet indices changed');
 assert(output.groups.reduce((a,b)=>a+b,0)===output.indices.length);
 const nv=output.referenceDetail.vertices,start=fitted.length/16-nv;
 // All 42 live stopwatch segments reside on the static fascia, not on the
 // rotating wheel or hands. Each is a real 24-vertex six-sided box.
 const meter=new Map();
 for(let k=start;k<fitted.length/16;k++){
  const tag=fitted[k*16+11];if(tag>=60&&tag<=101){assert(staticSet.has(k));meter.set(tag,(meter.get(tag)||0)+1)}
 }
 assert.equal(meter.size,42);for(const n of meter.values())assert.equal(n,24);
 const digits=source.match(/const int mask\[10\]=int\[10\]\(([^)]+)\);/)[1].split(',').map(Number);
 const expected=['012456','25','02346','02356','1235','01356','013456','025','0123456','012356'];
 for(let j=0;j<10;j++)assert.equal(Array.from({length:7},(_,k)=>k).filter(k=>digits[j]&(1<<k)).join(''),expected[j]);
 for(const time of [0,.01,.99,1,9.999,12.34,59.99,60,72.34,99.99,599.99,3600.21,5999.99,7000]){
  run.clock=time;run.demo=false;
  for(const seat of [true,false])assert.equal(run.frame(16/9,seat).stageClock,Math.min(599999,Math.floor(time*100)));
 }
 run.demo=true;assert.equal(run.frame(16/9,false).stageClock,0);
 run.reset(false);assert.equal(run.frame(16/9,false).stageClock,0);run.d=20;run.vel=18;run.t=3;run.gear=3;

 assert(nv>1000&&nv<25000,'new dashboard mesh too large');
 for(let k=start;k<fitted.length/16;k++){
  for(let j=0;j<16;j++)assert(Number.isFinite(fitted[k*16+j]));
  assert(Math.abs(normal(fitted,k).length()-1)<1e-4);
 }
 for(const k of output.indices)assert(k>=0&&k<fitted.length/16);
 // Verify every original screen quad survives, including actual numeric
 // display digit tags; all mounting and fit paths feed the same base mesh.
 const displayTag=new Set([...mount.pod].map(k=>fitted[k*16+11]));assert(displayTag.has(6)||displayTag.has(20));
 let checks=0;
 const poses=Array.from({length:61},(_,j)=>[1.43*(j/30-1),0,0]);
 for(const ang of [-1.43,-.72,0,.72,1.43])for(const side of [-1,1])for(const press of [.5,1])poses.push([ang,side,press]);
 for(const [angle,side,press] of poses)for(const seat of [true,false]){
   run.steer=angle;run.dir=side;run.shift=Math.asin(press)*.182/Math.PI;
   const f=run.frame(2041/1332,seat),M=new qa.O().fromArray(f.parts[1]),centre=pivot.clone().applyMatrix4(M),direction=axis.clone().transformDirection(M);
   maxMatingError=Math.max(maxMatingError,diff(centre,p0),diff(direction,a0));
   assert(diff(centre,p0)<1e-10&&diff(direction,a0)<1e-10,'wheel axis rotated away from receiver');
   const ux=coupling.map(k=>axial(point(v,k).applyMatrix4(M),p0,a0));
   minOverlap=Math.min(minOverlap,Math.min(Math.max(...ux),Math.max(...recAx))-Math.max(Math.min(...ux),Math.min(...recAx)));
   assert(minOverlap>.012,'axial overlap failed');
   checks++;
 }
 report.push({car:id,oldOffsetMm:oldOffset*1000,maxReceiverErrorMm:maxReceiverError*1000,maxRearErrorMm:maxRearError*1000,maxWheelAxisErrorMm:maxMatingError*1000,minMatingOverlapMm:minOverlap*1000,poseChecks:checks});
 qa.activate(null);
}
console.log(JSON.stringify(report,null,2));console.log('PASS V57: fitted live binnacle, unchanged skinned/animated topology, bounded finite new mesh, coaxial receiver/shaft and 648 actual driver/behind/paddle pose checks.');


'use strict';
const assert=require('assert/strict'),G=require('./geography.js'),R=require('./render.js');
const w=G.create(61),q=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.floor((a.length-1)*p)];
let roadCount=0,roadSamples=0,maxStep=0,maxOldStep=0,maxSlopeError=0,straddles=[],maxOldStraddle=0;
for(const e of w.edges){
 const i=Math.floor(e.points.length/2),a=e.points[i-1],b=e.points[i],dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz);if(L<.1)continue;
 const mx=(a.x+b.x)/2,mz=(a.z+b.z)/2,nx=-dz/L,nz=dx/L;if(w.junctionAt(mx,mz,18))continue;
 for(const side of [-1,1]){const pos=d=>[mx+side*nx*(e.width/2+d),mz+side*nz*(e.width/2+d)],h=d=>R.driveHeight(w,...pos(d)),old=d=>{const [x,z]=pos(d),s=w.sample(x,z);return s.onRoad?(s.junction?.y??s.road?.y??w.terrainHeight(x,z))+.035:R.lattice(w,x,z);};
  const step=Math.abs(h(.005)-h(-.005)),oldStep=Math.abs(old(.005)-old(-.005));maxStep=Math.max(maxStep,step);maxOldStep=Math.max(maxOldStep,oldStep);
  const slopeError=Math.abs((h(.01)-h(0))/.01-(h(0)-h(-.01))/.01);maxSlopeError=Math.max(maxSlopeError,slopeError);assert(step<.00003&&slopeError<.007);
  const delta=Math.abs(h(.8)-h(-.8));straddles.push(delta);maxOldStraddle=Math.max(maxOldStraddle,Math.abs(old(.8)-old(-.8)));assert(delta<.20);roadCount++;
  for(let d=-1;d<=R.SHOULDER+1;d+=.125){assert(Math.abs(h(d+.125)-h(d))<.15);roadSamples++;}
 }
}
let junctionCount=0,junctionSamples=0,junctionMaxStep=0,junctionMaxSlopeError=0,junctionMaxOuter=0;
for(const j of w.junctions)for(let k=0;k<40;k++){const a=k*Math.PI/20,nx=Math.cos(a),nz=Math.sin(a),x=j.x+j.radius*nx,z=j.z+j.radius*nz,r=w.nearestRoad(x,z,20);if(r&&r.distance<r.width*.5+.4)continue;
 const h=d=>R.driveHeight(w,j.x+(j.radius+d)*nx,j.z+(j.radius+d)*nz);
 const step=Math.abs(h(.005)-h(-.005)),slope=Math.abs((h(.01)-h(0))/.01-(h(0)-h(-.01))/.01),outer=Math.abs(h(R.SHOULDER+.005)-h(R.SHOULDER-.005));junctionMaxStep=Math.max(junctionMaxStep,step);junctionMaxSlopeError=Math.max(junctionMaxSlopeError,slope);junctionMaxOuter=Math.max(junctionMaxOuter,outer);assert(step<.003&&slope<.01&&outer<.01);junctionCount++;
 for(let d=-1;d<=R.SHOULDER+1;d+=.25){assert(Math.abs(h(d+.25)-h(d))<.24);junctionSamples++;}
}
assert(roadCount>1000&&junctionCount>5000);
console.log(JSON.stringify({roadCount,roadSamples,maxStep,maxOldStep,maxSlopeError,wheelStraddleP95:q(straddles,.95),wheelStraddleMax:Math.max(...straddles),maxOldStraddle,junctionCount,junctionSamples,junctionMaxStep,junctionMaxSlopeError,junctionMaxOuter},null,2));

const assert=require('node:assert/strict'),crypto=require('node:crypto'),G=require('./geography'),w=G.create(61);
assert.equal(w.lakes.length,12);
const roadFingerprint=crypto.createHash('sha256').update(JSON.stringify(w.edges.map(e=>[e.id,e.a,e.b,e.surface,e.width,e.points]))).digest('hex');
assert.equal(roadFingerprint,'adaa4d79d2494ac5895b065ba0a7c63470f572119b4280b7f08ed7798ccf849b','V62 road geometry changed');
let vertices=0,maxTurn=0,maxChord=0,minShoreWidth=Infinity,maxShoreWidth=0,waterPlaneError=0,minDryHeight=Infinity,maxBeachSlope=0,maxBankSlope=0,contactSamples=0,minRoadClearance=Infinity,depthMin=Infinity,depthMax=0;
for(let l of w.lakes){assert.ok(l.area>140000&&l.area<1800000&&l.shoreline.length>=256);assert.ok(l.maxDepth>10&&l.maxDepth<32);depthMin=Math.min(depthMin,l.maxDepth);depthMax=Math.max(depthMax,l.maxDepth);
  const p=l.shoreline;for(let i=0;i<p.length;i++){let a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length],u=[b.x-a.x,b.z-a.z],v=[c.x-b.x,c.z-b.z],ll=Math.hypot(...u),rr=Math.hypot(...v),ang=Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/(ll*rr))))*180/Math.PI;
   maxTurn=Math.max(maxTurn,ang);maxChord=Math.max(maxChord,ll);minShoreWidth=Math.min(minShoreWidth,b.shoreWidth);maxShoreWidth=Math.max(maxShoreWidth,b.shoreWidth);vertices++;
   if(i%4)continue;let exact=w.lakeBoundary(l,i/p.length),edge=w.lakeAt(exact.x,exact.z);
   assert.ok(Math.hypot(exact.x-b.x,exact.z-b.z)<1e-7);assert.ok(Math.abs(edge.signedDistance)<1e-7);waterPlaneError=Math.max(waterPlaneError,Math.abs(w.terrainHeight(exact.x,exact.z)-l.level));
   for(const d of [.1,1,3,7,15,24,29]){let x=b.x+b.nx*d,z=b.z+b.nz*d,h=w.terrainHeight(x,z),m=w.lakeAt(x,z);
    if(m.water)continue;minDryHeight=Math.min(minDryHeight,h-l.level);const g=Math.abs(w.terrainHeight(x+b.nx,z+b.nz)-h);if(d<8)maxBeachSlope=Math.max(maxBeachSlope,g);else maxBankSlope=Math.max(maxBankSlope,g);contactSamples++;
   }
   // Inward sample near the same shoreline must be categorically water and shallow
   // physical contact must remain continuous even as optical bathymetry grows.
   let x=b.x-b.nx*.75,z=b.z-b.nz*.75,m=w.lakeAt(x,z);assert.ok(m.water&&m.signedDistance<0);assert.ok(m.depth>0);let y=w.terrainHeight(x,z);assert.ok(y<=l.level+1e-7&&y>=l.level-.280001);
  }
  const center=w.lakeAt(l.x,l.z);assert.ok(center.water&&center.depth>10);
}
for(let e of w.edges)for(let p of e.points){let m=w.lakeAt(p.x,p.z);assert.ok(!m.water);minRoadClearance=Math.min(minRoadClearance,m.signedDistance-e.width*.5)}
assert.ok(maxTurn<7.5&&maxChord<5.1);assert.ok(minShoreWidth>4.5&&maxShoreWidth>25);assert.ok(waterPlaneError<1e-6&&minDryHeight>=-1e-6);assert.ok(maxBeachSlope<.65&&maxBankSlope<1.2);assert.ok(minRoadClearance>40);
console.log(JSON.stringify({lakes:w.lakes.length,roadFingerprint,vertices,maxTurn,maxChord,minShoreWidth,maxShoreWidth,waterPlaneError,minDryHeight,maxBeachSlope,maxBankSlope,contactSamples,minRoadClearance,opticalDepthRange:[depthMin,depthMax]},null,2))

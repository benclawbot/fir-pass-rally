const assert=require('node:assert/strict'),w=require('./geography').create(61);
let checks=0,mixedNodes=0,maxJunctionJump=0,maxShoulderJump=0,shoulders=0;
function valid(s){let sum=Object.values(s.weights).reduce((a,b)=>a+b,0);assert.ok(Math.abs(sum-1)<1e-8);for(let v of Object.values(s.weights))assert.ok(v>=0&&v<=1);const g=Object.entries(s.weights).reduce((a,[k,v])=>a+v*w.surfaceInfo[k].grip,0);assert.ok(Math.abs(g-s.grip)<1e-8);checks++}
function edgePoint(e,d){let p=e.points;for(let i=1;i<p.length;i++)if(p[i].distance>=d){let a=p[i-1],b=p[i],t=(d-a.distance)/(b.distance-a.distance);return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,dx:b.x-a.x,dz:b.z-a.z}}return p.at(-1)}
for(let node of w.nodes){let links=[...new Set(node.links)],edges=links.map(i=>w.edges[i]),surfaces=new Set(edges.map(e=>e.surface));if(surfaces.size<2)continue;mixedNodes++;let first=null;
 for(let e of edges){let atStart=e.a===node.id,dist=atStart?0:e.length,m=w.roadTransition(e,dist);valid(m);if(first)assert.ok(Math.abs(m.grip-first.grip)<1e-8);else first=m;
  let last=m.grip;for(let d=.25;d<=Math.min(e.length,30);d+=.25){m=w.roadTransition(e,atStart?d:e.length-d);valid(m);maxJunctionJump=Math.max(maxJunctionJump,Math.abs(m.grip-last));last=m.grip}
 }
 const a=w.surfaceBlend(node.x,node.z);valid(a);assert.ok(Math.abs(a.grip-first.grip)<1e-7,'node physical material agrees with geometry');
}
for(let e of w.edges){let mid=w.roadTransition(e,e.length*.5);valid(mid);assert.equal(mid.primary,e.surface);assert.ok(Math.abs(mid.grip-w.surfaceInfo[e.surface].grip)<1e-8);
 let p=edgePoint(e,e.length*.5),l=Math.hypot(p.dx,p.dz);if(!l)continue;let prev=null,r0=e.width*.5-.75;for(let q=r0;q<=r0+1.5;q+=.05){let x=p.x+p.dz/l*q,z=p.z-p.dx/l*q,r=w.nearestRoad(x,z,30);if(!r||r.edgeId!==e.id||w.junctionAt(x,z,.75)||w.lakeAt(x,z).water){prev=null;continue}let m=w.surfaceBlend(x,z,r);valid(m);let full=w.sample(x,z);assert.ok(Math.abs(full.grip-m.grip)<1e-8);if(prev){maxShoulderJump=Math.max(maxShoulderJump,Math.abs(m.grip-prev.grip));shoulders++}prev=m;
 }
}
assert.ok(mixedNodes>50&&shoulders>1000);assert.ok(maxJunctionJump<.03&&maxShoulderJump<.10);console.log(JSON.stringify({weightsAndGripChecks:checks,mixedNodes,shoulderContinuitySamples:shoulders,maxJunctionGripDeltaPerQuarterMetre:maxJunctionJump,maxShoulderGripDeltaPerFiveCm:maxShoulderJump},null,2))

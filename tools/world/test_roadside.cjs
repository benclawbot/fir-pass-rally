'use strict';const assert=require('node:assert/strict'),G=require('./geography.js'),R=require('./render.js'),S=require('./roadside.js');const w=G.create(61);let total=0,rail=0,poles=0,Q=0;
for(const reg of w.regions){let p=w.nearestRoad(reg.x,reg.z),X=Math.floor(p.x/256),Z=Math.floor(p.z/256);for(let i=X-1;i<=X+1;i++)for(let j=Z-1;j<=Z+1;j++){
 const f=S.candidates(w,i,j);assert.deepEqual(f,S.candidates(w,i,j));
 for(const o of f){total++;const n=w.nearestRoad(o.x,o.z,30);assert(n&&n.distance>n.width*.5+.75);assert(!w.lakeAt(o.x,o.z).water);if(o.kind==='guardrail'){rail++;assert(o.bounds[1][0]>.3);assert(S.colliders(w,o.x,o.z,1).includes(o))}else{poles++;assert(o.kind==='utility'&&o.r===.16)}}
 const d=S.geometry(w,i,j,(w,x,z)=>R.lattice(w,x,z));assert(d.length%52===0&&d.every(Number.isFinite));Q+=d.length/52;
 for(let k=0;k<d.length;k+=13)assert(Math.abs(Math.hypot(...d.slice(k+3,k+6))-1)<1e-5);
}}
assert(rail>20&&poles>0);console.log('PASS',total,'roadside infrastructure records:',rail,'solid rail segments,',poles,'utility poles;',Q,'renderable quads.');

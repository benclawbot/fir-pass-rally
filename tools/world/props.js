/* Deterministic low-cost environmental storytelling from original geometry.
   Legal road clearance uses actual bounds, not a center-point guess. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;root.WorldProps=api;})(globalThis,()=>{
'use strict';
const TILE=256,TAU=Math.PI*2;
const hash=(x,z,s=0)=>{let h=Math.imul(x|0,1597334677)^Math.imul(z|0,3812015801)^Math.imul(s|0,974711);h=Math.imul(h^(h>>>16),2246822519);return((h^(h>>>13))>>>0)/4294967296;};
const keys=['prop_bus_shelter','prop_direction_sign','prop_stone_wall','prop_culvert','prop_bench','prop_market_kiosk','prop_farm_shed','prop_produce_crates','prop_mailbox'];
function candidates(world,ix,iz,assets,occupied,allHouses,height){
 const out=[],x0=ix*TILE,z0=iz*TILE,owned=(x,z)=>x>=x0&&x<x0+TILE&&z>=z0&&z<z0+TILE;
 const nearObjects=[...occupied,...allHouses.filter(p=>Math.abs(p.x-x0-TILE/2)<TILE/2+25&&Math.abs(p.z-z0-TILE/2)<TILE/2+25)];
 function place(asset,x,z,heading,scale,solid){
  const model=assets[asset];if(!model||!owned(x,z)||world.lakeAt(x,z).water||world.junctionAt?.(x,z,.75))return false;
  const b=model.bounds,rad=Math.max(Math.abs(b[0][0]),Math.abs(b[1][0]),Math.abs(b[0][1]),Math.abs(b[1][1]))*scale,cos=Math.cos(heading),sin=Math.sin(heading);
  const r=Math.hypot(Math.max(Math.abs(b[0][0]),Math.abs(b[1][0])),Math.max(Math.abs(b[0][1]),Math.abs(b[1][1])))*scale;
  // All four model footprint corners AND midway points clear current road
  // lanes/aprons; scenery never hangs into the car or traffic envelope.
  for(const [a,b0] of [[b[0][0],b[0][1]],[b[1][0],b[0][1]],[b[1][0],b[1][1]],[b[0][0],b[1][1]],[0,b[0][1]],[0,b[1][1]],[b[0][0],0],[b[1][0],0],[0,0]]){
   const qx=x+(a*cos-b0*sin)*scale,qz=z+(a*sin+b0*cos)*scale,n=world.nearestRoad(qx,qz,55);
   if(world.lakeAt(qx,qz).water||world.junctionAt?.(qx,qz,.6)||n&&n.distance<n.width*.5+1.15)return false;
  }
  if(nearObjects.some(o=>Math.hypot(o.x-x,o.z-z)<r+Math.min(o.r||.5,o.kind==='house'?5:2)+.95))return false;
  if(out.some(o=>Math.hypot(o.x-x,o.z-z)<r+o.r+.7))return false;
  if(globalThis.WorldRoadside?.colliders(world,x,z,r+1.0).some(o=>Math.hypot(o.x-x,o.z-z)<r+o.r+.8))return false;
  const y=height(world,x,z),grade=Math.max(Math.abs(height(world,x+rad,z)-y),Math.abs(height(world,x-rad,z)-y),Math.abs(height(world,x,z+rad)-y),Math.abs(height(world,x,z-rad)-y));
  if(grade>Math.max(.42,rad*.27))return false;
  out.push({asset,x,z,y,kind:solid?'prop-solid':'plant',bounds:b,heading,scale,r,tint:.92+.14*hash(x,z,70)});
  return true;
 }
 // Original settlement locations anchor roadside street life. Each unique
 // site gets a shelter, directional sign, kiosk, farm shed or bench according
 // to the geographic context, arranged near real road centerlines.
 for(const town of world.settlements){
  if(Math.abs(town.x-x0-TILE/2)>950||Math.abs(town.z-z0-TILE/2)>950)continue;
  const near=world.querySegments(town.x-430,town.z-430,town.x+430,town.z+430).filter(s=>s.edge.major&&['tarmac','wet'].includes(s.edge.surface));
  if(!near.length)continue;
  const candidates=near.map(s=>{let x=(s.a.x+s.b.x)/2,z=(s.a.z+s.b.z)/2;return {s,x,z,d:Math.hypot(town.x-x,town.z-z)}}).filter(s=>s.d<380).sort((a,b)=>a.d-b.d);
  if(!candidates.length)continue;
  const selected=[keys[0],keys[4],keys[5],keys[6],keys[7],keys[8]];
  for(let j=0;j<selected.length;j++){
   const asset=selected[j];if(!assets[asset])continue;
   // Candidate ordering is identical in each tile; locality checked only at
   // placement, keeping near/far rendering independent of traversal order.
   const at=Math.min(candidates.length-1,Math.floor(candidates.length*(.12+.13*j))),q=candidates[at],dx=q.s.dx/Math.sqrt(q.s.len2),dz=q.s.dz/Math.sqrt(q.s.len2),side=(j%2)?-1:1,heading=Math.atan2(-side*dx,side*dz);
   const b=assets[asset].bounds,r=Math.max(Math.abs(b[0][0]),Math.abs(b[1][0]),1);
   for(let k=0;k<3;k++){const off=q.s.edge.width*.5+4.1+r*.7+(j===3?8:0)+k*3.1,x=q.x-side*dz*off+dx*(k*6.5),z=q.z+side*dx*off+dz*(k*6.5);
    if(place(asset,x,z,heading,1,asset!==keys[7]&&asset!==keys[8]))break;
   }
  }
 }
 // Quiet rural routes: signs, small drains and short weathered wall sections
 // at deterministic ~120m anchors. Avoid filling every road with repeats.
 for(const seg of world.querySegments(x0-25,z0-25,x0+TILE+25,z0+TILE+25)){
  const e=seg.edge,a=seg.a,b=seg.b,L=Math.sqrt(seg.len2);if(!e.major||L<.1)continue;
  const phase=hash(e.id,76,11)*210;
  for(let k=Math.ceil((a.distance-phase)/210);phase+k*210<b.distance-1e-7;k++){
   const t=(phase+k*210-a.distance)/Math.max(.001,b.distance-a.distance),cx=a.x+seg.dx*t,cz=a.z+seg.dz*t,dx=seg.dx/L,dz=seg.dz/L,side=hash(e.id,k,34)<.5?-1:1;
   const u=hash(e.id,k,90),bio=world.biomeAt(cx,cz);if(bio==='snow'&&u<.5)continue;
   const asset=u<.27?keys[1]:u<.47?keys[3]:keys[2];if(!assets[asset]||u>.78)continue;
   const offset=e.width*.5+(asset===keys[2]?3.7:asset===keys[3]?2.95:2.55);
   const x=cx-side*dz*offset,z=cz+side*dx*offset,heading=Math.atan2(-side*dx,side*dz);
   place(asset,x,z,heading,1,asset===keys[2]);
  }
 }
 return out;
}
function accessGeometry(world,ix,iz,houses,height){
 const out=[],x0=ix*TILE,z0=iz*TILE,owned=(x,z)=>x>=x0&&x<x0+TILE&&z>=z0&&z<z0+TILE;
 const mix=(a,b,t)=>a+(b-a)*t;
 function strip(a,b,width,col){
  const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.15)return;const nx=-dz/L,nz=dx/L,count=Math.ceil(L/1.75);
  const pt=(t,w)=>{const x=mix(a[0],b[0],t)+nx*w,z=mix(a[1],b[1],t)+nz*w;return[x,z,height(world,x,z)+.040]};
  for(let i=0;i<count;i++)for(const [l,r,tint] of [[-width*.5,-width*.35,.75],[-width*.35,width*.35,1],[width*.35,width*.5,.75]]){
   const v=[pt(i/count,l),pt((i+1)/count,l),pt((i+1)/count,r),pt(i/count,r)],u=v[1].map((x,j)=>x-v[0][j]),w=v[2].map((x,j)=>x-v[0][j]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],nl=Math.hypot(...n)||1,normal=n.map(x=>x/nl*(n[2]<0?-1:1));for(let j=0;j<4;j++)out.push(...v[j],...normal,v[j][0]*.33,v[j][1]*.33,...col.map(c=>c*tint),21,0);
  }
 }
 for(const h of houses){
  if(!h.frontage)continue;const r=world.nearestRoad(h.x,h.z,55);if(!r)continue;
  const dx=h.x-r.x,dz=h.z-r.z,L=Math.hypot(dx,dz);if(L<r.width*.5+7||L>40)continue;
  const ux=dx/L,uz=dz/L,a=[r.x+ux*(r.width*.5+1.18),r.z+uz*(r.width*.5+1.18)],b=[h.x-ux*4.7*h.scale,h.z-uz*4.7*h.scale],mx=(a[0]+b[0])*.5,mz=(a[1]+b[1])*.5;
  if(!owned(mx,mz)||world.junctionAt?.(...a,2)||world.lakeAt(...a).water||world.lakeAt(...b).water)continue;
  if(Math.abs(height(world,...a)-height(world,...b))>Math.hypot(a[0]-b[0],a[1]-b[1])*.24)continue;
  if(globalThis.WorldRoadside?.colliders(world,a[0],a[1],2).some(o=>o.kind==='guardrail'))continue;
  strip(a,b,2.2,[.56,.54,.49]);
 }
 return out;
}
return{keys,candidates,accessGeometry};
});

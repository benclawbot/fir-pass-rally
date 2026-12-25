/* Deterministic shoreline dressing, optional for worlds with continuous shoreline polygon API.
   Asset geometry in FIRASSET 12-float layout; renderer owns actual instance expansion. */
var WorldShoreAssets=(()=>{
 'use strict';
 const TILE=256,TAU=Math.PI*2,CACHE=new WeakMap();
 const KEYS=Object.freeze({
  pebbles:'prop_shore_pebble_patch',cobbles:'prop_shore_cobbles',boulder:'prop_shore_boulder',sandstone:'prop_shore_sandstone',
  reeds:'prop_shore_reeds',dry:'prop_shore_dry_grass',wood:'prop_shore_driftwood',bank:'prop_shore_rock_bank'
 });
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const tk=(x,z)=>x+','+z;
 function stringHash(s){let h=2166136261>>>0;for(const c of String(s)){h=Math.imul(h^c.charCodeAt(0),16777619)>>>0}return h}
 function hash(seed,k,salt){let h=(seed^Math.imul(k+1,0x9e3779b1)^Math.imul(salt+1,0x85ebca77))>>>0;h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);return ((h^(h>>>16))>>>0)/4294967296}
 function arc(lake){
  const a=lake.shoreline;if(!Array.isArray(a)||a.length<3)return null;
  const spans=[],n=a.length;let total=0;
  for(let i=0;i<n;i++){const p=a[i],q=a[(i+1)%n],dx=q.x-p.x,dz=q.z-p.z,len=Math.hypot(dx,dz);if(len>1e-6){spans.push({p,q,len,start:total,dx,dz});total+=len}}
  return {total,spans};
 }
 function pointAt(path,s){
  s=((s%path.total)+path.total)%path.total;
  let hi=path.spans.length-1,lo=0;
  while(lo<hi){let m=(lo+hi)>>1;if(path.spans[m].start+path.spans[m].len<=s)lo=m+1;else hi=m}
  const e=path.spans[lo],f=clamp((s-e.start)/e.len,0,1),a=e.p,b=e.q;
  let nx=(Number(a.nx)||0)*(1-f)+(Number(b.nx)||0)*f,nz=(Number(a.nz)||0)*(1-f)+(Number(b.nz)||0)*f;
  if(Math.hypot(nx,nz)<1e-5){nx=e.dz/e.len;nz=-e.dx/e.len}const n=Math.hypot(nx,nz);
  return {x:a.x+e.dx*f,z:a.z+e.dz*f,nx:nx/n,nz:nz/n,shoreWidth:clamp((a.shoreWidth??8)*(1-f)+(b.shoreWidth??8)*f,1,95),bankWidth:clamp((a.bankWidth??12)*(1-f)+(b.bankWidth??12)*f,1,130),shoreType:f<.5?a.shoreType:b.shoreType};
 }
 function atlas(world){
  if(CACHE.has(world))return CACHE.get(world);
  const tiles=new Map;
  for(const l of world.lakes||[]){
   const p=arc(l);if(!p||p.total<8)continue;
   const seed=(stringHash(l.id??l.name)^Number(world.seed||0))>>>0;
   // Equal arc spacing with deterministic jitter and low-frequency habitat patches.
   // Not a regular ring around the lake: clustered, sparse and intentionally bare reaches.
   const count=Math.max(4,Math.ceil(p.total/5.7)),step=p.total/count;
   const phase=TAU*hash(seed,1,33),phase2=TAU*hash(seed,2,34);
   for(let k=0;k<count;k++){
    const s=(k+.5+(hash(seed,k,1)-.5)*.42)*step,b=pointAt(p,s);
    const previous=pointAt(p,s-9),next=pointAt(p,s+9);
    const concavity=clamp(-(previous.nx*next.nz-previous.nz*next.nx)*2,-1,1);
    const habitat=.53+.25*Math.sin(s/57+phase)+.20*Math.sin(s/143+phase2)+.10*concavity;
    const density=clamp((.14+1.04*clamp(habitat,0,1)**1.3)*(b.shoreType==='sand'?.72:b.shoreType==='rock'?1.12:1),.08,.97);
    if(hash(seed,k,2)>density)continue;
    // First anchor near landward water edge; second anchor only at wider natural banks.
    const off=1.15+hash(seed,k,3)*Math.min(5.3,Math.max(.5,b.shoreWidth*.53));
    const candidates=[{off,zone:'edge'}];
    if(b.shoreWidth+b.bankWidth>14&&hash(seed,k,4)<.29*clamp(habitat+.20,0,1)){
     candidates.push({off:off+4.9+hash(seed,k,5)*Math.min(8,Math.max(1,b.shoreWidth)),zone:'bank'});
    }
    for(let j=0;j<candidates.length;j++){
     const c=candidates[j],x=b.x+b.nx*c.off,z=b.z+b.nz*c.off,ix=Math.floor(x/TILE),iz=Math.floor(z/TILE),key=tk(ix,iz);
     if(world.bounds&&(x<world.bounds.minX||x>world.bounds.maxX||z<world.bounds.minZ||z>world.bounds.maxZ))continue;
     const rec={x,z,seed,k:k*2+j,zone:c.zone,off:c.off,habitat,concavity,shoreWidth:b.shoreWidth,shoreType:b.shoreType,lakeId:l.id??l.name,lakeLevel:l.level,nx:b.nx,nz:b.nz,priority:hash(seed,k*2+j,10)};
     if(!tiles.has(key))tiles.set(key,[]);tiles.get(key).push(rec);
    }
   }
  }
  for(const a of tiles.values())a.sort((a,b)=>a.priority-b.priority||a.k-b.k||String(a.lakeId).localeCompare(String(b.lakeId)));
  CACHE.set(world,tiles);return tiles;
 }
 function pick(o,bio){
  const u=hash(o.seed,o.k,17),t=hash(o.seed,o.k,18);
  const cold=bio==='snow'||bio==='alpine',dry=bio==='desert'||bio==='canyon';
  if(o.shoreType==='rock'&&u<.44)return dry?KEYS.sandstone:o.zone==='bank'?KEYS.bank:KEYS.boulder;
  // Arid and snowy margins do not acquire lush reed beds. Meadows/forest
  // get quiet-bay clumps only where shore width and local patch support them.
  if(dry){
   if(o.zone==='bank')return u<.55?KEYS.sandstone:u<.75?KEYS.dry:KEYS.bank;
   return u<.34?KEYS.pebbles:u<.58?KEYS.cobbles:u<.80?KEYS.sandstone:KEYS.dry;
  }
  if(cold){
   if(o.zone==='bank')return u<.55?KEYS.boulder:u<.80?KEYS.bank:KEYS.dry;
   return u<.50?KEYS.pebbles:u<.74?KEYS.cobbles:u<.92?KEYS.boulder:KEYS.dry;
  }
  if(o.zone==='bank')return u<.27?KEYS.boulder:u<.48?KEYS.bank:u<.70?KEYS.wood:u<.84?KEYS.cobbles:KEYS.dry;
  if(o.habitat>(o.shoreType==='sand'?.62:.44)&&o.concavity>-.45&&o.shoreWidth>2.2&&o.off<6&&u<.52)return KEYS.reeds;
  return t<.46?KEYS.pebbles:t<.74?KEYS.cobbles:t<.90?KEYS.wood:KEYS.boulder;
 }
 function footprint(asset,heading,scale,x,z){
  const b=asset.bounds,lo=b[0],hi=b[1],c=Math.cos(heading),s=Math.sin(heading);
  const r=Math.max(...[lo[0],hi[0]].flatMap(a=>[lo[1],hi[1]].map(b=>Math.hypot(a,b))))*scale;
  // A point at the centre plus four exact rotated AABB corners; slightly
  // conservative on irregular outlines, preventing props crossing the shoreline.
  return {r,points:[[x,z],...([lo[0],hi[0]].flatMap(a=>[lo[1],hi[1]].map(b=>[x+(a*c-b*s)*scale,z+(a*s+b*c)*scale])))]};
 }
 function features(world,ix,iz,opts={}){
  if(!world?.lakeAt||!world.terrainHeight||!world.biomeAt||!opts.assets)return [];
  const a=atlas(world).get(tk(ix,iz))||[],out=[],small=!!opts.small;
  const cap=small?20:64,budget=small?6200:18000;
  let quads=0;
  for(const o of a){
   if(out.length>=cap||quads>=budget)break;
   const biome=world.biomeAt(o.x,o.z),key=pick(o,biome),asset=opts.assets[key];
   if(!asset||!asset.bounds)continue;
   const scale=(key===KEYS.reeds?.68:key===KEYS.wood?.65:.66)+hash(o.seed,o.k,19)*(key===KEYS.sandstone?.72:.67);
   // Logs roughly parallel to shore, clustered pebbles/random rocks variable.
   const heading=key===KEYS.wood?Math.atan2(o.nx,-o.nz)+(hash(o.seed,o.k,20)-.5)*1.2:TAU*hash(o.seed,o.k,20);
   const fp=footprint(asset,heading,scale,o.x,o.z),road=world.nearestRoad?.(o.x,o.z,28+fp.r);
   if(road&&road.distance<road.width*.5+4+fp.r||world.junctionAt?.(o.x,o.z,fp.r+4))continue;
   let ok=true,heights=[],level=Number(o.lakeLevel);
   for(const [x,z] of fp.points){
    const l=world.lakeAt(x,z);
    if(!l||l.water||Number(l.signedDistance)<.10||l.lake&&(l.lake.id??l.lake.name)!==o.lakeId){ok=false;break}
    const y=typeof opts.contactHeight==='function'?opts.contactHeight(world,x,z):world.terrainHeight(x,z);heights.push(y);
    if(!Number.isFinite(y)){ok=false;break}if(!Number.isFinite(level))level=Number(l.waterLevel??l.lake?.level);
   }
   if(!ok||heights.length<5)continue;
   const low=Math.min(...heights),high=Math.max(...heights),at=heights[0];
   if(Number.isFinite(level)&&low<level-.025||high-low>Math.max(.35,fp.r*.65))continue;
   if(key===KEYS.reeds&&Number.isFinite(level)&&at-level>1.65)continue;
   if(out.some(p=>Math.hypot(p.x-o.x,p.z-o.z)<(p.r+fp.r)*.93))continue;
   // Sink the lower mesh portion a little so rocks do not hover. Reeds
   // stay anchored just beneath local terrain while foliage remains fully above water.
   const y=at-Math.min(.065,Math.max(0,at-low)*.36),tint=.84+hash(o.seed,o.k,21)*.26;
   if(quads+asset.quads>budget)break; // small LOD strictly prefix of full detail
   const rec={key,x:o.x,z:o.z,y,heading,scale,tint,r:fp.r,kind:'shore',biome,lakeId:o.lakeId};
   out.push(rec);quads+=asset.quads;
  }
  return out;
 }
 return Object.freeze({KEYS,TILE,features});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=WorldShoreAssets;

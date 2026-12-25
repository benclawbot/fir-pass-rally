/* Deterministic regional architecture palette using the existing original
 * house asset library. All plot positions, terrain and road layout retain V64.
 * If a family model is missing or its rotated footprint is unsafe, retain
 * the legacy choice. WRC already has stage-specific authored houses.
 */
const regionalHouseAssetMemo=new WeakMap;
function regionalHouseAsset(o,assets,world){
 if(!world||!assets||!Object.keys(assets).length)return regionalHouseAssetRaw(o,assets,world);
 let record=regionalHouseAssetMemo.get(world);
 if(!record||record.assets!==assets){record={assets,variants:new Map};regionalHouseAssetMemo.set(world,record);}
 const k=o.settlementId+":"+o.x+":"+o.z;if(record.variants.has(k))return record.variants.get(k);
 const result=regionalHouseAssetRaw(o,assets,world);record.variants.set(k,result);return result;
}
function regionalHouseAssetRaw(o,assets,world){
 const names=Object.keys(assets||{}),arid=o.biome==='desert'||o.biome==='canyon';
 const legacy=names.filter(n=>arid?/^desert_(adobe|stepped|oasis|roadside|canyon|terracotta)/.test(n):!n.startsWith('desert_')&&!n.startsWith('prop_'));
 const fallback=legacy[o.variant%Math.max(1,legacy.length)];
 const settlement=world?.settlements?.find(s=>s.id===o.settlementId),theme=settlement?.biome||o.biome;
 const cold=o.biome==='snow'||theme==='snow',mountain=o.biome==='alpine'||theme==='alpine';
 const catalogue={
  snow:['sweden_red_stuga','alpine_chalet','sweden_red_stuga','finland_yellow_farm','welsh_stone_cottage','finland_falu_barn'],
  alpine:['alpine_chalet','german_half_timber','welsh_stone_cottage','alpine_chalet','finland_falu_barn'],
  forest:['finland_yellow_farm','sweden_red_stuga','finland_falu_barn','german_half_timber','welsh_stone_cottage','alpine_chalet'],
  meadow:['german_half_timber','welsh_stone_cottage','alpine_chalet','portugal_minho_farm','german_half_timber','finland_falu_barn'],
  desert:['desert_adobe_courtyard','desert_oasis_riad','desert_terracotta_villa','desert_stepped_pueblo','desert_roadside_service'],
  canyon:['desert_canyon_homestead','desert_terracotta_villa','desert_stepped_pueblo','desert_adobe_courtyard','desert_roadside_service','desert_oasis_riad'],
  transition:['sardinia_stazzo','portugal_minho_farm','desert_canyon_homestead','desert_terracotta_villa','desert_adobe_courtyard']
 };
 let key=cold?'snow':mountain?'alpine':arid?(o.biome==='canyon'?'canyon':'desert'):theme==='desert'||theme==='canyon'?'transition':theme==='meadow'?'meadow':'forest';
 const family=catalogue[key].filter(n=>assets[n]?.bounds);
 if(!family.length)return fallback;
 function clear(id){
  if(!world||!assets[id]?.bounds)return false;const b=assets[id].bounds,s=o.scale,c=Math.cos(o.heading),r=Math.sin(o.heading);
  for(const [a,d] of [[b[0][0],b[0][1]],[b[0][0],b[1][1]],[b[1][0],b[0][1]],[b[1][0],b[1][1]],[0,b[0][1]],[0,b[1][1]],[b[0][0],0],[b[1][0],0],[0,0]]){
   const x=o.x+s*(a*c-d*r),z=o.z+s*(a*r+d*c),road=world.nearestRoad(x,z,60);
   if(world.lakeAt(x,z)?.water||world.junctionAt?.(x,z,1)||road&&road.distance<road.width*.5+3.65)return false;
  }
  // Check corner relief; foundations are designed to handle moderate grade.
  const lo=b[0],hi=b[1],z=[world.terrainHeight(o.x+s*(lo[0]*c-lo[1]*r),o.z+s*(lo[0]*r+lo[1]*c)),world.terrainHeight(o.x+s*(hi[0]*c-hi[1]*r),o.z+s*(hi[0]*r+hi[1]*c)),world.terrainHeight(o.x+s*(lo[0]*c-hi[1]*r),o.z+s*(lo[0]*r+hi[1]*c)),world.terrainHeight(o.x+s*(hi[0]*c-lo[1]*r),o.z+s*(hi[0]*r+lo[1]*c))];
  return Math.max(...z)-Math.min(...z)<3.5;
 }
 const i=Math.floor(hash(o.x*10,o.z*10,619)*family.length);
 for(let j=0;j<family.length;j++){const id=family[(i+j)%family.length];if(clear(id))return id;}
 // On a steep V64 plot where no candidate passes the stricter slope
 // screen, a smaller same-region house inside the legacy footprint cannot
 // worsen the existing road/water clearance. Prefer that over an
 // architecturally mismatched fallback.
 const oldBox=assets[fallback]?.bounds;
 if(oldBox)for(let j=0;j<family.length;j++){const id=family[(i+j)%family.length],box=assets[id].bounds;if(box[0][0]>=oldBox[0][0]&&box[0][1]>=oldBox[0][1]&&box[1][0]<=oldBox[1][0]&&box[1][1]<=oldBox[1][1])return id;}
 return fallback;
}

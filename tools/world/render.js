/* Rally World renderer. Coherent deterministic geometry streamed in geographic
   cells, independent of frame history. The map, vehicle and road mesh share a
   heightfield and road graph. GPU buffers have a strict residency budget. */
(function(root,factory){const api=factory();if(typeof module!=="undefined"&&module.exports)module.exports=api;root.WorldRender=api;})(globalThis,()=>{
"use strict";
const TILE=256,STEP=8,COARSE=32,FAR=64,SHOULDER=3.6,TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
const hash=(x,z,s=0)=>{let i=Math.imul(x|0,1597334677)^Math.imul(z|0,3812015801)^Math.imul(s|0,974711);i=Math.imul(i^(i>>>16),2246822519);return ((i^(i>>>13))>>>0)/4294967296;};
const palette={snow:[.83,.87,.91],alpine:[.46,.47,.42],forest:[.28,.36,.20],meadow:[.43,.50,.25],desert:[.65,.45,.27],canyon:[.60,.30,.16],farmland:[.48,.52,.26]};
const roadColours={tarmac:[.26,.28,.30],wet:[.22,.24,.25],gravel:[.55,.46,.34],dirt:[.59,.38,.22],sand:[.69,.49,.30],snow:[.69,.74,.78],ice:[.45,.58,.65]};
const roadTag={tarmac:50,wet:51,gravel:52,dirt:53,sand:54,snow:55,ice:56};
const caches=new WeakMap, assetsByWorld=new WeakMap, featureCaches=new WeakMap,heightCaches=new WeakMap,junctionPlanes=new WeakMap;
function tileKey(x,z){return x+":"+z;}
function noise2(x,z,size,seed){const u=x/size,v=z/size,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,t=a*a*(3-2*a),q=b*b*(3-2*b);return lerp(lerp(hash(i,j,seed),hash(i+1,j,seed),t),lerp(hash(i,j+1,seed),hash(i+1,j+1,seed),t),q);}
function uncachedLandHeight(world,x,z){
 const raw=world.rawHeight(x,z),rh=world.roadHeight(x,z),reach=80+Math.min(1250,Math.abs(raw-rh)*3.8),r=world.nearestRoad(x,z,reach+6),base=world.terrainHeight(x,z,r,raw),junction=world.junctionAt?.(x,z,40);
 let bed=base;
 function cut(y,d,margin=9){const t=clamp((d-3)/margin,0,1);bed=Math.min(bed,lerp(Math.min(base,y-.38),base,t*t*(3-2*t)));}
 if(r)cut(r.y,r.distance-r.width*.5,7.5);
 if(junction){
  const jd=Math.hypot(x-junction.x,z-junction.z);cut(apronHeight(world,junction,x,z),jd-junction.radius,12);
  // Use a union of every nearby ribbon's bed, not merely whichever
  // centerline happens to be closest. At wide/narrow T/X junctions the
  // nearest narrow road can leave a grass triangle inside a wide arm.
  for(const seg of world.querySegments(x-30,z-30,x+30,z+30)){
   const a=seg.a,b=seg.b,dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz;if(l2<1e-6)continue;const t=clamp(((x-a.x)*dx+(z-a.z)*dz)/l2,0,1),px=a.x+t*dx,pz=a.z+t*dz,d=Math.hypot(x-px,z-pz)-seg.edge.width*.5;
   if(d<16)cut(lerp(a.y,b.y,t),d,10);
  }
 }
 return bed;
}
// Height is immutable for a geographically seeded world. Many adjacent
// road vertices, fine/coarse cells and verge blades reuse the same lattice
// vertices; cache those exact integer samples, bounded to 120k entries.
function landHeight(world,x,z){if(x%STEP||z%STEP)return uncachedLandHeight(world,x,z);let c=heightCaches.get(world);if(!c){c=new Map;heightCaches.set(world,c);}const key=(x/STEP+4096)*8192+z/STEP+4096,value=c.get(key);if(value!==undefined)return value;const h=uncachedLandHeight(world,x,z);if(c.size>=120000)c.delete(c.keys().next().value);c.set(key,h);return h;}
function lattice(world,x,z,step=STEP){const ax=Math.floor(x/step)*step,az=Math.floor(z/step)*step,tx=(x-ax)/step,tz=(z-az)/step,h=(a,b)=>landHeight(world,a,b);const a=h(ax,az),b=h(ax+step,az),c=h(ax+step,az+step),d=h(ax,az+step);return tx>=tz?a+(b-a)*tx+(c-b)*tz:a+(c-d)*tx+(d-a)*tz;}
// Shared contact surface. Every off-road wheel uses this exact same
// continuous shoulder profile as the visible shoulder mesh. The buried
// terrain remains underneath the road to prevent grass z-fighting.
function junctionPlane(world,j){let cache=junctionPlanes.get(world);if(!cache){cache=new Map;junctionPlanes.set(world,cache);}let plane=cache.get(j.id);if(plane)return plane;
 let xx=.08,xz=0,zz=.08,xh=0,zh=0;
 for(const a of j.arms||[]){const edge=world.edges[a.edgeId]||world.edges.find(e=>e.id===a.edgeId);if(!edge)continue;const p=a.reverse?edge.points.slice().reverse():edge.points,q=p.find(v=>Math.hypot(v.x-j.x,v.z-j.z)>=13)||p.at(-1),dx=q.x-j.x,dz=q.z-j.z,len=Math.hypot(dx,dz);if(len<.1)continue;const u=dx/len,v=dz/len,h=(q.y-j.y)/len;xx+=u*u;xz+=u*v;zz+=v*v;xh+=u*h;zh+=v*h;}
 const det=xx*zz-xz*xz||1,gx=(xh*zz-zh*xz)/det,gz=(zh*xx-xh*xz)/det,l=Math.hypot(gx,gz),k=l>.24?.24/l:1;plane=[gx*k,gz*k];cache.set(j.id,plane);return plane;}
function apronHeight(world,j,x,z){const g=junctionPlane(world,j);return j.y+g[0]*(x-j.x)+g[1]*(z-j.z);}
function roadSupport(world,x,z){
 const r=world.nearestRoad(x,z,28),j=world.junctionAt?.(x,z,SHOULDER+14);let d=r?r.distance-r.width*.5:Infinity,y=r?.y;
 if(j){const jd=Math.hypot(x-j.x,z-j.z)-j.radius,plane=apronHeight(world,j,x,z);if(jd<=0)return {d:jd,y:plane,junction:j,road:r};
  d=Math.min(d,jd);let nearby=new Map;
  // Weight branch grades continuously in the overlap, instead of
  // selecting an abrupt nearest-arm height on an angular bisector.
  for(const seg of world.querySegments(x-22,z-22,x+22,z+22)){const a=seg.a,b=seg.b,dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz;if(l<1e-6)continue;const t=clamp(((x-a.x)*dx+(z-a.z)*dz)/l,0,1),dist=Math.hypot(x-a.x-t*dx,z-a.z-t*dz),dd=dist-seg.edge.width*.5,h=lerp(a.y,b.y,t);
   if(dd<d)d=dd;const old=nearby.get(seg.edge.id);if(!old||dist<old.dist)nearby.set(seg.edge.id,{dist,h});
  }
  let num=0,den=0;for(const e of nearby.values()){const w=1/(1+Math.pow(e.dist/2.8,4));num+=w*e.h;den+=w;}
  const u=clamp(jd/13,0,1),f=u*u*(3-2*u),s=clamp(jd/15,0,1),g=s*s*(3-2*s),soft=den>1e-9?num/den:(r?.y??plane),road=lerp(soft,r?.y??soft,g);
  y=lerp(plane,road,f);
 }
 return {d,y,road:r,junction:j};
}
/* EXACT_CONTACT_V64 */const contactMemoV64=new WeakMap;
function driveHeight(world,x,z){
 let m=contactMemoV64.get(world);if(!m){m={rows:new Map,n:0,x:NaN,z:NaN,y:0};contactMemoV64.set(world,m);}
 if(m.x===x&&m.z===z)return m.y;
 let row=m.rows.get(x),v=row?.get(z);if(v===undefined){v=driveHeightRawV64(world,x,z);if(m.n>=32768){m.rows.clear();m.n=0;row=undefined;}if(!row){row=new Map;m.rows.set(x,row);}row.set(z,v);m.n++;}
 m.x=x;m.z=z;m.y=v;return v;
}
function driveHeightRawV64(world,x,z){
 const support=roadSupport(world,x,z);
 if(support.y===undefined||support.d>=SHOULDER)return lattice(world,x,z);
 const road=support.y+.035;if(support.d<=0)return road;
 const u=clamp(support.d/SHOULDER,0,1),f=u*u*(3-2*u);
 return lerp(road,lattice(world,x,z),f);
}
function normal(a,b,c){const ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2],bx=c[0]-a[0],by=c[1]-a[1],bz=c[2]-a[2],x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,len=Math.hypot(x,y,z)||1;return [x/len,y/len,z/len];}
function quad(out,pts,cols,uv,tag,morph=null,norms=null){const n=normal(pts[0],pts[1],pts[2]);for(let k=0;k<4;k++){const v=pts[k];out.push(...v,...(norms?norms[k]:n),...uv[k],...(Array.isArray(cols[0])?cols[k]:cols),tag,morph?morph[k]:0);}}
function flattenAsset(out,asset,o){const f=(typeof RallyWorldAssets!=='undefined'?RallyWorldAssets:globalThis.RallyWorldAssets)?.transform;if(!f||!asset)return;const src=f(asset,o.x,o.z,o.y,o.heading,o.scale,o.tint);for(let j=0;j<src.length;j+=12)out.push(...src.subarray(j,j+12),0);}
/* Far models keep their footprint and height. A road user sees an 8m
   house at 1.6km as fewer than 5 pixels in a 960px frame. The same roof
   silhouette remains, without keeping millions of invisible roof tiles. */
function proxyAsset(out,asset,o){
 const b=asset?.bounds;if(!b)return;const lo=b[0],hi=b[1],c=Math.cos(o.heading),s=Math.sin(o.heading),p=(x,y,z)=>[o.x+(x*c-y*s)*o.scale,o.z+(x*s+y*c)*o.scale,o.y+z*o.scale],col=o.kind==='house'?(o.biome==='desert'||o.biome==='canyon'?[.65,.44,.29]:[.54,.45,.34]):[.53,.33,.20],uv=[[0,0],[1,0],[1,1],[0,1]],h=o.kind==='house'?lerp(lo[2],hi[2],.73):hi[2]*.78;
 const a=p(lo[0],lo[1],lo[2]),b0=p(hi[0],lo[1],lo[2]),c0=p(hi[0],hi[1],lo[2]),d=p(lo[0],hi[1],lo[2]),e=p(lo[0],lo[1],h),f=p(hi[0],lo[1],h),g=p(hi[0],hi[1],h),j=p(lo[0],hi[1],h);
 for(const q of [[a,b0,f,e],[b0,c0,g,f],[c0,d,j,g],[d,a,e,j]])quad(out,q,col,uv,17);
 if(o.kind==='house'){const r1=p(lo[0],(lo[1]+hi[1])*.5,hi[2]),r2=p(hi[0],(lo[1]+hi[1])*.5,hi[2]);quad(out,[e,f,r2,r1],[.37,.25,.20],uv,17);quad(out,[j,r1,r2,g],[.37,.25,.20],uv,17);quad(out,[e,r1,j,j],col,uv,17);quad(out,[f,g,r2,r2],col,uv,17);}
 else {const r=p((lo[0]+hi[0])*.5,(lo[1]+hi[1])*.5,hi[2]);for(const q of [[e,f,r,r],[f,g,r,r],[g,j,r,r],[j,e,r,r]])quad(out,q,col,uv,17);}
}
function colour(world,x,z,m=world.biomeMix(x,z)){return [m.snow||0,(m.desert||0)+(m.canyon||0),m.forest||0];}
// WINTER_ROAD_BANK_V63: in cold terrain canyon and roadside snow occupy
// disjoint signs of the existing secondary UV; no larger mesh or new texture.
const roadWinterCellsV63=new WeakMap;
function mayBeWinterRoadV63(world,x,z){const u=Math.floor(x/64),v=Math.floor(z/64),k=u+':'+v;let c=roadWinterCellsV63.get(world);if(!c){c=new Map;roadWinterCellsV63.set(world,c);}if(c.has(k))return c.get(k);const a=world.querySegments(u*64-36,v*64-36,(u+1)*64+36,(v+1)*64+36).some(t=>t.edge.surface==='snow'||t.edge.surface==='ice');if(c.size>=6144)c.delete(c.keys().next().value);c.set(k,a);return a;}
function biomeUV(world,x,z,m=world.biomeMix(x,z)){const alpine=m.alpine||0,canyon=m.canyon||0,climate=m.snow||0;
 if(canyon>.015||climate+.96*alpine<.13||!mayBeWinterRoadV63(world,x,z))return [alpine,canyon];
 const r=world.nearestRoad(x,z,35);if(!r)return [alpine,canyon];
 const edge=Math.max(0,r.distance-r.width*.5),alt=clamp((r.y-300)/380,0,1),reach=9.5+8.5*alt+5.2*climate;
 if(edge>reach+3.7)return [alpine,canyon];
 const blend=world.roadTransition?.(r.edge,r.distanceAlong)?.weights||{[r.surface||r.edge.surface]:1},
 winter=clamp((blend.snow||0)+.84*(blend.ice||0),0,1);
 if(winter<.002)return [alpine,canyon];
 const u=clamp((edge-2.7)/reach,0,1),fall=1-u*u*(3-2*u);
 const strength=winter*fall*clamp(.30+.43*alpine+.58*climate+.26*alt,0,1);
 return [alpine,strength>.0002?-strength:canyon];}
function houses(world){let c=caches.get(world);if(c)return c;const houseTiles=new Map,houses=[];
 function add(s,x,z,a,frontage){const near=world.nearestRoad(x,z,90),clearance=frontage?10.4:12.5;if(near&&near.distance<near.width*.5+clearance)return false;if(world.lakeAt?.(x,z)?.water||world.junctionAt?.(x,z,8)||houses.some(h=>Math.hypot(h.x-x,h.z-z)<16.5))return false;
  const biome=world.biomeAt(x,z),y=world.terrainHeight(x,z),along=[world.terrainHeight(x+4,z),world.terrainHeight(x-4,z),world.terrainHeight(x,z+4),world.terrainHeight(x,z-4)];if(Math.max(...along)-Math.min(...along)>3.1)return false;
  const o={x,z,y,kind:"house",biome,variant:Math.floor(hash(x,z,91)*6),heading:frontage&&near?Math.atan2(near.z-z,near.x-x):a,scale:.85+hash(x,z,93)*.30,tint:.9+hash(x,z,94)*.16,r:5,frontage,settlementId:s.id};houses.push(o);const key=tileKey(Math.floor(x/TILE),Math.floor(z/TILE));if(!houseTiles.has(key))houseTiles.set(key,[]);houseTiles.get(key).push(o);return true;}
 for(const s of world.settlements||[]){const radius=clamp(s.radius||220,100,550),count=Math.min(25,Math.max(8,Math.floor(radius/22))),start=houses.length;
  // Village main street: drive past the fronts of modest houses, not a
  // ring of randomly oriented buildings stranded far from the road.
  const candidates=world.querySegments(s.x-radius,s.z-radius,s.x+radius,s.z+radius).map(e=>{const x=(e.a.x+e.b.x)*.5,z=(e.a.z+e.b.z)*.5;return {e,x,z,d:Math.hypot(x-s.x,z-s.z)}}).filter(c=>c.d<radius*.93).sort((a,b)=>a.d-b.d);
  for(const {e,x,z,d} of candidates){if(houses.length-start>=Math.ceil(count*.72))break;const dx=e.b.x-e.a.x,dz=e.b.z-e.a.z,l=Math.hypot(dx,dz);if(l<.01)continue;for(const sign of [-1,1]){const nX=-dz/l*sign,nZ=dx/l*sign,off=e.edge.width*.5+12+4*hash(e.edge.id,Math.round(e.a.distance),sign+77);add(s,x+nX*off,z+nZ*off,Math.atan2(-nZ,-nX),true);}}
  for(let j=0;j<count*2&&houses.length-start<count;j++){const a=hash(s.x,s.z,j+10)*TAU,r=35+hash(s.z,s.x,j+40)*(radius-35),x=s.x+Math.sin(a)*r,z=s.z+Math.cos(a)*r;add(s,x,z,a,false);}
 }
 c={houses,houseTiles};caches.set(world,c);return c;}
function assetName(o,assets){const names=Object.keys(assets||{});if(o.kind==='house'){const desert=o.biome==='desert'||o.biome==='canyon';const selected=names.filter(n=>desert?/^desert_(adobe|stepped|oasis|roadside|canyon|terracotta)/.test(n):!n.startsWith('desert_')&&!n.startsWith('prop_'));return selected[o.variant%Math.max(1,selected.length)];}return o.asset;}
function features(world,ix,iz, assets, options={}){let bucket=featureCaches.get(world);if(!bucket||bucket.assets!==assets){bucket={assets,tiles:new Map};featureCaches.set(world,bucket);}const key=tileKey(ix,iz)+(options.far?':far':':near'),cached=bucket.tiles.get(key);if(cached){bucket.tiles.delete(key);bucket.tiles.set(key,cached);return cached;}let out=[];for(const o of houses(world).houseTiles.get(tileKey(ix,iz))||[]){const n=assetName(o,assets),a=assets[n];out.push({...o,asset:n,bounds:a?.bounds||[[-5,-5,0],[5,5,6]]});}
 const middle=world.biomeAt((ix+.5)*TILE,(iz+.5)*TILE),budget=options.far?36:middle==='forest'?320:middle==='meadow'?100:middle==='alpine'?86:middle==='snow'?60:55;
 for(let k=0;k<budget;k++){const x=(ix+hash(ix,iz,k*3+101))*TILE,z=(iz+hash(ix,iz,k*3+102))*TILE,b=world.biomeAt(x,z);const U=hash(ix,iz,k*3+103);if(globalThis.WorldUnderstory?!WorldUnderstory.shoreClear(world,x,z,12):world.lakeAt?.(x,z)?.water)continue;const road=world.nearestRoad(x,z,24);if(road&&road.distance<(road.edge?.width||8)*.55+4)continue;if(out.some(o=>o.kind==='house'&&Math.hypot(o.x-x,o.z-z)<10))continue;const grove=clamp(.27+1.12*noise2(x,z,170,95),.15,1.05),density={snow:.23,alpine:.38,forest:.96,meadow:.44,desert:.38,canyon:.34}[b]||.32;if(U>density*(b==='forest'||b==='meadow'||b==='alpine'?grove:1))continue;const scale=.67+hash(ix,iz,k+600)*.92,heading=hash(ix,iz,k+700)*TAU,y=world.terrainHeight(x,z);
 if(b==='desert'||b==='canyon'){const types=b==='canyon'?['desert_sandstone_boulder','desert_sandstone_tower','desert_dry_scrub']:['desert_saguaro_tall','desert_saguaro_small','desert_agave','desert_dry_scrub','desert_sandstone_boulder'];const a=types[Math.floor(hash(ix,iz,k+800)*types.length)];out.push({x,z,y,kind:a.includes('stone')?'rock':'plant',asset:a,scale,heading,tint:.85+hash(ix,iz,k+900)*.3,r:a.includes('tower')?2:a.includes('boulder')?1:.3});}
 else {const group=b==='snow'?Math.floor(hash(ix,iz,k+800)*3):Math.floor(hash(ix,iz,k+800)*10);out.push({x,z,y,kind:'tree',biome:b,group,scale,heading,tint:.85+hash(ix,iz,k+900)*.28,r:.34*scale});}}
 // Dense roadside trees in actual forest corridors. Every candidate is
 // anchored to a segment ID and stable tile, so collision and rendering
 // never depend on camera position or tile load order.
 if(!options.far&&(middle==='forest'||middle==='meadow'||middle==='alpine'))for(const seg of world.querySegments(ix*TILE-32,iz*TILE-32,(ix+1)*TILE+32,(iz+1)*TILE+32)){
  const e=seg.edge,a=seg.a,b=seg.b,d=Math.hypot(b.x-a.x,b.z-a.z);if(d<.5)continue;const dx=(b.x-a.x)/d,dz=(b.z-a.z)/d,mx=(a.x+b.x)*.5,mz=(a.z+b.z)*.5,biome=world.biomeAt(mx,mz);
  for(const side of [-1,1]){const id=Math.round(a.distance||0),seed=hash(e.id,id,side+190);if(seed>(biome==='forest'?.86:biome==='alpine'?.26:biome==='meadow'?.13:0))continue;
   const off=e.width*.5+5.8+7.5*hash(e.id,id,side+299),x=mx-side*dz*off,z=mz+side*dx*off;if(Math.floor(x/TILE)!==ix||Math.floor(z/TILE)!==iz||(globalThis.WorldUnderstory?!WorldUnderstory.shoreClear(world,x,z,12):world.lakeAt?.(x,z)?.water)||world.junctionAt?.(x,z,4))continue;
   const nr=world.nearestRoad(x,z,45);if(nr&&nr.distance<nr.width*.5+4.1)continue;if(out.some(o=>Math.hypot(o.x-x,o.z-z)<(o.kind==='house'?13:4.2)))continue;
   const scale=.85+.42*hash(e.id,id,side+600),g=Math.floor(hash(e.id,id,side+829)*10),y=world.terrainHeight(x,z);out.push({x,z,y,kind:'tree',biome,group:g,scale,heading:seed*TAU,tint:.85+.29*hash(e.id,id,side+999),r:.34*scale});
  }
 }
 if(!options.far&&globalThis.WorldProps)for(const v of globalThis.WorldProps.candidates(world,ix,iz,assets,out,houses(world).houses,(w,x,z)=>driveHeight(w,x,z)))out.push(v);
 bucket.tiles.set(key,out);while(bucket.tiles.size>640)bucket.tiles.delete(bucket.tiles.keys().next().value);return out;}
function colliders(world,x,z,radius=8){const out=[],assets=assetsByWorld.get(world)||{};for(let ix=Math.floor((x-radius)/TILE);ix<=Math.floor((x+radius)/TILE);ix++)for(let iz=Math.floor((z-radius)/TILE);iz<=Math.floor((z+radius)/TILE);iz++)for(const o of features(world,ix,iz,assets))if(Math.hypot(o.x-x,o.z-z)<radius+o.r&&(o.kind!=='plant'))out.push(o);if(globalThis.WorldRoadside)for(const o of globalThis.WorldRoadside.colliders(world,x,z,radius))out.push(o);return out;}
function makeTerrain(world,ix,iz,step,compact=false){const out=[],x0=ix*TILE,z0=iz*TILE,N=TILE/step+1,grid=[],coarse=new Map;function h(a,b){const k=tileKey(a,b);if(!coarse.has(k))coarse.set(k,landHeight(world,a,b));return coarse.get(k);}function coarseHeight(x,z){const a=Math.floor(x/COARSE)*COARSE,b=Math.floor(z/COARSE)*COARSE,u=(x-a)/COARSE,v=(z-b)/COARSE,A=h(a,b),B=h(a+COARSE,b),C=h(a+COARSE,b+COARSE),D=h(a,b+COARSE);return u>=v?A+(B-A)*u+(C-B)*v:A+(C-D)*u+(D-A)*v;}for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=x0+i*step,z=z0+j*step,y=landHeight(world,x,z),m=step===STEP?coarseHeight(x,z)-y:0;const climateMixV63=world.biomeMix(x,z);grid.push({x,z,y,m,c:colour(world,x,z,climateMixV63),u:biomeUV(world,x,z,climateMixV63)});}
 // WORLD_GRID_V64. The original quad stream duplicated each terrain corner
 // up to four times although all fields are equal. Keep the precise sampled
 // normals/heights/colour/morph inputs, then index the one real grid corner.
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const p=grid[j*N+i],l=grid[j*N+Math.max(0,i-1)],r=grid[j*N+Math.min(N-1,i+1)],d=grid[Math.max(0,j-1)*N+i],u=grid[Math.min(N-1,j+1)*N+i],
   nx=(l.y-r.y)/Math.max(step,r.x-l.x),ny=(d.y-u.y)/Math.max(step,u.z-d.z),n=Math.hypot(nx,ny,1);p.normal=[nx/n,ny/n,1/n];
  if(compact)out.push(p.x,p.z,p.y-.065,...p.normal,...p.u,...p.c,2,p.m);
 }
 if(compact)out.gridN=N;
 else for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const v=[grid[j*N+i],grid[j*N+i+1],grid[(j+1)*N+i+1],grid[(j+1)*N+i]];
  quad(out,v.map(p=>[p.x,p.z,p.y-.065]),v.map(p=>p.c),v.map(p=>p.u),2,v.map(p=>p.m),v.map(p=>p.normal));}
 // The local lake polygon is tessellated in the same grid. Bank cells are
 // refined deterministically; only the water surface uses the fixed level.
 for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const x=x0+(i+.5)*step,z=z0+(j+.5)*step,L=world.lakeAt?.(x,z);if(!L?.water)continue;const p=[[x-step/2,z-step/2],[x+step/2,z-step/2],[x+step/2,z+step/2],[x-step/2,z+step/2]];if(p.some(q=>!world.lakeAt?.(...q)?.water))continue;quad(out,p.map(q=>[...q,L.lake.level+.015]),[.16,.29,.36],p.map(q=>[q[0]*.1,q[1]*.1]),59);}
 return out;}
const surfaceOrder=['tarmac','wet','gravel','dirt','sand','snow','ice'];
function roadWeights(world,edge,p){const m=world.roadTransition?.(edge,p.distance||0)?.weights||{[edge.surface]:1};return normalizeWeights(m,edge.surface);}
function normalizeWeights(m,fallback='tarmac'){const w=surfaceOrder.map(k=>Math.max(0,m?.[k]||0)),sum=w.reduce((a,b)=>a+b,0);if(sum<1e-6){w[Math.max(0,surfaceOrder.indexOf(fallback))]=1;return w;}return w.map(v=>v/sum);}
const seamNodesByTileV63=new WeakMap;
function seamNodeTilesV63(world){let map=seamNodesByTileV63.get(world);if(map)return map;map=new Map;const aprons=new Set((world.junctions||[]).map(j=>j.id));for(const n of world.nodes||[]){if(n.links?.length!==2||aprons.has(n.id))continue;const key=tileKey(Math.floor(n.x/TILE),Math.floor(n.z/TILE));if(!map.has(key))map.set(key,[]);map.get(key).push(n);}seamNodesByTileV63.set(world,map);return map;}
function makeRoad(world,ix,iz){const out=[];out.transition=[];const x0=ix*TILE,z0=iz*TILE;
 const junctions=(world.junctions||[]).filter(j=>j.x>=x0-24&&j.x<=x0+TILE+24&&j.z>=z0-24&&j.z<=z0+TILE+24);
 // ROAD_SEAMS_V63: preserve original authored terminal cross-sections.
 // Only a shoulder covered by an actual nearby *different* drivable arm loses
 // depth priority. A tile-local spatial bin avoids world queries per vertex.
 const known=world.querySegments(x0-40,z0-40,x0+TILE+40,z0+TILE+40),priorityBins=new Map,bankCache=new Map;
 const bin=(u,v)=>u+','+v;
 for(const s of known){const d=(s.edge.width||7)*.5+.32,
  a=Math.floor((Math.min(s.a.x,s.b.x)-d)/24),b=Math.floor((Math.max(s.a.x,s.b.x)+d)/24),
  c=Math.floor((Math.min(s.a.z,s.b.z)-d)/24),e=Math.floor((Math.max(s.a.z,s.b.z)+d)/24);
  for(let i=a;i<=b;i++)for(let j=c;j<=e;j++){const k=bin(i,j),list=priorityBins.get(k);if(list)list.push(s);else priorityBins.set(k,[s]);}}
 const underDrive=(x,z,edge,p)=>{if(!junctions.some(j=>(j.arms?.length||0)>=3&&Math.hypot(x-j.x,z-j.z)<j.radius+9))return 0;const nearby=priorityBins.get(bin(Math.floor(x/24),Math.floor(z/24)));if(!nearby)return 0;
  const key=edge.id+';'+Math.round(x*100)+';'+Math.round(z*100),cached=bankCache.get(key);if(cached!==undefined)return cached;
  let inside=-1;for(const s of nearby){if(s.edge.id===edge.id)continue;const dx=s.b.x-s.a.x,dz=s.b.z-s.a.z,l=dx*dx+dz*dz;if(l<.0001)continue;
   const t=((x-s.a.x)*dx+(z-s.a.z)*dz)/l;if(t<0||t>1)continue;const h=lerp(s.a.y,s.b.y,t);
   if(Math.abs(h-p.y)>2.2)continue;const d=(s.edge.width||7)*.5-Math.hypot(x-s.a.x-t*dx,z-s.a.z-t*dz);
   if(d>inside)inside=d;}
  let cover=clamp((inside+.12)/.54,0,1);cover=cover*cover*(3-2*cover);
  // The relief lies under a confirming road; driving and single free roadside
  // transitions keep their exact original contact and visible heights.
  const drop=.48*cover;bankCache.set(key,drop);return drop;};
 const fade=p=>{let f=1;for(const j of junctions){const d=Math.hypot(p.x-j.x,p.z-j.z),t=clamp((d-j.radius-1)/9,0,1);f=Math.min(f,t*t*(3-2*t));}return f;}
 for(const seg of known){
  const {edge,a,b}=seg;if(Math.floor((a.x+b.x)/(2*TILE))!==ix||Math.floor((a.z+b.z)/(2*TILE))!==iz)continue;
  const A=edge.points,idx=A.indexOf(a),prev=A[Math.max(0,idx-1)]||a,next=A[Math.min(A.length-1,idx+2)]||b;
  const side=(p,q)=>{const dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz)||1;return[-dz/l,dx/l];},sa=side(prev,b),sb=side(a,next),width=(edge.width||7)*.5,tag=roadTag[edge.surface]||50,shoulder=tag===55||tag===56?58:57,edgeWidth=SHOULDER,lanes=edge.lanes||2,wa=roadWeights(world,edge,a),wb=roadWeights(world,edge,b);
  const pos=(p,n,d,verge=false)=>{const x=p.x+n[0]*d,z=p.z+n[1]*d,t=clamp((Math.abs(d)-width)/edgeWidth,0,1);return [x,z,driveHeight(world,x,z)+lerp(.020,.014,t)-(verge?underDrive(x,z,edge,p):0)];},mark=(p)=>edge.major||tag<=51?fade(p):0;
  const pointAt=t=>({x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t),y:lerp(a.y,b.y,t),distance:lerp(a.distance,b.distance,t)}),wm=roadWeights(world,edge,pointAt(.5)),changing=wa.some((v,i)=>Math.abs(v-wb[i])>.001||Math.abs(v-wm[i])>.001),steps=changing?Math.max(1,Math.ceil((b.distance-a.distance)/2.8)):1;
  for(let k=0;k<steps;k++){const u=k/steps,v=(k+1)/steps,p=pointAt(u),q=pointAt(v),s0=[lerp(sa[0],sb[0],u),lerp(sa[1],sb[1],u)],s1=[lerp(sa[0],sb[0],v),lerp(sa[1],sb[1],v)],wp=changing?roadWeights(world,edge,p):wa,wq=changing?roadWeights(world,edge,q):wb;
   const bands=[[-width,0,tag],[0,width,tag]];for(let k=0;k<6;k++){const a=width+edgeWidth*k/6,b=width+edgeWidth*(k+1)/6;bands.push([-b,-a,shoulder],[a,b,shoulder]);}
   const col=(v,p)=>{const m=world.biomeMix(v[0],v[1]),pw=p===q?wq:wp,s=(pw[5]||0)+.84*(pw[6]||0),cold=clamp((m.snow||0)+.91*(m.alpine||0),0,1),alt=clamp((p.y-300)/380,0,1);return [width,(m.desert||0)+(m.canyon||0),Math.max(m.snow||0,s*(.42+.32*cold+.095*alt)*clamp((cold-.07)/.25,0,1))];};
   for(const [l,r,t] of bands){
    const verge=t===shoulder,pts=[pos(p,s0,l,verge),pos(q,s1,l,verge),pos(q,s1,r,verge),pos(p,s0,r,verge)];const colours=t===shoulder?[col(pts[0],p),col(pts[1],q),col(pts[2],q),col(pts[3],p)]:[[width,lanes,mark(p)],[width,lanes,mark(q)],[width,lanes,mark(q)],[width,lanes,mark(p)]];quad(out,pts,colours,[[l/width,p.distance],[l/width,q.distance],[r/width,q.distance],[r/width,p.distance]],t,pts.map(p=>lattice(world,p[0],p[1],COARSE)+.26-p[2]));out.transition.push(...wp,...wq,...wq,...wp);
   }
  }
 }
 // Every authored junction is a continuous paved/gravel apron exactly
 // matching the physics disk. Small ring facets form round corners rather
 // than square overlapping ribbon ends. Markings terminate before it.
 for(const j of junctions){if(Math.floor(j.x/TILE)!==ix||Math.floor(j.z/TILE)!==iz)continue;
  const tag=roadTag[j.surface]||50,R=j.radius,count=40,z=j.y+.075,base=[j.x,j.z,z],c=[-R,0,0],wm=normalizeWeights(world.surfaceBlend?.(j.x,j.z,null,j)?.weights,j.surface),point=a=>{const x=j.x+R*Math.cos(a),z=j.z+R*Math.sin(a);return [x,z,apronHeight(world,j,x,z)+.075];};
  const ringTag=tag===55||tag===56?58:57;
  const ringPoint=(a,r)=>{if(r===R)return point(a);const x=j.x+r*Math.cos(a),z=j.z+r*Math.sin(a),t=clamp((r-R)/SHOULDER,0,1);return [x,z,driveHeight(world,x,z)+lerp(.026,.014,t)];};
  for(let k=0;k<count;k++){
   const a=k*TAU/count,b=(k+1)*TAU/count,p=point(a),q=point(b),v=[base,p,q,base];quad(out,v,c,v.map(p=>[Math.hypot(p[0]-j.x,p[1]-j.z)/R,p[1]-j.z]),tag,v.map(p=>lattice(world,p[0],p[1],COARSE)+.29-p[2]));out.transition.push(...wm,...wm,...wm,...wm);
   // Rounded apron ring follows the same drive surface through the
   // 3.6m shoulder. Do not overlay the actual approach road ribbons.
   for(let step=0;step<6;step++){const ri=R+SHOULDER*step/6,ro=R+SHOULDER*(step+1)/6,mid=(a+b)*.5,r=(ri+ro)*.5,mx=j.x+r*Math.cos(mid),mz=j.z+r*Math.sin(mid),near=world.nearestRoad(mx,mz,20);if(near&&near.distance<near.width*.5+.12)continue;
    const ring=[ringPoint(a,ri),ringPoint(a,ro),ringPoint(b,ro),ringPoint(b,ri)],cols=ring.map(v=>{const m=world.biomeMix(v[0],v[1]);return [-R,(m.desert||0)+(m.canyon||0),m.snow||0];});
    quad(out,ring,cols,ring.map(v=>[Math.hypot(v[0]-j.x,v[1]-j.z)/R,v[1]-j.z]),ringTag,ring.map(v=>lattice(world,v[0],v[1],COARSE)+.26-v[2]));out.transition.push(...wm,...wm,...wm,...wm);
   }
  }
 }
 // ROAD_SEAM_BRIDGE_V63: ordinary through-nodes have no apron. Keep both
 // ORIGINAL source ribbons and bridge their real end cross-sections. A wider
 // arm can sit lower at its corners even when the centre/tangents match.
 // A short overlap slopes the join: no hidden gap, vertical face or new route.
 for(const node of seamNodeTilesV63(world).get(tileKey(ix,iz))||[]){
  const arm=(id)=>{const e=world.edges[id],first=e.a===node.id,pts=e.points,base=first?pts[0]:pts[pts.length-1],
   next=first?pts[1]:pts[pts.length-2],next2=first?pts[2]||next:pts[pts.length-3]||next,
   ux=next.x-base.x,uz=next.z-base.z,len=Math.hypot(ux,uz)||1,d=Math.min(.83,len*.40),
   dx=ux/len,dz=uz/len,t=d/len,n0=[-dz,dx],span=Math.hypot(next2.x-base.x,next2.z-base.z)||len,
   n1=[-(next2.z-base.z)/span,(next2.x-base.x)/span],w=e.width*.5,
   station=first?d:e.length-d,wm=normalizeWeights(world.roadTransition?.(e,station)?.weights,e.surface);
   return {e,first,base,next,d,t,dx,dz,n0,n1,w,wm,station};},
   A=arm(node.links[0]),B=arm(node.links[1]),flip=A.n0[0]*B.n0[0]+A.n0[1]*B.n0[1]>=0?1:-1;
  if(A.dx*B.dx+A.dz*B.dz>-.90)continue; // acute/degenerate turns already use real aprons
  const at=(a,frac,shoulder,side,flip)=>{const offset=(a.w*frac+shoulder)*side*flip,l=Math.abs(offset),t=a.t,q=a.base,p=a.next,sgn=offset<0?-1:1;
   // Match the physical endpoints of the ACTUAL triangles. For the drivable
   // halves the GPU interpolates centre-to-edge (not re-queried point height).
   const section=(s,n)=>{const v=(off)=>{const k=clamp((Math.abs(off)-a.w)/SHOULDER,0,1);return driveHeight(world,s.x+n[0]*off,s.z+n[1]*off)+lerp(.020,.014,k);};
    if(l<=a.w+.000001)return lerp(v(0),v(sgn*a.w),clamp(l/a.w,0,1));
    const k=clamp((l-a.w)/(SHOULDER/6),0,6),low=Math.floor(k),high=Math.min(6,low+1);return lerp(v(sgn*(a.w+low*SHOULDER/6)),v(sgn*(a.w+high*SHOULDER/6)),k-low);};
   return [lerp(q.x+a.n0[0]*offset,p.x+a.n1[0]*offset,t),lerp(q.z+a.n0[1]*offset,p.z+a.n1[1]*offset,t),lerp(section(q,a.n0),section(p,a.n1),t)-.006];};
  const tag=roadTag[A.e.width>=B.e.width?A.e.surface:B.e.surface]||50,cl=world.biomeMix(node.x,node.z),cold=cl.snow||0,arid=(cl.desert||0)+(cl.canyon||0);
  for(const side of [-1,1]){
   let prev=[0,0];
   for(const end of [[.50,0],[1,0],...[1,2,3,4,5,6].map(i=>[1,i*SHOULDER/6])]){
    const verge=end[1]>0,ts=verge?(tag===55||tag===56?58:57):tag,
     loA=at(A,...prev,side,1),hiA=at(A,...end,side,1),loB=at(B,...prev,side,flip),hiB=at(B,...end,side,flip),
     pts=[loA,loB,hiB,hiA],uv=[[side*(prev[0]+prev[1]/A.w),0],[side*(prev[0]+prev[1]/B.w),A.d+B.d],[side*(end[0]+end[1]/B.w),A.d+B.d],[side*(end[0]+end[1]/A.w),0]],
     cols=verge?[[A.w,arid,cold],[B.w,arid,cold],[B.w,arid,cold],[A.w,arid,cold]]:[[-A.w,0,0],[-B.w,0,0],[-B.w,0,0],[-A.w,0,0]],
     weights=[A.wm,B.wm,B.wm,A.wm];
    if(normal(pts[0],pts[1],pts[2])[2]<0){pts.reverse();uv.reverse();cols.reverse();weights.reverse();}
    quad(out,pts,cols,uv,ts,pts.map(p=>lattice(world,p[0],p[1],COARSE)+.25-p[2]));for(const wt of weights)out.transition.push(...wt);prev=end;
   }
  }
 }
 return out;}
function makeMesh(gl,data,skipAnalyticLake=false){
 if(!data.length)return null;const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity],vao=gl.createVertexArray(),vbo=gl.createBuffer(),ibo=gl.createBuffer(),weighted=data.transition?.length===data.length/13*7, stride=weighted?20:13,vertices=data.length/13,N=data.gridN||0,G=N*N,gq=N?(N-1)*(N-1):0,n=gq+(vertices-G)/4;
 if(!Number.isInteger(n))throw Error("incomplete terrain mesh");
 const verts=new Float32Array(vertices*stride),short=vertices<65537,indices=short?new Uint16Array(n*6):new Uint32Array(n*6);
 for(let i=0;i<data.length;i+=13){
  const dz=Math.abs(data[i+12]),x=data[i],y=data[i+1],z=data[i+2];
  if(x<lo[0])lo[0]=x;if(x>hi[0])hi[0]=x;if(y<lo[1])lo[1]=y;if(y>hi[1])hi[1]=y;
  if(z-dz<lo[2])lo[2]=z-dz;if(z+dz>hi[2])hi[2]=z+dz;
 }
 if(weighted){for(let i=0;i<vertices;i++){for(let j=0;j<13;j++)verts[i*stride+j]=data[i*13+j];for(let j=0;j<7;j++)verts[i*stride+13+j]=data.transition[i*7+j];}}
 else verts.set(data);
 // 2.25 remains material tag 2 under the original nearest-integer decode.
 if(skipAnalyticLake&&N&&!weighted)for(let i=0;i<G;i++)if(verts[i*13+11]===2)verts[i*13+11]=2.25;
 let k=0;
 for(let z=0;z<N-1;z++)for(let x=0;x<N-1;x++){const a=z*N+x,b=a+1,d=a+N,c=d+1;indices[k++]=a;indices[k++]=b;indices[k++]=c;indices[k++]=a;indices[k++]=c;indices[k++]=d;}
 for(let i=G;i<vertices;i+=4){indices[k++]=i;indices[k++]=i+1;indices[k++]=i+2;indices[k++]=i;indices[k++]=i+2;indices[k++]=i+3;}
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW);
 let off=0;for(const [i,len] of (weighted?[3,3,2,3,1,1,4,3]:[3,3,2,3,1,1]).entries()){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,len,gl.FLOAT,false,stride*4,off);off+=len*4;}
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
 return {vao,vbo,ibo,vertices,count:indices.length,indexType:short?5123:5125,bytes:verts.byteLength+indices.byteLength,quads:n,bounds:[0,0,...lo,...hi]};
}
function create(gl,world,loaded,params={}){const assets=loaded['world.assets']||loaded['world-assets.json']||loaded.worldAssets||{};assetsByWorld.set(world,assets);const small=params.small,tiles=new Map,plantBuffer=gl.createBuffer(),stats={tiles:0,quads:0,bytes:0,draws:0},farRadius=4100,nearRadius=small?650:850;let frame=null,cx=0,cz=0,tick=0;
 // WORLD_VISIBILITY_MARKER_V64: derive an exact conservative circular bound
 // from the shader's normalized-radius broadphase (including ellipse aspect
 // and 42m skirt). Use the reserved surface quarter-bit only to avoid that
 // provably irrelevant branch; integer land tag and all PBR fields stay 2.
 const clipCircles=(world.lakes||[]).map(l=>[l.x,l.z,Math.max(l.rx,l.rz)*(1.37*(l.shapeScale||1)+42/Math.max(.01,Math.min(l.rx,l.rz)))+3]);
 const mayClipTile=(i,j)=>clipCircles.some(([x,z,r])=>{const dx=Math.max(i*TILE-x,0,x-(i+1)*TILE),dz=Math.max(j*TILE-z,0,z-(j+1)*TILE);return dx*dx+dz*dz<=r*r;});
 function gridTile(i,j,detail,provided=null){return makeMesh(gl,provided??makeTerrain(world,i,j,detail,true),!mayClipTile(i,j));}
 const drawBuckets=[[],[],[]],drawPlanes=new Float64Array(24);let bucketX=NaN,bucketZ=NaN;
 function updateDrawBuckets(){for(const b of drawBuckets)b.length=0;
  for(const t of tiles.values()){const dist=Math.hypot((t.ix+.5)*TILE-cx,(t.iz+.5)*TILE-cz);if(dist<farRadius+TILE)drawBuckets[0].push(t);if(dist<1100)drawBuckets[1].push(t);if(dist<440)drawBuckets[2].push(t);}bucketX=cx;bucketZ=cz;
 }

 function drop(m){if(!m)return;gl.deleteBuffer(m.vbo);gl.deleteBuffer(m.ibo);gl.deleteVertexArray(m.vao);}
 function load(ix,iz,detail,generated=null){const key=tileKey(ix,iz),dist=Math.hypot((ix+.5)*TILE-cx,(iz+.5)*TILE-cz);let tile=tiles.get(key),full=dist<(tile?.full?1750:1450),fine=dist<(tile?.fine?820:630),flora=dist<(tile?.flora?(small?1960:2370):(small?1720:2120));if(!tile){tile={ix,iz,stamp:tick,step:detail,terrain:gridTile(ix,iz,detail,generated?.terrain),road:makeMesh(gl,generated?.road??makeRoad(world,ix,iz)),features:features(world,ix,iz,assets,{far:!flora}),flora};tiles.set(key,tile);}else if(tile.step!==detail){drop(tile.terrain);tile.terrain=gridTile(ix,iz,detail,generated?.terrain);tile.step=detail;}if(tile.flora!==flora){tile.features=features(world,ix,iz,assets,{far:!flora});tile.flora=flora;tile.full=undefined;}if(tile.full!==full||tile.fine!==fine){drop(tile.objects);const o=[];for(const el of tile.features)if(el.asset){if((el.kind==='house'?full:fine))flattenAsset(o,assets[el.asset],el);else if(el.kind==='house'||el.asset==='desert_sandstone_tower')proxyAsset(o,assets[el.asset],el);}if(fine&&globalThis.WorldVerge)for(const v of globalThis.WorldVerge.geometry(world,ix,iz,(w,x,z)=>driveHeight(w,x,z),{small,stageUnderstory:!!globalThis.WorldUnderstory}))o.push(v);if(full&&globalThis.WorldRoadside)for(const v of globalThis.WorldRoadside.geometry(world,ix,iz,(w,x,z)=>driveHeight(w,x,z),{small}))o.push(v);if(fine&&globalThis.WorldProps)for(const v of globalThis.WorldProps.accessGeometry(world,ix,iz,houses(world).houses,(w,x,z)=>driveHeight(w,x,z)))o.push(v);tile.objects=makeMesh(gl,o);tile.full=full;tile.fine=fine;}tile.stamp=tick;return tile;}
 let pending=[],bootTileTotalV64=0;
 function prepare(f,bootSlice=false,generatedV64=null){foliageTiles=null;frame=f;cx=f.probeWorldOrigin?.[0]??f.eye[0];cz=f.probeWorldOrigin?.[1]??f.eye[1];const ix=Math.floor(cx/TILE),iz=Math.floor(cz/TILE),residentRadius=farRadius+370,span=Math.ceil(residentRadius/TILE),changed=!tick||ix!==prepare.ix||iz!==prepare.iz;
 if(changed){prepare.ix=ix;prepare.iz=iz;tick++;
 const req=[];for(let a=ix-span;a<=ix+span;a++)for(let b=iz-span;b<=iz+span;b++){const x=(a+.5)*TILE,z=(b+.5)*TILE,d=Math.hypot(x-cx,z-cz);if(d>residentRadius||x<world.bounds.minX-TILE||x>world.bounds.maxX+TILE||z<world.bounds.minZ-TILE||z>world.bounds.maxZ+TILE)continue;const key=tileKey(a,b),existing=tiles.get(key),detail=d<nearRadius?STEP:COARSE;if(existing){existing.stamp=tick;if(existing.step===detail&&existing.full===(d<(existing.full?1750:1450))&&existing.fine===(d<(existing.fine?820:630))&&existing.flora===(d<(existing.flora?(small?1960:2370):(small?1720:2120))))continue;}req.push([d,a,b,detail]);}req.sort((a,b)=>a[0]-b[0]);pending=req;if(bootSlice)bootTileTotalV64=pending.length;
 // On initial entry establish the entire visible terrain before the first
 // frame. Afterwards, prefetch the outer ring incrementally, while keeping
 // already resident tiles outside the visible footprint through each turn.
 for(const [key,t] of tiles)if(t.stamp<tick&&Math.hypot((t.ix+.5)*TILE-cx,(t.iz+.5)*TILE-cz)>residentRadius+TILE){drop(t.terrain);drop(t.road);drop(t.objects);tiles.delete(key);}}
 if(bootSlice==="queue")return {done:bootTileTotalV64-pending.length,total:bootTileTotalV64};
 const start=Date.now();let uploads=0;while(pending.length&&(bootSlice?(bootSlice==="worker"?uploads===0:(uploads===0||Date.now()-start<24)):(tick===1||pending[0][0]<570||uploads<2&&Date.now()-start<5))){const [d,a,b,detail]=pending.shift();load(a,b,detail,bootSlice==="worker"?generatedV64:null);uploads++;}
 if(bootSlice&&pending.length)return {done:bootTileTotalV64-pending.length,total:bootTileTotalV64};
 if(changed||uploads||cx!==bucketX||cz!==bucketZ)updateDrawBuckets();
 if(changed||uploads){stats.tiles=tiles.size;stats.pending=pending.length;stats.quads=stats.bytes=0;for(const t of tiles.values())for(const m of [t.terrain,t.road,t.objects])if(m){stats.quads+=m.quads;stats.bytes+=m.bytes;}}if(bootSlice)return {done:bootTileTotalV64,total:bootTileTotalV64};}
 async function prewarm(f,progress){
  // The same exact initial prepare queue is drained in bounded cooperative
  // chunks. Yield often enough that the browser can repaint the loading UI.
  let p=prepare(f,"queue"),notify=0,slice=Date.now();const pool=globalThis.WorldGeometryWorkersV64?.start(pending.slice(),{seed:world.seed,small})||null;
  try{do{if(pool&&!pool.failed&&pending.length){const [d,a,b,detail]=pending[0];let generated=null;try{generated=await pool.get(a,b,detail);}catch{}p=prepare(f,"worker",generated);}else p=prepare(f,true);const now=Date.now();if(now-notify>=60||p.done===p.total){notify=now;progress(p.done,p.total);}
    if(p.done<p.total&&(!pool||pool.failed||Date.now()-slice>=24)){if(typeof scheduler!=='undefined'&&typeof scheduler.yield==='function')await scheduler.yield();else await new Promise(r=>setTimeout(r,0));slice=Date.now();}
  }while(p.done<p.total);}finally{pool?.close();}
 }
 function bind(program,matrix,pass){gl.useProgram(program.p);if(program.u.vp)gl.uniformMatrix4fv(program.u.vp,false,matrix);if(program.u.passKind)gl.uniform1i(program.u.passKind,pass);if(program.u.worldOrigin)gl.uniform4f(program.u.worldOrigin,cx,cz,0,0);}
 function visible(t,matrix,pass){const x=(t.ix+.5)*TILE,z=(t.iz+.5)*TILE,d=Math.hypot(x-cx,z-cz);if(pass===3)return d<440;if(pass===1||pass===2)return d<1100;return d<farRadius+TILE;}
 function draw(program,matrix,pass){bind(program,matrix,pass);stats.draws=0;const stage=typeof RallyStage!=='undefined'?RallyStage:null,planes=stage?.landscapePlanes(matrix,drawPlanes,5),bucket=drawBuckets[pass===3?2:pass===1||pass===2?1:0];for(const t of bucket){for(const m of [t.terrain,t.road,t.objects])if(m&&(!planes||stage.insideLandscape(m.bounds,planes))){gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.count,m.indexType,0);stats.draws++;}}}
 // CPU-only plant packet cache. All bounds describe the existing insidePlant
 // predicate; conservative reject/accept with a guard to keep edge decisions
 // identical to per-plant culling. No plant size, density or LOD is altered.
 const foliageTreeCache=new WeakMap,foliageRowCache=new WeakMap,foliageVergeCache=new WeakMap;
 const plantPlanes=new Float64Array(24);
 let foliageTiles=null;
 function foliageBox(){return {lo:[Infinity,Infinity,Infinity],hi:[-Infinity,-Infinity,-Infinity],r0:Infinity,r1:0,d0:Infinity,d1:0,u0:Infinity,u1:0,status:1};}
 function foliageAdd(b,x,z,y,r,d,u){const a=b.lo,v=b.hi;
  if(x<a[0])a[0]=x;if(x>v[0])v[0]=x;if(z<a[1])a[1]=z;if(z>v[1])v[1]=z;if(y<a[2])a[2]=y;if(y>v[2])v[2]=y;
  if(r<b.r0)b.r0=r;if(r>b.r1)b.r1=r;if(d<b.d0)b.d0=d;if(d>b.d1)b.d1=d;if(u<b.u0)b.u0=u;if(u>b.u1)b.u1=u;}
 function foliageBounds(b,q){if(!q)return 2;if(b.lo[0]===Infinity)return 0;const l=b.lo,h=b.hi,xy=q.rallyXY;let result=2;
  for(let i=0;i<24;i+=4){const a=q[i],d=q[i+1],c=q[i+2],r=xy?xy[i>>2]:Math.hypot(a,d),offset=q[i+3],
   far=a*(a<0?l[0]:h[0])+d*(d<0?l[1]:h[1])+c*(c<0?l[2]:h[2])+offset+b.r1*r+c*(c<0?b.d0:b.u1);
   if(far<-.017)return 0;
   const near=a*(a<0?h[0]:l[0])+d*(d<0?h[1]:l[1])+c*(c<0?h[2]:l[2])+offset+b.r0*r+c*(c<0?b.d1:b.u0);
   if(near<-.013)result=1;
  }return result;}
 function foliageTreePackets(source){let t=foliageTreeCache.get(source);if(t)return t;const bins=new Map,rows=[],all=foliageBox();
  for(const p of source){if(p.kind!=='tree')continue;const key=Math.floor(p.x/64)+':'+Math.floor(p.z/64);let b=bins.get(key);
   if(!b){b=foliageBox();bins.set(key,b);}foliageAdd(b,p.x,p.z,p.y,12,2,35);foliageAdd(all,p.x,p.z,p.y,12,2,35);rows.push({p,b,data:null});}
  t={bins:[...bins.values()],rows,all};foliageTreeCache.set(source,t);return t;}
 function foliageLeaves(bin){let t=foliageRowCache.get(bin);if(t)return t;const b=foliageBox(),meshes=[];let range=0;
  for(const o of bin.rows){foliageAdd(b,o.x,o.z,o.y,o.w*(o.kind===1?6:2),o.h*.5,o.h*(o.kind===1?20:o.kind===0?3:1.7));if(o.mesh)meshes.push(o);range=Math.max(range,o.maxRange);}
  t={b,meshes,range};foliageRowCache.set(bin,t);return t;}
 function foliageVergePackets(source){let t=foliageVergeCache.get(source);if(t)return t;const bins=new Map,rows=[],all=foliageBox();
  for(let i=0;i<source.length;i+=16){const x=source[i],z=source[i+1],y=source[i+2],key=Math.floor(x/32)+':'+Math.floor(z/32);let b=bins.get(key);
   if(!b){b=foliageBox();bins.set(key,b);}foliageAdd(b,x,z,y,2,0,2);foliageAdd(all,x,z,y,2,0,2);rows.push({i,b});}
  t={bins:[...bins.values()],rows,all};foliageVergeCache.set(source,t);return t;}
 function foliageFrameTiles(){if(foliageTiles)return foliageTiles;foliageTiles=[];
  for(const t of tiles.values()){
   const tx=(t.ix+.5)*TILE,tz=(t.iz+.5)*TILE,td=Math.hypot(tx-cx,tz-cz);
   // Once per frame across all reflection, main and shadow passes.
   if(td>(small?790:1010)){if(t.floraPatch)t.floraPatch=null;if(t.floraTask)t.floraTask=null;}
   if(td<=(small?1680:2070))foliageTiles.push({t,td});
  }return foliageTiles;}
 function foliageVisible(td,pass){return pass===3?td<=380&&td<440:(pass===1||pass===2)?td<1100:true;}
 function foliageEase(v){v=clamp(v,0,1);return v*v*(3.-2.*v);}
 const foliageClock=typeof performance!=='undefined'&&performance.now?()=>performance.now():()=>Date.now();
 function foliageTask(t){const eco=globalThis.WorldUnderstory;
  return t.floraTask??=eco.buildSteps(world,t.ix,t.iz,(w,x,z,ed)=>ed<SHOULDER?driveHeight(w,x,z):lattice(w,x,z),{small,obstacles:t.features});}
 function foliageFinish(t){if(t.floraPatch)return t.floraPatch;const eco=globalThis.WorldUnderstory;
  if(!eco.buildSteps)return t.floraPatch=eco.build(world,t.ix,t.iz,(w,x,z,ed)=>ed<SHOULDER?driveHeight(w,x,z):lattice(w,x,z),{small,obstacles:t.features});
  const task=foliageTask(t),begin=foliageClock();let next;do{next=task.next();}while(!next.done);
  (stats.floraWarm??={completed:0,required:0}).required++;stats.floraWarm.requiredMs=foliageClock()-begin;
  t.floraTask=null;return t.floraPatch=next.value;
 }
 function foliageWarm(){const eco=globalThis.WorldUnderstory;if(!eco?.buildSteps)return;
  // A 32m-bin row's longest range is 400m compact, 560m desktop. A
  // tile's center to any root is <=181.02m. Outside that union the
  // original pass could not emit a row. Warm the nearest future tile
  // in short slices; when one is required, finish before drawing.
  const visibleRadius=(small?405:565)+.708*TILE,prewarm=small?170:218;
  const pending=foliageFrameTiles().filter(({t,td})=>!t.floraPatch&&td>visibleRadius&&td<=visibleRadius+prewarm).sort((a,b)=>a.td-b.td);
  if(!pending.length)return;const clock=foliageClock(),deadline=clock+(small?1.4:2.4);let n=0,done=0;
  for(const {t} of pending){const task=foliageTask(t);let next;
   do{next=task.next();n++;if(next.done){t.floraPatch=next.value;t.floraTask=null;done++;break;}}while(n<40&&foliageClock()<deadline);
   if(n>=40||foliageClock()>=deadline)break;
  }
  (stats.floraWarm??={completed:0,required:0}).completed+=done;stats.floraWarm.sliceMs=foliageClock()-clock;
 }
 // All foliage still uses the original WRC shaders, atlases and botanical meshes.
 const plantStreams={groups:Array.from({length:19},()=>[]),crowns:[],brush:[],blades:[],cpu:new Float32Array(32768),allocation:0};
 function drawPlants(mesh,card,matrix,pass,f,cfg){const groups=plantStreams.groups,cards=plantStreams.crowns,shrubs=plantStreams.brush,vergeCards=plantStreams.blades;for(const g of groups)g.length=0;cards.length=shrubs.length=vergeCards.length=0;
 const stage=typeof RallyStage!=='undefined'?RallyStage:null,planes=stage?.landscapePlanes(matrix,plantPlanes,6),eco=globalThis.WorldUnderstory;let warmed=0;const ease=foliageEase;
 for(const {t,td} of foliageFrameTiles()){
  if(!foliageVisible(td,pass))continue;
  const treeLimit=pass===3?190:small?1480:1860;
  if(td<treeLimit+182){
   const packet=foliageTreePackets(t.features),status=foliageBounds(packet.all,planes);
   if(status){for(const b of packet.bins)b.status=status===2?2:foliageBounds(b,planes);
    for(const rec of packet.rows){
     const {p,b}=rec;if(!b.status)continue;
     if(b.status===1&&planes&&!stage.insidePlant(planes,p.x,p.z,p.y,12,2,35))continue;
     // Leave the original exact Math.hypot in the accepted LOD path.
     const dx=p.x-cx,dz=p.z-cz;if(dx*dx+dz*dz>(treeLimit+.001)**2)continue;
     const d=Math.hypot(dx,dz);if(d>treeLimit)continue;
     const base=d<250?p.y+((p.rootTerrain??=lattice(world,p.x,p.z)-.055)-p.y)*ease((250.-d)/68.):p.y;
     let v=rec.data;if(!v){const crown=eco?(p.crown??=eco.canopy(p,p.biome)):null,g=crown?.group??p.group,a=p.heading,s=p.scale,wide=s*(crown?.width??1),high=s*(crown?.height??1),tint=p.tint*(crown?.tint??1);v=rec.data={g,cs:wide*Math.cos(a),sn:wide*Math.sin(a),high,tint};}
     const {g,cs,sn,high,tint}=v,model=pass===3?1:pass===1?0:1-ease((d-(small?71:90))/(small?69:84));
     if(model>.02)groups[g].push(p.x,p.z,base,0,cs,sn,high,1,tint,tint,tint,model);
     if(card&&model<.98){const c=cfg.cardMeta[g];if(c){const cover=(1-model)*(pass===0?ease(((small?1480:1860)-d)/(small?170:200)):1);if(cover>.025)cards.push(p.x,p.z,base,0,cs,sn,high,1,tint,tint,tint,1,c[0],c[1],c[2],g+.25*cover);}}
    }
   }
  }
  const eligible=(pass===3?155:pass===1||pass===2?300:small?405:565)+.708*TILE;
  if(!eco||td>eligible)continue;
  const p=foliageFinish(t);
  for(const bin of p.bins){
   const dx=bin.x-cx,dz=bin.z-cz,bd=Math.hypot(dx,dz);
   if(bd>(pass===3?115:pass===1||pass===2?205:small?405:565)+23||
     planes&&!stage.insidePlant(planes,bin.x,bin.z,bin.lo,26,2,bin.hi-bin.lo+2))continue;
   const leaf=foliageLeaves(bin),status=foliageBounds(leaf.b,planes);
   if(!status)continue;const rowRange=(pass===3?108:pass===1||pass===2?Math.min(200,leaf.range):leaf.range)+23;
   if(bd>rowRange+.001)continue;
   for(const o of (pass===3?leaf.meshes:bin.rows)){
    if(!card&&(!o.mesh||o.kind!==0)||pass===3&&!o.mesh)continue;
    const d2=(o.x-cx)**2+(o.z-cz)**2,r=pass===3?108:pass===1||pass===2?Math.min(200,o.maxRange):o.maxRange;
    if(d2>=r*r)continue;const d=Math.sqrt(d2);
    if(status===1&&planes&&!stage.insidePlant(planes,o.x,o.z,o.y,o.w*(o.kind===1?6:2),o.h*.5,o.h*(o.kind===1?20:o.kind===0?3:1.7)))continue;
    const cov=ease((r-d)/(r*.28));if(cov<.036)continue;
    if(o.kind===2){
     if(!card)continue;vergeCards.push(o.x,o.z,o.y,0,o.cs,o.sn,o.h,o.phase,o.r,o.v,o.b,o.g-19,1,1,0,19+.25*cov);continue;
    }
    const g=o.g,c=cfg.cardMeta[g];
    const model=o.kind===0&&o.mesh&&pass!==1?(pass===3?1:1-ease((d-r*.58)/(r*.18))):0;
    if(model>.02)groups[g].push(o.x,o.z,o.y,0,o.cs,o.sn,o.h,o.phase,o.r,o.v,o.b,model*cov);
    if(card&&c&&1-model>.025)(o.kind===1?cards:shrubs).push(o.x,o.z,o.y,0,o.cs,o.sn,o.h,o.phase,o.r,o.v,o.b,1,c[0],c[1],c[2],g+.25*cov*(1-model));
   }
  }
 }
 // Reuse the established WRC scan-based ground-cover card shader. The
 // world uses its own deterministic verge placement and a separate 4-vertex
 // strip draw, rather than submitting cards as multi-panel tree crowns.
 if(card&&globalThis.WorldVerge&&pass!==3){const near=small?130:200,far=small?205:295;
  for(const {t,td} of foliageFrameTiles()){if(!foliageVisible(td,pass)||td>far+Math.SQRT2*TILE*.5)continue;
   const source=t.vergeCards??=(globalThis.WorldVerge.cards(world,t.ix,t.iz,(w,x,z)=>driveHeight(w,x,z),{small}));
   const packet=foliageVergePackets(source),status=foliageBounds(packet.all,planes);if(!status)continue;
   for(const b of packet.bins)b.status=status===2?2:foliageBounds(b,planes);
   for(const rec of packet.rows){if(!rec.b.status)continue;const i=rec.i,x=source[i],z=source[i+1],y=source[i+2],dx=x-cx,dz=z-cz;
    if(dx*dx+dz*dz>(far+.001)**2)continue;const d=Math.hypot(dx,dz);
    if(d>=far||rec.b.status===1&&planes&&!stage.insidePlant(planes,x,z,y,2,0,2))continue;let fade=1-clamp((d-near)/(far-near),0,1);fade=fade*fade*(3-2*fade);
    if(fade<.035)continue;
    vergeCards.push(x,z,y,source[i+3],source[i+4],source[i+5],source[i+6],source[i+7],source[i+8],source[i+9],source[i+10],source[i+11],1,1,0,19+.25*fade);
   }
  }
 }
 if(pass===0)foliageWarm();
 // Aggregate visible instance rows into one VBO upload per render pass.
 // Species/LODs share geometry: no per-stem draw calls, buffers or textures.
 const streams=[cards,shrubs,vergeCards,...groups],floatCount=streams.reduce((n,a)=>n+a.length,0);
 if(!floatCount)return;
 let cpu=plantStreams.cpu;if(cpu.length<floatCount){let n=cpu.length;while(n<floatCount)n*=2;cpu=plantStreams.cpu=new Float32Array(n);}
 let at=0;const offsets=[];for(const a of streams){offsets.push(at*4);if(a.length)cpu.set(a,at);at+=a.length;}
 gl.bindBuffer(gl.ARRAY_BUFFER,plantBuffer);if(plantStreams.allocation<cpu.byteLength){gl.bufferData(gl.ARRAY_BUFFER,cpu.byteLength,gl.DYNAMIC_DRAW);plantStreams.allocation=cpu.byteLength;}
 gl.bufferSubData(gl.ARRAY_BUFFER,0,cpu,0,floatCount);
 const attributes=(n,stride,base)=>{for(let k=0;k<n;k++){gl.enableVertexAttribArray(5+k);gl.vertexAttribPointer(5+k,4,gl.FLOAT,false,stride,base+k*16);gl.vertexAttribDivisor(5+k,1);}};
 let drawCount=0;
 if(card&&(cards.length||shrubs.length||vergeCards.length)){
  bind(card,matrix,pass);gl.bindVertexArray(cfg.cardVAO);gl.bindBuffer(gl.ARRAY_BUFFER,plantBuffer);
  for(let i=0;i<3;i++){const a=streams[i];if(!a.length)continue;attributes(4,64,offsets[i]);gl.drawArraysInstanced(i===0?gl.TRIANGLES:gl.TRIANGLE_STRIP,0,i===0?(pass===0?(small?36:48):24):i===1?10:4,a.length/16);drawCount++;}
 }
 bind(mesh,matrix,pass);gl.bindVertexArray(cfg.plantVAO);gl.bindBuffer(gl.ARRAY_BUFFER,plantBuffer);
 for(let i=0;i<groups.length;i++){const a=groups[i],m=cfg.plantMeta[i];if(!a.length||!m)continue;attributes(3,48,offsets[i+3]);gl.drawArraysInstanced(gl.TRIANGLES,m[0],m[1],a.length/12);drawCount++;}
 (stats.vegetation??={})[pass]={draws:drawCount,crownInstances:cards.length/16,brushInstances:shrubs.length/16,bladeInstances:vergeCards.length/16,meshInstances:groups.reduce((n,g)=>n+g.length/12,0),streamBytes:floatCount*4};
 }
 return{prepare,prewarm,draw,drawPlants,stats,colliders:(x,z,r)=>colliders(world,x,z,r)};}
function vertexShader(src){if(globalThis.WorldUnderstory)src=WorldUnderstory.meshVertex(src);if(!src.includes('layout(location=4) in float surface;')||src.includes('layout(location=5)')||!src.includes('P=point;N=norm;'))return src;return src.replace('layout(location=4) in float surface;','layout(location=4) in float surface;\nlayout(location=5) in float coarseDelta;layout(location=6) in vec4 roadA;layout(location=7) in vec3 roadB;out vec4 worldRoadA;out vec3 worldRoadB;uniform vec4 worldOrigin;').replace('P=point;N=norm;','P=point;N=norm;worldRoadA=roadA;if(surface==2.25)worldRoadA.w=2.;worldRoadB=roadB;P.z+=coarseDelta*smoothstep(385.,540.,length(P.xy-worldOrigin.xy));');}
// Original WRC colour and light shaders remain untouched; only these world
// material branches are replaced. The atlas occupies the existing roadScan
// texture unit, not an additional unit on mobile GPUs.
const worldGLSL=`
uniform sampler2D roadScan;in vec4 worldRoadA;in vec3 worldRoadB;
vec3 worldScan(vec2 p,int tile){
 vec2 cell=vec2(float(tile%4),float(tile/4));
 vec2 span=vec2(496./2048.);vec2 q=(cell*512.+8.+fract(p)*496.)/2048.;
 vec2 gx=dFdx(p),gy=dFdy(p);
 // Periodic gutters and explicitly bounded derivatives prevent atlas bleed.
 float f=max(length(gx),length(gy)),k=min(1.,.015/max(.001,f));
 const vec3 averages[16]=vec3[16](vec3(.500,.501,.501),vec3(.500,.502,.500),vec3(.505,.502,.498),vec3(.503,.502,.498),vec3(.588,.502,.600),vec3(.615,.607,.586),vec3(.446,.382,.142),vec3(.449,.344,.189),vec3(.583,.453,.307),vec3(.425,.419,.340),vec3(.469,.502,.469),vec3(.501,.502,.499),vec3(.451,.421,.360),vec3(.362,.522,.519),vec3(.495,.496,.351),vec3(.507,.485,.540));
 return mix(textureGrad(roadScan,q,gx*span*k,gy*span*k).rgb,averages[tile],smoothstep(.025,.17,f));
}
vec3 worldTri(vec3 p,vec3 n,float scale,int tile){
 vec3 w=pow(abs(n)+.015,vec3(5.));w/=dot(w,vec3(1.));
 return worldScan(p.yz*scale,tile)*w.x+worldScan(p.xz*scale,tile)*w.y+worldScan(p.xy*scale,tile)*w.z;
}
float worldHash(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float worldNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(worldHash(i),worldHash(i+vec2(1,0)),f.x),mix(worldHash(i+vec2(0,1)),worldHash(i+1.),f.x),f.y);}
float worldFractal(vec2 p){return .54*worldNoise(p)+.29*worldNoise(p*2.03+15.)+.17*worldNoise(p*4.11+31.);}
vec3 worldRelief(vec3 n,vec3 p,float h,float w){vec3 dx=dFdx(p),dy=dFdy(p),r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2)/max(abs(det),.00045);return normalize(n-clamp(g,vec3(-.48),vec3(.48))*w);}
// LAND_SURFACE_V63: the scan numbers match the existing WRC source atlas.
// Colour scans: snow 03 (5), aerial grass/rock (6), leaf litter (7), arid
// ground (8), stone (9), shingle (12). Packed scans 2/4/10/13 use G relief
// only: their normal channels must never be interpreted as surface colour.
// Runtime layer state consumed by the existing WRC direct and ambient lights.
// Roughness is authored per material; normal and diffuse/AO data are measured.
float landRoughness=.87,landCavity=1.,landWetness=0.,landSeal=.45;
vec2 landTangentSlope(vec3 triplet){return clamp((triplet.rb-.5)*2.,vec2(-.60),vec2(.60));}
vec3 landNormal(vec3 n,vec2 slope,float strength){
 vec3 t=normalize(vec3(n.z,0.,-n.x)+vec3(1e-6));vec3 b=normalize(cross(n,t));
 return normalize(n+(t*slope.x+b*slope.y)*strength);
}
vec3 landResponse(vec3 encoded,vec3 n,vec3 v,float visibility){
 // Isotropic GGX NDF, correlated Smith masking and Schlick dielectric
 // Fresnel. The diffuse stage returns sqrt(linear); combine in linear light.
 float wet=clamp(landWetness*landSeal,0.,1.);
 float r=clamp(mix(landRoughness,max(.25,landRoughness*.59),wet),.25,.97);
 float nv=clamp(dot(n,v),.007,1.),nl=max(0.,dot(n,sunlight));
 vec3 halfVec=normalize(sunlight+v+vec3(.00001));float nh=max(0.,dot(n,halfVec)),vh=max(0.,dot(v,halfVec));
 float a=r*r,a2=a*a,den=nh*nh*(a2-1.)+1.;
 float distribution=a2/(3.141593*den*den);
 float smith=.5/max(.015,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
 float f0=mix(.029,.020,wet),fres=f0+(1.-f0)*pow(1.-vh,5.);
 float skyF=f0+(max(1.-r,f0)-f0)*pow(1.-nv,5.);
 vec3 highlight=keyLight*(distribution*smith*fres*nl*visibility);
 vec3 bounce=ambientLight*skyF*(.064+.13*(1.-r))*landCavity;
 vec3 linear=encoded*encoded*(1.-f0*.49)+min(highlight,vec3(.19+.17*(1.-r)))+bounce;
 return sqrt(max(vec3(0.),linear));
}
const mat2 landTurn=mat2(.782,.623,-.623,.782);
const mat2 landCross=mat2(.457,-.890,.890,.457);
float landLuma(vec3 c){return dot(c,vec3(.299,.587,.114));}
float landCover(float x,float lo,float hi,float aa){
 return smoothstep(lo-aa,hi+aa,x);
}
// A continuous, aperiodic, world-space field at three geological scales.
// Shortest scale is pixel-filtered. No camera-dependent random or tile ID.
vec4 landFields(vec2 q,vec2 warp,float footprint){
 vec2 r=landTurn*(q+warp*65.);
 float broad=worldNoise(r*.0057+vec2(16.3,-4.8));
 float groups=worldNoise(landCross*r*.0211+vec2(-28.7,18.4));
 float patches=worldNoise(landTurn*r*.061+vec2(9.2,13.1));
 float local=worldNoise(landCross*q*.195+warp*1.3-19.6);
 local=mix(local,.5,smoothstep(.64,3.8,footprint));
 return vec4(broad,groups,patches,local);
}

// Dynamic snow is not a uniform RGB glaze. Wind strips steep/exposed faces,
// leaves underlying dark aggregate readable, and settles in the low areas.
vec3 landDepositedSnow(vec3 base,vec3 normal,vec3 position,float cover,float already){
 vec2 p=position.xy;
 float broad=worldNoise(landTurn*p*.023+vec2(1.27,-9.3));
 float narrow=worldNoise(landCross*p*vec2(.025,.097)+vec2(broad,-broad));
 float slope=length(normal.xy)/max(.24,abs(normal.z));
 float windward=dot(normal.xy,vec2(.90,-.44));
 float site=clamp(.38+.30*broad+.27*narrow-.52*slope-.32*windward,0.,1.);
 float amount=smoothstep(.04,.82,cover)*(1.-.58*already)*smoothstep(.16,.66,site+.26*cover);
 float luminance=landLuma(base),speck=landLuma(worldScan(p*.282+vec2(.31*broad,.37*narrow),5));
 vec3 snow=mix(vec3(.686,.771,.833),vec3(.929,.962,.974),clamp(.25+.48*site+.55*(speck-.60),0.,1.));
 return mix(base,snow*(.88+.20*luminance),amount*.85);
}
vec4 worldRoadLayer(int code,vec2 q,vec2 route,vec2 warp,float variation,float edge,float unit,float rut,float stripe,float meso,float micro,bool verge,vec3 fine,vec3 mineral,float apron){
 bool paved=code<=1,snowPacked=code>=5;
 int i=code<=1?0:code==2?1:code==3?10:code==4?2:4;
 vec2 st=snowPacked?mix(q*.31,route*vec2(.28,.29),apron):q*.44+warp*.10;
 vec3 scan=worldScan(st,i),chips=worldScan(mat2(.62,.78,-.78,.62)*q*.16+warp*.2,i);
 float aggregate=.67*scan.g+.33*chips.g,deposits=smoothstep(.67,1.08,edge+.19*(chips.g-.5)+.08*variation);
 vec3 base=code==0?vec3(.29,.30,.305):code==1?vec3(.225,.24,.25):code==2?vec3(.59,.51,.405):code==3?vec3(.56,.39,.25):code==4?vec3(.69,.50,.31):code==5?vec3(.83,.877,.91):vec3(.57,.67,.74);
 vec3 c=base*(.75+.76*aggregate+.13*(variation-.5));
 if(verge){
  float u=clamp((edge-1.)*max(3.,abs(C.r))/3.6,0.,1.),outer=smoothstep(.05,.83,u+.10*(variation-.5));
  vec3 vergeEarth=worldScan(q*.42+warp*.28,snowPacked?5:8),grass=worldScan(q*.13+warp*.13,6);
  float g=dot(grass,vec3(.26,.63,.11));vec3 green=mix(vec3(.15,.205,.075),vec3(.45,.48,.20),clamp(.31+.95*g+.26*variation,0.,1.));
  vec3 dry=worldScan(q*.42+warp*.28,8)*vec3(1.07,.94,.83),snow=mix(vec3(.64,.69,.73),vec3(.91,.94,.96),dot(worldScan(q*.24,5),vec3(.3,.59,.11)));
  vec3 natural=mix(mix(green,dry,clamp(C.g,0.,1.)),snow,clamp(C.b,0.,1.));
  vec3 edgeColor=paved?vec3(.32,.32,.30)*(.75+.42*chips.g):snowPacked?snow:vec3(.55,.46,.35)*(.72+.46*chips.g);
  c=mix(edgeColor,natural,outer);
 }else if(paved){
  float patchWear=smoothstep(.37,.78,.64*variation+.36*chips.g);
  c*=.87+.22*patchWear-.10*rut-.04*stripe;
  c=mix(c,mineral*vec3(.69,.68,.64),deposits*.23);
  float crackWave=route.x/max(3.,abs(C.r))-.18*sin(route.y*.092+1.8*sin(route.y*.034))-.47+.08*(chips.r-.5);
  float crack=(1.-smoothstep(.004,.012+unit*.9,abs(crackWave)))*smoothstep(.57,.82,variation)*meso;
  c*=1.-crack*.34;
 }else if(snowPacked){
  vec3 crust=vec3(.83,.89,.95)*(.83+.28*aggregate);
  vec3 compact=mix(vec3(.46,.53,.59),vec3(.66,.74,.79),.33+.52*variation);
  c=mix(crust,compact*(.84+.30*chips.g),clamp(rut*.68+stripe*.18,0.,1.));
  c=mix(c,crust,deposits*.85);
 }else{
  float loose=clamp(.25+.55*deposits+.19*variation-.26*rut,0.,1.);
  c*=1.-.22*rut-.14*stripe;
  c=mix(c,mineral*(code==4?vec3(1.3,1.10,.83):vec3(1.10,1.04,.91)),loose*.52);
 }
// ROAD_FACIES_V63: irregular resurfacing and driven wheel pairs in physical
// metres. The WRC scan's G already contains AO-weighted measured diffuse;
// do not use packed normal R/B as a colour. No generated marks in junctions.
float laneHalf=max(3.,abs(C.r)),wander=.14*(variation-.5)+.095*(chips.g-.5);
float fromLane=abs(abs(route.x)-.50*laneHalf-wander);
float wheel=(1.-smoothstep(.14,.59+unit*.18,abs(fromLane-.79)))*apron;
float age=worldNoise(landCross*q*.027+vec2(31.4,5.2));
float crumbs=worldNoise(landTurn*q*.106+warp*.35-9.2);
if(!verge&&code<=1){
 // PAVED_FACIES_V63_2: weathering follows resurface history, water run-off
 // and the two wheel paths per lane. Metric scan sizes and bounded contrast
 // distinguish oxidised aggregate and newer tar without manufacturing potholes.
 vec2 roadP=mix(landTurn*q,route,apron);
 float carriage=worldNoise(roadP*vec2(.135,.033)+vec2(23.7,-30.1)+warp*.29);
 float patchBody=worldNoise(roadP*vec2(.31,.052)+vec2(-8.2,71.6)+vec2(crumbs,age)*.48);
 float chipEdge=(chips.g-.50)*.085+(fine.g-.50)*.035;
 float fresh=smoothstep(.588,.646,.55*patchBody+.27*carriage+.18*age+chipEdge);
 float fatigue=smoothstep(.25,.80,.46*crumbs+.32*carriage+.22*variation);
 vec3 dryOld=vec3(1.083,1.082,1.067),sealed=vec3(.802,.818,.834);
 c*=mix(vec3(.827,.846,.866),dryOld,clamp(.15+.64*fatigue+.22*age,0.,1.));
 c*=mix(vec3(1.),sealed,fresh);
 // Road-aligned pairs with meandering wet/dry breaks, not permanent painted lines.
 float glide=.16*(worldNoise(vec2(roadP.y*.044,sign(route.x)*6.7))-.5)+.072*(chips.g-.5);
 float centre=abs(abs(route.x)-laneHalf*.51-glide);
 float beds=(1.-smoothstep(.12,.66,abs(centre-.79)))*apron;
 float polished=beds*(.35+.65*smoothstep(.22,.73,.62*carriage+.38*crumbs))*(1.-.76*fresh);
 c*=1.-.148*polished;
 // Short irregular bitumen seal repairs. Fragment footprint widens then fades
 // the real 3–7 cm lines in the distance instead of producing black glitter.
 float fault=worldNoise(roadP*vec2(.235,.115)+vec2(52.7,7.8)+warp*1.08+vec2(chips.g-.5)*.087+vec2(worldNoise(q*.61+6.3)-.5)*.052);
 float tuftSeal=worldNoise(landTurn*q*.41+vec2(91.7,-52.4));
 float aaSeal=max(.0028,fwidth(fault)),fh=abs(fault-.516);
 float seam=(1.-smoothstep(.0028,.006+aaSeal,fh))*
            smoothstep(.39,.66,.58*patchBody+.42*variation)*smoothstep(.35,.68,.67*crumbs+.33*tuftSeal)*meso*(1.-.72*fresh)*apron;
 c*=1.-.195*seam;
 // Surveyed WRC asphalt scan: its G is measured diffuse × AO; R/B are not paint.
 float fines=clamp((scan.g-.47)*.52+(chips.g-.48)*.25,-.15,.20);
 c*=1.+fines*(.55+.45*micro)*(1.-.74*fresh)*(1.-.32*polished);
 float dust=smoothstep(.67,.99,edge+.14*(variation-.5))*(.38+.50*age);
 c=mix(c,mix(c*vec3(1.037,1.019,.975),mineral*vec3(.73,.70,.65),.22),dust*.31);
}else if(!verge&&code>=2&&code<=4){
 float laneWear=wheel*(.55+.39*smoothstep(.24,.73,crumbs));
 float looseFringe=smoothstep(.65,.97,edge+.16*(age-.50))*(1.-laneWear);
 c*=1.-laneWear*(code==4?.093:.145);
 c=mix(c,mineral*(code==4?vec3(1.31,1.11,.82):vec3(1.13,1.04,.91)),.33*looseFringe);
}
// Keep the existing normalized road material weights, worn paint and metre-
// matched shoulder blend; this mix only alters the surface inside a layer.
 c*=1.+micro*(aggregate-.5)*.43+meso*(chips.g-.5)*.26;
 float h=(scan.g-.5)*(paved?.025:snowPacked?.038:.084)+(fine.g-.5)*.016;
 return vec4(c,h);
}
`;
function shade(program,src){if(program==='Foliage'&&globalThis.WorldUnderstory)src=WorldUnderstory.meshFragment(src);if(program!=='Forest floor')return src;const start=src.indexOf('if(tag==2){'),end=src.indexOf('}else if(tag==22||tag==27){',start);if(start<0||end<0)throw Error('World terrain shader material layout changed');src=src.replace('if(tag==2&&passKind==0)c=footprint(c,P,direct);','if(tag==2)c=landResponse(c,normal,-normalize(ray),direct);if(tag==2&&passKind==0)c=footprint(c,P,direct);');src=src.slice(0,start)+`if(tag==2){
// LAND_SURFACE_V63: biome weights interpolate across tiles; material masks live
// in world metres. Retain WRC's coloured scan + second diagonal scan + clods
// approach and actual texture periods; new broad masks replace stage-only UVs.
float snow=clamp(C.r,0.,1.),arid=clamp(C.g,0.,1.),wood=clamp(C.b,0.,1.);
float alpine=clamp(uv.x,0.,1.),canyon=clamp(uv.y,0.,1.);
float temperate=max(0.,1.-snow-arid);
vec2 q=P.xy;float span=max(length(dFdx(P)),length(dFdy(P)));
float nearDetail=1.-smoothstep(.16,1.20,span),aa=min(.065,span*.002);
vec2 warp=vec2(worldNoise(q*.0039+vec2(17.,-31.)),worldNoise(landCross*q*.0053+vec2(-8.6,21.3)))-.5;
vec4 f=landFields(q,warp,span);
float mass=f.x,hummock=f.y,landPatch=f.z,tuft=f.w;
// WINTER_ROAD_BANK_V63_FRAG. Melt reveals clumps instead of colouring the
// whole verge pale green. The camera sees settled islands a few metres off
// the road, then the genuine local vegetation, with cold-facing shelter.
float ploughBand=clamp(-uv.y,0.,1.);
if(ploughBand>.0002){
 float contour=.51+.35*(landPatch-.5)+.29*(tuft-.5)+.23*(hummock-.5)+.08*(mass-.5);
 float powderPatch=landCover(ploughBand,clamp(contour-.11,.12,.81),clamp(contour+.13,.31,.96),aa);
 float tuftCover=mix(tuft,worldNoise(landTurn*q*.54+warp*.48+vec2(12.8,-6.1)),nearDetail*.70);
 float exposedTufts=smoothstep(.46,.77,tuftCover)*(.28+.14*(1.-ploughBand));
 float snowy=powderPatch*clamp(.824+.09*dot(n.xy,vec2(.66,.75))-exposedTufts,.42,.91);
 snow=1.-(1.-snow)*(1.-snowy);
 temperate=max(0.,1.-snow-arid);
}
vec2 phase=warp*.49+vec2(.51*landPatch-.3*hummock,.46*hummock+.15*mass);
vec2 diagonal=landTurn*q;
float slope=length(n.xy)/max(abs(n.z),.24);
float steep=landCover(slope,.27,.79,aa);
float facing=clamp(dot(n.xy,vec2(.90,-.44)),-1.,1.);
float lightSide=clamp(dot(n.xy,vec2(.48,.88)),-1.,1.);
float stony=landCover(.40*mass+.39*hummock+.21*landPatch,.54,.73,aa);
float geo=.27*mass+.42*hummock+.31*landPatch;
vec3 shingle=worldScan(landCross*q*.369+phase*.42,12);
float pebble=landLuma(shingle),height=0.,rough=0.,cavity=0.,seal=0.;vec2 microSlope=vec2(0.);
vec3 col=vec3(0.);
// Continuous planar -> escarpment projection: cliffs show vertical geology
// instead of elongating tiny horizontal texels down a wall.
vec3 stone=worldScan(landCross*q*.185+phase,9);
if(slope>.40){
 vec2 face=vec2(dot(q,vec2(.859,.512)),P.z);
 vec3 faceStone=worldScan(face*vec2(.17,.22)+phase,9);
 stone=mix(stone,faceStone,smoothstep(.40,.94,slope));
}
float mineral=landLuma(stone);
if(temperate>.00001){
 float forest=clamp(wood/temperate,0.,1.),high=clamp(alpine/temperate,0.,1.);
 // WRC Ouninpohja: 11.63 m aerial grass scan, 2.04 m diagonal detail.
 vec3 field=worldScan(q*.086+phase*.53,6);
 vec3 detail=worldScan(diagonal*.49+phase,6);
 // Leaf fragments stay at Fir Pass scale, not giant tan spots at the horizon.
 vec3 leaves=worldScan(landCross*q*.46+phase*.62,7);
 float blade=landLuma(field),seedHeads=landLuma(detail),litter=landLuma(leaves);
 float thin=landCover(.50*mass+.28*hummock+.22*landPatch+.23*lightSide,.41,.65,aa);
 float wet=landCover(.44*(1.-mass)+.32*hummock+.24*landPatch-.19*lightSide,.49,.71,aa);
 float growth=clamp(.45+2.0*(blade-.375)+.95*(seedHeads-.37)+.42*(landPatch-.5)+.27*(tuft-.5),0.,1.);
 // Finnish grass endpoints (rich spring green and fresh seed heads);
 // older fescue, moss and clover hue separate coherent patches in between.
 vec3 grass=mix(vec3(.157,.251,.077),vec3(.489,.604,.222),growth);
 grass*=mix(vec3(1.),vec3(1.17,.98,.79),thin*.67);
 vec3 moss=mix(vec3(.119,.203,.071),vec3(.301,.383,.117),growth);
 grass=mix(grass,moss,wet*(.54+.30*forest));
 // Dark humus and sun-exposed broken soils follow eroded sparse patches,
 // not uniform moss noise. Warm real leaves occur predominantly in woods.
 float duff=landCover(.17*mass+.43*hummock+.27*landPatch+.13*tuft+.24*forest-.12*wet,.59,.74,aa);
 float soil=landCover(.38*(1.-mass)+.32*landPatch+.15*tuft+.15*stony+.35*steep,.61,.78,aa);
 vec3 humus=mix(vec3(.238,.167,.099),leaves*vec3(.87,.83,.78),.69);
 vec3 earth=mix(vec3(.410,.330,.234),shingle*vec3(1.09,.93,.80),.49)*(.76+.46*pebble);
 vec3 turf=mix(grass,humus,duff*(.38+.54*forest));
 turf=mix(turf,earth,soil*(.56+.25*thin));
 // Separate grey exposed rock from actual ochre pigment in the scanned
 // meadow; combine with hillslope/altitude rather than scatter white dots.
 float barren=landCover(.42*steep+.21*stony+.14*landPatch+.14*tuft+.22*high+.10*lightSide,.49,.70,aa);
 turf=mix(turf,mix(stone*vec3(.98,1.00,1.07),shingle,.26),barren*.89);
 turf*=1.+.46*(blade-.375)+nearDetail*(.77*(seedHeads-.375)+.33*(pebble-.425));
 // The WRC brown-mud triplet stores measured tangent X/Y in R/B and
 // diffuse multiplied by measured cavity AO in G. Apply it to exposed
 // soil/leaf-bed material, not to every meadow pixel at full strength.
 vec3 organicG=worldScan(diagonal*.49+phase,10);
 float organ=clamp(.24+.51*duff+.46*soil+.28*wet,.16,.93);
 microSlope+=temperate*(transpose(landTurn)*landTangentSlope(organicG))*organ*.70;
 float cavityG=clamp((organicG.g-.5)*1.8,-.33,.30);
 turf*=1.+cavityG*organ*.44*nearDetail;
 rough+=temperate*clamp(.908-.075*barren-.094*wet*duff-.041*cavityG,.66,.95);
 seal+=temperate*clamp(.13+.59*barren+.46*soil+.18*wet,.1,.93);
 cavity+=temperate*(.91+.09*organicG.g);
 col+=temperate*turf;
 height+=temperate*((seedHeads-.37)*.068+(litter-.35)*.043*duff+(mineral-.40)*.086*barren);
}
if(arid>.00001){
 float canyonShare=clamp(canyon/arid,0.,1.);
 // WRC Monte Lerno: dry ground/rocks at 4.24 m, packed gravelly sand
 // height, shingle at 2.71 m. The two RGB mineral scans below are colour.
 vec3 reg=worldScan(q*.236+phase*.6,8);
 vec3 sandPack=worldScan(diagonal*.49+phase,2);float sandG=sandPack.g,regL=landLuma(reg);
 // In the lee: long deposited sand tongues. Runnels and fans are noisy
 // flow fields with branching width change, not periodic sine stripes.
 vec2 wind=landCross*(q+warp*71.);
 float braid=worldNoise(wind*vec2(.008,.043)+vec2(-11.7,5.2));
 float rip=worldNoise(wind*vec2(.052,.32)+vec2(.64*landPatch,-.37*hummock));
 rip=mix(rip,.5,smoothstep(.48,2.6,span));
 float wash=(1.-landCover(abs(braid-(.405+.16*mass)),.024,.142,aa))*landCover(.67*hummock+.33*landPatch,.25,.56,aa);
 float dune=landCover(.38*mass+.36*braid+.26*landPatch-.27*steep-.22*facing,.46,.69,aa);
 vec3 ochre=mix(vec3(.526,.324,.184),vec3(.750,.546,.330),clamp(.48+1.55*(regL-.47)+.49*(mass-.5),.02,.97));
 vec3 sand=mix(vec3(.649,.465,.279),vec3(.793,.630,.424),clamp(.37+1.5*(sandG-.50)+.43*landPatch+.26*(rip-.5),0.,1.));
 vec3 earth=mix(ochre,reg*vec3(1.11,1.01,.91),.56);
 vec3 fan=mix(shingle*vec3(1.10,.98,.81),reg*vec3(.80,.89,1.02),.32);
 // Deposited sand is interrupted by coarse deflation pavement. The
 // photographed coarse scan shears its edge rather than random pixel grit.
 float pebbly=landCover(.36*(1.-mass)+.23*(1.-hummock)+.23*landPatch+.18*tuft+.20*wash+.24*(pebble-.425),.47,.70,aa);
 earth=mix(earth,sand,dune*(.91-.25*canyonShare));
 vec3 lag=mix(reg*vec3(1.05,.96,.84),shingle*vec3(1.16,1.00,.79),.62);
 earth=mix(earth,lag,pebbly*(.39+.36*wash));
 earth=mix(earth,fan,clamp(.79*wash+.39*stony*(1.-dune),0.,.91));
 // Non-periodic dipping beds are revealed only on outcrops; otherwise
 // they would look like painted zebra stripes across the flat desert.
 float bed=worldNoise(vec2(P.z*.139+dot(q,vec2(.0009,-.0013))+1.55*hummock,wind.x*.005+mass));
 float iron=landCover(.46*mass+.30*landPatch+.24*bed,.42,.66,aa);
 vec3 beds=mix(vec3(.710,.515,.355),vec3(.463,.265,.167),iron)*(.86+.36*(mineral-.36)+.16*bed);
 float escarp=clamp(.80*steep+.48*stony+.18*hummock-.21,0.,.94);
 earth=mix(earth,beds,canyonShare*(.16+.83*escarp));
 // Wind ripplelets appear only in deposited tongues. Filter unresolved
 // wave cycles by pixel footprint and break them in stone deposits.
 float wavePhase=wind.y*.91+1.29*worldNoise(wind*vec2(.10,.19)+phase)+wind.x*.035+rip*1.37;
 float ridgelet=.5-.5*cos(6.283185*wavePhase);
 float rippleCover=(1.-smoothstep(.10,.42,fwidth(wavePhase)))*dune*(1.-pebbly)*(.27+.54*landPatch);
 float sandRelief=(ridgelet*ridgelet-.375)*rippleCover;
 earth*=1.+.61*(regL-.47)+nearDetail*(1.02*(sandG-.50)+.55*(pebble-.425)+.055*sandRelief);
 earth*=.93+.095*mass+.065*landPatch;
 height+=arid*sandRelief*.018;
 vec3 rockG=worldScan(landCross*q*.32+phase,3);
 float hardSurface=clamp(.12+.55*wash+.39*stony+.27*escarp-.34*dune,0.,.92);
 vec2 sandSl=transpose(landTurn)*landTangentSlope(sandPack);
 vec2 pebbleSl=transpose(landCross)*landTangentSlope(rockG);
 microSlope+=arid*mix(sandSl*.63,pebbleSl*.91,hardSurface);
 earth*=1.+.47*(rockG.g-.50)*hardSurface*nearDetail;
 rough+=arid*clamp(.869+.058*dune-.125*hardSurface-.12*(rockG.g-.50),.66,.96);
 seal+=arid*clamp(.15+.57*hardSurface+.15*wash,.13,.91);
 cavity+=arid*(.89+.16*mix(sandG,rockG.g,hardSurface));
 col+=arid*earth;
 height+=arid*((sandG-.50)*(.038+.018*dune)+(pebble-.43)*(.030+.078*wash)+(regL-.47)*.055+(rip-.5)*dune*.016);
}
if(snow>.00001||alpine>.00001){
 // Vargåsen 03 scan uses 0.282 cycles/m, 0.94 diagonal, not coloured
 // procedural speckles. Only the disturbed/exposed facets use its dark rock.
 vec3 blanket=worldScan(q*.282+phase*.43,5),bits=worldScan(diagonal*.94+phase,5);
 float snowL=landLuma(blanket),crystal=landLuma(bits);
 vec2 wind=landCross*(q+warp*73.);
 float lee=worldNoise(wind*vec2(.014,.053)+vec2(23.3,-14.6));
 float flute=worldNoise(wind*vec2(.054,.247)+vec2(1.1*landPatch,.72*hummock));
 flute=mix(flute,.5,smoothstep(.64,3.2,span));
 float exposed=landCover(.30*steep+.27*stony+.21*mass+.12*landPatch+.24*facing+.23*(1.-lee),.47,.69,aa);
 float windward=landCover(.28*mass+.24*landPatch+.28*(1.-lee)+.20*flute+.22*facing,.40,.68,aa);
 float settle=landCover(.51*lee+.28*hummock+.21*landPatch-.23*facing-.15*steep,.42,.68,aa);
 vec3 powder=mix(vec3(.682,.757,.829),vec3(.926,.956,.985),clamp(.42+.64*(snowL-.61)+.49*settle+.13*(flute-.5),0.,1.));
 vec3 crust=mix(vec3(.555,.651,.737),vec3(.792,.863,.910),clamp(.42+1.13*(snowL-.61)+.36*flute,0.,1.));
 vec3 winter=mix(powder,crust,windward*(.91-.49*settle));
 // Hard blue-grey pockets occupy wind-scoured compact crust only.
 float hard=windward*(1.-settle)*landCover(.53*hummock+.47*landPatch,.58,.76,aa);
 winter=mix(winter,vec3(.527,.649,.715)*(.91+.25*crystal),hard*.54);
 float brokenShelf=landCover(.48*stony+.25*steep+.15*tuft+.12*(1.-lee)+.21*facing,.43,.70,aa);
 float darkStone=1.-smoothstep(.36,.63,snowL+.07*(crystal-.60));
 float rock=clamp(exposed*(.37+.69*darkStone)+brokenShelf*darkStone*.46+.16*windward*darkStone,0.,.93);
 winter=mix(winter,mix(stone*vec3(.88,.932,1.01),shingle*vec3(.88,.93,1.02),.27),rock);
 winter*=.946+.078*settle+.037*(lee-.5);
 winter*=1.+nearDetail*(.39*(crystal-.605)+.24*(snowL-.605)+.064*(flute-.50)*(1.-hard));
 // Increasingly patchy snow in alpine cols. Thresholds are shared across
 // tile and biome borders; no mountain-wide colour swap at the snowline.
 float highSnow=alpine*landCover(.50*lee+.26*hummock+.24*landPatch+.07*clamp((P.z-720.)/180.,-1.,1.)-.25*steep,.57,.74,aa)*.67;
 col=mix(col,max(temperate+arid,.00001)*winter,clamp(highSnow/max(.0001,temperate+arid),0.,1.));
 // Packed snow 04 includes the source’s oriented channels; remove its
 // non-neutral average. Use this compacted detail in wind-scoured pockets
 // rather than putting the scan’s parallel vehicle ruts on fresh powder.
 vec3 snowPack=worldScan(landCross*q*.74+phase,4);
 vec2 snowNormal=clamp((snowPack.rb-vec2(.588,.600))*2.,vec2(-.50),vec2(.50));
 microSlope+=snow*(transpose(landCross)*snowNormal)*(.12+.39*hard+.16*windward);
 winter*=1.+(snowPack.g-.503)*(.10+.15*windward)*nearDetail;
 rough+=snow*clamp(.886-.16*windward-.37*hard-.065*rock,.32,.93);
 seal+=snow*clamp(.24+.52*hard+.30*rock,.20,.97);
 cavity+=snow*(.94+.085*snowPack.g);
 col+=snow*winter;
 height+=snow*((crystal-.61)*.029+(snowL-.61)*.031+(mineral-.40)*rock*.053+(flute-.50)*.035);
}
c=clamp(col,vec3(.022),vec3(.992));
landRoughness=clamp(rough,.31,.95);landCavity=clamp(cavity,.73,1.);landSeal=clamp(seal,.1,.96);
if(passKind==0&&nearDetail>.004){
 n=worldRelief(n,P,height,nearDetail*.77);
 n=landNormal(n,microSlope,nearDetail);
}
 }else if(tag>=50&&tag<=58){
 // Each road vertex carries all seven physical weights from geography.
 // Neighboring arms and apron converge to the exact same material mix.
 // Evaluate only occupied layers: usually one, two through a transition.
 bool verge=tag==57||tag==58;
 vec2 q=P.xy,route=vec2(uv.x*max(3.,abs(C.r)),uv.y),warp=vec2(worldNoise(q*.037+7.),worldNoise(q*.037-16.))-.5;
 vec3 fine=worldScan(q*1.79+warp*.08,15),mineral=worldScan(q*.32+warp*.2,12);
 float variation=worldFractal(q*.047),edge=abs(uv.x),unit=max(.006,fwidth(uv.x)),apron=step(0.,C.r);
 float path=.025*sin(uv.y*.079)+.035*(fine.r-.5),lateral=abs(uv.x-path),trackPos=abs(lateral-.48);
 float rut=(1.-smoothstep(.06,.20,trackPos+.036*(fine.g-.5)))*apron;
 float stripe=(1.-smoothstep(.009,.035+unit,abs(lateral-.50+.019*(fine.g-.5))))*apron;
 float foot=max(length(dFdx(P.xy)),length(dFdy(P.xy))),micro=1.-smoothstep(.026,.145,foot),meso=1.-smoothstep(.075,.33,foot);
 float weights[7]=float[7](worldRoadA.x,worldRoadA.y,worldRoadA.z,worldRoadA.w,worldRoadB.x,worldRoadB.y,worldRoadB.z);
 float total=0.;vec4 blend=vec4(0.);
 for(int i=0;i<7;i++){float w=max(0.,weights[i]);if(w>.0003){blend+=w*worldRoadLayer(i,q,route,warp,variation,edge,unit,rut,stripe,meso,micro,verge,fine,mineral,apron);total+=w;}}
 if(total<.0001){blend=worldRoadLayer(clamp(tag-50,0,6),q,route,warp,variation,edge,unit,rut,stripe,meso,micro,verge,fine,mineral,apron);total=1.;}
 blend/=total;c=blend.rgb;
 if(passKind==0&&meso>.005&&!verge)n=worldRelief(n,P,blend.a,meso);
 // Painted lines dissolve as asphalt fraction disappears. A spatially
 // stable noise mask creates patchy loose material over old tar.
 float broken=smoothstep(.16,.30,fract(uv.y/11.5))*(1.-smoothstep(.68,.78,fract(uv.y/11.5)));
 float halfWidth=max(3.,abs(C.r)),px=uv.x*halfWidth,aa=max(.015,fwidth(px));
 float lane=(1.-smoothstep(.043,.071+aa,abs(px)))*broken*clamp(C.b,0.,1.),side=(1.-smoothstep(.038,.065+aa,abs(abs(px)-(halfWidth-.25))))*clamp(C.b,0.,1.);
 float asphaltWeight=clamp((weights[0]+weights[1])/total,0.,1.);
 float wear=smoothstep(.03,.92,asphaltWeight+.14*(variation-.5));
 c=mix(c,vec3(.84,.83,.76)*(.85+.23*fine.g),max(lane,side)*wear*(.75+.24*fine.g)*float(!verge));
 }else if(tag==59){
 vec2 p=P.xy*.14;vec3 wave=texture(grit,p+vec2(info.x*.014,0.)).rgb;float fres=pow(1.-max(0.,abs(dot(normalize(N),normalize(ray)))),3.);
 vec3 ripple=vec3(.027,.051,.046)*(.5+.5*sin(P.x*.44+P.y*.18+info.x*.67));
 c=mix(vec3(.064,.151,.176),vec3(.44,.60,.68),fres)*(.88+.24*wave.g)+ripple;
 `+src.slice(end);return src.replace('void main(){',worldGLSL+'\nvoid main(){');}
return {create,shade,vertexShader,driveHeight,colliders,layout:houses,makeTerrain,makeRoad,features,lattice,roadSupport,SHOULDER};
});

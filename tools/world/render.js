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
function driveHeight(world,x,z){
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
function colour(world,x,z){const m=world.biomeMix(x,z);return [m.snow||0,(m.desert||0)+(m.canyon||0),m.forest||0];}
function biomeUV(world,x,z){const m=world.biomeMix(x,z);return [m.alpine||0,m.canyon||0];}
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
 for(let k=0;k<budget;k++){const x=(ix+hash(ix,iz,k*3+101))*TILE,z=(iz+hash(ix,iz,k*3+102))*TILE,b=world.biomeAt(x,z);const U=hash(ix,iz,k*3+103);if(world.lakeAt?.(x,z)?.water)continue;const road=world.nearestRoad(x,z,24);if(road&&road.distance<(road.edge?.width||8)*.55+4)continue;if(out.some(o=>o.kind==='house'&&Math.hypot(o.x-x,o.z-z)<10))continue;const grove=clamp(.27+1.12*noise2(x,z,170,95),.15,1.05),density={snow:.23,alpine:.38,forest:.96,meadow:.44,desert:.38,canyon:.34}[b]||.32;if(U>density*(b==='forest'||b==='meadow'||b==='alpine'?grove:1))continue;const scale=.67+hash(ix,iz,k+600)*.92,heading=hash(ix,iz,k+700)*TAU,y=world.terrainHeight(x,z);
 if(b==='desert'||b==='canyon'){const types=b==='canyon'?['desert_sandstone_boulder','desert_sandstone_tower','desert_dry_scrub']:['desert_saguaro_tall','desert_saguaro_small','desert_agave','desert_dry_scrub','desert_sandstone_boulder'];const a=types[Math.floor(hash(ix,iz,k+800)*types.length)];out.push({x,z,y,kind:a.includes('stone')?'rock':'plant',asset:a,scale,heading,tint:.85+hash(ix,iz,k+900)*.3,r:a.includes('tower')?2:a.includes('boulder')?1:.3});}
 else {const group=b==='snow'?Math.floor(hash(ix,iz,k+800)*3):Math.floor(hash(ix,iz,k+800)*10);out.push({x,z,y,kind:'tree',group,scale,heading,tint:.85+hash(ix,iz,k+900)*.28,r:.34*scale});}}
 // Dense roadside trees in actual forest corridors. Every candidate is
 // anchored to a segment ID and stable tile, so collision and rendering
 // never depend on camera position or tile load order.
 if(!options.far&&(middle==='forest'||middle==='meadow'||middle==='alpine'))for(const seg of world.querySegments(ix*TILE-32,iz*TILE-32,(ix+1)*TILE+32,(iz+1)*TILE+32)){
  const e=seg.edge,a=seg.a,b=seg.b,d=Math.hypot(b.x-a.x,b.z-a.z);if(d<.5)continue;const dx=(b.x-a.x)/d,dz=(b.z-a.z)/d,mx=(a.x+b.x)*.5,mz=(a.z+b.z)*.5,biome=world.biomeAt(mx,mz);
  for(const side of [-1,1]){const id=Math.round(a.distance||0),seed=hash(e.id,id,side+190);if(seed>(biome==='forest'?.86:biome==='alpine'?.26:biome==='meadow'?.13:0))continue;
   const off=e.width*.5+5.8+7.5*hash(e.id,id,side+299),x=mx-side*dz*off,z=mz+side*dx*off;if(Math.floor(x/TILE)!==ix||Math.floor(z/TILE)!==iz||world.lakeAt?.(x,z)?.water||world.junctionAt?.(x,z,4))continue;
   const nr=world.nearestRoad(x,z,45);if(nr&&nr.distance<nr.width*.5+4.1)continue;if(out.some(o=>Math.hypot(o.x-x,o.z-z)<(o.kind==='house'?13:4.2)))continue;
   const scale=.85+.42*hash(e.id,id,side+600),g=Math.floor(hash(e.id,id,side+829)*10),y=world.terrainHeight(x,z);out.push({x,z,y,kind:'tree',group:g,scale,heading:seed*TAU,tint:.85+.29*hash(e.id,id,side+999),r:.34*scale});
  }
 }
 if(!options.far&&globalThis.WorldProps)for(const v of globalThis.WorldProps.candidates(world,ix,iz,assets,out,houses(world).houses,(w,x,z)=>driveHeight(w,x,z)))out.push(v);
 bucket.tiles.set(key,out);while(bucket.tiles.size>640)bucket.tiles.delete(bucket.tiles.keys().next().value);return out;}
function colliders(world,x,z,radius=8){const out=[],assets=assetsByWorld.get(world)||{};for(let ix=Math.floor((x-radius)/TILE);ix<=Math.floor((x+radius)/TILE);ix++)for(let iz=Math.floor((z-radius)/TILE);iz<=Math.floor((z+radius)/TILE);iz++)for(const o of features(world,ix,iz,assets))if(Math.hypot(o.x-x,o.z-z)<radius+o.r&&(o.kind!=='plant'))out.push(o);if(globalThis.WorldRoadside)for(const o of globalThis.WorldRoadside.colliders(world,x,z,radius))out.push(o);return out;}
function makeTerrain(world,ix,iz,step){const out=[],x0=ix*TILE,z0=iz*TILE,N=TILE/step+1,grid=[],coarse=new Map;function h(a,b){const k=tileKey(a,b);if(!coarse.has(k))coarse.set(k,landHeight(world,a,b));return coarse.get(k);}function coarseHeight(x,z){const a=Math.floor(x/COARSE)*COARSE,b=Math.floor(z/COARSE)*COARSE,u=(x-a)/COARSE,v=(z-b)/COARSE,A=h(a,b),B=h(a+COARSE,b),C=h(a+COARSE,b+COARSE),D=h(a,b+COARSE);return u>=v?A+(B-A)*u+(C-B)*v:A+(C-D)*u+(D-A)*v;}for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=x0+i*step,z=z0+j*step,y=landHeight(world,x,z),m=step===STEP?coarseHeight(x,z)-y:0;grid.push({x,z,y,m,c:colour(world,x,z),u:biomeUV(world,x,z)});}
 for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const v=[grid[j*N+i],grid[j*N+i+1],grid[(j+1)*N+i+1],grid[(j+1)*N+i]];const norms=v.map(p=>{const i=Math.round((p.x-x0)/step),j=Math.round((p.z-z0)/step),l=grid[j*N+Math.max(0,i-1)],r=grid[j*N+Math.min(N-1,i+1)],d=grid[Math.max(0,j-1)*N+i],u=grid[Math.min(N-1,j+1)*N+i],nx=(l.y-r.y)/Math.max(step,r.x-l.x),ny=(d.y-u.y)/Math.max(step,u.z-d.z),n=Math.hypot(nx,ny,1);return[nx/n,ny/n,1/n]});quad(out,v.map(p=>[p.x,p.z,p.y-.065]),v.map(p=>p.c),v.map(p=>p.u),2,v.map(p=>p.m),norms);}
 // The local lake polygon is tessellated in the same grid. Bank cells are
 // refined deterministically; only the water surface uses the fixed level.
 for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const x=x0+(i+.5)*step,z=z0+(j+.5)*step,L=world.lakeAt?.(x,z);if(!L?.water)continue;const p=[[x-step/2,z-step/2],[x+step/2,z-step/2],[x+step/2,z+step/2],[x-step/2,z+step/2]];if(p.some(q=>!world.lakeAt?.(...q)?.water))continue;quad(out,p.map(q=>[...q,L.lake.level+.015]),[.16,.29,.36],p.map(q=>[q[0]*.1,q[1]*.1]),59);}
 return out;}
const surfaceOrder=['tarmac','wet','gravel','dirt','sand','snow','ice'];
function roadWeights(world,edge,p){const m=world.roadTransition?.(edge,p.distance||0)?.weights||{[edge.surface]:1};return normalizeWeights(m,edge.surface);}
function normalizeWeights(m,fallback='tarmac'){const w=surfaceOrder.map(k=>Math.max(0,m?.[k]||0)),sum=w.reduce((a,b)=>a+b,0);if(sum<1e-6){w[Math.max(0,surfaceOrder.indexOf(fallback))]=1;return w;}return w.map(v=>v/sum);}
function makeRoad(world,ix,iz){const out=[];out.transition=[];const x0=ix*TILE,z0=iz*TILE;
 const junctions=(world.junctions||[]).filter(j=>j.x>=x0-24&&j.x<=x0+TILE+24&&j.z>=z0-24&&j.z<=z0+TILE+24);
 const fade=p=>{let f=1;for(const j of junctions){const d=Math.hypot(p.x-j.x,p.z-j.z),t=clamp((d-j.radius-1)/9,0,1);f=Math.min(f,t*t*(3-2*t));}return f;}
 for(const seg of world.querySegments(x0-40,z0-40,x0+TILE+40,z0+TILE+40)){
  const {edge,a,b}=seg;if(Math.floor((a.x+b.x)/(2*TILE))!==ix||Math.floor((a.z+b.z)/(2*TILE))!==iz)continue;
  const A=edge.points,idx=A.indexOf(a),prev=A[Math.max(0,idx-1)]||a,next=A[Math.min(A.length-1,idx+2)]||b;
  const side=(p,q)=>{const dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz)||1;return[-dz/l,dx/l];},sa=side(prev,b),sb=side(a,next),width=(edge.width||7)*.5,tag=roadTag[edge.surface]||50,shoulder=tag===55||tag===56?58:57,edgeWidth=SHOULDER,lanes=edge.lanes||2,wa=roadWeights(world,edge,a),wb=roadWeights(world,edge,b);
  const pos=(p,n,d)=>{const x=p.x+n[0]*d,z=p.z+n[1]*d,t=clamp((Math.abs(d)-width)/edgeWidth,0,1);return [x,z,driveHeight(world,x,z)+lerp(.020,.014,t)];},mark=(p)=>edge.major||tag<=51?fade(p):0;
  const pointAt=t=>({x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t),y:lerp(a.y,b.y,t),distance:lerp(a.distance,b.distance,t)}),wm=roadWeights(world,edge,pointAt(.5)),changing=wa.some((v,i)=>Math.abs(v-wb[i])>.001||Math.abs(v-wm[i])>.001),steps=changing?Math.max(1,Math.ceil((b.distance-a.distance)/2.8)):1;
  for(let k=0;k<steps;k++){const u=k/steps,v=(k+1)/steps,p=pointAt(u),q=pointAt(v),s0=[lerp(sa[0],sb[0],u),lerp(sa[1],sb[1],u)],s1=[lerp(sa[0],sb[0],v),lerp(sa[1],sb[1],v)],wp=changing?roadWeights(world,edge,p):wa,wq=changing?roadWeights(world,edge,q):wb;
   const bands=[[-width,0,tag],[0,width,tag]];for(let k=0;k<6;k++){const a=width+edgeWidth*k/6,b=width+edgeWidth*(k+1)/6;bands.push([-b,-a,shoulder],[a,b,shoulder]);}
   const col=(v,p)=>{const m=world.biomeMix(v[0],v[1]);return [width,(m.desert||0)+(m.canyon||0),m.snow||0];};
   for(const [l,r,t] of bands){
    const pts=[pos(p,s0,l),pos(q,s1,l),pos(q,s1,r),pos(p,s0,r)];const colours=t===shoulder?[col(pts[0],p),col(pts[1],q),col(pts[2],q),col(pts[3],p)]:[[width,lanes,mark(p)],[width,lanes,mark(q)],[width,lanes,mark(q)],[width,lanes,mark(p)]];quad(out,pts,colours,[[l/width,p.distance],[l/width,q.distance],[r/width,q.distance],[r/width,p.distance]],t,pts.map(p=>lattice(world,p[0],p[1],COARSE)+.26-p[2]));out.transition.push(...wp,...wq,...wq,...wp);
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
 return out;}
function makeMesh(gl,data){if(!data.length)return null;let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(let i=0;i<data.length;i+=13)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],data[i+j]-(j===2?Math.abs(data[i+12]):0));hi[j]=Math.max(hi[j],data[i+j]+(j===2?Math.abs(data[i+12]):0));}const vao=gl.createVertexArray(),vbo=gl.createBuffer(),ibo=gl.createBuffer(),weighted=data.transition?.length===data.length/13*7,stride=weighted?20:13,verts=new Float32Array(data.length/13*stride),n=data.length/52,indices=new Uint32Array(n*6);
 if(weighted){for(let i=0;i<data.length/13;i++){for(let j=0;j<13;j++)verts[i*stride+j]=data[i*13+j];for(let j=0;j<7;j++)verts[i*stride+13+j]=data.transition[i*7+j];}}else verts.set(data);for(let i=0;i<n;i++)indices.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW);let off=0;for(const [i,len] of (weighted?[3,3,2,3,1,1,4,3]:[3,3,2,3,1,1]).entries()){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,len,gl.FLOAT,false,stride*4,off);off+=len*4;}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);return{vao,vbo,ibo,count:indices.length,bytes:verts.byteLength+indices.byteLength,quads:n,bounds:[0,0,...lo,...hi]};}
function create(gl,world,loaded,params={}){const assets=loaded['world.assets']||loaded['world-assets.json']||loaded.worldAssets||{};assetsByWorld.set(world,assets);const small=params.small,tiles=new Map,plantBuffer=gl.createBuffer(),stats={tiles:0,quads:0,bytes:0,draws:0},farRadius=4100,nearRadius=small?650:850;let frame=null,cx=0,cz=0,tick=0;
 function drop(m){if(!m)return;gl.deleteBuffer(m.vbo);gl.deleteBuffer(m.ibo);gl.deleteVertexArray(m.vao);}
 function load(ix,iz,detail){const key=tileKey(ix,iz),dist=Math.hypot((ix+.5)*TILE-cx,(iz+.5)*TILE-cz);let tile=tiles.get(key),full=dist<(tile?.full?1750:1450),fine=dist<(tile?.fine?820:630),flora=dist<(tile?.flora?(small?1960:2370):(small?1720:2120));if(!tile){tile={ix,iz,stamp:tick,step:detail,terrain:makeMesh(gl,makeTerrain(world,ix,iz,detail)),road:makeMesh(gl,makeRoad(world,ix,iz)),features:features(world,ix,iz,assets,{far:!flora}),flora};tiles.set(key,tile);}else if(tile.step!==detail){drop(tile.terrain);tile.terrain=makeMesh(gl,makeTerrain(world,ix,iz,detail));tile.step=detail;}if(tile.flora!==flora){tile.features=features(world,ix,iz,assets,{far:!flora});tile.flora=flora;tile.full=undefined;}if(tile.full!==full||tile.fine!==fine){drop(tile.objects);const o=[];for(const el of tile.features)if(el.asset){if((el.kind==='house'?full:fine))flattenAsset(o,assets[el.asset],el);else if(el.kind==='house'||el.asset==='desert_sandstone_tower')proxyAsset(o,assets[el.asset],el);}if(fine&&globalThis.WorldVerge)for(const v of globalThis.WorldVerge.geometry(world,ix,iz,(w,x,z)=>driveHeight(w,x,z),{small}))o.push(v);if(full&&globalThis.WorldRoadside)for(const v of globalThis.WorldRoadside.geometry(world,ix,iz,(w,x,z)=>driveHeight(w,x,z),{small}))o.push(v);if(fine&&globalThis.WorldProps)for(const v of globalThis.WorldProps.accessGeometry(world,ix,iz,houses(world).houses,(w,x,z)=>driveHeight(w,x,z)))o.push(v);tile.objects=makeMesh(gl,o);tile.full=full;tile.fine=fine;}tile.stamp=tick;return tile;}
 let pending=[];
 function prepare(f){frame=f;cx=f.probeWorldOrigin?.[0]??f.eye[0];cz=f.probeWorldOrigin?.[1]??f.eye[1];const ix=Math.floor(cx/TILE),iz=Math.floor(cz/TILE),residentRadius=farRadius+370,span=Math.ceil(residentRadius/TILE),changed=!tick||ix!==prepare.ix||iz!==prepare.iz;
 if(changed){prepare.ix=ix;prepare.iz=iz;tick++;
 const req=[];for(let a=ix-span;a<=ix+span;a++)for(let b=iz-span;b<=iz+span;b++){const x=(a+.5)*TILE,z=(b+.5)*TILE,d=Math.hypot(x-cx,z-cz);if(d>residentRadius||x<world.bounds.minX-TILE||x>world.bounds.maxX+TILE||z<world.bounds.minZ-TILE||z>world.bounds.maxZ+TILE)continue;const key=tileKey(a,b),existing=tiles.get(key),detail=d<nearRadius?STEP:COARSE;if(existing){existing.stamp=tick;if(existing.step===detail&&existing.full===(d<(existing.full?1750:1450))&&existing.fine===(d<(existing.fine?820:630))&&existing.flora===(d<(existing.flora?(small?1960:2370):(small?1720:2120))))continue;}req.push([d,a,b,detail]);}req.sort((a,b)=>a[0]-b[0]);pending=req;
 // On initial entry establish the entire visible terrain before the first
 // frame. Afterwards, prefetch the outer ring incrementally, while keeping
 // already resident tiles outside the visible footprint through each turn.
 for(const [key,t] of tiles)if(t.stamp<tick&&Math.hypot((t.ix+.5)*TILE-cx,(t.iz+.5)*TILE-cz)>residentRadius+TILE){drop(t.terrain);drop(t.road);drop(t.objects);tiles.delete(key);}}
 const start=Date.now();let uploads=0;while(pending.length&&(tick===1||pending[0][0]<570||uploads<2&&Date.now()-start<5)){const [d,a,b,detail]=pending.shift();load(a,b,detail);uploads++;}
 if(changed||uploads){stats.tiles=tiles.size;stats.pending=pending.length;stats.quads=stats.bytes=0;for(const t of tiles.values())for(const m of [t.terrain,t.road,t.objects])if(m){stats.quads+=m.quads;stats.bytes+=m.bytes;}}}
 function bind(program,matrix,pass){gl.useProgram(program.p);if(program.u.vp)gl.uniformMatrix4fv(program.u.vp,false,matrix);if(program.u.passKind)gl.uniform1i(program.u.passKind,pass);if(program.u.worldOrigin)gl.uniform4f(program.u.worldOrigin,cx,cz,0,0);}
 function visible(t,matrix,pass){const x=(t.ix+.5)*TILE,z=(t.iz+.5)*TILE,d=Math.hypot(x-cx,z-cz);if(pass===3)return d<440;if(pass===1||pass===2)return d<1100;return d<farRadius+TILE;}
 function draw(program,matrix,pass){bind(program,matrix,pass);stats.draws=0;const stage=typeof RallyStage!=='undefined'?RallyStage:null,planes=stage?.landscapePlanes(matrix,new Float64Array(24),5);for(const t of tiles.values()){if(!visible(t,matrix,pass))continue;for(const m of [t.terrain,t.road,t.objects])if(m&&(!planes||stage.insideLandscape(m.bounds,planes))){gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_INT,0);stats.draws++;}}}
 function drawPlants(mesh,card,matrix,pass,f,cfg){const groups=Array.from({length:10},()=>[]),cards=[],vergeCards=[],stage=typeof RallyStage!=='undefined'?RallyStage:null,planes=stage?.landscapePlanes(matrix,new Float64Array(24),8);for(const t of tiles.values()){if(!visible(t,matrix,pass))continue;for(const p of t.features){if(p.kind!=='tree'||planes&&!stage.insidePlant(planes,p.x,p.z,p.y,10,1,28))continue;const d=Math.hypot(p.x-cx,p.z-cz),a=p.heading,s=p.scale,data=[p.x,p.z,p.y,0,s*Math.cos(a),s*Math.sin(a),s,1,p.tint,p.tint,p.tint,1];if(d<120&&pass!==1||pass===3&&d<190){groups[p.group].push(...data);}else if(card&&d<(small?1480:1860)){const c=cfg.cardMeta[p.group];if(c)cards.push(...data,c[0],c[1],c[2],p.group+.25);}}}
 // Reuse the established WRC scan-based ground-cover card shader. The
 // world uses its own deterministic verge placement and a separate 4-vertex
 // strip draw, rather than submitting cards as multi-panel tree crowns.
 if(card&&globalThis.WorldVerge&&pass!==3){const near=small?130:200,far=small?205:295;
  for(const t of tiles.values()){if(!visible(t,matrix,pass)||Math.hypot((t.ix+.5)*TILE-cx,(t.iz+.5)*TILE-cz)>far+Math.SQRT2*TILE*.5)continue;
   const source=t.vergeCards??=(globalThis.WorldVerge.cards(world,t.ix,t.iz,(w,x,z)=>driveHeight(w,x,z),{small}));
   for(let i=0;i<source.length;i+=16){const x=source[i],z=source[i+1],y=source[i+2],d=Math.hypot(x-cx,z-cz);
    if(d>=far||planes&&!stage.insidePlant(planes,x,z,y,2,0,2))continue;let fade=1-clamp((d-near)/(far-near),0,1);fade=fade*fade*(3-2*fade);
    const row=source.slice(i,i+16);const scale=.26+.74*fade;row[4]*=scale;row[5]*=scale;row[6]*=scale;vergeCards.push(...row);
   }
  }
 }
 const attributes=(n,stride)=>{for(let k=0;k<n;k++){gl.enableVertexAttribArray(5+k);gl.vertexAttribPointer(5+k,4,gl.FLOAT,false,stride,k*16);gl.vertexAttribDivisor(5+k,1);}};
 if(card&&cards.length){bind(card,matrix,pass);gl.bindVertexArray(cfg.cardVAO);gl.bindBuffer(gl.ARRAY_BUFFER,plantBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(cards),gl.DYNAMIC_DRAW);attributes(4,64);gl.drawArraysInstanced(gl.TRIANGLES,0,pass===0?(small?36:48):24,cards.length/16);}
 if(card&&vergeCards.length){bind(card,matrix,pass);gl.bindVertexArray(cfg.cardVAO);gl.bindBuffer(gl.ARRAY_BUFFER,plantBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vergeCards),gl.DYNAMIC_DRAW);attributes(4,64);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,vergeCards.length/16);}
 bind(mesh,matrix,pass);gl.bindVertexArray(cfg.plantVAO);gl.bindBuffer(gl.ARRAY_BUFFER,plantBuffer);for(let i=0;i<groups.length;i++){if(!groups[i].length)continue;const meta=cfg.plantMeta[i];if(!meta)continue;gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(groups[i]),gl.DYNAMIC_DRAW);attributes(3,48);gl.drawArraysInstanced(gl.TRIANGLES,meta[0],meta[1],groups[i].length/12);}}
 return{prepare,draw,drawPlants,stats,colliders:(x,z,r)=>colliders(world,x,z,r)};}
function vertexShader(src){if(!src.includes('layout(location=4) in float surface;')||src.includes('layout(location=5)')||!src.includes('P=point;N=norm;'))return src;return src.replace('layout(location=4) in float surface;','layout(location=4) in float surface;\nlayout(location=5) in float coarseDelta;layout(location=6) in vec4 roadA;layout(location=7) in vec3 roadB;out vec4 worldRoadA;out vec3 worldRoadB;uniform vec4 worldOrigin;').replace('P=point;N=norm;','P=point;N=norm;worldRoadA=roadA;worldRoadB=roadB;P.z+=coarseDelta*smoothstep(385.,540.,length(P.xy-worldOrigin.xy));');}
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
 c*=1.+micro*(aggregate-.5)*.43+meso*(chips.g-.5)*.26;
 float h=(scan.g-.5)*(paved?.025:snowPacked?.038:.084)+(fine.g-.5)*.016;
 return vec4(c,h);
}
`;
function shade(program,src){if(program!=='Forest floor')return src;const start=src.indexOf('if(tag==2){'),end=src.indexOf('}else if(tag==22||tag==27){',start);if(start<0||end<0)throw Error('World terrain shader material layout changed');src=src.slice(0,start)+`if(tag==2){
 // Vertex channels interpolate actual biome weights (snow, arid, forest,
 // alpine and canyon), rather than flattening a mountain to one colour.
 float snow=clamp(C.r,0.,1.),arid=clamp(C.g,0.,1.),wood=clamp(C.b,0.,1.);
 float alpine=clamp(uv.x,0.,1.),canyon=clamp(uv.y,0.,1.),meadow=max(0.,1.-snow-arid-wood-alpine);
 float steep=1.-smoothstep(.57,.94,abs(n.z));
 vec2 q=P.xy,warp=vec2(worldNoise(q*.0045+13.),worldNoise(q*.0045-26.))-.5;
 float macro=worldFractal(q*.0029+warp*1.7),patchiness=worldFractal(q*.017+warp*1.1),gully=1.-abs(2.*worldFractal(q*vec2(.006,.017)+warp*.36)-1.);
 // Forest canopies are irregular stands, not a green plane. At distance
 // the canopy/grass boundary remains readable in the macro landscape.
 float grove=smoothstep(.36,.72,macro*.72+patchiness*.28)*wood;
 float highRock=smoothstep(.36,.87,steep*.79+.36*patchiness+.18*alpine+.10*gully);
 float snowDrift=smoothstep(.27,.80,.82*snow+.42*alpine+.22*macro-.69*steep+.22*gully);
 float nearWeight=1.-smoothstep(25.,260.,d);float fine=1.-smoothstep(18.,130.,d);
 vec3 g=worldScan(q*.13+warp*.13,6),g2=worldScan(mat2(.82,.57,-.57,.82)*q*.45+warp*.23,6);
 vec3 litter=worldScan(q*.38+warp*.31,7),desert=worldScan(q*.42+warp*.28,8);
 vec3 snowPhoto=worldScan(q*.24+warp*.11,5),rock=worldTri(P,n,.18,9);
 float grassLight=dot(g,vec3(.26,.63,.11)),leafLight=dot(litter,vec3(.29,.57,.14)),rockLight=dot(rock,vec3(.30,.59,.11));
 vec3 grass=mix(vec3(.15,.205,.075),vec3(.45,.48,.20),clamp(.26+.95*grassLight+.30*macro,0.,1.));
 grass*=.79+.43*dot(g2,vec3(.30,.59,.11));
 vec3 forest=mix(litter*vec3(.62,.73,.52),grass*.62,.40)*(1.-.31*grove);
 forest=mix(forest,vec3(.085,.145,.069)*(.68+.67*patchiness),grove*.65);
 vec3 dry=mix(desert*vec3(1.12,.99,.75),vec3(.66,.45,.26),.25);
 // Exposed sandstone contains horizontal mineral bedding, broad oxidised
 // patches and dark recesses. Scale rises in altitude, not screen pixels.
 float strata=.5+.5*sin(P.z*.153+1.3*sin(q.x*.012)+.8*sin(q.y*.027)+3.8*patchiness);
 float band=smoothstep(.26,.66,strata)*(.50+.50*gully);
 vec3 redRock=mix(vec3(.33,.155,.095),vec3(.73,.39,.20),clamp(.20+.68*rockLight+.33*band,0.,1.));
 float canyonRatio=clamp(canyon/max(.001,arid),0.,1.);
 dry=mix(dry,redRock,canyonRatio*(.36+.5*steep));
 // Larger exposed fan deltas, tan scree and iron-rich dark shelves must
 // survive even when close material texels have averaged at long range.
 float mineralZone=smoothstep(.27,.70,.61*macro+.39*patchiness);
 vec3 buff=vec3(.72,.52,.33)*(.71+.48*rockLight),ochre=vec3(.40,.23,.12)*(.74+.32*band);
 vec3 facies=mix(ochre,buff,mineralZone);
 dry=mix(dry,facies,.34+.29*smoothstep(55.,350.,d));
 float shelf=smoothstep(.53,.84,band*.72+.28*gully)*canyonRatio*steep;
 dry=mix(dry,redRock*.71,shelf*.48);
 vec3 bare=mix(rock*vec3(.96,.98,1.04)*(.76+.48*macro),redRock,arid*.65);
 vec3 ice=mix(vec3(.57,.64,.72),vec3(.91,.95,.98),clamp(.22+.86*dot(snowPhoto,vec3(.3,.59,.11)),0.,1.));
 vec3 base=grass*meadow+forest*wood+dry*arid+mix(grass,bare,.47)*alpine+ice*snow;
 c=mix(base,bare,highRock*(.65+.28*alpine+.13*canyon)*(1.-snowDrift*.88));
 c=mix(c,ice,snowDrift*(snow+alpine*.63));
 // Far hills retain rock bands, meadows, forest masses, snow fields and
 // erosion channels even when centimetre-scale textures have mip-filtered.
 float canopyMottle=mix(.89,1.13,worldFractal(q*.045));
 c*=mix(1.,(.80+.30*macro+.19*patchiness)*canopyMottle, .78);
 c*=1.-.14*gully*steep*(.4+.6*alpine);
 float detailLum=dot(mix(g2,mix(desert,snowPhoto,snow),arid+snow*.55),vec3(.30,.59,.11));
 c*=1.+nearWeight*(detailLum-.39)*(.33+.26*arid+.18*wood);
 if(passKind==0&&fine>.005){
  float surfaceHeight=(detailLum-.5)*(.075+.08*highRock)+(rockLight-.5)*.044*highRock;
  n=worldRelief(n,P,surfaceHeight,fine);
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

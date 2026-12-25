/* WORLD_GEOLOGY_V65 — small, coherent geological micro-sites. Reuses V63
 * original authored rock and driftwood models, no additional textures.
 * Stable arc-length anchors, real footprint clearance and contact, capped
 * per-tile geometry. Not a new foliage system or blanket scatter layer. */
(function(root,factory){const api=factory();root.WorldGeologyV65=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;})(globalThis,()=>{
'use strict';
const T=256,SPACING=62,TAU=Math.PI*2,MAX_OBJECTS=7,MAX_QUADS=2400,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const hash=(a,b,s=0)=>{let h=Math.imul(a|0,1597334677)^Math.imul(b|0,3812015801)^Math.imul(s|0,974711);h=Math.imul(h^(h>>>16),2246822519);return ((h^(h>>>13))>>>0)/4294967296;};
function distanceSegment(x,z,a,b){let dx=b.x-a.x,dz=b.z-a.z,L=dx*dx+dz*dz,t=L?clamp(((x-a.x)*dx+(z-a.z)*dz)/L,0,1):0;return Math.hypot(x-a.x-t*dx,z-a.z-t*dz)}
function footprint(asset,x,z,heading,scale){const b=asset.bounds,lo=b[0],hi=b[1],c=Math.cos(heading),s=Math.sin(heading),R=Math.hypot(Math.max(Math.abs(lo[0]),Math.abs(hi[0])),Math.max(Math.abs(lo[1]),Math.abs(hi[1])))*scale;
 const pts=[[x,z]];for(const a of [lo[0],(lo[0]+hi[0])*.5,hi[0]])for(const q of [lo[1],(lo[1]+hi[1])*.5,hi[1]])pts.push([x+(a*c-q*s)*scale,z+(a*s+q*c)*scale]);
 const collision=Math.max(.22,Math.min(Math.max(Math.abs(lo[0]),Math.abs(hi[0])),Math.max(Math.abs(lo[1]),Math.abs(hi[1])))*scale*.77);
 return {r:R,points:pts,collision,height:(hi[2]-lo[2])*scale,base:lo[2]*scale};
}
function candidates(world,ix,iz,assets,occupied=[],allHouses=[],height=(w,x,z)=>w.terrainHeight(x,z)){
 if(!assets?.prop_shore_boulder||!assets?.prop_shore_rock_bank)return [];
 const x0=ix*T,z0=iz*T,out=[],H=(x,z)=>height(world,x,z),owner=(x,z,r=0)=>x>=x0+5+r&&x<=x0+T-5-r&&z>=z0+5+r&&z<=z0+T-5-r;
 const known=world.querySegments(x0-66,z0-66,x0+T+66,z0+T+66);if(!known.length)return [];
 const closeHouses=allHouses.filter(o=>o.x>=x0-18&&o.x<=x0+T+18&&o.z>=z0-18&&o.z<=z0+T+18);
 const near=[...occupied,...closeHouses],seen=new Set;let quads=0;
 const roads=known;const paths=[];
 for(const h of closeHouses){if(!h.frontage)continue;const r=world.nearestRoad(h.x,h.z,55);if(!r)continue;paths.push([{x:r.x,z:r.z},{x:h.x,z:h.z}]);}
 function validRoad(x,z,R){for(const s of roads){const d=distanceSegment(x,z,s.a,s.b)-s.edge.width*.5;if(d<R+4.6)return false}return !world.junctionAt?.(x,z,R+4.8)}
 function place(site,model,x,z,scale,heading,role){
  if(out.length>=MAX_OBJECTS||!assets[model]||!owner(x,z))return false;
  const a=assets[model],fp=footprint(a,x,z,heading,scale),R=fp.r;
  if(quads+a.quads>MAX_QUADS||!owner(x,z,R)||!validRoad(x,z,R))return false;
  // The existing shoreline kit owns beach and bank ecology; do not duplicate
  // its reeds, pebbles, driftwood or boulders around any lake.
  const lake=world.lakeAt(x,z);if(lake.water||lake.signedDistance<Math.max(33,(lake.shoreWidth||0)+10)+R)return false;
  if(near.some(o=>Math.hypot(x-o.x,z-o.z)<R+(o.kind==='house'?Math.max(6,(o.r||5)+1):Math.min(3,o.r||.45))+.8))return false;
  if(out.some(o=>Math.hypot(x-o.x,z-o.z)<R+o.footprintRadius+.28))return false;
  if(paths.some(([a,b])=>distanceSegment(x,z,a,b)<R+2.4))return false;
  if(globalThis.WorldRoadside?.colliders(world,x,z,R+1.3).some(o=>Math.hypot(x-o.x,z-o.z)<R+(o.r||.4)+.8))return false;
  const samples=fp.points.map(([px,pz])=>H(px,pz)),low=Math.min(...samples),high=Math.max(...samples),center=samples[0];
  if(!samples.every(Number.isFinite)||high-low>Math.max(.38,Math.min(fp.height*.86,R*.78)))return false;
  // Partially bury the authored lower ring even on a curved bank. The
  // exact shared drive/render lattice, not just the raw geography, anchors it.
  const y=Math.min(center,low+Math.max(.045,-fp.base*.68))-.04*scale;
  if(y+fp.base>low+.001||y+a.bounds[1][2]*scale<center+.18)return false;
  out.push({asset:model,x,z,y,kind:'rock',geology:true,geologyType:role,geologySite:site.id,biome:site.biome,bounds:a.bounds,heading,scale,r:fp.collision,footprintRadius:R,tint:.88+hash(site.edge,site.k,71+out.length)*.17,primary:role==='outcrop'||role==='scree'});
  quads+=a.quads;return true;
 }
 for(const seg of known){
  if(out.length>=MAX_OBJECTS)break;
  const e=seg.edge,a=seg.a,b=seg.b,L=Math.sqrt(seg.len2);if(L<.02||!e.length)continue;
  const phase=hash(e.id,13,183)*SPACING;
  for(let k=Math.ceil((a.distance-phase)/SPACING);phase+k*SPACING<b.distance-1e-8;k++){
   const id=e.id+':'+k;if(seen.has(id))continue;seen.add(id);
   const d=phase+k*SPACING,t=clamp((d-a.distance)/(b.distance-a.distance||1),0,1),cx=a.x+seg.dx*t,cz=a.z+seg.dz*t,dx=seg.dx/L,dz=seg.dz/L;
   const side=hash(e.id,k,7)<.5?-1:1,off=e.width*.5+11+hash(e.id,k,8)*17,x=cx-side*dz*off,z=cz+side*dx*off;if(!owner(x,z,4))continue;
   const m=world.biomeMix(x,z),biome=world.biomeAt(x,z),cold=(m.snow||0),alpine=(m.alpine||0),forest=(m.forest||0),arid=(m.desert||0)+(m.canyon||0),canyon=m.canyon||0;
   // Bare snowfield and flat dune cells intentionally stay unpopulated.
   // Rock is clustered at exposed alpine/canyon faces; no lush woodland logs there.
   if(cold>.72||arid>.72&&canyon<.28&&hash(e.id,k,16)>.30)continue;
   const u=hash(e.id,k,15),potential=clamp(.25+.32*alpine+.33*canyon+.16*forest-.17*cold,.06,.72);if(u>potential)continue;
   const center=H(x,z),aX=H(x+6,z),bX=H(x-6,z),aZ=H(x,z+6),bZ=H(x,z-6),gx=(aX-bX)/12,gz=(aZ-bZ)/12,slope=Math.hypot(gx,gz),drain=aX+bX+aZ+bZ-4*center;
   const exposed=clamp(.085+(slope-.045)*2.2+.25*alpine+.28*canyon+.09*arid,0,.91),cover=globalThis.WorldEcology?.cover?.(x,z,biome)??forest;
   const rock=slope>.085&&hash(e.id,k,20)<exposed||canyon>.47&&slope>.055&&hash(e.id,k,22)<.37;
   const log=!rock&&forest>.42&&cover>.43&&slope<.31&&drain>-.42&&hash(e.id,k,21)<.43;
   if(!rock&&!log)continue;
   const site={id,edge:e.id,k,biome};
   // A rock spine roughly follows the contour, not the road. Satellites
   // share mineral type and orientation with their parent, as in real scree.
   const theta=Math.atan2(gz,gx)+Math.PI*.5+(hash(e.id,k,24)-.5)*.38,woodAngle=theta+(hash(e.id,k,25)-.5)*1.05;
   if(log){place(site,'prop_shore_driftwood',x,z,1.25+.55*hash(e.id,k,26),woodAngle,'fallen-wood');continue;}
   const model=arid>.42?'prop_shore_sandstone':'prop_shore_rock_bank',s0=1.42+hash(e.id,k,30)*.78+(canyon>.42?.25:0);
   // Keep a cap on isolated objects; if the large parent cannot sit safely,
   // only a small natural boulder may remain, never a floating outcrop.
   const primary=place(site,model,x,z,s0,theta,'outcrop');
   if(!primary){place(site,arid>.42?'desert_sandstone_boulder':'prop_shore_boulder',x,z,.83+.44*hash(e.id,k,31),theta,'scree');continue;}
   for(let j=0;j<2;j++){const direction=theta+(j?Math.PI:0)+(hash(e.id,k,42+j)-.5)*.40,d=3.8+j*.6+hash(e.id,k,45+j)*1.7,xx=x+Math.cos(direction)*d,zz=z+Math.sin(direction)*d;
    place(site,arid>.42?'desert_sandstone_boulder':'prop_shore_boulder',xx,zz,.66+.53*hash(e.id,k,50+j),direction+.3,'scree');}
  }
 }
 return out;
}
// Derive a closed low-poly rock hull from real source bounds/colour. The
// hull stays inside the actual full model AABB, with three irregular rings.
// Existing tiny driftwood has no silhouette at >630m and is not proxied.
const lodCache=new WeakMap();
function proxy(asset,o){if(!o.geology||o.geologyType==='fallen-wood'||!o.primary||!asset?.vertices)return [];
 let cached=lodCache.get(asset);if(!cached){let c=[0,0,0],n=0;for(let i=0;i<asset.vertices.length;i+=12){for(let j=0;j<3;j++)c[j]+=asset.vertices[i+8+j];n++}cached=c.map(v=>v/Math.max(1,n));lodCache.set(asset,cached);}
 const b=asset.bounds,lo=b[0],hi=b[1],cx=(lo[0]+hi[0])*.5,cy=(lo[1]+hi[1])*.5,rx=(hi[0]-lo[0])*.5,ry=(hi[1]-lo[1])*.5,h=hi[2]-lo[2],N=8,c=Math.cos(o.heading),s=Math.sin(o.heading),scale=o.scale,points=[];
 const w=(x,y,z)=>[o.x+(x*c-y*s)*scale,o.z+(x*s+y*c)*scale,o.y+z*scale];
 for(let ring=0;ring<3;ring++){const row=[];let fac=[.94,.86,.45][ring],elev=[.04,.48,.86][ring];for(let i=0;i<N;i++){let a=TAU*i/N,shape=.90+.08*hash(i,ring,43),z=lo[2]+h*(elev+(ring===0?0:(hash(i,ring,42)-.5)*.14));row.push(w(cx+Math.cos(a)*rx*fac*shape,cy+Math.sin(a)*ry*fac*shape,z));}points.push(row)}
 const crown=w(cx,cy,hi[2]*.994),out=[];
 function quad(p,shade){const a=p[0],b=p[1],d=p[2],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1,col=cached.map(q=>clamp(q*o.tint*shade,0,1));for(let i=0;i<4;i++)out.push(...p[i],...n.map(q=>q/l),p[i][0]*.32,p[i][1]*.32,...col,21,0)}
 for(let i=0;i<N;i++){let j=(i+1)%N;for(let k=0;k<2;k++)quad([points[k][i],points[k][j],points[k+1][j],points[k+1][i]],.93+.10*hash(i,k,51));quad([points[2][i],points[2][j],crown,crown],.99);}
 return out;
}
return {candidates,proxy,footprint,T,MAX_OBJECTS,MAX_QUADS};
});

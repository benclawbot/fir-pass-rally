/* Stable large-world ecological occupancy, canopy cohorts and authored-stage
   bank colonies. Pure world/route inputs: never camera position/frame/LOD. */
(function(root,factory){const a=factory();if(typeof module!=='undefined'&&module.exports)module.exports=a;root.WorldEcology=a;})(globalThis,()=>{
'use strict';
const TILE=256,L=9.4,TAU=2*Math.PI,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
function hash(x,z,s=0){let i=Math.imul(x|0,1597334677)^Math.imul(z|0,3812015801)^Math.imul(s|0,974711);i=Math.imul(i^(i>>>16),2246822519);return ((i^(i>>>13))>>>0)/4294967296;}
function noise(x,z,size,seed){const a=x/size,b=z/size,i=Math.floor(a),j=Math.floor(b),u=smooth(a-i),v=smooth(b-j);return mix(mix(hash(i,j,seed),hash(i+1,j,seed),u),mix(hash(i,j+1,seed),hash(i+1,j+1,seed),u),v);}
const profiles={
 forest:{low:.235,span:.42,base:.13,amp:.84,density:.88,seed:.024,cap:340,grass:[1,1,3,6,0,13]},
 meadow:{low:.40,span:.50,base:.05,amp:.73,density:.34,seed:.020,cap:108,grass:[0,0,2,3,4,8,9,14]},
 farmland:{low:.46,span:.46,base:.025,amp:.59,density:.29,seed:.014,cap:90,grass:[0,0,2,4,8,9]},
 alpine:{low:.39,span:.44,base:.04,amp:.73,density:.23,seed:.011,cap:84,grass:[1,2,4,5,7,10,13]},
 snow:{low:.29,span:.48,base:.075,amp:.78,density:.13,seed:.010,cap:44,grass:[4,5,13]},
 desert:{low:.67,span:.33,base:0,amp:.13,density:0,seed:0,cap:20,grass:[4,5,10,11,12,15]},
 canyon:{low:.62,span:.38,base:0,amp:.19,density:0,seed:0,cap:24,grass:[5,10,11,12,15]}
};
const choose=(a,u)=>a[Math.min(a.length-1,Math.floor(u*a.length))];
const settlementCache=new WeakMap;
function gladeMap(world){let map=settlementCache.get(world);if(map)return map;map=new Map();
 for(const s of world.settlements||[]){const scale=clamp((s.radius||270)/403,.55,1.25),id=s.id||0,t=id===3?0:(hash(id,132,72)-.5)*1.2,c=Math.cos(t),sn=Math.sin(t);
  // Settlement-relative pastoral openings: compact village apron and
  // several asymmetric outlying pastures; no hardcoded pilot coordinates.
  for(const [dx,dz,rx,rz,co,si,seed] of [[-2,1,132,98,.94,.342,611],[-194,162,102,77,.86,-.510,722],[172,-190,112,69,.78,.626,833],[-19,-364,68,86,.80,-.60,944]]){
   const x=s.x+(dx*c-dz*sn)*scale,z=s.z+(dx*sn+dz*c)*scale,g={x,z,rx:rx*scale,rz:rz*scale,c:co*c-si*sn,s:si*c+co*sn,seed:seed+id*17},reach=1.25*Math.max(g.rx,g.rz);
   // Original Greenvale's approved composition is one ordinary settlement
   // profile; every other settlement rotates/scales its own landscape.
   if(id===3){g.seed=seed;}
   for(let j=Math.floor((z-reach)/512);j<=Math.floor((z+reach)/512);j++)for(let i=Math.floor((x-reach)/512);i<=Math.floor((x+reach)/512);i++){const key=i+':'+j;if(!map.has(key))map.set(key,[]);map.get(key).push(g);}
  }
 }settlementCache.set(world,map);return map;}
function settlementOpen(x,z,world){if(!world)return 0;const g=gladeMap(world).get(Math.floor(x/512)+':'+Math.floor(z/512));if(!g)return 0;let open=0;
 for(const a of g){const dx=x-a.x,dz=z-a.z,u=dx*a.c+dz*a.s,v=-dx*a.s+dz*a.c,d=Math.hypot(u/a.rx,v/a.rz),r=d+.12*(noise(x,z,46,a.seed)-.5)+.06*(noise(x,z,19,a.seed+1)-.5);open=Math.max(open,1-smooth((r-.78)/.38));}return open;}
function stain(x,z){return .56*noise(x,z,164,817)+.29*noise(x+74,z-59,83,928)+.15*noise(x,z,32,457);}
function cover(x,z,biome='forest',world){const s=stain(x,z),m=typeof biome==='object'?biome:world?.biomeMix?.(x,z),open=settlementOpen(x,z,world);let wood=0;
 if(m){for(const k in m){const p=profiles[k]||profiles.meadow;wood+=(m[k]||0)*(p.base+p.amp*smooth((s-p.low)/p.span));}}
 else{const p=profiles[biome]||profiles.meadow;wood=p.base+p.amp*smooth((s-p.low)/p.span);}
 return clamp(wood*(1-.94*open));}
function stand(x,z){return .66*noise(x,z,142,889)+.34*noise(x-80,z+63,62,633);}
function dryImpossible(world,ix,iz){
 // The actual geography climate equation is latitudinal v plus at most
 // +.06 bounded noise. Desert begins at .62; canyon is a subset of desert.
 // Skip the obsolete legacy tree candidate loop ONLY if both dry weights
 // are mathematically zero throughout this tile.
 return world.depth===18000&&world.bounds?.minZ===-9000&&((iz+1)*TILE-world.bounds.minZ)/world.depth+.06<.62;
}
function budget(world,x,z){const m=world.biomeMix(x,z);let n=0;for(const k in m)n+=(m[k]||0)*(profiles[k]||profiles.meadow).cap;return Math.max(20,Math.round(n));}
function rootAt(world,i,j){const u=k=>hash(i,j,k),x=(i+.055+.89*u(713))*L,z=(j+.055+.89*u(721))*L;
 if(x<world.bounds.minX||x>world.bounds.maxX||z<world.bounds.minZ||z>world.bounds.maxZ)return null;
 const m=world.biomeMix(x,z),biome=Object.keys(m).reduce((a,b)=>m[a]>=m[b]?a:b),p=profiles[biome]||profiles.meadow;if(!p.density||u(734)>p.seed+p.density)return null;
 const c=cover(x,z,m,world),rich=smooth((c-.18)/.66),density=p.seed+p.density*rich;
 if(u(734)>density)return null;return{x,z,c,p:u(743),i,j,biome};}
function accepted(r,lookup){const space=5.9+1.50*(1-r.c);
 for(let j=r.j-1;j<=r.j+1;j++)for(let i=r.i-1;i<=r.i+1;i++){
  if(i===r.i&&j===r.j)continue;if(hash(i,j,743)>r.p)continue;const b=lookup(i,j);
  if(b&&(b.p<r.p||b.p===r.p&&(j<r.j||j===r.j&&i<r.i))&&Math.hypot(r.x-b.x,r.z-b.z)<Math.max(space,5.9+1.5*(1-b.c)))return false;
 }return true;}
function scatter(world,ix,iz,features,houses,opts={}){
 // Non-woody objects/cacti/rocks retain their original authored rules.
 const out=features.filter(o=>o.kind!=='tree');
 // Far metadata cells are strictly outside the renderable root envelope.
 // Do not pay for thousands of invisible root-height calculations: the
 // exact full near population is generated before a cell enters any draw.
 if(opts.far)return out;
 const x0=ix*TILE,z0=iz*TILE,cap=budget(world,x0+128,z0+128),proposals=[],candidates=[];
 const nearhouses=(houses||[]).filter(h=>h.x>x0-30&&h.x<x0+TILE+30&&h.z>z0-30&&h.z<z0+TILE+30),memo=new Map;
 const mayRoad=world.querySegments(x0-95,z0-95,x0+TILE+95,z0+TILE+95).length>0,
  mayJunction=(world.junctions||[]).some(j=>j.x+j.radius+5.5>=x0&&j.x-j.radius-5.5<=x0+TILE&&j.z+j.radius+5.5>=z0&&j.z-j.radius-5.5<=z0+TILE);

 const lookup=(i,j)=>{const key=i+':'+j;if(memo.has(key))return memo.get(key);const r=rootAt(world,i,j);memo.set(key,r);return r;};
 for(let j=Math.floor(z0/L)-1;j<=Math.floor((z0+TILE)/L)+1;j++)for(let i=Math.floor(x0/L)-1;i<=Math.floor((x0+TILE)/L)+1;i++){
  const r=lookup(i,j);if(!r||r.x<x0||r.x>=x0+TILE||r.z<z0||r.z>=z0+TILE||!accepted(r,lookup))continue;
  const {x,z,c,biome}=r;
  if(!opts.shoreClear(world,x,z,12)||mayJunction&&world.junctionAt?.(x,z,5.5))continue;
  const road=mayRoad?world.nearestRoad(x,z,95):null,ed=road?road.distance-road.width*.5:95;
  if(ed<6.1||nearhouses.some(h=>Math.hypot(x-h.x,z-h.z)<Math.max(13,10*h.scale+4)))continue;
  proposals.push({r,ed});
 }
 // Priority sort BEFORE expensive terrain/treeline evaluation. Testing
 // until cap is filled yields the identical selected set as full filtering.
 proposals.sort((a,b)=>a.r.p-b.r.p||a.r.x-b.r.x||a.r.z-b.r.z);
 for(const {r,ed} of proposals){if(candidates.length>=cap)break;
  const {x,z,c,biome,i,j}=r,u=k=>hash(i,j,k),y=opts.height(world,x,z),cold=biome==='snow',alp=biome==='alpine',forest=biome==='forest',wetMeadow=biome==='meadow'||biome==='farmland';
  // Actual treeline in high-country climates, not a universal elevation
  // rule that would strip forest from the warmer valleys.
  const treeline=alp?1-.78*smooth((y-725)/435):cold?1-.70*smooth((y-680)/360):1;
  if(u(766)>treeline)continue;
  if((alp||cold)&&u(769)<.82){const slope=Math.hypot(world.rawHeight(x+9,z)-world.rawHeight(x-9,z),world.rawHeight(x,z+9)-world.rawHeight(x,z-9))/18;if(slope>.68+u(770)*.18)continue;}
  const age=stand(x+243,z-19),mixStand=stand(x,z),edge=clamp((ed-6)/30),wood=smooth((c-.22)/.52),
    adult=clamp(.54+.49*wood+.34*(u(751)-.5)+.23*(age-.5)),young=(1-edge*.4)*(1-wood)*.2;
  const broad=cold?false:alp?(mixStand>.62&&y<780&&u(753)>.53):wetMeadow?(u(753)>.10):(mixStand>.47?u(753)>.12:u(753)>.75);
  const palette=cold?[0,0,1,3,3,4]:alp&&!broad?[2,2,3,4,4,1]:broad?(mixStand>.64?[5,5,6,7,8,8,9]:[5,6,7,8,9]):age>.59?[0,0,1,2,3,4]:[0,1,2,2,3,4];
  const group=choose(palette,u(754)),regional=alp?.79+.19*treeline:cold?.89+.11*treeline:wetMeadow?.95:1,
    scale=clamp((.70+.63*adult)*(1-.29*(1-edge))*(1-young)*regional,.45,1.42),
    height=(broad?1.01:.98)*(.88+.23*u(755)),width=(broad?1.06:1.02)*(.90+.24*u(756)),tint=(.89+.13*u(757))*(.93+.08*wood);
  // The proposals are already sorted; keep a stable compact object
  // shape instead of deleting a priority property (dictionary mode) or
  // allocating a nested crown object for every not-yet-visible tree.
  candidates.push({x,z,y,kind:'tree',biome,group,scale,heading:u(758)*TAU,tint,r:.34*scale,ecoWidth:width,ecoHeight:height});
 }
 for(const o of candidates)out.push(o);
 return out;
}
function plant(world,x,z,kind,g,w,h,a,shade,tone,phase,mesh,maxRange,ed){
 const biome=world.biomeAt(x,z),p=profiles[biome]||profiles.meadow,c=cover(x,z,biome,world),wood=smooth((c-.23)/.51),edge=smooth((24-ed)/22),rnd=hash(Math.floor(x*29),Math.floor(z*29),9012);
 const dry=biome==='desert'||biome==='canyon',cold=biome==='snow',alp=biome==='alpine',thinning=(1-wood)*(1-edge*.64);
 // Dryland plants remain dryland plants. Snowbanks retain sparse, low
 // dormant tussocks. The canopy field is never a universal lush-green rule.
 if(!dry&&!cold&&kind===1&&rnd<thinning*(alp?.64:.86))return false;
 if(!dry&&kind===0&&rnd<thinning*(cold?.31:.61)){kind=2;g=19+choose(p.grass,hash(x*11,z*13,945));mesh=false;maxRange=Math.min(maxRange,172);}
 if(kind===2){const colony=noise(x,z,26,1741),seed=hash(Math.floor(x*9),Math.floor(z*11),7534),
  pool=dry||cold||alp?p.grass:wood>.58?[1,1,3,6,0,13]:colony>.71?[2,3,4,8,14]:[0,0,2,4,9];
  if(rnd<.42+.25*(1-wood))g=19+choose(pool,seed);
  const ht=dry?.78+.21*colony:cold?.83+.16*colony:.60+.16*colony+.38*wood+.36*edge;
  h*=ht;w*=.79+.30*colony+.17*wood;
  if(!dry&&!cold&&ed>24&&wood<.22&&rnd<.11*(1-colony))return false;
 }
 shade*=1-.12*wood+.08*(1-wood)*noise(x,z,38,6119);
 return{kind,g,w,h,a,shade,tone,phase,mesh,maxRange};
}
// Authored WRC root positions & collision records are preserved. The stage
// field changes only soft ground-cover colonies within verified bank triangles.
const stageProfiles={
 fir:{lo:.22,span:.50,grass:[0,1,1,3,6,13]},fin:{lo:.19,span:.55,grass:[0,1,1,2,3,4]},
 por:{lo:.45,span:.45,grass:[0,2,4,8,9,10,12]},sar:{lo:.49,span:.43,grass:[4,5,10,11,12,14,15]},
 ger:{lo:.31,span:.49,grass:[0,1,2,4,5,12]},wal:{lo:.42,span:.43,grass:[4,5,6,7,7,13]},
 swe:{lo:.62,span:.38,grass:[4,5,13]},alp:{lo:.51,span:.42,grass:[4,5,6,10,12,13]}
};
function stageCover(k,station,x,z,height=0){const p=stageProfiles[k]||stageProfiles.fir,s=.64*noise(station,.15*x+.35*z,110,1261)+.36*noise(x,z,21,1281);
 return smooth((s-p.lo)/p.span);}
function bank(assets,k,q){
 const road=assets["course.json"].road,L=18,slots=new Map,records=new Map,threshold=k==="swe"?.81:k==="sar"||k==="por"?.305:.155;
 for(let i=0;i<q.length;i+=48){if(q[i+11]!==2)continue;const edge=q[i+6],r=q[i+18],station=q[i+7],near=edge<.35;
  if(r<=edge||r>5.2||q[i+31]-station>1.1||r<=threshold)continue;
  if(k==="wal"&&station>824&&station<854||k==="ger"&&station>330&&station<389&&edge<1.35||k==="por"&&station>730&&station<865&&near)continue;
  const p=road[Math.max(0,Math.min(road.length-1,Math.round(station+50)))],dx=q[i]-p[0],dz=q[i+1]-p[1],side=dx*Math.cos(p[3])-dz*Math.sin(p[3])>=0?1:-1,
   // Separate near/outer banks so patches cannot migrate onto asphalt or
   // across track, and preserve the original crop/service/crowd exclusions.
   key=2*3*Math.floor((station+50)/L)+(side>0?3:0)+(near?0:edge<1.4?1:2),
   value=.24+.76*stageCover(k,station,q[i],q[i+1],q[i+2]),rec={i,edge,r,near,station,value,key};
  if(!slots.has(key))slots.set(key,[]);slots.get(key).push(rec);records.set(i,rec);
 }
 return(i,a,b)=>{
  const orig=records.get(i);if(!orig)return{i,a,b};
  const source=hash(i/48,Math.floor(a*100003+b*193),8751),seed=hash(i/48,Math.floor(b*98303+a*182),8752);
  if(source>.48*(1-orig.value*.60))return{i,a,b};
  const list=slots.get(orig.key);if(!list||list.length<2)return{i,a,b};let best=orig,score=orig.value;
  for(let n=0;n<4;n++){const cand=list[Math.floor(hash(i/48,Math.floor(seed*2**28),8850+n)*list.length)];
   if(cand.value>score){best=cand;score=cand.value;}}
  if(best===orig)return{i,a,b};
  const amin=clamp((threshold-best.edge)/(best.r-best.edge)+1e-5);
  return{i:best.i,a:amin+(1-amin)*hash(i/48,Math.floor(seed*1e8),8857),b:hash(i/48,Math.floor(seed*1e8),8858)};
 };
}
function stagePlant(k,station,x,z,h,cell,shade){const p=stageProfiles[k]||stageProfiles.fir,c=stageCover(k,station,x,z),u=hash(Math.floor(x*83),Math.floor(z*83),9017),pool=p.grass,
 ht=k==='swe'?.87+.23*c:k==='sar'||k==='por'?.78+.32*c:.76+.48*c;
 return{h:h*ht,cell:u<.66?choose(pool,noise(x,z,11,9018)):cell,shade:shade*(.94+.12*c),wood:c};}
return {cover,stand,budget,dryImpossible,scatter,plant,stageCover,bank,stagePlant,profiles};
});

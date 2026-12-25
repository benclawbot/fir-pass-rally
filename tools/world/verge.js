/* World-only procedural roadside ground cover. Tiny, non-blocking vegetation,
   gravel and stones anchored to the same terrain lattice as the road mesh.
   Samples use stable edge arc-length anchors, not camera-relative randomness. */
(function(root,factory){const a=factory();if(typeof module!=='undefined'&&module.exports)module.exports=a;root.WorldVerge=a;})(globalThis,()=>{
'use strict';
const TILE=256,TAU=2*Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const hash=(x,z,s=0)=>{let i=Math.imul(x|0,1597334677)^Math.imul(z|0,3812015801)^Math.imul(s|0,974711);i=Math.imul(i^(i>>>16),2246822519);return ((i^(i>>>13))>>>0)/4294967296;};
const tones={
 forest:{grass:[.201,.303,.084],tip:[.46,.53,.21],stone:[.31,.30,.26],density:.92},
 meadow:{grass:[.25,.37,.105],tip:[.55,.59,.24],stone:[.42,.39,.32],density:.94},
 farmland:{grass:[.28,.38,.115],tip:[.58,.59,.25],stone:[.42,.39,.31],density:.88},
 alpine:{grass:[.245,.31,.132],tip:[.52,.55,.31],stone:[.49,.47,.43],density:.60},
 snow:{grass:[.28,.27,.16],tip:[.55,.49,.34],stone:[.48,.50,.51],density:.15},
 desert:{grass:[.32,.305,.145],tip:[.65,.57,.30],stone:[.59,.42,.26],density:.31},
 canyon:{grass:[.275,.29,.125],tip:[.60,.49,.25],stone:[.59,.32,.195],density:.34}
};
const worldVergeSamples=new WeakMap;
function samplePositions(world,ix,iz,{small=false}={}){
 let cache=worldVergeSamples.get(world);if(!cache){cache=new Map;worldVergeSamples.set(world,cache);}
 const key=ix+':'+iz+':'+Number(small),old=cache.get(key);if(old){cache.delete(key);cache.set(key,old);return old;}
 const result=samplePositionsUncached(world,ix,iz,{small});cache.set(key,result);if(cache.size>96)cache.delete(cache.keys().next().value);return result;
}
function samplePositionsUncached(world,ix,iz,{small=false}={}){
 const x0=ix*TILE,z0=iz*TILE,seen=new Set(),out=[],baseSpacing=small?3.8:2.05;
 // Deterministic, independently sampled road-side bands. A stable arc length
 // grid avoids duplicate foliage when a curved edge is finely tessellated.
 for(const seg of world.querySegments(x0-20,z0-20,x0+TILE+20,z0+TILE+20)){
  const {edge,a,b}=seg,L=Math.hypot(b.x-a.x,b.z-a.z);if(L<.02)continue;
  const lo=a.distance||0,hi=b.distance??(lo+L),nx=-(b.z-a.z)/L,nz=(b.x-a.x)/L;
  const phase=hash(edge.id,19,51)*baseSpacing;
  for(let k=Math.ceil((lo-phase)/baseSpacing);k*baseSpacing+phase<hi-1e-7;k++){
   const t=clamp((k*baseSpacing+phase-lo)/Math.max(.001,hi-lo),0,1),cx=mix(a.x,b.x,t),cz=mix(a.z,b.z,t);
   for(const side of [-1,1])for(let band=0;band<2;band++){
    const key=edge.id+':'+k+':'+side+':'+band;if(seen.has(key))continue;seen.add(key);
    if(small&&band&&hash(edge.id,k,side+99)<.42)continue;
    const seed=(band+1)*31+side*9,rv=hash(edge.id,k,seed),offset=edge.width*.5+2.05+(band?3.8:0)+rv*(band?6.8:2.8),along=(hash(edge.id,k,seed+6)-.5)*Math.min(2.1,baseSpacing*.65);
    const x=cx+nx*offset*side+(b.x-a.x)/L*along,z=cz+nz*offset*side+(b.z-a.z)/L*along;
    if(x<x0||x>=x0+TILE||z<z0||z>=z0+TILE||world.lakeAt(x,z).water)continue;
    const r=world.nearestRoad(x,z,28);
    if(!r||r.distance<r.width*.5+1.72||world.junctionAt?.(x,z))continue; // clear every approach and junction
    const biome=world.biomeAt(x,z),tone=tones[biome]||tones.meadow,dry=biome==='desert'||biome==='canyon',snow=biome==='snow';
    // Natural colonies leave irregular gaps; not identical evenly spaced rows.
    const patch=.5+.5*Math.sin(x*.085+z*.063)*Math.sin(x*.044-z*.107),u=hash(edge.id,k,seed+1);
    let type;if(u<tone.density*(.3+.68*patch))type='tuft';else if(u<tone.density*(.3+.68*patch)+ (dry||snow?.39:.19))type='stone';else continue;
    // Small stones and soft plants are passable and cannot stop the chassis.
    out.push({x,z,type,biome,tone,seed:Math.floor(hash(edge.id,k,seed+15)*2**30),size:.68+.68*hash(edge.id,k,seed+4),flower:!dry&&!snow&&hash(edge.id,k,seed+9)<.19,fern:!dry&&!snow&&biome==='forest'&&hash(edge.id,k,seed+12)<.49});
   }
  }
 }
 // If several roads intersect a very dense tile, bound GPU upload and CPU.
 // Deterministic priority independent of grid iteration order.
 const cap=small?220:460;
 if(out.length>cap)out.sort((a,b)=>a.seed-b.seed);
 return out.slice(0,cap);
}
function q(out,p,c,tag){
 let u=[p[1][0]-p[0][0],p[1][1]-p[0][1],p[1][2]-p[0][2]],v=[p[2][0]-p[0][0],p[2][1]-p[0][1],p[2][2]-p[0][2]],
 n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...n)||1;
 // Always use the surface-facing hemisphere for tiny foliage/stone faces.
 n=n.map(e=>e/len*(n[2]<0?-1:1));const uv=[[0,0],[1,0],[1,1],[0,1]];
 for(let k=0;k<4;k++)out.push(...p[k],...n,...uv[k],...(Array.isArray(c[0])?c[k]:c),tag,0);
}
function geometry(world,ix,iz,height,opts={}){
 const out=[],positions=samplePositions(world,ix,iz,opts);
 for(const o of positions){
  const {x,z,tone,seed,type,biome,size}=o,y=height(world,x,z)-.045;
  const rnd=(k)=>hash(seed,ix*67+iz,k);
  if(type==='tuft'){
   // The WRC understory now supplies full leafy crowns and ground plants.
   // Keep a sparse near geometric accent; do not upload thousands of
   // duplicate opaque blade/leaflet quads beneath alpha-tested plants.
   if(opts.stageUnderstory&&rnd(1180)>(opts.small?.045:.075))continue;
   const dry=biome==='desert'||biome==='canyon',snow=biome==='snow',N=opts.small?5:8;
   const h=(snow?.13:dry?.25:.27)*size; 
   for(let j=0;j<N;j++){
    const a=j*TAU/N+rnd(j+1)*.80,dx=Math.cos(a),dz=Math.sin(a),w=(.024+rnd(j+20)*.022)*size,baseX=x+dx*.08*size,baseZ=z+dz*.08*size,bl=h*(.62+rnd(j+30)*.82),bend=(.045+.15*rnd(j+40))*size;
    const root=[baseX,baseZ,y],mid=[baseX+dx*bend*.35,baseZ+dz*bend*.35,y+bl*.68],tip=[baseX+dx*bend,baseZ+dz*bend,y+bl];
    const pt=(p,b)=>[p[0]-dz*b,p[1]+dx*b,p[2]];
    const mult=.80+.32*rnd(j+80),dark=tone.grass.map(v=>v*mult*.72),leaf=tone.grass.map(v=>v*mult*1.21),top=tone.tip.map(v=>v*mult);
    q(out,[pt(root,-w),pt(root,w),pt(mid,w*.56),pt(mid,-w*.56)],[dark,dark,leaf,leaf],20);
    q(out,[pt(mid,-w*.56),pt(mid,w*.56),tip,tip],[leaf,leaf,top,top],20);
   }
   // Sparse meadow flowers, not uniform coloured dots. Tiny flower head on
   // an angled blossom stem; restrained warm-white or ochre palette.
   if(o.fern){
    // Layered fern fronds and tapering leaflets make a low natural forest
    // canopy instead of only isolated blades. No flat opaque billboards.
    for(let j=0;j<(opts.small?3:5);j++){
     let a=TAU*j/(opts.small?3:5)+rnd(j+194)*.6,dx=Math.cos(a),dz=Math.sin(a),sideX=-dz,sideZ=dx,L=(.34+rnd(j+190)*.32)*size,H=(.26+rnd(j+182)*.18)*size;
     const center=t=>[x+dx*L*t,z+dz*L*t,y+H*Math.sin(t*2.2)];
     for(let k=1;k<=3;k++){let t=k/4,b=center(t),e=center(Math.min(1,t+.14)),w=.15*size*Math.sin(t*Math.PI),col=tone.grass.map(c=>c*(1.10+.22*rnd(k+j*6+222)));
      for(let m of [-1,1]){const tip=[b[0]+sideX*w*m+dx*.075,b[1]+sideZ*w*m+dz*.075,b[2]+.02];q(out,[b,tip,e,e],col,20);}
     }
    }
   }
   if(o.flower&&!opts.small){
    const c=rnd(900)<.38?[.76,.73,.43]:[.81,.31,.095],a=rnd(901)*TAU,dx=Math.cos(a),dz=Math.sin(a),r=.035*size,top=[x+dx*.12,z+dz*.12,y+h*1.35],base=[x,z,y];
    q(out,[[base[0]-.012,base[1],y],[base[0]+.012,base[1],y],[top[0]+.009,top[1],top[2]],[top[0]-.009,top[1],top[2]]],tone.grass,20);
    for(let k=0;k<5;k++){const a0=k*TAU/5,a1=(k+1)*TAU/5;q(out,[top,[top[0]+r*Math.cos(a0),top[1]+r*Math.sin(a0),top[2]-.013],[top[0]+r*Math.cos(a1),top[1]+r*Math.sin(a1),top[2]-.013],top],c,20);}
   }
  }else{
   // Irregular half-buried loose stones, max ~22cm above grade.
   const radius=(.085+.17*rnd(111))*size,ht=radius*(.24+.46*rnd(112));const ring=[],upper=[];
   for(let j=0;j<6;j++){const a=(j+rnd(j+300)*.35)*TAU/6,rr=radius*(.65+.48*rnd(j+311));ring.push([x+Math.cos(a)*rr,z+Math.sin(a)*rr,y-.018]);upper.push([x+Math.cos(a)*rr*.70,z+Math.sin(a)*rr*.70,y+ht*(.55+.40*rnd(j+323))]);}
   const top=[x+(rnd(81)-.5)*radius*.48,z+(rnd(82)-.5)*radius*.48,y+ht];
   for(let j=0;j<6;j++){let k=(j+1)%6,c=tone.stone.map(v=>v*(.77+.32*rnd(j+120)));q(out,[ring[j],ring[k],upper[k],upper[j]],c,21);q(out,[upper[j],upper[k],top,top],c.map(v=>v*1.06),21);}
  }
 }
 return out;
}
function cards(world,ix,iz,height,opts={}){
 // Existing WRC photographed 4x4 alpha-cut verge atlas. Each plant uses
 // independent crossed fixed planes and a world-space base, not a facing-
 // camera billboard. Thousands of actual leaves cost only four vertices.
 const out=[],colors={forest:[0,1,1,1,3,6,13],meadow:[0,0,1,2,3,4,8,9,14],farmland:[0,1,2,3,4,8],alpine:[1,2,4,5,7,10,13],snow:[4,5,13],desert:[5,10,11,11,12,15],canyon:[5,10,11,12,12,15]};
 for(const o of samplePositions(world,ix,iz,opts)){
  if(o.type!=='tuft')continue;
  const cells=colors[o.biome]||colors.meadow,forest=o.biome==='forest',cold=o.biome==='snow',dry=o.biome==='desert'||o.biome==='canyon';
  const rand=k=>hash(o.seed,ix*67+iz,k),count=cold?1:dry?1:opts.small?2:(forest?3:2);
  for(let j=0;j<count;j++){
   const angle=rand(j+400)*TAU,offset=j===0?0:.18+.49*rand(j+405),x=o.x+Math.cos(angle)*offset,z=o.z+Math.sin(angle)*offset;
   const r=world.nearestRoad(x,z,25);
   if(!r||r.distance<r.width*.5+1.3||world.junctionAt?.(x,z)||world.lakeAt(x,z).water)continue;
   const cell=cells[Math.floor(rand(j+410)*cells.length)],scale=(cold?.25:dry?.56:forest?.76:.60)*o.size*(.67+.68*rand(j+420));
   const width=scale*(1.00+.72*rand(j+430)),h=scale*(.89+.25*rand(j+440)),base=height(world,x,z)-.08*h,v=.83+.25*rand(j+450),a=rand(j+460)*TAU;
   const data=[x,z,base,0,width*Math.cos(a),width*Math.sin(a),h,rand(j+470),v,v*.995,v*.92,cell,1,1,0,19.25];
   out.push(...data);
   if(!opts.small&&forest&&rand(j+480)<.73){const b=a+1.55;out.push(x,z,base,0,width*Math.cos(b),width*Math.sin(b),h,rand(j+470),v,v*.995,v*.92,cell,1,1,0,19.25);}
  }
 }
 // Along fertile road verges, a low irregular continuous ground layer
 // breaks up large empty grass polygons. Roadside stems sit outside the
 // compacted shoulder; varying density creates visible clearings.
 const x0=ix*TILE,z0=iz*TILE,spacing=opts.small?2.15:1.07,seen=new Set();
 for(const seg of world.querySegments(x0-12,z0-12,x0+TILE+12,z0+TILE+12)){
  const {edge,a,b}=seg,L=Math.hypot(b.x-a.x,b.z-a.z);if(L<.02)continue;
  const nx=-(b.z-a.z)/L,nz=(b.x-a.x)/L,phase=hash(edge.id,13,19)*spacing;
  for(let k=Math.ceil((a.distance-phase)/spacing);k*spacing+phase<b.distance-1e-7;k++){
   const t=clamp((k*spacing+phase-a.distance)/Math.max(.001,b.distance-a.distance),0,1),cx=mix(a.x,b.x,t),cz=mix(a.z,b.z,t);
   const biome=world.biomeAt(cx,cz);if(!['forest','meadow','farmland','alpine'].includes(biome))continue;
   const forest=biome==='forest',alpine=biome==='alpine',cells=forest?[0,1,1,1,3,6,13]:alpine?[2,4,5,13]:[0,1,2,3,8,9,14];
   for(const side of [-1,1]){
    const id=edge.id+':'+k+':'+side;if(seen.has(id))continue;seen.add(id);
    const r=hash(edge.id,k,side+51),patch=.58+.42*Math.sin(cx*.081+cz*.054)*Math.sin(cx*.029-cz*.071);if(r>(alpine?.31:.92)*patch)continue;
    const offset=edge.width*.5+1.65+1.1*hash(edge.id,k,side+53),along=(hash(edge.id,k,side+54)-.5)*spacing*.7,x=cx+nx*offset*side+(b.x-a.x)/L*along,z=cz+nz*offset*side+(b.z-a.z)/L*along;
    if(x<x0||x>=x0+TILE||z<z0||z>=z0+TILE||world.junctionAt?.(x,z)||world.lakeAt(x,z).water)continue;
    const n=world.nearestRoad(x,z,25);if(!n||n.distance<n.width*.5+1.3)continue;
    const h=(forest?.50:.36)*(.62+.83*hash(edge.id,k,side+55)),w=h*(1.10+.70*hash(edge.id,k,side+56)),ang=hash(edge.id,k,side+57)*TAU,base=height(world,x,z)-.08*h,cell=cells[Math.floor(hash(edge.id,k,side+58)*cells.length)],v=.84+.24*hash(edge.id,k,side+59);
    out.push(x,z,base,0,w*Math.cos(ang),w*Math.sin(ang),h,hash(edge.id,k,side+60),v,v*.99,v*.94,cell,1,1,0,19.25);
   }
  }
 }
 return out;
}
return{samplePositions,geometry,cards};
});

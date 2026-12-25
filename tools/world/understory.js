/* World-only WRC ecology. The legacy stage atlas includes nine live brush /
   bracken / grass species, separately from its ten canopy trees. Plot colonies
   on a permanent geographic lattice, not a random belt tied to the camera.
   All plants here are soft understory, never hidden car obstacles. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;root.WorldUnderstory=api;})(globalThis,()=>{
'use strict';
const TILE=256,BLOCK=32,TAU=2*Math.PI,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const hash=(x,z,s=0)=>{let i=Math.imul(x|0,1597334677)^Math.imul(z|0,3812015801)^Math.imul(s|0,974711);i=Math.imul(i^(i>>>16),2246822519);return ((i^(i>>>13))>>>0)/4294967296;};
const band=(x,z,size,s)=>{const a=Math.floor(x/size),b=Math.floor(z/size),u=x/size-a,v=z/size-b,U=u*u*(3-2*u),V=v*v*(3-2*v),l=(p,q,t)=>p+(q-p)*t;return l(l(hash(a,b,s),hash(a+1,b,s),U),l(hash(a,b+1,s),hash(a+1,b+1,s),U),V);};
function shoreClear(world,x,z,metres){const l=world.lakeAt?.(x,z);return !l||(!l.water&&(Number.isFinite(l.signedDistance)?l.signedDistance>=Math.max(metres,metres>=10?(l.shoreWidth||0)+3:(l.shoreWidth||0)*.6):(l.d===undefined||l.d>=.96+metres/Math.max(1,Math.min(l.lake?.rx||400,l.lake?.rz||300)))));}
const profiles={
 // brush frequency, ground frequency, height, crown cohorts, and tuft species
 forest:  {sh:.99,gr:1.00,size:1.18,cover:[1,1,1,0,3,6],bush:[10,10,11,12,14],sap:[0,1,2,5,6,7],tone:[.78,.83,.72]},
 meadow:  {sh:.34,gr:.87,size:.89,cover:[0,0,2,2,3,4,8,9,14],bush:[10,11,12,14],sap:[5,6,7,8],tone:[.91,.94,.84]},
 farmland:{sh:.22,gr:.70,size:.86,cover:[0,0,2,4,5,9],bush:[10,12,14],sap:[6,7,8],tone:[.91,.92,.83]},
 alpine:  {sh:.32,gr:.54,size:.78,cover:[0,1,4,5,7,10,13],bush:[11,13,14],sap:[0,2,3],tone:[.80,.86,.78]},
 snow:    {sh:.085,gr:.080,size:.60,cover:[4,5,13],bush:[11,13,14],sap:[0,2,3],tone:[.83,.81,.77]},
 desert:  {sh:.18,gr:.20,size:.66,cover:[4,5,10,11,11,12,15],bush:[],sap:[],tone:[.86,.87,.77]},
 canyon:  {sh:.21,gr:.22,size:.72,cover:[5,10,11,12,15],bush:[],sap:[],tone:[.91,.87,.76]}
};
const pick=(arr,u)=>arr[Math.min(arr.length-1,Math.floor(arr.length*u))];
// Compute exact nearby road distances against a tiny spatial bin, not a new
// full road search for every leaf. Query is bounded at 34m outside the edge.
function roadsideField(world,x0,z0){
 const P=8,grid=Array.from({length:64},()=>[]),segs=world.querySegments(x0-52,z0-52,x0+TILE+52,z0+TILE+52);
 for(const q of segs){const a=q.a,b=q.b,half=(q.edge.width||8)*.5,margin=half+35,dx=b.x-a.x,dz=b.z-a.z,len2=dx*dx+dz*dz;if(len2<1.e-6)continue;
  const X=Math.max(0,Math.floor((Math.min(a.x,b.x)-margin-x0)/BLOCK)),XX=Math.min(7,Math.floor((Math.max(a.x,b.x)+margin-x0)/BLOCK)),
   Z=Math.max(0,Math.floor((Math.min(a.z,b.z)-margin-z0)/BLOCK)),ZZ=Math.min(7,Math.floor((Math.max(a.z,b.z)+margin-z0)/BLOCK)),obj=[a.x,a.z,dx,dz,1/len2,half];
  for(let j=Z;j<=ZZ;j++)for(let i=X;i<=XX;i++)grid[j*P+i].push(obj);
 }
 return (x,z)=>{let d=1000;const i=clamp(Math.floor((x-x0)/BLOCK),0,7),j=clamp(Math.floor((z-z0)/BLOCK),0,7);
  for(const s of grid[j*P+i]){const dx=x-s[0],dz=z-s[1],t=clamp((dx*s[2]+dz*s[3])*s[4]);d=Math.min(d,Math.hypot(dx-s[2]*t,dz-s[3]*t)-s[5]);}return d;
 };
}
// Keep individual crowns in related stands, rather than distributing every
// species uniformly in every climate. The legacy trunks/contacts do not move.
function canopy(p,biome){
 if(p.ecoWidth!==undefined)return {group:p.group,width:p.ecoWidth,height:p.ecoHeight,tint:1};
 const stain=band(p.x+70*Math.sin(p.z*.004),p.z,163,491),local=band(p.x,p.z,37,674),
   r=hash(Math.floor(p.x*9),Math.floor(p.z*9),340),h=hash(Math.floor(p.x*5),Math.floor(p.z*5),813);
 const broad=biome==='snow'?false:biome==='alpine'?(stain>.66&&r>.38):biome==='meadow'?(stain>.29||r>.38):(stain+.16*(local-.5)>.43);
 const arr=broad?(stain>.64?[5,5,6,6,7,8]:[5,6,7,7,8,9]):[0,1,1,2,3,4];
 return {group:pick(arr,r),width:(broad?1.15:1.05)*(.90+.28*h),height:.92+.19*local,tint:(broad?.94:.86)+.095*h};
}
function build(world,ix,iz,height,opts={}){
 const task=buildSteps(world,ix,iz,height,opts);let next;do{next=task.next();}while(!next.done);return next.value;
}
function* buildSteps(world,ix,iz,height,opts={}){
 const x0=ix*TILE,z0=iz*TILE,small=!!opts.small,edge=roadsideField(world,x0,z0),buckets=new Map,counts={shrubs:0,saplings:0,tufts:0},houses=(opts.obstacles||[]).filter(o=>o.kind==='house');
 const town=(x,z)=>houses.some(h=>(x-h.x)**2+(z-h.z)**2<(10.2*h.scale+1)**2);
 const inside=(x,z)=>x>=x0&&x<x0+TILE&&z>=z0&&z<z0+TILE;
 function put(x,z,kind,g,w,h,a,shade,tone,phase,mesh,maxRange,ed){
  if(!inside(x,z)||!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)return;
  if(kind===0&&g<15){
   // Native wide profile captures read as soft green blobs at dashboard
   // distances. A thicket is now mostly three to five independently shaped
   // leaf masses over a permanent footprint. The tiny scattered blade/fern
   // atlas has more usable texels per leaf; narrow botanical mesh pockets
   // remain for real limbs and irregular shadows. No asset is swapped near
   // camera in this decision: the seed is a property of the plant.
   const edgeAt=ed,native=phase>(edgeAt<26?.92:.77);
   if(!native){
    const bio=world.biomeAt(x,z),pp=profiles[bio]||profiles.meadow,
     wood=bio==='forest',moist=wood||bio==='meadow'||bio==='farmland',cold=bio==='snow',
     opts=wood?[1,1,1,3,3,0,6]:cold?[4,5,13]:moist?[0,2,3,3,4,9,10]:[1,4,7,10,13],
     localSeed=(x*3.71+z*1.57)|0,otherSeed=(z*1.91-x*2.47)|0,
     n=(small?2:3)+(wood&&phase>.29?1:0),bias=pick(opts,hash(localSeed,otherSeed,574));
    for(let k=0;k<n;k++){
     const V=q=>hash(localSeed,otherSeed,515+k*17+q),arm=a+2.39996*k+(V(0)-.5)*.62,rad=k===0?0:w*(.32+.48*V(1)),
      X=x+Math.cos(arm)*rad,Z=z+Math.sin(arm)*rad,ed=inside(X,Z)?edge(X,Z):0;
     if(ed<1.055||town(X,Z)||world.junctionAt?.(X,Z,.6)||!shoreClear(world,X,Z,7))continue;
     const leaf=k===0?bias:V(2)>.32?bias:pick(opts,V(3)),hs=h*(k===0?1.08:.63+.44*V(4)),ws=w*(1.31+.55*V(5)),
      thicket=[tone[0]*(wood?1.055:1),tone[1]*(wood?.97:1),tone[2]*(wood?.88:1)];
     put(X,Z,2,19+leaf,ws,hs,arm+.81*V(6),shade*(.94+.14*V(7)),thicket,V(8),false,small?148:215,ed);
    }
    return;
   }
   w*=.78;h*=.91;
  }
  if(globalThis.WorldEcology){const t=WorldEcology.plant(world,x,z,kind,g,w,h,a,shade,tone,phase,mesh,maxRange,ed);if(t===false)return;({kind,g,w,h,a,shade,tone,phase,mesh,maxRange}=t);}
  const key=Math.floor((x-x0)/BLOCK)+8*Math.floor((z-z0)/BLOCK);let q=buckets.get(key);
  if(!q){const k=key%8,j=key>>3;q={x:x0+(k+.5)*BLOCK,z:z0+(j+.5)*BLOCK,lo:Infinity,hi:-Infinity,rows:[]};buckets.set(key,q);}
  const y=height(world,x,z,ed)-(kind===0?.052:kind===2?.085:.065)*h,top=kind===1?19*h:kind===0?2.2*h:h;
  q.lo=Math.min(q.lo,y);q.hi=Math.max(q.hi,y+top);
  // fixed 16-float instance independent of camera; maxRange and botanic
  // type are CPU metadata, not attributes in the static shader contract.
  q.rows.push({x,z,y,kind,g,w,h,a,cs:Math.cos(a)*w,sn:Math.sin(a)*w,r:shade*tone[0],v:shade*tone[1],b:shade*tone[2],phase,mesh,maxRange});
  counts[kind===0?'shrubs':kind===1?'saplings':'tufts']++;
 }
 // Macro-edged elliptical colonies: independent patches overlap and bleed
 // across tile boundaries. One colony chooses one dominant species.
 const L=17,H=32;for(let j=Math.floor((z0-H)/L);j<=Math.floor((z0+TILE+H)/L);j++)for(let i=Math.floor((x0-H)/L);i<=Math.floor((x0+TILE+H)/L);i++){
  yield;
  const U=k=>hash(i,j,k),xx=(i+.07+.86*U(3))*L,zz=(j+.07+.86*U(4))*L,bio=world.biomeAt(xx,zz),p=profiles[bio]||profiles.meadow;
  const moisture=.65*band(xx,zz,124,341)+.35*band(xx,zz,48,726),wood=bio==='forest',dry=!p.bush.length,cold=bio==='snow';
  const shrub=g=>p.bush.length?pick(p.bush,g):19,stem=shrub(U(8)),cluster=pick(p.cover,U(11)),tone=p.tone;
  const open=clamp((moisture-.22)/.54),edgeCol=inside(xx,zz)?Math.exp(-Math.max(0,edge(xx,zz)-7)/26):0;
  const activity=(.19+.91*open)*(1+.30*edgeCol),dominant=U(14),tall=(wood&&dominant>.85)||(bio==='alpine'&&dominant>.93);
  const dir=U(21)*TAU,axis=3.5+U(22)*10.5,side=2.8+U(23)*6.2,co=Math.cos(dir),si=Math.sin(dir);
  const pts=Math.floor((wood?9:7)*(.5+U(26))*activity*(.65+p.sh*.55));
  for(let k=0;k<pts;k++){const K=40+k*19,r=Math.sqrt(U(K))*axis,a=TAU*U(K+1),u=Math.cos(a)*r,v=Math.sin(a)*r*side/axis,x=xx+u*co-v*si,z=zz+u*si+v*co;if(!inside(x,z))continue;
   const ed=edge(x,z),nearRoad=ed<23,coastal=shoreClear(world,x,z,7);if(ed<2.2||!coastal||world.junctionAt?.(x,z,2)||town(x,z))continue;
   const t=U(K+2),factor=nearRoad?1.10:1,canShrub=t<p.sh*.69*factor,canTuft=U(K+4)<p.gr*(.54+.43*open);
   const f=(.64+.69*U(K+5))*p.size,rot=U(K+6)*TAU,shade=.81+.23*U(K+7),phase=U(K+8);
   if(canShrub&&!dry&&(!small||U(K+9)>.27)){
    if(tall&&k<2&&ed>6){const g=pick(p.sap,U(K+10));put(x,z,1,g,.27+.21*f,.19+.19*f,rot,shade,[.78,.85,.74],phase,false,small?400:560,ed);}
    else if(wood&&U(K+12)<.64){
     // Use the stage's actual fern mesh for close permanent seats. Matching
     // photographed-style leaves around it make the colony granular, not a
     // large low-resolution sphere from the original far forest atlas.
     const h=f*(.55+.40*U(K+11)),w=f*(.68+.36*U(K+13));
     if(U(K+18)<.39)put(x,z,0,U(K+15)<.88?15:16,w,h,rot,shade,tone,phase,true,small?130:195,ed);
     else put(x,z,2,19+(U(K+15)<.76?1:3),w*1.61,h*.86,rot,shade,tone,phase,false,small?120:170,ed);
    }else{
     const h=f*(.52+.45*U(K+11)),w=f*(.77+.36*U(K+12));
     put(x,z,0,U(K+17)>.80?shrub(U(K+13)):stem,w,h,rot,shade,[tone[0]*1.06,tone[1]*.98,tone[2]*.93],phase,ed<11&&U(K+18)<(small?.13:.25),small?285:425,ed);}
   }else if(canTuft||dry&&canShrub){
    const h=f*(dry?.57:wood?.73:cold?.32:.61),w=h*(1.30+.50*U(K+12));put(x,z,2,19+((U(K+14)>.73)?pick(p.cover,U(K+15)):cluster),w,h,rot,shade,tone,phase,false,small?116:175,ed);
   }
  }
 }
 // Fast Poisson-like ribbons along *arc length*. Two independent colonies
 // straddle the lower bank and the cut; never a tree line at a fixed offset.
 // Same natural road/plant boundary as WRC, never a graphics-only obstacle.
 const lanes=small?3:5,interval=small?3.1:2.38,reach=40;
 for(const s of world.querySegments(x0-reach,z0-reach,x0+TILE+reach,z0+TILE+reach)){
  const a=s.a,b=s.b,dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);if(len<.05)continue;
  const ex=dx/len,ez=dz/len,px=-ez,pz=ex,station=a.distance,phase=hash(s.edge.id,17,265)*interval;
  for(let n=Math.ceil((station-phase)/interval);n*interval+phase<b.distance-1.e-8;n++){
   if((n&3)===0)yield;
   const t=clamp((phase+n*interval-station)/(b.distance-station)),cx=a.x+t*dx,cz=a.z+t*dz,bio=world.biomeAt(cx,cz),p=profiles[bio]||profiles.meadow,wood=bio==='forest',dry=!p.bush.length,cold=bio==='snow';
   for(let sign of [-1,1]){
    const patch=clamp(.53+.40*Math.sin(n*.09+sign*4+s.edge.id*.79)+.24*Math.sin(n*.21+sign*1.2+s.edge.id*.27)),colony=Math.floor((n+sign*5)/9),cell=pick(p.cover,hash(s.edge.id,colony,sign+119));
    for(let l=0;l<lanes;l++){const U=k=>hash(s.edge.id,n,200+l*37+sign*6+k),bandId=l===0?0:l%2?1:2,wetVerge=wood||bio==='meadow',rate=(wood?.98:dry?.44:cold?.18:bio==='alpine'?.61:.87)*(.31+.81*patch);
     if(U(0)>rate)continue;const offset=s.edge.width*.5+(bandId===0?.85+2.25*U(2):bandId===1?3.2+4.8*U(2):7.5+7.5*U(2)),along=(U(3)-.5)*interval*.9,
      x=cx+px*sign*offset+ex*along,z=cz+pz*sign*offset+ez*along;if(!inside(x,z)||world.junctionAt?.(x,z,1)||town(x,z)||!shoreClear(world,x,z,7))continue;
     const ed=edge(x,z);if(ed<1.05)continue;
     const size=p.size*(.60+.76*U(5)),ang=U(6)*TAU,shade=.80+.22*U(7),phase=U(8),c=U(12)<.74?cell:pick(p.cover,U(11));
     if(bandId&&p.bush.length&&U(9)<(wood?.52:bio==='meadow'?.22:bio==='alpine'?.23:.10)&&ed>2.4){
      const swatch=hash(s.edge.id,colony,sign+24),nativeFern=wood&&swatch>.43,g=nativeFern?(swatch>.94?16:15):pick(p.bush,swatch),h=(bandId===1?.64:.83)*size*(.69+.46*U(10)),w=h*(1.05+.37*U(13));
      put(x,z,0,g,w,h,ang,shade,p.tone,phase,nativeFern||ed<11&&U(15)<(small?.15:.30),nativeFern?(small?120:180):small?265:390,ed);
     }else{const h=(bandId===0?.34:wetVerge?.77:dry?.47:cold?.21:.51)*size,w=h*(1.44+.61*U(13));put(x,z,2,19+c,w,h,ang,shade,p.tone,phase,false,small?108:160,ed);}
    }
   }
  }
 }

 // Dense close bank: leaves overlap within colonies, with deliberately
 // bare intervals. Detailed fern blades/white meadow heads stay small
 // enough to maintain scale beside a 4m car, not giant fuzzy shrubs.
 const step=small?2.08:1.47,dist=17;
 for(const s of world.querySegments(x0-dist,z0-dist,x0+TILE+dist,z0+TILE+dist)){
  const a=s.a,b=s.b,dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz);if(L<.06)continue;
  const ax=dx/L,az=dz/L,nx=-az,nz=ax,phase=hash(s.edge.id,229,93)*step;
  for(let k=Math.ceil((a.distance-phase)/step);k*step+phase<b.distance-1e-8;k++){
   if((k&3)===0)yield;
   const t=(k*step+phase-a.distance)/(b.distance-a.distance),cx=a.x+t*dx,cz=a.z+t*dz,bio=world.biomeAt(cx,cz);
   if(bio!=='forest'&&bio!=='meadow'&&bio!=='farmland'&&bio!=='alpine')continue;
   const p=profiles[bio],wood=bio==='forest',upland=bio==='alpine';
   for(const sign of [-1,1]){
    const colon=Math.floor((k+sign*7)/11),leaf=hash(s.edge.id,colon,sign+931),wave=.5+.5*Math.sin(k*.106+sign*4+s.edge.id*.79)*Math.cos(k*.043+sign*1.4+s.edge.id*.27);
    if(hash(s.edge.id,k,sign+903)>(upland?.39:wood?.98:.75)*(.24+1.23*wave))continue;
    const primary=wood?(leaf<.59?1:leaf<.80?3:leaf<.9?0:6):(leaf<.36?0:leaf<.62?2:leaf<.79?4:leaf<.89?9:14);
    const n=(small?2:3)+(wood&&leaf>.31?1:0);
    const center=s.edge.width*.5+(s.edge.major?1.8:1.14)+7*Math.pow(hash(s.edge.id,k,sign+948),1.32);
    for(let j=0;j<n;j++){
     const U=m=>hash(s.edge.id,k,sign*9+987+j*19+m),off=center+(U(1)-.5)*2.65,move=(U(2)-.5)*3.21;
     const x=cx+nx*sign*off+ax*move,z=cz+nz*sign*off+az*move;if(!inside(x,z))continue;
     const d=edge(x,z);if(d<1.07||world.junctionAt?.(x,z,.7)||town(x,z)||!shoreClear(world,x,z,7))continue;
     const tall=clamp((d-1.)/2.5),h=(wood?.67:upland?.42:.55)*(.62+.71*U(3))*(.53+.55*tall),w=h*(1.45+.59*U(4)),
      g=U(5)<.81?primary:pick(p.cover,U(6)),a=U(7)*TAU,shade=.91+.16*U(8);
     put(x,z,2,19+g,w,h,a,shade,p.tone,U(9),false,small?94:145,d);
    }
   }
  }
 }

 // Dense junctions cannot blow the cache budget. Thin deterministically
 // across the whole cell only on overflow, preserving each colony's roots
 // across repeated visits and avoiding sudden per-camera limits.
 const cap=small?4200:6400,total=counts.shrubs+counts.saplings+counts.tufts;
 if(total>cap){
  const list=[];for(const b of buckets.values())for(const r of b.rows)list.push(r);
  const score=r=>hash(r.x*19,r.z*19,677+r.g)*.83+(r.kind===2?.16:r.kind===0?.08:0);
  const keep=new Set(list.map(r=>[score(r),r]).sort((a,b)=>a[0]-b[0]).slice(0,cap).map(a=>a[1]));
  counts.shrubs=counts.saplings=counts.tufts=0;
  for(const b of buckets.values()){
   b.rows=b.rows.filter(r=>keep.has(r));for(const r of b.rows)counts[r.kind===0?'shrubs':r.kind===1?'saplings':'tufts']++;
  }
 }
 return {bins:[...buckets.values()],counts,small,cap};
}
// Complement the original crossed-profile shader's 4x4 ordered coverage.
 // This changes *world meshes only*. A trunk/branch is never replaced in a
 // single frame at one arbitrary distance, even outside the road corridor.
 function meshVertex(src){
  if(!src.includes('C=color*tint.rgb;')||!src.includes('scaleRot.z*point.z')||src.includes('ecoCoverage'))return src;
  return src.replace('void main(){','flat out float ecoCoverage;\nvoid main(){ecoCoverage=tint.w;');
 }
 function meshFragment(src){
  if(!src.includes('flat in int tag;')||src.includes('ecoCoverage'))return src;
  return src.replace('void main(){',`flat in float ecoCoverage;
void main(){if(ecoCoverage<.9999){ivec2 e=ivec2(gl_FragCoord.xy);
 int j=2*((e.x^e.y)&1)+(e.y&1),k=2*(((e.x^e.y)>>1)&1)+((e.y>>1)&1);
 if((float(4*j+k)+.5)/16.<1.-ecoCoverage)discard;}`);
 }
return {build,buildSteps,canopy,shoreClear,roadsideField,profiles,meshVertex,meshFragment};
});

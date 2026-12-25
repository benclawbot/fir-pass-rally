/* Sparse road infrastructure on actual road geometry. The guardrail contact
   boxes correspond to the visible rail extents; open fields remain open. */
(function(root,factory){const a=factory();if(typeof module!=='undefined'&&module.exports)module.exports=a;root.WorldRoadside=a;})(globalThis,()=>{
'use strict';
const TILE=256,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const rnd=(x,z,s=0)=>{let i=Math.imul(x|0,1597334677)^Math.imul(z|0,3812015801)^Math.imul(s|0,974711);i=Math.imul(i^(i>>>16),2246822519);return ((i^(i>>>13))>>>0)/4294967296;};
function along(edge,s,side=1,offset=0){
 const P=edge.points;s=clamp(s,0,P[P.length-1].distance);let l=0,h=P.length-1;while(l+1<h){let m=(l+h)>>1;if(P[m].distance<=s)l=m;else h=m;}
 const a=P[l],b=P[h],t=clamp((s-a.distance)/Math.max(.001,b.distance-a.distance),0,1);
 const near=(q)=>{let i=clamp(q,0,P.length-1),x=P[Math.min(P.length-1,i+1)].x-P[Math.max(0,i-1)].x,z=P[Math.min(P.length-1,i+1)].z-P[Math.max(0,i-1)].z,L=Math.hypot(x,z)||1;return[x/L,z/L]};
 const d0=near(l),d1=near(h),tx=mix(d0[0],d1[0],t),tz=mix(d0[1],d1[1],t),L=Math.hypot(tx,tz)||1,dx=tx/L,dz=tz/L;
 return{x:mix(a.x,b.x,t)-dz*offset*side,z:mix(a.z,b.z,t)+dx*offset*side,y:mix(a.y,b.y,t),dx,dz,s};
}
const cache=new WeakMap();
function candidates(world,ix,iz){
 let c=cache.get(world);if(!c){c=new Map;cache.set(world,c)}const key=ix+':'+iz;if(c.has(key))return c.get(key);
 const x0=ix*TILE,z0=iz*TILE,found=new Set(),out=[];
 const isHere=(x,z)=>Math.floor(x/TILE)===ix&&Math.floor(z/TILE)===iz;
 const clear=(p,e,extra=0)=>{
  if(world.lakeAt(p.x,p.z).water||world.junctionAt?.(p.x,p.z))return false;
  let n=world.nearestRoad(p.x,p.z,30);if(!n||n.edgeId!==e.id||n.distance<n.width*.5+.8+extra)return false;
  const start=world.nodes[e.a],end=world.nodes[e.b];
  if(start?.links?.length>=3&&Math.hypot(p.x-start.x,p.z-start.z)<23||end?.links?.length>=3&&Math.hypot(p.x-end.x,p.z-end.z)<23)return false;
  return true;
 };
 for(const seg of world.querySegments(x0-65,z0-65,x0+TILE+65,z0+TILE+65)){
  const {edge:e,a,b}=seg;if(!['tarmac','wet','ice','snow'].includes(e.surface))continue;
  const len=e.points[e.points.length-1].distance;
  if(!e.major||len<94)continue;
  const offset=e.width*.5+1.37;
  for(let k=Math.ceil(a.distance/4);k*4<b.distance-1e-6;k++){
   let s=k*4;if(s<18||s+4>len-18)continue;
   for(const side of [-1,1]){
    const id='r:'+e.id+':'+side+':'+k;if(found.has(id))continue;found.add(id);
    const a0=along(e,s,side,offset),b0=along(e,s+4,side,offset),mx=(a0.x+b0.x)*.5,mz=(a0.z+b0.z)*.5;if(!isHere(mx,mz)||!clear(a0,e)||!clear(b0,e)||![.25,.5,.75].every(t=>clear({x:mix(a0.x,b0.x,t),z:mix(a0.z,b0.z,t)},e)))continue;
    const block=Math.floor(s/120),test=along(e,Math.min(len-12,block*120+60),side,offset+12),slope=(world.terrainHeight(test.x,test.z)-test.y)/12;
    const biome=world.biomeAt(mx,mz),prob=biome==='snow'||biome==='alpine'?.58:biome==='forest'?.39:biome==='canyon'?.42:.19;
    if(slope>-.12&&rnd(e.id,block,side+77)>prob)continue;
    const dx=b0.x-a0.x,dz=b0.z-a0.z,L=Math.hypot(dx,dz);
    if(L<.7)continue;const heading=Math.atan2(dz,dx);
    out.push({kind:'guardrail',x:mx,z:mz,y:(a0.y+b0.y)*.5,a:a0,b:b0,heading,scale:1,bounds:[[-L*.5,-.105,0],[L*.5,.105,.84]],r:L*.5+.18,side});
   }
  }
  // Rural utility lines serve a few major corridors rather than every road.
  // Cables end at the selected corridor boundary and sag between poles.
  if(!['tarmac','wet'].includes(e.surface)||len<180||rnd(e.id,191,5)>.49)continue;
  const side=rnd(e.id,33,9)>.5?1:-1,phase=8+Math.floor(rnd(e.id,108,8)*18),spacing=43,offsetPole=e.width*.5+4.0;
  for(let k=Math.ceil((a.distance-phase)/spacing);k*spacing+phase<b.distance-1e-7;k++){
   const s=k*spacing+phase,id='p:'+e.id+':'+k;if(found.has(id)||s<22||s>len-23)continue;found.add(id);
   const p=along(e,s,side,offsetPole),next=along(e,s+spacing,side,offsetPole);if(!isHere(p.x,p.z)||!clear(p,e,1.2))continue;
   const biome=world.biomeAt(p.x,p.z);if(biome==='snow'||biome==='canyon'||biome==='desert')continue;
   const nearTown=world.settlements.some(t=>Math.hypot(p.x-t.x,p.z-t.z)<(t.radius||250)+850);
   if(!nearTown&&biome!=='meadow'&&biome!=='farmland')continue;
   out.push({kind:'utility',x:p.x,z:p.z,y:p.y,heading:Math.atan2(p.dz,p.dx),r:.16,p,next:s+spacing<len-23&&clear(next,e,1.2)?next:null,side});
  }
 }
 // Limit cached geography tiles while traversing a 576 km² map.
 if(c.size>1400)c.delete(c.keys().next().value);c.set(key,out);return out;
}
function q(out,p,c,tag,uv=[[0,0],[1,0],[1,1],[0,1]]){
 let a=p[1].map((v,i)=>v-p[0][i]),b=p[2].map((v,i)=>v-p[0][i]),n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=Math.hypot(...n)||1;n=n.map(v=>v/l);for(let k=0;k<4;k++)out.push(...p[k],...n,...uv[k],...c,tag,0);
}
function box(out,x,z,y,dx,dz,L,W,H,c,tag){
 let p=(a,b,h)=>[x+dx*a-dz*b,z+dz*a+dx*b,y+h],v=[p(-L,-W,0),p(L,-W,0),p(L,W,0),p(-L,W,0),p(-L,-W,H),p(L,-W,H),p(L,W,H),p(-L,W,H)];
 for(const f of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]])q(out,f.map(i=>v[i]),c,tag);
}
function geometry(world,ix,iz,height,{small=false}={}){
 const out=[];
 for(const o of candidates(world,ix,iz)){
  if(o.kind==='guardrail'){
   const a=o.a,b=o.b,ay=height(world,a.x,a.z),by=height(world,b.x,b.z),v=(p,h,w)=>[p.x-p.dz*w,p.z+p.dx*w,h],
    // Corrugated W-beam profile, visible front/back and cap, natural silver.
    profile=[[-.055,.39],[.038,.455],[-.055,.53],[.038,.62],[-.055,.70],[.038,.77]];
   for(let i=0;i<profile.length-1;i++){let [w0,h0]=profile[i],[w1,h1]=profile[i+1];q(out,[v(a,ay+h0,w0*o.side),v(b,by+h0,w0*o.side),v(b,by+h1,w1*o.side),v(a,ay+h1,w1*o.side)],[.52,.54,.53],31,[[a.s,.0],[b.s,.0],[b.s,.4],[a.s,.4]]);}
   q(out,[v(a,ay+.77,.038*o.side),v(b,by+.77,.038*o.side),v(b,by+.77,-.06*o.side),v(a,ay+.77,-.06*o.side)],[.48,.50,.49],31);
   // Steel support set behind road-facing rail.
   box(out,a.x+a.dz*o.side*.09,a.z-a.dx*o.side*.09,ay-.06,a.dx,a.dz,.085,.075,.76,[.36,.38,.37],31);
  }else{
   const p=o.p,y=height(world,p.x,p.z),dx=p.dx,dz=p.dz;
   // Weathered utility timber/concrete poles with crossbar and dark insulators.
   box(out,p.x,p.z,y-.1,dx,dz,.105,.105,7.5,[.38,.37,.32],20);
   box(out,p.x,p.z,y+6.77,dx,dz,.075,.67,.105,[.25,.26,.24],20);
   for(const m of [-.49,0,.49])box(out,p.x-dz*m,p.z+dx*m,y+6.87,dx,dz,.08,.08,.21,[.17,.23,.24],20);
   if(o.next){const n=o.next,ny=height(world,n.x,n.z);for(const m of [-.49,0,.49]){let ax=p.x-dz*m,az=p.z+dx*m,bx=n.x-n.dz*m,bz=n.z+n.dx*m;
    for(let j=0;j<(small?5:8);j++){let N=small?5:8,t=j/N,u=(j+1)/N,a=[mix(ax,bx,t),mix(az,bz,t),mix(y,ny,t)+7.06-2.4*t*(1-t)],b=[mix(ax,bx,u),mix(az,bz,u),mix(y,ny,u)+7.06-2.4*u*(1-u)],w=.014;let p0=[a[0],a[1],a[2]-w],p1=[b[0],b[1],b[2]-w],p2=[b[0],b[1],b[2]+w],p3=[a[0],a[1],a[2]+w];q(out,[p0,p1,p2,p3],[.11,.108,.10],20);if(!small)q(out,[[a[0]-w*dz,a[1]+w*dx,a[2]],[b[0]-w*dz,b[1]+w*dx,b[2]],[b[0]+w*dz,b[1]-w*dx,b[2]],[a[0]+w*dz,a[1]-w*dx,a[2]]],[.11,.108,.10],20);}}
   }
  }
 }
 return out;
}
function colliders(world,x,z,radius){
 let out=[];for(let i=Math.floor((x-radius-4)/TILE);i<=Math.floor((x+radius+4)/TILE);i++)for(let j=Math.floor((z-radius-4)/TILE);j<=Math.floor((z+radius+4)/TILE);j++)for(const o of candidates(world,i,j))if(Math.hypot(o.x-x,o.z-z)<radius+o.r)out.push(o);return out;
}
return{candidates,geometry,colliders};
});

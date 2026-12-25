/* Fir Pass: world tour. Only the selected original course pack is requested.
   This source is embedded in the content-addressed game script by install_stage_tour.py. */
var RallyStage=(()=>{
 const catalogue=__STAGE_LIST__;
 const fir={id:"fir-pass",name:"Fir Pass",event:"Original forest stage",country:"Fir Pass",condition:"Rain",surface:"Wet tarmac",summary:"The original wet forest run. Thread the narrow switchbacks in one uninterrupted stage.",length:1850,typ:"fir",path:"__FIR_PATH__"};
 const all=[fir,...catalogue], files=new Set(["earth.raw","grove.raw","course.json","ranges.json","grove.json"]);
 function find(id){return all.find(x=>x.id===id)||fir}
 function active(){return find(typeof location!=="undefined"?new URLSearchParams(location.search).get("stage"):null)}
 function parse(buffer,stage){
  const head=new Uint8Array(buffer,0,Math.min(20,buffer.byteLength));
  if(head.length<20||String.fromCharCode(...head.subarray(0,8))!=="FIRTOUR1")throw Error("Stage pack header is invalid");
  const dv=new DataView(buffer),n=dv.getUint32(8,true),g=dv.getUint32(12,true),t=dv.getUint32(16,true),at=20+n;
  if(n>500000||g%192||t%48||g>40000000||t>9000000||at+g+t!==buffer.byteLength)throw Error("Stage pack is incomplete");
  const {course,ranges,groups}=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,n)));
  if(course.stage?.id!==stage.id||course.length!==stage.length||course.road?.length<course.length+100||course.demo?.length!==601||
     !Array.isArray(ranges)||ranges.some(x=>x[1]<0||x[2]<0||x[3]<x[2]||(x[1]+x[3])*48>g)||
     groups?.length!==19||groups.reduce((a,b)=>a+b,0)*48!==t)throw Error("Stage pack index does not match this stage");
  const earth=buffer.slice(at,at+g);
  orientTurnBoards(course.road,ranges,new Float32Array(earth));
  return {"course.json":course,"ranges.json":ranges,"grove.json":groups,"earth.raw":earth,"grove.raw":buffer.slice(at+g)};
 }
 // Interpret the authenticated scenery in the driver's frame once, before GPU
 // upload. Existing packs include manually mirrored junctions; future artists
 // can rotate the physical plate without changing which way its paint points.
 function orientTurnBoards(road,ranges,p){
  for(const [station,first,paved,total] of ranges){
   for(let i=(first+paved)*12,lim=(first+total)*12;i<lim;i+=48){
    if(p[i+11]!==34)continue; // only the front face of a directional board
    const x=(p[i]+p[i+12])*.5,y=(p[i+1]+p[i+13])*.5,mid=Math.round(station)+50;
    let at=mid,best=Infinity;
    // A 24 m scenery cell identifies this branch even on stacked switchbacks.
    for(let j=Math.max(0,mid-14);j<=Math.min(road.length-1,mid+14);j++){
     const d=(road[j][0]-x)**2+(road[j][1]-y)**2;if(d<best){best=d;at=j;}
    }
    const a=road[Math.max(0,at-16)],m=road[at],b=road[Math.min(road.length-1,at+16)];
    const dx=m[0]-a[0],dy=m[1]-a[1];
    // With +Z up, (dy,-dx) is right when approaching along (dx,dy).
    const turn=dy*(b[0]-m[0])-dx*(b[1]-m[1]);
    const edge=dy*(p[i+12]-p[i])-dx*(p[i+13]-p[i+1]);
    if(Math.abs(turn)<1e-4||Math.abs(edge)<1e-4)continue;
    const u0=turn*edge>0?0:1;
    p[i+6]=p[i+42]=u0;p[i+18]=p[i+30]=1-u0;
   }
  }
 }
 async function fetchPack(stage){
  const r=await fetch("assets/stage-tour/"+stage.pack);if(!r.ok)throw Error(stage.name+" stage could not load");
  const b=await r.arrayBuffer();
  if(globalThis.crypto?.subtle){const a=new Uint8Array(await globalThis.crypto.subtle.digest("SHA-256",b)),h=Array.from(a,x=>x.toString(16).padStart(2,"0")).join("");if(h!==stage.sha)throw Error("Stage file failed its integrity check. Reload to retry.")}
  return parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(),stage)
 }
 function surface(stage,d){
  if(!stage)return {grip:1,rough:0};let mix=0;
  for(const [a,b,f] of stage.zones||[]){const st=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};mix=Math.max(mix,st((d-a)/f)*st((b-d)/f))}
  const variant={por:.95,alp:.39,ger:.96,wal:.47,swe:.42}[stage.typ]||stage.grip;
  return {grip:stage.grip+(variant-stage.grip)*mix,rough:({fin:.65,por:.65,sar:1,swe:.24,ger:.20,wal:.66,alp:.16}[stage.typ]||0)*(1-.36*mix)}
 }
 // Geometry and authored surface blends, not speed or grip alone, determine road texture.
 // This is purely a read of the road. No extra force, random bump or change to traction.
 function roadFeelProfile(car,speed,mat){
  const c=car.c,d=car.d,stage=c.stage,k=stage?.typ||"fir",surfaceMat=mat||surface(stage,d);
  const sat=x=>Math.max(0,Math.min(1,x)),ground=car.airborne?0:1;
  // Presence of a paved surface is independent from its grip (wet tarmac and ice can both be smooth).
  // A light tyre hum on smooth pavement; exposed stone and loose gravel stay stronger.
  const paved=.105,loose=.14+.85*surfaceMat.rough,shoulder=sat(car.off||0);
  let texture=paved,concrete=0;
  if(k==="por"){
   const gravel=sat((.95-surfaceMat.grip)/(.95-.73));
   texture=paved+(.70-paved)*gravel;
  }else if(k==="ger"){
   concrete=sat((.96-surfaceMat.grip)/(.96-.84));
   texture=paved+.095*concrete;
  }else if(k==="swe"){
   // Polished ice has little grain; the studded, packed-snow ruts have more.
   texture=.16+.31*sat((surfaceMat.grip-.42)/(.57-.42));
  }else if(k!=="fir"&&k!=="alp")texture=loose;
  texture=sat(texture+(1-texture)*shoulder);
  const moving=sat(Math.abs(speed)/16)*ground,rows=c.road;
  let relief=0;
  if(moving&&rows?.length>14){
   const s=d+50,i=Math.floor(s),f=s-i;
   if(i>=6&&i+7<rows.length){
    const z=n=>rows[i+n][2]+(rows[i+n+1][2]-rows[i+n][2])*f;
    // Difference of chord errors at 3/6 m: regular grades AND broad constant
    // curvature cancel. Retains signed local heaves/depressions (in metres).
    relief=(6*z(0)-4*(z(-3)+z(3))+z(-6)+z(6))*.125;
   }
  }
  const bump=ground*sat(Math.max(0,Math.abs(relief)-.0065)/.021*Math.min(1.42,Math.abs(speed)/22));
  let joint=0;
  if(concrete&&moving){
   // Match the renderer's transverse concrete seams exactly: p.y is chainage.
   // Each axle crosses separately; the road shoulder and blacktop link have no joints.
   const contact=x=>{const p=x+8,dis=Math.abs(p-5.8*Math.round(p/5.8));return Math.max(0,1-dis/.46)**2;};
   joint=concrete*(1-shoulder)*moving*Math.max(.88*contact(d+1.24),contact(d-1.24));
  }
  return {texture,bump,joint,visual:ground*Math.min(1,.085+.915*texture+.65*bump),
   lift:moving*(Math.sign(relief)*.008*bump+.0035*joint)};
 }
 // Vertical speed is integrated in world space; only sufficient speed over convex relief can lift the car.
 // Recovery/reset wipes every extra degree of freedom; an ordinary slow crest stays grounded.
 function suspension(car,dt){
  if(!dt)return;
  const road=car.c.road,at=d=>{const i=Math.max(0,Math.min(road.length-2,Math.floor(d+50))),f=Math.max(0,Math.min(1,d+50-i));return road[i][2]+(road[i+1][2]-road[i][2])*f};
  const center=at(car.d),y=center+supportFloor(car),ym=at(car.d-2),yp=at(car.d+2),slope=(yp-ym)/4,curve=(yp+ym-2*center)/4,g=9.81;
  const groundV=car.vel*slope,previousGround=car.lastGroundY??y,basePitch=Math.atan((at(car.d+1.24)-at(car.d-1.24))/2.48)+car.grade+car.pitch*.62;
  car.lastGroundY=y;
  // Sprung-mass compression and damped rebound, separate from a collision.
  car.bumpV=(car.bumpV||0)+dt*(-208*(car.bump||0)-16*(car.bumpV||0));
  car.bump=Math.max(-.045,Math.min(.23,(car.bump||0)+car.bumpV*dt));
  if(car.bump>=.23&&car.bumpV>0)car.bumpV=0;
  car.landingShake=(car.landingShake||0)*Math.exp(-dt*12);
  if(car.airWorld==null){car.airWorld=y;car.airV=groundV;car.air=0;car.airborne=false;return}
  if(!car.airborne){
   car.airTrim=(car.airTrim||0)*Math.exp(-dt*10);
   // No positive road reaction is possible once normal acceleration requires
   // more than gravity. A slow car follows the same crest with all wheels down.
   const load=g+car.vel*car.vel*curve;
   if(car.vel>8&&car.off<.6&&load<-.95){
    car.airborne=true;car.airTime=0;car.airV=groundV;car.airWorld=y;car.air=0;
    car.airPitch=basePitch;
    car.airPitchV=Math.max(-.32,Math.min(.18,curve*car.vel*.65));
   }else{car.airWorld=y;car.airV=groundV;car.air=0}
   return;
  }
  // The flight trajectory is world-space ballistic, not glued to a moving road
  // height or capped in metres. The body preserves its launch pitch/momentum.
  const oldY=car.airWorld,oldV=car.airV,next=oldY+oldV*dt-.5*g*dt*dt;
  car.airV=oldV-g*dt;car.airTime+=dt;
  car.airPitch+=car.airPitchV*dt;car.airPitchV*=Math.exp(-dt*.35);
  car.airTrim=Math.max(-.7,Math.min(.7,car.airPitch-basePitch));
  const roadVelocity=(y-previousGround)/dt;
  if(next<=y&&car.airV<roadVelocity&&car.airTime>.025){
   // Solve for the first road intersection within the simulation step.
   const gap=Math.max(0,oldY-previousGround),rel=oldV-roadVelocity;
   const touch=Math.max(0,Math.min(dt,(rel+Math.sqrt(Math.max(0,rel*rel+2*g*gap)))/g));
   const impact=Math.max(0,roadVelocity-(oldV-g*touch));
   car.lastLanding=impact;car.lastLandingTime=car.t;
   if(impact>.55&&car.airTime>.065){car.landingCount=(car.landingCount||0)+1;car.landingShake=Math.min(1,.14*impact);}
   car.bump=Math.min(.14,.016*impact);car.bumpV=Math.min(2.1,.36*impact);
   car.airborne=false;car.air=0;car.airWorld=y;car.airV=groundV;
  }else{car.airWorld=next;car.air=Math.max(0,next-y)}
 }
 function inSight(row,x,reach){if(row.length<8)return Math.abs(row[0]-x.s)<reach;
  // Keep visible adjacent hillside/switchback terrain even when it is far along the road.
  let px=x.eye[0],py=x.eye[1];if(Math.abs(row[0]-x.s)<reach)return true;
  let dx=Math.max(0,row[4]-px,px-row[6]),dy=Math.max(0,row[5]-py,py-row[7]);return dx*dx+dy*dy<(reach+8)*(reach+8)}
// Built exactly once from the authored triangles. These pages never choose a
// replacement heightfield. The same vertices and indices describe a ridge
// from the first visible pixel right up to the verge (including Fir Pass).
// The stage packs' 4 m shoulder underlay was originally hidden by a photo
// beyond 101 m. The nearest-road projection has Voronoi seams on the outer
// hills. Condition that off-course grid ONCE, in world space, before upload.
// No draw-time morphs; all road samples, roadside geometry and collisions stay.
const preparedBackdrops=new WeakSet();
// Sample the same two triangles per quad as the renderer. At the shoulder
// seam the visible surface is the higher of the ribbon and the hillside.
function indexTerrain(course,buffer){
 const p=new Float32Array(buffer), cells=new Map(), key=(x,y)=>x*65536+y;
 for(let i=0;i<p.length;i+=48){
  if(p[i+11]!==2&&p[i+11]!==1)continue;
  const x0=Math.floor(Math.min(p[i],p[i+12],p[i+24],p[i+36])/4),x1=Math.floor(Math.max(p[i],p[i+12],p[i+24],p[i+36])/4);
  const y0=Math.floor(Math.min(p[i+1],p[i+13],p[i+25],p[i+37])/4),y1=Math.floor(Math.max(p[i+1],p[i+13],p[i+25],p[i+37])/4);
  for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){
   const k=key(x,y);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(i);
  }
 }
 course.heightAt=(x,y)=>{
  const list=cells.get(key(Math.floor(x/4),Math.floor(y/4)));
  if(!list)return;
  let top=-Infinity;
  for(const i of list)for(let j=i+12;j<=i+24;j+=12){
   const k=j+12,ax=p[j]-p[i],ay=p[j+1]-p[i+1],bx=p[k]-p[i],by=p[k+1]-p[i+1];
   const det=ax*by-ay*bx;if(Math.abs(det)<1e-8)continue;
   const dx=x-p[i],dy=y-p[i+1],u=(dx*by-dy*bx)/det,v=(dy*ax-dx*ay)/det;
   if(u>=-1e-5&&v>=-1e-5&&u+v<=1.00001)top=Math.max(top,p[i+2]+u*(p[j+2]-p[i+2])+v*(p[k+2]-p[i+2]));
  }
  if(Number.isFinite(top))return top;
 };
}
function supportFloor(car){
 const height=car.c.heightAt;
 if(!height)return 0;
 const [x,y,z,h,b,w]=ie(car.c,car.d);
 if(Math.abs(car.lat)<=w-1.25)return 0;
 const cx=x+Math.cos(h)*car.lat,cy=y-Math.sin(h)*car.lat,base=z+b*car.lat;
 const co=Math.cos(h+car.yaw),si=Math.sin(h+car.yaw);
 const grade=(ie(car.c,car.d+1.27)[2]-ie(car.c,car.d-1.27)[2])/2.54+car.grade;
 let floor=height(cx,cy)??base;
 for(const dx of [-.785,.785])for(const dy of [-1.275,1.275]){
  const ground=height(cx+dx*co+dy*si,cy-dx*si+dy*co);
  if(ground!=null)floor=Math.max(floor,ground-dx*(b+car.crossfall)-dy*grade-.09);
 }
 car.heave=Math.max(car.heave,floor-base);
 return car.heave;
}
function prepareBackdrop(a){
 conditionBackdrop(a);
 RallyBarriers.prepare(a);
 if(a["earth.raw"]&&a["course.json"]&&!a["course.json"].heightAt)indexTerrain(a["course.json"],a["earth.raw"]);
 RallyBarriers.finishTerrain(a["course.json"]);
 if(a["course.json"]&&a["grove.raw"])cineSceneAssets.set(a["course.json"],Object.fromEntries(["grove.raw","grove.json","forest.json","plants.json"].map(k=>[k,a[k]])));
}
function conditionBackdrop(a){
 const asset=a["earth.raw"];
 if(!asset||!a["course.json"]?.stage||preparedBackdrops.has(asset))return;
 const p=new Float32Array(asset),g=new Float32Array(a["grove.raw"]),cell=4;
 let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
 const isGrid=i=>p[i+11]===2&&p[i+6]>=8&&p[i+18]>=8&&p[i+30]>=8&&p[i+42]>=8;
 for(let i=0;i<p.length;i+=48)if(isGrid(i)){
  x0=Math.min(x0,p[i]);y0=Math.min(y0,p[i+1]);x1=Math.max(x1,p[i+24]);y1=Math.max(y1,p[i+25]);
 }
 if(!Number.isFinite(x0))return;
 const nx=1+Math.round((x1-x0)/cell),ny=1+Math.round((y1-y0)/cell),n=nx*ny;
 if(n>2e6||nx<2||ny<2)return;
 const Z=new Float32Array(n).fill(NaN),off=new Float32Array(n),ids=[],final=new Float32Array(n),delta=new Float32Array(n);
 const index=(x,y)=>Math.round((x-x0)/cell)+nx*Math.round((y-y0)/cell);
 for(let i=0;i<p.length;i+=48)if(isGrid(i))for(let j=i;j<i+48;j+=12){
  const k=index(p[j],p[j+1]);if(!Number.isFinite(Z[k]))ids.push(k);
  Z[k]=p[j+2];off[k]=p[j+6];
 }
 const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
 let h=new Float32Array(Z),next=new Float32Array(Z);
 // Normalized diffusion respects cutouts and cell boundaries. Neighbouring
 // chunks sharing a vertex always receive exactly the same height and normal.
 for(let it=0;it<31;it++){
  for(const k of ids){
   if(off[k]<=14)continue;
   const x=k%nx,me=h[k],L=x?h[k-1]:NaN,R=x+1<nx?h[k+1]:NaN,D=h[k-nx],U=h[k+nx];
   let sum=me,count=1;
   if(Number.isFinite(L)){sum+=L;count++;}if(Number.isFinite(R)){sum+=R;count++;}
   if(Number.isFinite(D)){sum+=D;count++;}if(Number.isFinite(U)){sum+=U;count++;}
   next[k]=sum/count;
  }
  const swap=h;h=next;next=swap;
 }
 for(const k of ids){
  // Preserve the close slopes. Round the abrupt 106 m grid perimeter into
  // a lower ridge instead of exposing a serrated row of open grid cells.
  const w=smooth((off[k]-18)/28),rim=smooth((off[k]-58)/48);
  // World-fixed outer landforms, only outside the entire drive/verge
  // corridor. Add restrained geology-scale relief, not a noisy heightmap.
  // Existing stage roots/props are seated on the same conditioned triangles
  // later below, so no LOD morph or moving landscape is introduced.
  const type=a["course.json"].stage.typ;
  const amplitude=({fin:.62,por:1.15,sar:1.65,alp:1.42,swe:.41,ger:.77,wal:1.20})[type]||.70;
  const xx=x0+(k%nx)*cell,yy=y0+Math.floor(k/nx)*cell;
  const detail=.55*Math.sin(xx*.080+yy*.039+1.2)+.31*Math.sin(xx*.139-yy*.093+.47)+
     .18*Math.sin(xx*.035+yy*.147+2.1);
  const terrainBand=smooth((off[k]-24)/31)*(1.-.55*rim);
  final[k]=Z[k]+w*(h[k]-Z[k])-rim*(type==="alp"?10:15)+amplitude*terrainBand*detail;
  delta[k]=final[k]-Z[k];
 }
 const blend=(arr,x,y)=>{
  const fx=(x-x0)/cell,fy=(y-y0)/cell,ix=Math.floor(fx),iy=Math.floor(fy);
  if(ix<0||iy<0||ix>=nx-1||iy>=ny-1)return 0;
  const k=iy*nx+ix,u=fx-ix,v=fy-iy;
  if(!Number.isFinite(Z[k])||!Number.isFinite(Z[k+1])||!Number.isFinite(Z[k+nx])||!Number.isFinite(Z[k+nx+1]))return 0;
  return u>=v?(1-u)*arr[k]+(u-v)*arr[k+1]+v*arr[k+nx+1]:(1-v)*arr[k]+u*arr[k+nx+1]+(v-u)*arr[k+nx];
 };
 for(let i=0;i<p.length;i+=48){
  if(isGrid(i))for(let j=i;j<i+48;j+=12){
   const k=index(p[j],p[j+1]),w=smooth((off[k]-18)/24);
   if(w===0)continue;
   p[j+2]=final[k];const xx=k%nx,H=final[k];
   const get=idx=>Number.isFinite(Z[idx])?final[idx]:H;
   let X=((xx?get(k-1):H)-(xx+1<nx?get(k+1):H))/(2*cell),Y=(get(k-nx)-get(k+nx))/(2*cell),inv=1/Math.hypot(X,Y,1);
   p[j+3]=p[j+3]*(1-w)+X*inv*w;p[j+4]=p[j+4]*(1-w)+Y*inv*w;p[j+5]=p[j+5]*(1-w)+inv*w;
  }else if(p[i+11]!==1&&p[i+11]!==2){
   for(let j=i;j<i+48;j+=12)p[j+2]+=blend(delta,p[j],p[j+1]);
  }
 }
 for(let j=0;j<g.length;j+=12){
  const x=g[j],y=g[j+1],d=blend(off,x,y),w=smooth((d-20)/16);
  if(!w)continue;
  // The old analytic root sometimes floats above even the original grid;
  // bury just the foot, never stretch the individual trees.
  const z=blend(final,x,y);
  g[j+2]+=w*(z-.09-g[j+2]);
 }
 preparedBackdrops.add(asset);
}
function landscapePages(buffer, rows){
 const p=new Float32Array(buffer), road=[],land=[];
 for(const row of rows){
  const [,base,nRoad,nAll]=row;
  for(const [first,last,pages] of [[base,base+nRoad,road],[base+nRoad,base+nAll,land]]){
   for(let i=first;i<last;i+=512){
    const end=Math.min(i+512,last);
    let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
    for(let v=i*12;v<end*12;v+=12){
     const x=p[v],y=p[v+1],z=p[v+2],tag=p[v+11];
     // Spectator cards and turbine tips are expanded in the vertex shader.
     const pad=tag===30?Math.max(Math.abs(p[v+3]),Math.abs(p[v+4])):tag===43?Math.hypot(p[v+6],p[v+7]):0;
     x0=Math.min(x0,x-pad);x1=Math.max(x1,x+pad);
     y0=Math.min(y0,y-pad);y1=Math.max(y1,y+pad);
     z0=Math.min(z0,z-pad);z1=Math.max(z1,z+pad);
    }
    pages.push([i,end,x0,y0,z0,x1,y1,z1]);
   }
  }
 }
 return {road,land};
}
function landscapePlanes(vp,out,guard=0){
 // A cylinder projects onto each plane by a camera-only factor. Cache it
 // once per frustum, not six Math.hypot calls per tree per world/probe pass.
 const xy=out.rallyXY||(out.rallyXY=new Float64Array(6));
 for(let p=0;p<6;p++){
  const a=p%3,s=p<3?1:-1,i=p*4;
  for(let j=0;j<4;j++)out[i+j]=vp[4*j+3]+s*vp[4*j+a];
  xy[p]=Math.hypot(out[i],out[i+1]);
  if(guard)out[i+3]+=guard*Math.hypot(out[i],out[i+1],out[i+2]);
 }
 return out;
}
// All stage geometry is already uploaded on stage entry. Prepare the union
// of present, expected future and recently travelled viewing volumes before
// those pages are needed. Translate/rotate around the actual authored route
// (rather than using a straight velocity ray that misses a blind bend).
function preloadFrusta(vp,frame,course,compact){
 const speed=Math.min(58,Math.abs(frame.vel||0)),guard=(compact?3.5:5)+Math.min(7,speed*.12);
 const views=[landscapePlanes(vp,new Float64Array(24),guard)];
 if(!course||speed<.4)return views;
 const here=ie(course,frame.s),dir=frame.gear<0?-1:1,base=new O().fromArray(vp);
 for(const horizon of (compact?[.55,1.12,-.60]:[.42,.82,1.12,-1.04])){
  const at=ie(course,frame.s+dir*speed*horizon);
  const move=new O().makeTranslation(at[0],at[1],at[2])
   .multiply(new O().makeRotationZ(here[3]-at[3]))
   .multiply(new O().makeTranslation(-here[0],-here[1],-here[2]));
  views.push(landscapePlanes(base.clone().multiply(move.invert()).elements,
    new Float64Array(24),guard));
 }
 return views;
}
function insidePlant(q,x,y,z,r,down,up){
 const xy=q.rallyXY;
 for(let i=0;i<24;i+=4){
  const a=q[i],b=q[i+1],c=q[i+2];
  if(a*x+b*y+c*z+q[i+3]+r*(xy?xy[i>>2]:Math.hypot(a,b))+(c<0?down:up)*c<-.015)return false;
 }
 return true;
}
function plantVisible(views,x,y,z,r,down,up){
 for(const q of views)if(insidePlant(q,x,y,z,r,down,up))return true;
 return false;
}
function insideLandscape(page,planes){
 for(let i=0;i<24;i+=4){
  const a=planes[i],b=planes[i+1],c=planes[i+2];
  if(a*page[a<0?2:5]+b*page[b<0?3:6]+c*page[c<0?4:7]+planes[i+3]<-.01)return false;
 }
 return true;
}
// Preselect all pages that intersect the present or predicted/retained
// view volumes. Static vertex/index buffers are already resident. Keep
// these compact page references, but don't submit offscreen triangles.
function prepareLandscape(pages,views){
 return pages.filter(page=>views.some(v=>insideLandscape(page,v)));
}
function drawLandscape(pages,planes,draw){
 let first=-1,end=-1;
 const single=planes.length===24;
 for(const page of pages)if(single?insideLandscape(page,planes):planes.some(v=>insideLandscape(page,v))){
  if(end===page[0])end=page[1];
  else{if(first>=0)draw(first,end-first);first=page[0];end=page[1];}
 }
 if(first>=0)draw(first,end-first);
}
// Station windows miss adjacent sections of switchbacks. Use small immutable
// groups of consecutive roots and test their conservative world-space bounds.
function plantPages(w){
 const out=[];
 for(let i=0;i<w.length;i+=768){
  const end=Math.min(i+768,w.length);
  let xmin=Infinity,ymin=Infinity,xmax=-Infinity,ymax=-Infinity,zmin=Infinity,zmax=-Infinity,xy=0,zs=0;
  for(let a=i;a<end;a+=12){
   xmin=Math.min(xmin,w[a]);ymin=Math.min(ymin,w[a+1]);xmax=Math.max(xmax,w[a]);ymax=Math.max(ymax,w[a+1]);
   zmin=Math.min(zmin,w[a+2]);zmax=Math.max(zmax,w[a+2]);xy=Math.max(xy,Math.hypot(w[a+4],w[a+5]));zs=Math.max(zs,w[a+6]);
  }
  out.push([i,end,xmin,ymin,xmax,ymax,zmin,zmax,xy,zs]);
 }
 return out;
}
// Select detail relative to the permanent race corridor, not the moving eye.
// Cap high-poly trees per verge so the low/high CPU and GPU budgets are bounded.
// Repartition the existing authored tree meshes into a compact complete-quad
// subset followed by their original remainder. The far lane uses actual
// trunk/branch/leaf geometry at ~half the low-mesh cost, never sliced
// triangles; the detailed lane still reconstructs the complete original
// mesh and all original texture coordinates. The same vertex buffer size
// and original per-group total counts are preserved.
function compactTreeMeshes(raw,info){
 const original=new Float32Array(raw),data=new Float32Array(original),meta=info.map(row=>row.slice());
 for(let g=0;g<Math.min(10,meta.length);g++){
  const row=meta[g],[base,n,extra]=row;let trunk=true,keep=[],rest=[],leafIndex=0;
  for(let v=base;v<base+n;v+=6){
   const end=Math.min(v+6,base+n),tag=original[v*12+11];
   if(tag!==4)trunk=false;
   // Preserve the entire textured trunk, and keep coherent bough quads
   // across every crown tier. Half the leaf cards and nearby branches
   // form the compact mesh; no partially missing triangle or UV seam.
   const chosen=trunk||(tag===3?(leafIndex++ + g)%2===0:tag===0&&(Math.floor((v-base)/18)+g)%5===0);
   (chosen?keep:rest).push([v,end]);
  }
  let cursor=base;
  for(const [i,end] of [...keep,...rest]){
   data.set(original.subarray(i*12,end*12),cursor*12);cursor+=end-i;
  }
  const low=keep.reduce((a,[i,end])=>a+end-i,0);
  row[1]=low;row[2]=n+extra-low;row[5]=n;
 }
 return {data:data.buffer,meta};
}
function treeModels(groups,course,compact){
 // A fixed regional canopy budget, independent of the camera: the remaining
 // trees keep their authored two-view crowns at every approach distance.
 const road=course.road,period=compact?48:32;
 const flags=groups.map(w=>new Uint8Array(w.length/12)),winners=new Map(),mid=new Map();
 for(let g=0;g<Math.min(10,flags.length);g++){
  const roots=groups[g];
  for(let i=0;i<roots.length;i+=12){
   const s=roots[i+3],r=road[Math.max(0,Math.min(road.length-1,Math.round(s+50)))];
   const dx=roots[i]-r[0],dy=roots[i+1]-r[1],distance=Math.hypot(dx,dy);
   if(distance>19)continue;
   const side=dx*Math.cos(r[3])-dy*Math.sin(r[3])>=0?1:0;
   const key=2*Math.floor((s+100)/period)+side;
   const score=distance+1.7*Math.sin(roots[i]*.59+roots[i+1]*.28);
   // More spatially representative real foliage near the route, but a
   // separate compact mesh budget; scenery never changes with camera distance.
   if(distance<Math.min(11.8,r[5]+7.2)){
    const regional=2*Math.floor((s+100)/(compact?19:13))+side;
    if(!mid.has(regional)||score<mid.get(regional).score)mid.set(regional,{g,i,score});
   }
   if(!winners.has(key)||score<winners.get(key).score)winners.set(key,{g,i,score,distance});
  }
 }
 for(const {g,i} of mid.values())flags[g][i/12]=1;
 for(const {g,i,distance} of winners.values())flags[g][i/12]=distance<(compact?6.8:8.2)?2:1;
 // Undergrowth also gets permanent authored detail levels. A moving eye
 // can no longer turn an already visible 3D bush into a billboard (or vice
 // versa). Compact devices have a smaller *spatial*, not distance-LOD, budget.
 const bushes=new Map(),periodSmall=compact?12:7;
 for(let g=10;g<Math.min(19,groups.length);g++){
  const w=groups[g];
  for(let i=0;i<w.length;i+=12){
   const station=w[i+3],r=road[Math.max(0,Math.min(road.length-1,Math.round(station+50)))];
   const dx=w[i]-r[0],dy=w[i+1]-r[1],dist=Math.hypot(dx,dy),side=dx*Math.cos(r[3])-dy*Math.sin(r[3])>=0?1:0;
   if(g<15){
    if(dist>r[5]+(compact?5:9))continue;
    const key=2*Math.floor((station+100)/periodSmall)+side,score=dist+.8*Math.sin(w[i]*1.59+w[i+1]*.74);
    if(!bushes.has(key)||score<bushes.get(key).score)bushes.set(key,{g,i,score,dist});
   }else if(dist<r[5]+2.2){
    const key=Math.abs(Math.sin(w[i]*12.9898+w[i+1]*78.233)*43758.5453)%1;
    if(key<(compact?.10:.24))flags[g][i/12]=1;
   }
  }
 }
 for(const {g,i,dist} of bushes.values())flags[g][i/12]=!compact&&dist<7?2:1;
 return flags;
}
function coverage(d,near,far){
 const u=Math.max(0,Math.min(1,(far-d)/Math.max(.001,far-near)));
 return u*u*(3-2*u);
}
 // Assembled from the authoring modules by install_stage_tour.py.
 __ENVIRONMENT__
 const dryRain={beads:[],empty:new Float32Array(0),advance(){return this.empty}};
 return {all,find,active,parse,fetchPack,surface,roadFeelProfile,suspension,inSight,prepareBackdrop,landscapePages,landscapePlanes,preloadFrusta,plantVisible,insidePlant,insideLandscape,prepareLandscape,drawLandscape,plantPages,compactTreeMeshes,treeModels,coverage,shade,maps,makeSun,groundCover,dryRain,files,sedan,chaseFrame,cinematicFrame,chaseDefaults,normalizeChase,adjustChase,makeVehicle,chaseLens}
})();

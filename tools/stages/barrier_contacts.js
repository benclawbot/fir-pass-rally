// World-space roadside contacts. Inputs are the *rendered* earth faces and grove
// instances; no second map, station-based fence, or global lateral road clamp.
// Rigid scenery and anchored crowd netting participate. Streamers, fans, flags and
// reflector boards are not concrete barriers. Snowbanks remain drivable terrain.
const RallyBarriers=(()=>{
 const cell=10, skin=.006, key=(x,y)=>x*1048576+y;
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1], clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 // Mid-body half-width, front/rear bumper reach and roof, in metres from
 // opaque sedan meshes in chase-frame coordinates. Mirrors do not snag fences.
 const dimensions={works:[.937,2.367,2.382,1.712],i20:[.910,2.035,1.958,1.443],
                   gr:[1.007,2.227,1.956,1.590],a3:[1.001,2.212,2.202,1.465]};
 const meshTags=new Set([21,22,23,27,31,33,36,41,44]);
 function bounds(p){let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity,z=Infinity,Z=-Infinity;
  for(const v of p){l=Math.min(l,v[0]);r=Math.max(r,v[0]);b=Math.min(b,v[1]);t=Math.max(t,v[1]);z=Math.min(z,v[2]);Z=Math.max(Z,v[2]);}return [l,r,b,t,z,Z]}
 function bins(b,fn){for(let x=Math.floor(b[0]/cell);x<=Math.floor(b[1]/cell);x++)for(let y=Math.floor(b[2]/cell);y<=Math.floor(b[3]/cell);y++)fn(key(x,y));}
 function axes(p){const a=[];
  for(let i=0;i<p.length;i++){const j=(i+1)%p.length,dx=p[j][0]-p[i][0],dy=p[j][1]-p[i][1],n=Math.hypot(dx,dy);if(n<.0001)continue;
   const d=[-dy/n,dx/n];if(!a.some(t=>Math.abs(dot(d,t))>.9999999))a.push(d);}return a;}
 function insert(index,p,kind){const b=bounds(p),shape={p,b,kind};index.shapes.push(shape);
  bins(b,k=>{if(!index.cells.has(k))index.cells.set(k,[]);index.cells.get(k).push(shape)});return shape;}
 function prepare(assets){
  const course=assets['course.json'],buf=assets['earth.raw'];if(!course||!buf||course.roadside)return;
  const v=new Float32Array(buf),index={cells:new Map(),shapes:[]};
  const face=(i,tag)=>{
   const p=[];for(let k=0;k<48;k+=12)p.push([v[i+k],v[i+k+1],v[i+k+2]]);
   // Horizontal roofs and pavement are not vertical obstacles. The actual
   // sloped side faces of stones remain, including their segmented contours.
   if(Math.abs(v[i+5])>.957||bounds(p)[5]-bounds(p)[4]<.008)return;
   insert(index,p,tag);
  };
  const xyz=(a,b)=>v[a]===v[b]&&v[a+1]===v[b+1]&&v[a+2]===v[b+2];
  for(let i=0;i<v.length;i+=48){
   const tag=v[i+11];
   if(!course.stage&&tag===0){face(i,'fir-fence/post');continue;}
   if(meshTags.has(tag)){face(i,({21:'stone',22:'building',23:'building',27:'timber',31:'guardrail',33:'safety-net',36:'wall',41:'bale',44:'building'})[tag]);continue;}
   if(tag!==20)continue;
   // Boxes have four ordered vertical sides plus a lid. This semantic
   // signature distinguishes both types of concrete block from a banner or
   // a flag quad sharing material 20. Skip flexible tape stakes/delineators.
   if(i+240<=v.length&&v[i+203]===20&&xyz(i+12,i+48)&&xyz(i+60,i+96)&&xyz(i+108,i+144)&&xyz(i+156,i)){
    const w=Math.hypot(v[i]-v[i+12],v[i+1]-v[i+13]),l=Math.hypot(v[i+12]-v[i+60],v[i+13]-v[i+61]);
    if(Math.min(w,l)>.20&&Math.max(w,l)>.40)for(let k=0;k<4;k++)face(i+48*k,'block');
    i+=48*4;continue;
   }
   // The two unpainted timber/wire fence runs next to the Sweet Lamb ford
   // use generic material 20, unlike its soft marshal tape (material 32).
   if(course.stage?.typ==='wal'&&Math.abs(v[i+8]-.38)<.002&&Math.abs(v[i+9]-.37)<.002)face(i,'timber');
  }
  const grove=assets['grove.raw'],groups=assets['grove.json'];
  if(grove&&groups){const g=new Float32Array(grove),n=groups.slice(0,10).reduce((s,x)=>s+x,0);
   for(let j=0;j<n*12;j+=12){
    const x=g[j],y=g[j+1],z=g[j+2],r=.23*Math.hypot(g[j+4],g[j+5]);
    // Low-poly trunk proxy, not a canopy-sized collision radius.
    const b=[x-r,x+r,y-r,y+r,z-.08,z+Math.max(3,7*g[j+6])],o={b,kind:'trunk',x,y,r};
    index.shapes.push(o);bins(b,k=>{if(!index.cells.has(k))index.cells.set(k,[]);index.cells.get(k).push(o)});
   }
  }
  Object.defineProperty(course,'roadside',{value:index,configurable:true});
 }
 function world(course,d,lat){const a=ie(course,d),s=Math.sin(a[3]),c=Math.cos(a[3]);return [a[0]+c*lat,a[1]-s*lat,a[2]+a[4]*lat,a[3]];}
 function begin(r){r.barrierTouch=null;
  if(!r.c.roadside)return;const p=world(r.c,r.d,r.lat);r._barrierStart=[p[0],p[1],r.airborne&&Number.isFinite(r.airWorld)?r.airWorld:p[2]+(r.heave||0),p[3]+r.yaw,r.d];}
 function body(a,d){
  const [w,f,b]=d,s=Math.sin(a),c=Math.cos(a),cut=.25;
  const p=[[-w+cut,f],[w-cut,f],[w,f-cut],[w,-b+cut],[w-cut,-b],[-w+cut,-b],[-w,-b+cut],[-w,f-cut]]
    .map(([x,y])=>[c*x+s*y,-s*x+c*y]);return {p,axes:axes(p)};
 }
 function project(p,a){let lo=Infinity,hi=-Infinity;for(const v of p){const d=dot(a,v);if(d<lo)lo=d;if(d>hi)hi=d;}return [lo,hi]}
 function zclip(p,h,above){const out=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],sa=above?a[2]>=h:a[2]<=h,sb=above?b[2]>=h:b[2]<=h;
  if(sa)out.push(a);if(sa!==sb){const t=(h-a[2])/(b[2]-a[2]);out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),h]);}}return out;}
 // Continuous SAT: a moving (bevelled) chassis vs the actual side-face
 // section at bumper/roof height, not a nearest point sampled after the step.
 function sweep(origin,delta,B,o,lo,hi,pad){
  const b=o.b;if(b[4]>hi||b[5]<lo)return null;
  let p=o.p;if(!p){const n=8;p=[];for(let i=0;i<n;i++){const a=i*Math.PI/4;p.push([o.x+o.r*Math.cos(a),o.y+o.r*Math.sin(a)])}}
  else{if(b[4]<lo)p=zclip(p,lo,true);if(b[5]>hi)p=zclip(p,hi,false);if(p.length<2)return null;}
  const dirs=B.axes.concat(axes(p));
  let entry=-Infinity,exit=Infinity,hitN=null,depth=Infinity,insideN=null;
  for(const n of dirs){const [a,bb]=project(B.p,n),[c,d]=project(p,n),x=dot(n,origin),v=dot(n,delta);
   const min=c-bb-pad,max=d-a+pad,low=x-min,high=max-x;
   if(low<depth){depth=low;insideN=[-n[0],-n[1]]}if(high<depth){depth=high;insideN=n}
   if(Math.abs(v)<1e-9){if(x<min||x>max)return null;continue;}
   let t0=(min-x)/v,t1=(max-x)/v;if(t0>t1){const t=t0;t0=t1;t1=t;}
   if(t0>entry){entry=t0;hitN=v>0?[-n[0],-n[1]]:n;}
   exit=Math.min(exit,t1);if(entry>exit+1e-8)return null;
  }
  if(entry>1||exit<0)return null;
  if(entry<=0){if(!insideN)return null;
   // A car parked at a fence must be able to reverse away without sticking.
   if(depth<.008&&dot(delta,insideN)>=-1e-8)return null;
   return {t:0,n:insideN,dep:Math.max(0,depth),o};}
  return {t:entry,n:hitN,dep:0,o};
 }
 function projectRoad(r,p,guess){
  let d=guess,a,lat;
  for(let i=0;i<5;i++){a=ie(r.c,d);const s=Math.sin(a[3]),c=Math.cos(a[3]),dx=p[0]-a[0],dy=p[1]-a[1];lat=dx*c-dy*s;
   const f=dx*s+dy*c;if(Math.abs(f)<.00004)break;
   const k=ie(r.c,d+.5)[3]-ie(r.c,d-.5)[3];d+=clamp(f/Math.max(.33,1-lat*k),-6,6);
  }a=ie(r.c,d);lat=(p[0]-a[0])*Math.cos(a[3])-(p[1]-a[1])*Math.sin(a[3]);r.d=d;r.lat=lat;
 }
 function resolve(r,dt,road){const prev=r._barrierStart;if(!prev)return;
  if(r.d<-24){r.d=-24;if(r.vel<0)r.vel=0;} // backed out of the start gate
  const end=world(r.c,r.d,r.lat),alpha=road[3]+r.yaw,dims=dimensions[RallyStage.sedan.id]||dimensions.works;
  const az=Math.atan2(Math.sin(alpha-prev[3]),Math.cos(alpha-prev[3]));
  const z1=r.airborne&&Number.isFinite(r.airWorld)?r.airWorld+(r.airV||0)*dt-.5*9.81*dt*dt:end[2]+(r.heave||0);
  const dx=end[0]-prev[0],dy=end[1]-prev[1],extent=Math.hypot(dims[0],Math.max(dims[1],dims[2]))+.06;
  const bb=[Math.min(prev[0],end[0])-extent,Math.max(prev[0],end[0])+extent,Math.min(prev[1],end[1])-extent,Math.max(prev[1],end[1])+extent];
  const candidates=new Set();bins(bb,k=>{for(const o of r.c.roadside.cells.get(k)||[]){
   const b=o.b;if(b[0]<=bb[1]&&b[1]>=bb[0]&&b[2]<=bb[3]&&b[3]>=bb[2]&&b[5]>=Math.min(prev[2],z1)-.2&&b[4]<=Math.max(prev[2],z1)+dims[3]+.2)candidates.add(o);
  }});if(!candidates.size)return;
  let p=[prev[0],prev[1]],blocked=false;
  const subdivisions=Math.max(1,Math.ceil(Math.abs(az)/.012));
  let limitN=null;
  // With the normal 120 Hz production step at most two small rotations are
  // typical; the angular skin bounds the continuous corner sweep in between.
  for(let j=0;j<subdivisions;j++){
   const a0=prev[3]+az*j/subdivisions,a1=prev[3]+az*(j+1)/subdivisions,mid=(a0+a1)*.5,B=body(mid,dims);
   const z0=prev[2]+(z1-prev[2])*j/subdivisions,ze=prev[2]+(z1-prev[2])*(j+1)/subdivisions;
   const pad=skin+extent*Math.abs(Math.sin((a1-a0)*.5));
   let move=[dx/subdivisions,dy/subdivisions];if(limitN){const into=dot(move,limitN);if(into<0){move[0]-=into*limitN[0];move[1]-=into*limitN[1];}}
   for(let iter=0;iter<4;iter++){
    let best=null;
    for(const o of candidates){
     const h=sweep(p,move,B,o,Math.min(z0,ze)+.055,Math.max(z0,ze)+dims[3]-.03,pad);
     if(h&&(!best||h.t<best.t-1e-7||(Math.abs(h.t-best.t)<1e-7&&h.dep>best.dep)))best=h;
    }
    if(!best){p=[p[0]+move[0],p[1]+move[1]];break;}
    const n=best.n,t=best.t;
    p=[p[0]+move[0]*t+n[0]*(best.dep+.0008),p[1]+move[1]*t+n[1]*(best.dep+.0008)];
    blocked=true;limitN=n;
    const si=Math.sin(alpha),co=Math.cos(alpha);
    const vx=si*r.vel+co*r.side,vy=co*r.vel-si*r.side;
    let arm=[0,0],count=0;const min=project(B.p,n)[0];
    for(const v of B.p)if(dot(v,n)<min+.035){arm[0]+=v[0];arm[1]+=v[1];count++;}arm[0]/=count;arm[1]/=count;
    const lever=arm[1]*n[0]-arm[0]*n[1],invI=1/(2.35*(RallyStage.sedan.inertia||1)),vn=vx*n[0]+vy*n[1],nv=vn+(r.slip||0)*lever;
    if(nv<0){
     const net=best.o.kind==='safety-net';
     const impulse=-(1+(nv<-2&&!net?.035:0))*nv/(1+lever*lever*invI),tangent=[-n[1],n[0]];
     const drag=(net?.34:.16)*impulse,friction=clamp(-(vx*tangent[0]+vy*tangent[1]),-drag,drag);
     const X=vx+impulse*n[0]+friction*tangent[0],Y=vy+impulse*n[1]+friction*tangent[1];
     r.vel=si*X+co*Y;r.side=co*X-si*Y;r.slip=clamp(r.slip+impulse*lever*invI,-2.6,2.6);al(r,-nv);
    }
    r.barrierTouch={kind:best.o.kind,normal:n,station:r.d};const inward=Math.min(0,dot(move,n));
    move=[(move[0]-inward*n[0])*(1-t),(move[1]-inward*n[1])*(1-t)];
    if(Math.hypot(...move)<.00003)break;
   }
  }
  if(blocked){projectRoad(r,p,r.d);if(r.d<-24)r.d=-24;}
 }
 return {prepare,begin,resolve,dimensions};
})();

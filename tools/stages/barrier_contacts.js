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
  const v=new Float32Array(buf),index={cells:new Map(),shapes:[],rideCells:new Map(),props:[]};
  // Packed scenery has no scene graph. Recognise complete authored props
  // (never classify individual triangles by size), preserving fixed fences,
  // German range stones and any unrecognised geometry as rigid.
  const ranges=(i,count)=>{let a=[];for(let j=i;j<i+count*48;j+=12)a.push([v[j],v[j+1],v[j+2]]);return bounds(a)};
  const proxy=(i,count,kind,mass,fold,stone=false)=>{
   const b=ranges(i,count),x=(b[0]+b[1])*.5,y=(b[2]+b[3])*.5,g={first:i,length:count*48,b,x,y,kind,mass,fold,spring:fold&&mass<=20};
   index.props.push(g);
   if(stone){
    const faces=[];
    for(let j=i;j<i+count*48;j+=48)for(const [a,c,d] of [[j,j+12,j+24],[j,j+24,j+36]]){
     const ax=v[c]-v[a],ay=v[c+1]-v[a+1],bx=v[d]-v[a],by=v[d+1]-v[a+1],det=ax*by-ay*bx;
     if(Math.abs(det)>1e-7)faces.push([v[a],v[a+1],v[a+2],by/det,-bx/det,-ay/det,ax/det,v[c+2]-v[a+2],v[d+2]-v[a+2]]);
    }
    g.surfaces=faces;bins(b,k=>{if(!index.rideCells.has(k))index.rideCells.set(k,[]);index.rideCells.get(k).push(g)});
   }
   // Use exact side faces, including the neck and reflective trim.
   for(let j=i;j<i+count*48;j+=48){const o=face(j,kind);if(o)o.prop=g;}
   return g;
  };
  const shade=(i,r,g,b)=>Math.abs(v[i+8]-r)<.008&&Math.abs(v[i+9]-g)<.008&&Math.abs(v[i+10]-b)<.008;
  const has=(i,k,tag)=>i+k*48+11<v.length&&v[i+k*48+11]===tag;
  const face=(i,tag)=>{
   const p=[];for(let k=0;k<48;k+=12)p.push([v[i+k],v[i+k+1],v[i+k+2]]);
   // Horizontal roofs and pavement are not vertical obstacles. The actual
   // sloped side faces of stones remain, including their segmented contours.
   if(Math.abs(v[i+5])>.957||bounds(p)[5]-bounds(p)[4]<.008)return;
   return insert(index,p,tag);
  };
  const xyz=(a,b)=>v[a]===v[b]&&v[a+1]===v[b+1]&&v[a+2]===v[b+2];
  for(let i=0;i<v.length;i+=48){
   const tag=v[i+11];
   if(!course.stage&&tag===0){
    // The original road pins use two five-sided bands. By contrast the
    // similar-looking 1.54 m timber fence uprights carry five wire rails.
    let count=0,m=0;
    if(shade(i,.86,.16,.06)&&has(i,9,0)&&shade(i+240,1,.96,.81)){count=10;m=11}
    else if(shade(i,.71,.63,.53)&&has(i,4,0)){count=5;m=16}
    else if(shade(i,.80,.81,.82)&&has(i,5,6)){count=6;m=76}
    if(count){proxy(i,count,'marker',m,true);i+=(count-1)*48;continue;}
    face(i,'fir-fence/post');continue;
   }
   if(tag===21&&course.stage?.typ!=='ger'&&has(i,9,21)){
    // Five sides and five alternating crown triangles, all one low outcrop.
    // Keep taller/wider boulders rigid. Model wheel/underbody support on the
    // real triangles of stones small enough to ride up, not a vertical wall.
    const closed=xyz(i+48+24,i+9*48+24)&&xyz(i,i+8*48+12);
    if(closed){const b=ranges(i,10),h=b[5]-b[4],w=b[1]-b[0],l=b[3]-b[2];
     if(h<=.49&&Math.max(w,l)<=1.32){proxy(i,10,'low-stone',clamp(w*l*h*1000,85,530),false,true);i+=9*48;continue;}
    }
   }
   if(meshTags.has(tag)){face(i,({21:'stone',22:'building',23:'building',27:'timber',31:'guardrail',33:'safety-net',36:'wall',41:'bale',44:'building'})[tag]);continue;}
   if(tag!==20)continue;
   // Boxes have four ordered vertical sides plus a lid. This semantic
   // signature distinguishes both types of concrete block from a banner or
   // a flag quad sharing material 20. Measure complete flexible marker assemblies separately.
   if(i+240<=v.length&&v[i+203]===20&&xyz(i+12,i+48)&&xyz(i+60,i+96)&&xyz(i+108,i+144)&&xyz(i+156,i)){
    const w=Math.hypot(v[i]-v[i+12],v[i+1]-v[i+13]),l=Math.hypot(v[i+12]-v[i+60],v[i+13]-v[i+61]);
    if(Math.min(w,l)>.20&&Math.max(w,l)>.40)for(let k=0;k<4;k++)face(i+48*k,'block');
    else if(w<.18&&l<.18){
     const h=v[i+26]-v[i+2],sameBox=k=>has(i,k+4,20)&&Math.abs(v[i+k*48]-v[i])<.18&&Math.abs(v[i+k*48+1]-v[i+1])<.18;
     let count=0,m=10;
     // Colours below are of the first (87%-lit) face, as packed. No
     // incidental rail, building, flag or bridge support is made yielding.
     if(has(i,10,34)&&Math.abs(w-.062)<.005){count=11;m=88} // paired chevron legs + sign
     else if(has(i,5,39)||has(i,5,35)||has(i,5,6)){count=6;m=67}
     else if(h>.99&&h<1.10&&Math.abs(w-.122)<.005&&has(i,5,40)&&has(i,6,40)&&has(i,7,37))count=8;
     else if(Math.abs(w-.042)<.004&&Math.abs(h-1.2)<.01&&shade(i,.661,.200,.139))count=5;
     else if(Math.abs(w-.14)<.004&&Math.abs(h-.73)<.01&&sameBox(5)){count=10;m=16}
     else if(course.stage?.typ==='wal'&&Math.abs(w-.079)<.003&&Math.abs(h-.27)<.004&&[5,10,15,20,25].every(sameBox)){count=30;m=13} // striped ford depth wand

     if(count){proxy(i,count,'marker',m,true);i+=(count-1)*48;continue;}
    }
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
 // Register only low-stone triangles with the wheel/underbody height query;
 // same vertices as the visible stone, no new height field on the roadway.
 function finishTerrain(c){
  const idx=c?.roadside;if(!idx?.rideCells.size||!c.heightAt||idx.hasFloor)return;idx.hasFloor=true;
  const base=c.heightAt;c.heightAt=(x,y)=>{let z=base(x,y),lo=z??-Infinity;
   for(const g of idx.rideCells.get(key(Math.floor(x/cell),Math.floor(y/cell)))||[]){
    const b=g.b;if(x<b[0]||x>b[1]||y<b[2]||y>b[3])continue;
    for(const f of g.surfaces){const dx=x-f[0],dy=y-f[1],u=dx*f[3]+dy*f[4],v=dx*f[5]+dy*f[6];
     if(u>=0&&v>=0&&u+v<=1)lo=Math.max(lo,f[2]+u*f[7]+v*f[8]);}
   }return Number.isFinite(lo)?lo:z;
  };
 }
 function reset(r){r._propRun={down:new Set(),touch:new Set(),springs:new Map(),events:[]};r.impactSerial??=0;r.lastImpactStrength=0;r.lastImpactKind=null;}
 function event(r,kind,strength){r.impactSerial=(r.impactSerial||0)+1;r.lastImpactKind=kind;r.lastImpactStrength=clamp(strength,0,1);}
 function world(course,d,lat){const a=ie(course,d),s=Math.sin(a[3]),c=Math.cos(a[3]);return [a[0]+c*lat,a[1]-s*lat,a[2]+a[4]*lat,a[3]];}
 function begin(r){r.barrierTouch=null;if(!r._propRun)reset(r);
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
  const run=r._propRun,reach=extent+.22;
  // Release a rock contact only after the body exits its neighbourhood, not
  // once per triangle/tick. A return trip over the same outcrop still thumps.
  for(const g of run.touch){const b=g.b;if(prev[0]<b[0]-reach||prev[0]>b[1]+reach||prev[1]<b[2]-reach||prev[1]>b[3]+reach){
    run.touch.delete(g);const spring=run.springs.get(g);
    if(spring){spring.up=r.t;run.springs.delete(g);run.down.delete(g);}
   }}
  const candidates=new Set();bins(bb,k=>{for(const o of r.c.roadside.cells.get(k)||[]){
   const b=o.b;if(b[0]<=bb[1]&&b[1]>=bb[0]&&b[2]<=bb[3]&&b[3]>=bb[2]&&b[5]>=Math.min(prev[2],z1)-.2&&b[4]<=Math.max(prev[2],z1)+dims[3]+.2)candidates.add(o);
  }});if(!candidates.size)return;
  let p=[prev[0],prev[1]],blocked=false,biasX=0,biasY=0;
  const subdivisions=Math.max(1,Math.ceil(Math.abs(az)/.012));
  let limitN=null;
  // With the normal 120 Hz production step at most two small rotations are
  // typical; the angular skin bounds the continuous corner sweep in between.
  for(let j=0;j<subdivisions;j++){
   const a0=prev[3]+az*j/subdivisions,a1=prev[3]+az*(j+1)/subdivisions,mid=(a0+a1)*.5,B=body(mid,dims);
   const z0=prev[2]+(z1-prev[2])*j/subdivisions,ze=prev[2]+(z1-prev[2])*(j+1)/subdivisions;
   const pad=skin+extent*Math.abs(Math.sin((a1-a0)*.5));
   let move=[(dx+biasX*dt)/subdivisions,(dy+biasY*dt)/subdivisions],remain=dt/subdivisions;if(limitN){const into=dot(move,limitN);if(into<0){move[0]-=into*limitN[0];move[1]-=into*limitN[1];}}
   for(let iter=0;iter<4;iter++){
    let best=null;
    for(const o of candidates){
     if(o.prop&&(run.down.has(o.prop)||run.touch.has(o.prop)))continue;
     const h=sweep(p,move,B,o,Math.min(z0,ze)+.055,Math.max(z0,ze)+dims[3]-.03,pad);
     if(h&&(!best||h.t<best.t-1e-7||(Math.abs(h.t-best.t)<1e-7&&h.dep>best.dep)))best=h;
    }
    if(!best){p=[p[0]+move[0],p[1]+move[1]];break;}
    const n=best.n,t=best.t,g=best.o.prop;
    if(g){
     // A breakaway post or a climbable rock is NOT an infinite-mass wall.
     // Carry on from time of impact with the amended velocity, including
     // the remaining sweep: a hard wall behind the prop is still solid.
     const si=Math.sin(alpha),co=Math.cos(alpha),vx=si*r.vel+co*r.side,vy=co*r.vel-si*r.side;
     p=[p[0]+move[0]*t,p[1]+move[1]*t];remain*=1-t;
     move=[move[0]*(1-t),move[1]*(1-t)];
     const right=clamp((g.x-p[0])*co-(g.y-p[1])*si,-dims[0],dims[0]);
     const fwd=clamp((g.x-p[0])*si+(g.y-p[1])*co,-dims[2],dims[1]);
     const armX=co*right+si*fwd,armY=-si*right+co*fwd,lever=armY*n[0]-armX*n[1];
     const invI=1/(2.35*(RallyStage.sedan.inertia||1)),closing=-(vx*n[0]+vy*n[1]+(r.slip||0)*lever);
     run.touch.add(g); // ignore the other faces of this exact prop
     if(closing>.01){
      // Effective mass also represents post bending or loading the tyre
      // against an embedded rock. Never add kinetic energy or bounce the
      // car backward. An eccentric contact creates a small steering kick.
      const impulse=Math.min(g.fold?1.75:4.6,closing/(1+1250/g.mass+lever*lever*invI));
      const dvx=impulse*n[0],dvy=impulse*n[1];r.vel+=si*dvx+co*dvy;r.side+=co*dvx-si*dvy;
      r.slip+=clamp(impulse*lever*invI,-.64,.64);biasX+=dvx;biasY+=dvy;
      move[0]+=dvx*remain;move[1]+=dvy*remain;blocked=true;
      if(!g.fold&&!r.airborne)r.bumpV=Math.min(1.55,(r.bumpV||0)+impulse*.28);
      if(g.fold){run.down.add(g);const ax=vx-.45*closing*n[0],ay=vy-.45*closing*n[1],q=Math.hypot(ax,ay);
       const e={g,t:r.t,x:q>.01?ax/q:-n[0],y:q>.01?ay/q:-n[1]};run.events.push(e);if(g.spring)run.springs.set(g,e);}
      if(impulse>(g.spring?.005:.025)){event(r,g.kind,Math.min(g.fold?.30:.52,.065+.095*impulse));if(!g.fold&&impulse>2.3)al(r,impulse);}
      r.barrierTouch={kind:g.kind,normal:n,station:r.d,impulse};
     }
     continue;
    }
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
     r.vel=si*X+co*Y;r.side=co*X-si*Y;r.slip=clamp(r.slip+impulse*lever*invI,-2.6,2.6);
     const oldHits=r.hits;al(r,-nv);if(r.hits>oldHits)event(r,best.o.kind,clamp(.18+.067*(-nv),.20,1));
    }
    r.barrierTouch={kind:best.o.kind,normal:n,station:r.d};const inward=Math.min(0,dot(move,n));
    remain*=1-t;move=[(move[0]-inward*n[0])*(1-t),(move[1]-inward*n[1])*(1-t)];
    if(Math.hypot(...move)<.00003)break;
   }
  }
  if(blocked){projectRoad(r,p,r.d);if(r.d<-24)r.d=-24;}
 }
 // Reuse the terrain VBO: touch only the tiny subrange of a bending post,
 // not the stage mesh each frame. The same VBO feeds all views and shadows.
 // Rewinding/seeking a replay restores the exact pristine vertex subranges.
 function propRenderer(gl,buffer,raw){
  const base=new Float32Array(raw),active=new Map(),used=new Set();let previous=null,time=-Infinity,next=0;
  function upload(g,data){gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferSubData(gl.ARRAY_BUFFER,g.first*4,data);}
  const folded=u=>1.47*(1-(1-clamp(u/.10,0,1))**3);
  return frame=>{
   const run=frame.propRun,t=frame.t;if(!run&&!previous)return;
   if(run!==previous||t<time-1e-7){for(const g of used)upload(g,base.subarray(g.first,g.first+g.length));used.clear();active.clear();next=0;previous=run;}
   time=t;if(!run)return;
   while(next<run.events.length&&run.events[next].t<=t+1e-8){const e=run.events[next++];active.set(e.g,{e,angle:NaN});used.add(e.g);}
   for(const [g,pose] of active){const e=pose.e,after=t-e.up;
    // Flexible markers stay down under a stopped car. They damp back to
    // vertical only after the rear bumper has cleared; no timer popping.
    if(after>=.67){upload(g,base.subarray(g.first,g.first+g.length));active.delete(g);used.delete(g);continue;}
    const a=after>=0?folded(e.up-e.t)*Math.exp(-7.8*after)*(Math.cos(11*after)+.50*Math.sin(11*after)):folded(t-e.t);
    if(a===pose.angle)continue;pose.angle=a;const c=Math.cos(a),s=Math.sin(a);
    const out=base.slice(g.first,g.first+g.length),ox=g.x,oy=g.y,oz=g.b[4];
    for(let i=0;i<out.length;i+=12)for(const o of [0,3]){const pos=o===0,dx=out[i+o]-(pos?ox:0),dy=out[i+o+1]-(pos?oy:0),z=out[i+o+2]-(pos?oz:0),f=dx*e.x+dy*e.y,ff=f*c+z*s;
     out[i+o]+=e.x*(ff-f);out[i+o+1]+=e.y*(ff-f);out[i+o+2]=(pos?oz:0)+z*c-f*s;}
    upload(g,out);if(!g.spring&&t-e.t>=.10)active.delete(g);
   }
  };
 }
 return {prepare,begin,reset,resolve,finishTerrain,propRenderer,dimensions};
})();

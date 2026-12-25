// +Y forward, +Z up. Render poses never feed values back into the tyre model.
const sedan=__WORKS_CAR__;
function unpackSedan(bytes){
 const view=new DataView(bytes);
 if(bytes.byteLength<24||String.fromCharCode(...new Uint8Array(bytes,0,8))!=="FIRCAR01")throw Error("Unknown works car format");
 const n=view.getUint32(8,true),count=view.getUint32(12,true),solid=view.getUint32(16,true),stride=view.getUint32(20,true);
 if(n!==sedan.vertices||stride!==(sedan.paint?32:24)||count!==3*sedan.triangles||solid%3||solid>=count||24+n*stride+4*count!==bytes.byteLength)
  throw Error("Incomplete works car");
 const index=new Uint32Array(bytes,24+n*stride,count);
 for(let i=0;i<count;i++)if(index[i]>=n)throw Error("Invalid works car indices");
 return {vertices:new Uint8Array(bytes,24,n*stride),index,solid,stride};
}
// Independent visual camera preferences; no right-stick values enter physics.
const chaseDefaults=Object.freeze({yaw:0,pitch:0,distance:1,offset:0});
function normalizeChase(input={}){
 const bound=(x,lo,hi,def)=>Number.isFinite(x)?Math.max(lo,Math.min(hi,x)):def;
 return {yaw:bound(input?.yaw,-.48,.48,0),pitch:bound(input?.pitch,-.13,.22,0),
  distance:bound(input?.distance,.78,1.48,1),offset:bound(input?.offset,-.8,.8,0)};
}
function adjustChase(value,x,y,dt,mode){
 const a=normalizeChase(value),dead=v=>Math.sign(v)*Math.max(0,(Math.abs(v)-.16)/.84);
 x=dead(Number.isFinite(x)?Math.max(-1,Math.min(1,x)):0);
 y=dead(Number.isFinite(y)?Math.max(-1,Math.min(1,y)):0);
 dt=Math.max(0,Math.min(.115,Number.isFinite(dt)?dt:0));
 if(mode==="position"){a.offset+=x*.8*dt;a.distance+=y*.54*dt}
 else {a.yaw+=x*.60*dt;a.pitch-=y*.31*dt}
 return normalizeChase(a);
}
function chaseFrame(frame,car,aspect,profile=roadFeelProfile(car,Math.hypot(car.vel,car.side))){
 const [cx,cy,cz,h,bank,width]=ie(car.c,car.d),speed=Math.hypot(car.vel,car.side),yaw=car.yaw;
 const air=car.air||0,kick=(car.landingShake||0)*Math.sin(47*car.t),stage=car.c.stage;
 const px=cx+Math.cos(h)*car.lat,py=cy-Math.sin(h)*car.lat;
 const terrain=cz+bank*car.lat+car.heave,base=terrain+air;
 const angle=h+yaw,clamp=(v,l,u)=>Math.min(u,Math.max(l,v));
 const ahead=ie(car.c,car.d+1.27),behind=ie(car.c,car.d-1.27);
 const grade=Math.atan((ahead[2]-behind[2])/2.54);
 const pitch=grade+car.grade+car.pitch*.92+(car.airTrim||0);
 const roll=-bank-car.crossfall+car.roll*1.22+car.rough*.73;
 const spring=car.rough-(car.bump||0)*.73+kick*.013;
 const model=it(px,py,base+spring).multiply(Re(Mn,-angle)).multiply(Re(wi,pitch)).multiply(Re(Ss,roll));
 // A front knuckle and a spinning hub for each wheel. Ackermann correction
 // makes the inner tyre steer more than the outer tyre. On a crest allow
 // droop, then compress on first contact without pulling the body downward.
 const steer=car.roadWheelAngle??(car.steer*(.465/1.43)/(1+.0047*speed*speed));
 const tyre=[],pivots=[];
 for(const row of [-1,1])for(const s of [-1,1]){
  const x=s*(sedan.track??.785),y=row*(sedan.half??1.275),r=sedan.radius??.339;
  const turn=row>0?Math.atan2(2.55*Math.sin(steer),2.55*Math.cos(steer)-x*Math.sin(steer)):0;
  const longitudinal=y*Math.cos(yaw)-x*Math.sin(yaw),across=x*Math.cos(yaw)+y*Math.sin(yaw);
  const ground=yn(car,longitudinal,across);
  const world=new C(x,y,r).applyMatrix4(model);
  const dz=car.airborne?-Math.min(.097,.046+air*.21):clamp(ground+r-world.z,-.116,.14);
  const pivot=it(x,y,r+dz).multiply(Re(Ss,-car.roll)).multiply(Re(Mn,-turn));
  tyre.push(pivot.multiply(Re(wi,row>0?car.frontSpin:car.rearSpin)).multiply(it(-x,-y,-r)).elements);
  pivots.push([world.x,world.y,world.z+dz-r]);
 }
 // Track the velocity along the road. A slip angle is the difference between
 // where the nose points and where the tyres are taking us. Keep both road
 // edges in view through hairpins, and look into the next corner.
 const drift=Math.atan2(car.side,Math.max(3,car.vel));
 const lead=ie(car.c,car.d+Math.min(12,5+.21*speed));
 const curve=clamp(lead[3]-h,-.45,.45);
 const roadYaw=clamp(yaw*.44+drift*.46-.025*car.slip,-.20,.20);
 // Raised, wider chase boom at unchanged lens FOV. Ease out in a large drift so
 // the driver can see the front and rear of the car and both road edges.
 const wide=6.91+Math.min(speed,42)*.009+Math.max(0,1.39-aspect)*1.2;
 const driftRoom=clamp((Math.abs(yaw)+Math.abs(drift)-.18)*.20,0,.24);
 const arm=wide*(.86+driftRoom),back=ie(car.c,car.d-arm);
 const follow=clamp(.89*car.lat-arm*Math.sin(roadYaw),-Math.max(1.8,back[5]-.52),Math.max(1.8,back[5]-.52));
 const nearGround=back[2]+follow*back[4],targetZ=terrain+air*.69;
 const bounce=.011*kick+.066*car.crash*Math.sin(53*car.t)+.002*profile.visual*Math.sin(car.d*2)+.41*profile.lift;
 const camZ=Math.max(nearGround+2.58,.64*nearGround+.36*(terrain-arm*Math.sin(grade))+2.86+.34*air)+bounce;
 const eye=new C(back[0]+follow*Math.cos(back[3]),back[1]-follow*Math.sin(back[3]),camZ);
 const aim=h+clamp(curve*.782+yaw*.458+drift*.36,-.452,.452);
 const target=new C(px+Math.sin(aim)*2.65,py+Math.cos(aim)*2.65,targetZ+.48+Math.sin(grade)*2.65);
 // Orbit around the chassis and move along the actual boom, never change FOV.
 const tune=normalizeChase(car.chaseSettings);
 if(tune.yaw||tune.pitch||tune.distance!==1||tune.offset){
  const vx=eye.x-px,vy=eye.y-py,vz=eye.z-(base+.76);
  const planar=Math.max(.01,Math.hypot(vx,vy)),radius=Math.hypot(planar,vz)*tune.distance;
  const angle=Math.atan2(vy,vx)+tune.yaw,elev=clamp(Math.atan2(vz,planar)+tune.pitch,.10,.65);
  const sideX=Math.cos(h),sideY=-Math.sin(h),reach=radius*Math.cos(elev);
  eye.set(px+Math.cos(angle)*reach+sideX*tune.offset,
          py+Math.sin(angle)*reach+sideY*tune.offset,base+.76+radius*Math.sin(elev));
  // Keep the camera within the travelled corridor instead of behind trees
  // or rock walls. Sample route height at the eye, not the chassis floor.
  const station=car.d+(eye.x-px)*Math.sin(h)+(eye.y-py)*Math.cos(h);
  const at=ie(car.c,station),nx=Math.cos(at[3]),ny=-Math.sin(at[3]);
  const cross=(eye.x-at[0])*nx+(eye.y-at[1])*ny;
  const safe=clamp(cross,-Math.max(1.25,at[5]-.24),Math.max(1.25,at[5]-.24));
  eye.x+=(safe-cross)*nx;eye.y+=(safe-cross)*ny;
  eye.z=Math.max(eye.z,at[2]+safe*at[4]+1.48);
  target.x+=sideX*tune.offset*.68;target.y+=sideY*tune.offset*.68;
 }
 const near=.086,fov=.412+Math.min(1,speed/49)*.038;
 const q=near*fov*clamp(1.45/aspect,1,2.28);
 const projection=new O().makePerspective(-q*aspect,q*aspect,q,-q,near,4096);
 const getView=()=>new O().lookAt(eye,target,new C(0,0,1)).setPosition(eye).multiply(Re(Mn,-.135*car.roll-.084*bank));
 let view=getView(),vp=projection.clone().multiply(view.clone().invert());
 // The common box encloses all four models' bodies, rotating wheels and
 // suspension travel. On a crest or sharp cross-slope, bias the aim just
 // enough to keep the rear bumper and tyres inside the actual frustum.
 const corners=[];
 for(const x of [-1.17,1.17])for(const y of [-2.45,2.45])for(const z of [-.15,1.75])corners.push(new C(x,y,z).applyMatrix4(model));
 for(let k=0;k<3;k++){
  let lowX=Infinity,highX=-Infinity,lowY=Infinity,highY=-Infinity;
  for(const p of corners){const n=p.clone().applyMatrix4(vp);lowX=Math.min(lowX,n.x);highX=Math.max(highX,n.x);lowY=Math.min(lowY,n.y);highY=Math.max(highY,n.y)}
  const size=Math.max((highX-lowX)/1.82,(highY-lowY)/1.82);
  const sx=Math.max(highX-.91,0)+Math.min(lowX+.91,0);
  const sy=Math.max(highY-.91,0)+Math.min(lowY+.91,0);
  if(size<=1 && Math.abs(sx)+Math.abs(sy)<.001)break;
  const depth=eye.distanceTo(target),v=view.elements;
  if(size>1){
   // Rare framing fallback: extend the camera away from the body rather
   // than zooming the lens. Retain the minimum elevation above the road.
   const away=eye.clone().sub(new C(px,py,base+.80)).normalize();
   eye.addScaledVector(away,Math.min(2.1,(size-1)*depth*.86));
  }
  target.addScaledVector(new C(v[0],v[1],v[2]),sx*depth*q/near*aspect*.74);
  target.addScaledVector(new C(v[4],v[5],v[6]),sy*depth*q/near*.74);
  view=getView();vp=projection.clone().multiply(view.clone().invert());
 }
 frame.chase=true;
 frame.fp=false;
 frame.eye=[...eye.toArray(),speed];
 frame.world=vp.elements;
 frame.view=vp.elements;
 frame.inv=vp.clone().invert().elements;
 frame.vehicle={model:model.elements,tyre,pivots,speed,steer,angle,heading:h,air,slip:car.slip,
    rearLock:car.rearLock,brake:Math.max(car.brake||0,car.rearLock),side:car.side,
    off:car.off,velocity:car.vel,grounded:!car.airborne,ground:terrain,rough:surface(stage,car.d).rough,
    ford:stage?.typ==="wal"&&car.d>=831&&car.d<=847,spin:car.rearSpin,
    burnSpeed:car.burnSpeed,rearWheelSpeed:car.burnSpeed||car.skid?.wheel||car.vel*(1-car.rearLock),frontWheelSpeed:car.skid?.frontWheel??car.vel,
    throttle:car.gas||0,grip:surface(stage,car.d).grip,soilState:rallyDirtRead(car)};
}
// Replay-only cameras. Every pose is a function of the recorded stage clock;
// scrubbing/reversing the replay reproduces the same lens and camera position.
// Static roadside lenses are planned from real taped positions, rather than
// teleporting a tripod after the car. All shots look at the same chase mesh.
const cinematicSequence=[
 ["follow",4.8],["telephoto",3.4],["orbit",4.6],["low-pass",3.2],["aerial",5.8],
 ["side-track",4.2],["head-on",3.6]
];
const cinematicCycle=cinematicSequence.reduce((s,r)=>s+r[1],0),cinematicCache=new WeakMap(),cineSceneAssets=new WeakMap(),cineCoverCache=new WeakMap();
const cineClamp=(v,a,b)=>Math.min(b,Math.max(a,v));
// Cinematic views remain oblique even in the last-resort raised rig.
// Fifty-five degrees below horizontal is the hard limit, not a nadir view.
const cineMaxSlope=Math.tan(55*Math.PI/180);
function cineOblique(eye,target,heading){
 const dx=eye.x-target.x,dy=eye.y-target.y,d=Math.hypot(dx,dy),
  need=Math.max(0,(eye.z-target.z)/cineMaxSlope);
 if(d>=need)return eye;
 // Normally just extend the current camera rail outward. At a coincident
 // switchback (zero radius), use the road's stable rear-facing orientation.
 if(d<.001){eye.x=target.x-Math.sin(heading)*need;eye.y=target.y-Math.cos(heading)*need;}
 else{eye.x=target.x+dx*need/d;eye.y=target.y+dy*need/d;}
 return eye;
}
function cineRoad(course,d,lat=0){
 const [x,y,z,h,b,w]=ie(course,d),px=x+Math.cos(h)*lat,py=y-Math.sin(h)*lat;
 return new C(px,py,course.heightAt?.(px,py)??z+b*lat);
}
function cineRecordedPoint(course,s){
 const [x,y,z,h,b]=ie(course,s.d),lat=s.lat||0;
 return new C(x+Math.cos(h)*lat,y-Math.sin(h)*lat,z+b*lat+.80+(s.heave||0)+(s.air||0));
}
// The loaded road mesh and indexed solid scenery are the collision source.
// Test conservative bounding boxes for wall faces and expanded trunk/canopy
// proxies. Sample ground along the view ray, including its immediate start.
// The camera never needs to be placed behind an unsafe barrier.
function cineObstacles(course,x,y){
 return course.roadside?.cells.get(Math.floor(x/10)*1048576+Math.floor(y/10))||[];
}
// Build conservative foliage volumes from the exact loaded grove instances
// and their existing card dimensions. Kept separate from driving collisions,
// and constructed lazily on first replay, never during a timed run.
function cineFoliage(course,x,y){
 let cells=cineCoverCache.get(course);
 if(!cells){
  const a=cineSceneAssets.get(course);if(!a)return [];
  cells=new Map();cineCoverCache.set(course,cells);
  const g=new Float32Array(a["grove.raw"]),groups=a["grove.json"],cards=a["forest.json"]||[],plants=a["plants.json"]||[];
  let j=0;
  for(let group=0;group<Math.min(15,groups.length);group++){
   const card=cards[group],mesh=plants[group];if(!card||!mesh){j+=groups[group]*12;continue}
   for(let count=0;count<groups[group];count++,j+=12){
    const x=g[j],y=g[j+1],z=g[j+2],scale=Math.hypot(g[j+4],g[j+5]),sy=g[j+6];
    const radius=Math.max(card[0],mesh[4])*scale*(group<10?.83:.85)+.14;
    const hi=z+Math.max(mesh[3],card[2]+.5*card[1])*sy;
    const lo=z+Math.max(group<10?.13*(hi-z)/sy:-.08,card[2]-.49*card[1])*sy;
    const item={x,y,radius,lo,hi};
    for(let i=Math.floor((x-radius)/10);i<=Math.floor((x+radius)/10);i++)
     for(let k=Math.floor((y-radius)/10);k<=Math.floor((y+radius)/10);k++){
      const key=i*1048576+k;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(item);
     }
   }
  }
 }
 return cells.get(Math.floor(x/10)*1048576+Math.floor(y/10))||[];
}
function cineCover(course,x,y,extra=.18,zRay=Infinity){
 let z=course.heightAt?.(x,y)??-Infinity;
 for(const ob of cineObstacles(course,x,y)){
  const b=ob.b;
  const r=ob.kind==="trunk"?Math.max(.0,ob.r*.46):0;
  if(x>=b[0]-extra-r&&x<=b[1]+extra+r&&y>=b[2]-extra-r&&y<=b[3]+extra+r)
   z=Math.max(z,b[5]);
 }
 for(const o of cineFoliage(course,x,y)){
  // Conical/rounded crowns are widest around their centre. The lowest
  // fringe does not occupy a solid full-width cylinder across the roadway.
  const h=cineClamp((zRay-o.lo)/Math.max(.1,o.hi-o.lo),0,1),r=o.radius*(.48+.52*Math.sin(Math.PI*h));
  if((x-o.x)**2+(y-o.y)**2<(r+extra)**2&&zRay>=o.lo-.12&&zRay<o.hi+.12)z=Math.max(z,o.hi);
 }
 return z;
}
function cineClearance(course,eye,target){
 const dist=eye.distanceTo(target),steps=Math.min(56,Math.max(4,Math.ceil(dist/.9)));
 let needed=eye.z;
 for(let i=0;i<steps;i++){
  const f=i/steps,x=eye.x+(target.x-eye.x)*f,y=eye.y+(target.y-eye.y)*f;
  // Do not lift for a point immediately inside the car; the chassis itself
  // is not part of the roadside index. Reserve clear breathing room near eye.
  const roof=cineCover(course,x,y,.14,eye.z+(target.z-eye.z)*f)+.22;
  if(Number.isFinite(roof))needed=Math.max(needed,(roof-f*target.z)/(1-f));
 }
 return needed;
}
function cineShot(car){
 const time=Math.max(0,Number.isFinite(car.replayTime)?car.replayTime:car.t||0);
 const cycle=Math.floor(time/cinematicCycle);
 let rest=time-cycle*cinematicCycle,offset=cycle*cinematicCycle,index=0;
 while(index<cinematicSequence.length-1&&rest>=cinematicSequence[index][1]){
  rest-=cinematicSequence[index][1];offset+=cinematicSequence[index++][1];
 }
 const [kind,length]=cinematicSequence[index],id=(cycle*cinematicSequence.length+index)*3;
 const end=Math.max(offset+.001,Math.min(offset+length,car.replayDuration||car.replayTimeline?.duration||offset+length));
 const progress=cineClamp((time-offset)/(end-offset),0,1),side=(id%2===0?1:-1);
 return {kind,id,start:offset,end,progress,side};
}
function cineTripod(car,shot){
 const tape=car.replayTimeline;
 if(!tape||typeof tape.sample!=="function")return null;
 let cache=cinematicCache.get(tape);
 if(!cache){cache=new Map();cinematicCache.set(tape,cache)}
 if(cache.has(shot.id))return cache.get(shot.id);
 const c=car.c,low=shot.kind==="low-pass",head=shot.kind==="head-on";
 const samples=Array.from({length:13},(_,i)=>tape.sample(shot.start+(shot.end-shot.start)*i/12)).filter(s=>s&&Number.isFinite(s.d));
 if(samples.length<2){cache.set(shot.id,null);return null}
 let best=null;
 // Camera before/after the midpoint for three-quarter head-on or passing
 // composition. Try both shoulder positions and elevations; reject any
 // location that cannot see the entire shot. This is a real world-space
 // static tripod with pan and zoom, not a fixed relative car offset.
 const anchorOptions=low?[6,7,5,8].map(i=>samples[Math.min(i,samples.length-1)].d):
  [12,21,6,0].map(m=>samples[samples.length-1].d+m);
 for(const anchor of anchorOptions)for(const side of [shot.side,-shot.side]){
  const at=ie(c,anchor);
  const extra=low?[.45,1.3,2.3,-.28]:[.45,1.1,2.3,-.20];
  for(const out of extra)for(const height of (low?[.96,1.38,1.90]:head?[1.50,2.20,3.05]:[1.35,1.90,2.55])){
   const lat=side*(at[5]+out),eye=cineRoad(c,anchor,lat);
   eye.z+=height;
   if(cineCover(c,eye.x,eye.y,.25,eye.z)+.25>eye.z)continue;
   let score=0,clear=true,minDist=Infinity,maxDist=0;
   for(const s of samples){
    const target=cineRecordedPoint(c,s),dist=eye.distanceTo(target);
    if(dist<4.45||dist>(low?77:116)||(eye.z-target.z)>.95*Math.hypot(eye.x-target.x,eye.y-target.y)||cineClearance(c,eye,target)>eye.z+.02){clear=false;break}
    score+=dist;minDist=Math.min(minDist,dist);maxDist=Math.max(maxDist,dist);
   }
   if(clear&&maxDist/minDist<(low?7.2:4.8)){
    // Prefer the closest, lower, side-planned camera, and a genuine view of
    // the front for head-on coverage rather than teleporting around the car.
    const cost=score/samples.length+(low?7:5.8)*height+Math.abs(out)*.7+(side===shot.side?0:.9);
    if(!best||cost<best.cost)best={eye,side,cost,anchor,minDist,maxDist,samples,lenses:new Map()};
   }
  }
 }
 cache.set(shot.id,best);return best;
}
// A moving rig is also planned as an entire shot. Sample the recorded
// route at fixed times, choose one side/corridor and a bounded constant lift,
// then interpolate the dolly path continuously; do not switch viewpoints
// in the middle of an occluded turn.
function cineDollyPose(course,state,shot,sideSign,fraction,override,lift=0){
 const s=state.d,at=ie(course,s),width=at[5],speed=Math.hypot(state.vel||0,state.side||0),u=shot.progress,e=u*u*(3-2*u);
 let back,side,height,label=shot.kind;
 switch(override||shot.kind){
  // A short, road-centred gimbal is less likely to be obscured by trees
  // at blind bends than a long boom. Keep a three-quarter view instead of
  // defaulting immediately to a distant drone camera on every forest shot.
  case "center-track":
   label=shot.kind==="head-on"||shot.kind==="low-pass"||shot.kind==="telephoto"?"front-gimbal":"rear-gimbal";
   back=(label==="front-gimbal"?1:-1)*(6.2+2.1*Math.sin(Math.PI*u));
   side=sideSign*width*.30*Math.sin(Math.PI*u);height=2.7+.8*Math.sin(Math.PI*u);break;
  case "high-track":{
   // Elevated three-quarter drone: a genuine world-space boom from the
   // tracked car, rather than looking straight down from the road centre.
   // Heading-based separation avoids a hairpin doubling back underneath it.
   const target=cineRecordedPoint(course,state),height=22+3*Math.sin(Math.PI*u)+lift;
   const range=Math.max(30+5*Math.sin(Math.PI*u),height*1.12),
    angle=(shot.heading??at[3])+sideSign*(.19+.32*fraction*Math.sin(Math.PI*u));
   return {eye:target.clone().add(new C(-Math.sin(angle)*range,-Math.cos(angle)*range,height)),label:"high-track"};
  }
  case "aerial":
   back=-21-6*Math.sin(Math.PI*u);side=sideSign*width*.34*Math.cos(Math.PI*u);height=16+5*Math.sin(Math.PI*u);break;
  case "orbit":
   back=-9+13*e;side=sideSign*(width-.35)*(.57+.43*Math.sin(Math.PI*u));height=3.4+1.5*Math.sin(Math.PI*u);break;
  case "side-track":
   back=-3+6*e;side=sideSign*(width+.18);height=3.1+.8*Math.cos(Math.PI*u);break;
  case "low-pass":
   label="low-track";back=7-2.5*e;side=sideSign*width*.78;height=1.55+.25*Math.sin(Math.PI*u);break;
  case "head-on":
   label="head-track";back=10+3*Math.sin(Math.PI*u);side=sideSign*width*.44;height=2.4;break;
  case "telephoto":
   label="long-track";back=24-11*e;side=sideSign*width*.62;height=2.2;break;
  default:
   back=-13-Math.min(8,speed*.07)+4*e;side=sideSign*width*.42*Math.sin(Math.PI*u);height=5.3+2.2*Math.sin(Math.PI*u);break;
 }
 const station=s+back,road=ie(course,station);
 side=cineClamp(side*fraction,-road[5]-.16,road[5]+.16);
 const eye=cineRoad(course,station,side);eye.z+=height+lift;
 return {eye: cineOblique(eye,cineRecordedPoint(course,state),at[3]),label};
}
function cineDollyPlan(car,shot){
 const tape=car.replayTimeline;
 if(!tape||typeof tape.sample!=="function")return {side:shot.side,fraction:1,lift:0};
 let cache=cinematicCache.get(tape);
 if(!cache){cache=new Map();cinematicCache.set(tape,cache)}
 const key=-shot.id-1;if(cache.has(key))return cache.get(key);
 const course=car.c,samples=Array.from({length:25},(_,i)=>{
  const progress=i/24;return {progress,state:tape.sample(shot.start+(shot.end-shot.start)*progress)};
 }).filter(r=>r.state&&Number.isFinite(r.state.d));
 // Fix a compass bearing for the whole raised rail. Turning the long
 // boom through a tight switchback at the road's rate would whip the
 // drone sideways, whereas this rig translates with the taped car.
 const heading=ie(course,samples[Math.floor(samples.length/2)]?.state.d??car.d)[3],
  rail={...shot,heading};
 let best=null;
 for(const override of [null,"center-track","high-track"]){
  for(const side of [shot.side,-shot.side])for(const fraction of [1,.66,.30]){
   let lift=.3,maxDistance=0,valid=true;
   const limit=override==="high-track"?16:shot.kind==="aerial"?10:5.0;
   // Raising one gimbal rail can move a ray INTO a crown that was previously
   // above it. Recheck the entire final lift, never apply frame-local jumps.
   for(let pass=0;pass<3;pass++){
    let extra=0;
    for(const {progress,state} of samples){
     const target=cineRecordedPoint(course,state);
     const {eye}=cineDollyPose(course,state,{...rail,progress},side,fraction,override,lift);
     maxDistance=Math.max(maxDistance,eye.distanceTo(target));
     const req=cineClearance(course,eye,target);extra=Math.max(extra,req-eye.z);
     if(lift+extra>limit)break;
    }
    if(lift+extra>limit){valid=false;break}
    if(extra<.05)break;
    lift+=extra+.13;if(pass===2)valid=false;
   }
   if(!valid)continue;
   const cost=lift*1.8+(1-fraction)*2.2+(side===shot.side?0:.6)+(override==="high-track"?18:override?8:0)+maxDistance*.005;
   if(!best||cost<best.cost)best={side,fraction,lift,override,cost,heading};
  }
  if(best)break;
 }
 if(!best){
  // An off-road recovery may be surrounded by very tall scenery. Prefer a
  // consistent high oblique angle for the whole shot to a last-frame
  // altitude jump. Search a bounded raised rail, never a vertical shot.
  for(const bearing of [heading,heading+Math.PI*.5,heading-Math.PI*.5,heading+Math.PI]){
   for(const side of [shot.side,-shot.side]){
    const raised={...rail,heading:bearing},fraction=1;
    let lift=0;
    for(let i=0;i<3;i++){
     let extra=0;
     for(const {progress,state} of samples){
      const {eye}=cineDollyPose(course,state,{...raised,progress},side,fraction,"high-track",lift);
      extra=Math.max(extra,cineClearance(course,eye,cineRecordedPoint(course,state))-eye.z);
     }
     if(extra<.05)break;
     lift=Math.min(25,lift+extra+.25);
    }
    // An obstructed off-road car may be under the trees themselves.
    // Compare actual angular sightline coverage at several fixed compass
    // bearings, not just the required lift (often saturated at the cap).
    // The winning bearing is retained for the entire shot.
    let obscured=0;
    for(let j=0;j<samples.length;j+=3){
     const {progress,state}=samples[j],target=cineRecordedPoint(course,state);
     const {eye}=cineDollyPose(course,state,{...raised,progress},side,fraction,"high-track",lift);
     for(let i=0;i<18;i++){
      const f=i/18,x=eye.x+(target.x-eye.x)*f,y=eye.y+(target.y-eye.y)*f,z=eye.z+(target.z-eye.z)*f;
      if(cineCover(course,x,y,.14,z)+.22>z)obscured+=1+f;
     }
    }
    const cost=obscured*5+lift*.1+(bearing===heading?0:.25)+(side===shot.side?0:.10);
    if(!best||cost<best.cost)best={side,fraction,lift,override:"high-track",heading:bearing,cost};
   }
  }
 }
 cache.set(key,best);return best;
}
function cineTripodLens(tripod,course,aspect){
 if(tripod.lenses.has(aspect))return tripod.lenses.get(aspect);
 let q=.047;
 for(const s of tripod.samples){
  const center=cineRecordedPoint(course,s),heading=ie(course,s.d)[3]+(s.yaw||0);
  const view=new O().lookAt(tripod.eye,center,new C(0,0,1)).setPosition(tripod.eye).invert();
  for(const x of [-1.22,1.22])for(const y of [-2.48,2.48])for(const z of [-.97,1.04]){
   const a=Math.cos(heading),b=Math.sin(heading),p=new C(center.x+a*x+b*y,center.y-b*x+a*y,center.z+z).applyMatrix4(view);
   const depth=Math.max(.25,-p.z);
   q=Math.max(q,Math.abs(p.x)/(depth*aspect*.77),Math.abs(p.y)/(depth*.77));
  }
 }
 tripod.lenses.set(aspect,q);return q;
}
function cinematicFrame(frame,car,aspect){
 let shot=cineShot(car);const s=car.d,c=car.c,m=frame.vehicle.model,center=new C(0,0,.79).applyMatrix4(new O().fromArray(m));
 const at=ie(c,s),speed=frame.vehicle.speed;
 let eye,label=shot.kind,tripod=null;
 if(["telephoto","low-pass","head-on"].includes(shot.kind)){
  tripod=cineTripod(car,shot);
  // Tight switchbacks may not offer a clear three-second tripod shot. Cut
  // that slot into two shorter broadcast shots when a real safe clearing
  // exists for either half; otherwise keep one smooth moving fallback.
  if(!tripod&&car.replayTimeline&&shot.end-shot.start>2.5){
   const middle=(shot.start+shot.end)*.5,first={...shot,end:middle,id:shot.id+1},
    second={...shot,start:middle,id:shot.id+2};
   const a=cineTripod(car,first),b=cineTripod(car,second);
   if(a||b){
    const secondHalf=shot.progress>=.5;
    shot=secondHalf?second:first;shot.progress=cineClamp((car.replayTime-shot.start)/(shot.end-shot.start),0,1);
    tripod=secondHalf?b:a;
   }
  }
 }
 const u=shot.progress,eased=u*u*(3-2*u);
 if(tripod){
  eye=tripod.eye.clone();
 }else{
  const plan=cineDollyPlan(car,shot),pose=cineDollyPose(c,car,{...shot,heading:plan.heading},plan.side,plan.fraction,plan.override,plan.lift);
  eye=pose.eye;label=pose.label;
  // A planned replay has a constant clearance lift on a genuinely smooth
  // rail. Do not snap vertically when an individual ray crosses foliage.
  // A standalone QA/free camera without a tape uses the immediate guard.
  if(car.replayTimeline){
   eye.z=Math.max(eye.z,(c.heightAt?.(eye.x,eye.y)??-Infinity)+.42);
  }else eye.z+=cineClamp(cineClearance(c,eye,center)-eye.z,0,8);
 }
 // Target the car's actual rigid body centre, with a slight lead in wider
 // establishing shots. Telephoto zoom follows the recorded car distance.
 const aim=center.clone();
 if(label==="aerial"||label==="follow"){
  const ahead=ie(c,s+3),amount=label==="aerial"?.60:.38;
  aim.x+=(ahead[0]-at[0])*amount;aim.y+=(ahead[1]-at[1])*amount;
 }
 // Never enter the chassis even if a stationary car is reversed onto the
 // camera line or a recovery jumps to a new station.
 if(!tripod&&eye.distanceTo(center)<3.7){const away=eye.clone().sub(center);if(away.length()<.001)away.set(0,-1,1);eye.copy(center).addScaledVector(away.normalize(),4.3)}
 // A broadcast pan keeps the lens nearly fixed for genuine approach/pass/
 // departure scale changes. Leave a little lead room, then let the car drift
 // toward the opposite third of frame; it is not glued to the centre.
 const fixedLens=tripod?cineTripodLens(tripod,c,aspect):0;
 if(tripod){
  const dir=center.clone().sub(eye),right=new C(dir.y,-dir.x,0).normalize();
  const lead=(.23-.46*eased)*fixedLens*eye.distanceTo(center)*aspect;
  aim.addScaledVector(right,lead);
 }
 // Protect the *final* lens axis, after slope clearance, physical heave
 // and lead-room framing. A fallback cannot silently become top-down.
 cineOblique(eye,aim,at[3]);
 const view=new O().lookAt(eye,aim,new C(0,0,1)).setPosition(eye),iv=view.clone().invert();
 const near=.086,desired=tripod?.86:(label==="aerial"||label==="high-track")?.35:label==="follow"?.49:label==="low-pass"||label==="low-track"?.63:.56;
 let q=0;
 // Full animated-body envelope, not a billboard. Set the real camera FOV
 // to requested shot scale while protecting roof, mirrors, bumper and wheels.
 for(const x of [-1.22,1.22])for(const y of [-2.48,2.48])for(const z of [-.18,1.83]){
  const p=new C(x,y,z).applyMatrix4(new O().fromArray(m)).applyMatrix4(iv),depth=Math.max(.28,-p.z);
  q=Math.max(q,Math.abs(p.x)/(depth*aspect*desired),Math.abs(p.y)/(depth*desired));
 }
 q=Math.max(.047,q,fixedLens);
 const projection=new O().makePerspective(-near*q*aspect,near*q*aspect,near*q,-near*q,near,4096),vp=projection.multiply(iv);
 frame.eye=[...eye.toArray(),speed];
 frame.world=vp.elements;frame.view=vp.elements;frame.inv=vp.clone().invert().elements;
 frame.cinematic=true;frame.cinematicShot=label;frame.cinematicShotId=shot.id;frame.cinematicTripod=Boolean(tripod);
}

// A small second depth map follows the moving car. The static road shadow
// atlas can stay snapped to the world while all four rotating wheels, the
// wing and the rest of the mesh still cast correct shadows on each frame.
const carShadowGLSL=`
uniform highp sampler2DShadow carDepth;
uniform mat4 vCarSun;
uniform vec4 carOrigin;
uniform vec4 carHeading;
float carOcclusion(vec3 position,float bias){
 vec3 p=(vCarSun*vec4(position,1.)).xyz*.5+.5;
 if(max(abs(p.x-.5),abs(p.y-.5))>.495)return 1.;
 p.z-=bias;
 vec2 t=1.13/vec2(textureSize(carDepth,0));
 return .25*(texture(carDepth,p+vec3(t.x,t.y,0.))+texture(carDepth,p+vec3(t.x,-t.y,0.))
            +texture(carDepth,p+vec3(-t.x,t.y,0.))+texture(carDepth,p-vec3(t,0.)));
}
vec3 footprint(vec3 color,vec3 position,float lit){
 vec2 d=position.xy-carOrigin.xy;
 if(carOrigin.w<=.0||dot(d,d)>42.)return color;
 vec2 local=abs(vec2(dot(d,carHeading.xy),dot(d,carHeading.zw)));
 // The undertray blocks skylight even without direct sun. Soft outer
 // penumbra follows the whole actual car, while the narrow tyre contacts
 // anchor the moving wheel centres. Both lift away on a jump.
 vec2 bodyExtent=vec2(${glFloat((sedan.track??.785)+.16)},${glFloat((sedan.half??1.275)+.94)});
 vec2 hubs=vec2(${glFloat(sedan.track??.785)},${glFloat(sedan.half??1.275)});
 float hull=length(max(local-bodyExtent,vec2(0.)));
 float tyre=length((local-hubs)*vec2(1.24,.82));
 float outer=1.-smoothstep(.02,.83,hull);
 float under=1.-smoothstep(.02,.36,length(max(local-bodyExtent*.87,vec2(0.))));
 float contact=1.-smoothstep(.075,.42,tyre);
 float ground=1.-smoothstep(.015,.78,carOrigin.z);
 float light=carOcclusion(position,.0018);
 color*=1.-(1.-light)*lit*min(.64,keyLight.g*.82);
 color*=1.-ground*clamp(.24*outer+.39*under+.30*contact,0.,.80);
 if(local.y>1.68&&dot(d,carHeading.zw)<.0){
   float area=length((local-vec2(.621,2.36))*vec2(1.7,.92));
   color+=vec3(.126,.009,.003)*carOrigin.w*exp(-2.6*area*area);
 }
 return color;
}`;
function makeVehicle(gl,mesh,stage,small,bind,compile){
 const k=stage?.typ||"fir",axis=climates[k][0],res=small?256:512;
 const buffers=unpackSedan(mesh),vao=gl.createVertexArray();
 gl.bindVertexArray(vao);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,buffers.vertices,gl.STATIC_DRAW);
 for(const [index,count,type,offset] of [[0,3,gl.FLOAT,0],[1,4,gl.SHORT,12],[2,4,gl.UNSIGNED_BYTE,20]]){
  gl.enableVertexAttribArray(index);
  gl.vertexAttribPointer(index,count,type,index!==0,buffers.stride,offset);
 }
 if(sedan.paint){gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.FLOAT,false,32,24);}
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,buffers.index,gl.STATIC_DRAW);
 const car=compile("Works paint",vehicleVS,vehicleFS(k));
 const depthPass=compile("Works shadow",vehicleVS,`#version 300 es
 precision highp float;
 centroid in vec2 paintUV;
 flat in int part;
 uniform sampler2D livery;
 void main(){if(part==17&&texture(livery,paintUV).a<.48)discard;}`);
 const dust=makeTrail(gl,k,small,compile),marks=makeTracks(gl,k,compile);
 const target=gl.createFramebuffer(),depth=gl.createTexture();
 bind("carDepth");gl.bindTexture(gl.TEXTURE_2D,depth);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,res,res,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
 for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
 for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
 gl.bindFramebuffer(gl.FRAMEBUFFER,target);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error("Car shadow target unavailable");
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 const light=new C(...axis).normalize();
 const clip=new O().makeOrthographic(-3.48,3.48,3.48,-3.48,.1,14);
 let sun=null;
 function pose(prog,x,view){
  gl.useProgram(prog.p);gl.bindVertexArray(vao);
  const u=prog.u;
  // Multiply in double precision first. At kilometre offsets, doing both
  // translations in the vertex shader causes the lamp covers to z-fight.
  const localVP=new O().fromArray(view).multiply(new O().fromArray(x.vehicle.model));
  gl.uniformMatrix4fv(u.vp,false,localVP.elements);
  gl.uniformMatrix4fv(u.body,false,x.vehicle.model);
  for(let j=0;j<4;j++)gl.uniformMatrix4fv(u["wheel"+j],false,x.vehicle.tyre[j]);
 }
 function prepare(x){
  const center=new C(...x.vehicle.model.slice(12,15));center.z+=.62;
  const origin=center.clone().add(light.clone().multiplyScalar(7));
  const aim=new O().lookAt(origin,center,new C(0,0,1)).setPosition(origin);
  sun=clip.clone().multiply(aim.invert()).elements;
  gl.bindFramebuffer(gl.FRAMEBUFFER,target);gl.viewport(0,0,res,res);
  gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
  pose(depthPass,x,sun);
  gl.drawElements(gl.TRIANGLES,buffers.solid,gl.UNSIGNED_INT,0);
 }
 function cast(u,x){
  const v=x.vehicle;
  if(!v){if(u.carOrigin)gl.uniform4f(u.carOrigin,0,0,0,0);return}
  if(u.vCarSun)gl.uniformMatrix4fv(u.vCarSun,false,sun);
  if(u.carOrigin)gl.uniform4f(u.carOrigin,v.model[12],v.model[13],v.air,.02+v.brake);
  if(u.carHeading)gl.uniform4f(u.carHeading,v.model[0],v.model[1],v.model[4],v.model[5]);
 }
 function paint(x,sceneSun,reset){
  gl.enable(gl.DEPTH_TEST);
  pose(car,x,x.world);
  const u=car.u,v=x.vehicle;
  cast(u,x);
  gl.uniformMatrix4fv(u.vSun,false,sceneSun);
  gl.uniform4fv(u.eye,x.eye);gl.uniform4fv(u.info,x.info);
  gl.uniform4f(u.state,v.brake,x.gear<0?1:0,x.ambient,Math.min(1,Math.max(0,x.s*.002)));
  gl.uniform4fv(u.soilState,v.soilState||[0,0,0,0]);
  gl.drawElements(gl.TRIANGLES,buffers.solid,gl.UNSIGNED_INT,0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);
  gl.drawElements(gl.TRIANGLES,buffers.index.length-buffers.solid,gl.UNSIGNED_INT,buffers.solid*4);
  marks(x,reset);
  dust(x,reset,sceneSun);
  gl.depthMask(true);gl.disable(gl.BLEND);
 }
 function reflection(current,previous,blend,size,blur,from,to){
   gl.useProgram(car.p);
   const u=car.u;
   gl.uniform1i(u.probe,current);gl.uniform1i(u.oldProbe,previous);
   gl.uniform4f(u.probeBlend,blend,size,0,blur);
   gl.uniform4f(u.previousOrigin,...from,1);
   gl.uniform4f(u.currentOrigin,...to,1);
 }
 return {prepare,cast,paint,reflection};
}

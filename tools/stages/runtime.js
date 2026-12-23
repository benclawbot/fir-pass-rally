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
  return {"course.json":course,"ranges.json":ranges,"grove.json":groups,"earth.raw":buffer.slice(at,at+g),"grove.raw":buffer.slice(at+g)};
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
 // Vertical speed is integrated in world space; only sufficient speed over convex relief can lift the car.
 // Recovery/reset wipes every extra degree of freedom; an ordinary slow crest stays grounded.
 function suspension(car,dt){
  if(!dt)return;
  const road=car.c.road,at=d=>{const i=Math.max(0,Math.min(road.length-2,Math.floor(d+50))),f=Math.max(0,Math.min(1,d+50-i));return road[i][2]+(road[i+1][2]-road[i][2])*f};
  const y=at(car.d),ym=at(car.d-2),yp=at(car.d+2),slope=(yp-ym)/4,curve=(yp+ym-2*y)/4,g=9.81;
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
 // Assembled from the authoring modules by install_stage_tour.py.
 __ENVIRONMENT__
 const dryRain={beads:[],empty:new Float32Array(0),advance(){return this.empty}};
 return {all,find,active,parse,fetchPack,surface,suspension,inSight,shade,maps,makeSun,groundCover,dryRain,files,sedan,chaseFrame,makeVehicle,chaseLens}
})();

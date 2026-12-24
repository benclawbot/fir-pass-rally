// +Y forward, +Z up. Render poses never feed values back into the tyre model.
const sedan=__WORKS_CAR__;
function unpackSedan(bytes){
 const view=new DataView(bytes);
 if(bytes.byteLength<24||String.fromCharCode(...new Uint8Array(bytes,0,8))!=="FIRCAR01")throw Error("Unknown works car format");
 const n=view.getUint32(8,true),count=view.getUint32(12,true),solid=view.getUint32(16,true),stride=view.getUint32(20,true);
 if(n!==sedan.vertices||stride!==24||count!==3*sedan.triangles||solid%3||solid>=count||24+n*stride+4*count!==bytes.byteLength)
  throw Error("Incomplete works car");
 const index=new Uint32Array(bytes,24+n*stride,count);
 for(let i=0;i<count;i++)if(index[i]>=n)throw Error("Invalid works car indices");
 return {vertices:new Uint8Array(bytes,24,n*stride),index,solid};
}
function chaseFrame(frame,car,aspect){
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
  const x=s*.785,y=row*1.275,r=.339;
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
 // Move in physically, not via narrower FOV. Ease out in a large drift so
 // the driver can see the front and rear of the car and both road edges.
 const wide=6.91+Math.min(speed,42)*.009+Math.max(0,1.39-aspect)*1.2;
 const driftRoom=clamp((Math.abs(yaw)+Math.abs(drift)-.18)*.20,0,.24);
 const arm=wide*(.75+driftRoom),back=ie(car.c,car.d-arm);
 const follow=clamp(.89*car.lat-arm*Math.sin(roadYaw),-Math.max(1.8,back[5]-.52),Math.max(1.8,back[5]-.52));
 const nearGround=back[2]+follow*back[4],targetZ=terrain+air*.69;
 const bounce=.011*kick+.066*car.crash*Math.sin(53*car.t)+.002*Math.sin(car.d*2);
 const camZ=Math.max(nearGround+1.68,.64*nearGround+.36*(terrain-arm*Math.sin(grade))+1.98+.34*air)+bounce;
 const eye=new C(back[0]+follow*Math.cos(back[3]),back[1]-follow*Math.sin(back[3]),camZ);
 const aim=h+clamp(curve*.782+yaw*.458+drift*.36,-.452,.452);
 const target=new C(px+Math.sin(aim)*1.70,py+Math.cos(aim)*1.70,targetZ+.55+Math.sin(grade)*1.70);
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
    throttle:car.gas||0,grip:surface(stage,car.d).grip};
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
  gl.vertexAttribPointer(index,count,type,index!==0,24,offset);
 }
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,buffers.index,gl.STATIC_DRAW);
 const car=compile("Works paint",vehicleVS,vehicleFS(k));
 const depthPass=compile("Works shadow",vehicleVS,`#version 300 es
 precision highp float;
 void main(){}`);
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
  gl.drawElements(gl.TRIANGLES,buffers.solid,gl.UNSIGNED_INT,0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);
  gl.drawElements(gl.TRIANGLES,buffers.index.length-buffers.solid,gl.UNSIGNED_INT,buffers.solid*4);
  marks(x,reset);
  dust(x,reset);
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

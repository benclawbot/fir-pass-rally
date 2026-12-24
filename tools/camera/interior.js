/* Interior camera coordinates are cabin local (+Y forward, +Z up).
 * Unlike an exterior orbit, look around the eye in place and move it only
 * inside a conservative measured cabin volume. Independent from physics/IK. */
const interiorCameraLimits=Object.freeze({
 driver:Object.freeze({yaw:[-.31,.31],pitch:[-.14,.15],distance:[.85,1.15],offset:[-.072,.072],dScale:.50,zScale:.17}),
 behind:Object.freeze({yaw:[-.35,.35],pitch:[-.15,.17],distance:[.80,1.20],offset:[-.090,.090],dScale:.50,zScale:.17})
});
function normalizeInteriorCamera(view,input={}){
 const l=interiorCameraLimits[view]||interiorCameraLimits.driver;
 const bound=(x,range,def)=>Number.isFinite(x)?Math.min(range[1],Math.max(range[0],x)):def;
 return {yaw:bound(input?.yaw,l.yaw,0),pitch:bound(input?.pitch,l.pitch,0),distance:bound(input?.distance,l.distance,1),offset:bound(input?.offset,l.offset,0)};
}
function adjustInteriorCamera(view,value,x,y,dt,mode){
 const a=normalizeInteriorCamera(view,value),axis=v=>Number.isFinite(v)?Math.sign(v)*Math.max(0,(Math.min(1,Math.abs(v))-.16)/.84):0;
 x=axis(x);y=axis(y);dt=Math.max(0,Math.min(.115,Number.isFinite(dt)?dt:0));
 if(mode==="position"){a.offset+=x*.15*dt;a.distance+=y*.36*dt}
 else{a.yaw+=x*.60*dt;a.pitch-=y*.31*dt}
 return normalizeInteriorCamera(view,a);
}
function interiorCameraPose(view,eye,yaw,pitch,input){
 const l=interiorCameraLimits[view],a=normalizeInteriorCamera(view,input);
 // At default settings this is bit-for-bit the existing eye and view matrix.
 // Shift the optical centre, never alter lens FOV or chassis/driver pose.
 eye.x+=a.offset;eye.y-=(a.distance-1)*l.dScale;eye.z+=a.pitch*l.zScale;
 return {yaw:yaw+a.yaw,pitch:pitch+a.pitch};
}

// Centre-top windscreen action-camera, anchored to the real chassis and
// actual exterior model dimensions, including pitch, roll and jump motion.
function roofCameraFrame(frame,car,aspect){
 const model=new O().fromArray(frame.vehicle.model);
 const mount={works:[.42,1.55],a3:[.42,1.46],gr:[.60,1.50],i20:[.39,1.48]}[RallyStage.sedan.id]||[.42,1.55];
 const eye=new C(0,mount[0],mount[1]).applyMatrix4(model);
 const target=new C(0,mount[0]+8,mount[1]-1.57).applyMatrix4(model);
 const up=new C(0,0,1).transformDirection(model);
 const view=new O().lookAt(eye,target,up).setPosition(eye);
 const near=.035,q=near*.515*Math.max(1,Math.min(1.85,1.45/aspect));
 const projection=new O().makePerspective(-q*aspect,q*aspect,q,-q,near,4096);
 const vp=projection.multiply(view.clone().invert());
 frame.roof=true;frame.fp=false;frame.chase=true;
 frame.eye=[...eye.toArray(),frame.vehicle.speed];frame.world=vp.elements;
 frame.view=vp.elements;frame.inv=vp.clone().invert().elements;
 return frame;
}

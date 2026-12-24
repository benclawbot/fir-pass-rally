/* PREVIEW_AUTOPILOT — menu-only driver. Uses normal pedals, steering and the
 * production simulation; no sample-by-sample position, yaw, gear or head poses.
 * The old demo's first station alone selects the scenic route segment. */
function rallyPreviewTarget(car){
 const course=car.c,grip=RallyStage.surface(course.stage,car.d).grip*RallyStage.sedan.adhesion;
 let curve=.006;
 for(let off=0;off<=Math.max(20,Math.abs(car.vel)*1.45);off+=4)
  curve=Math.max(curve,Math.abs((ie(course,car.d+off+2)[3]-ie(course,car.d+off-2)[3])/4));
 return Y(Math.sqrt(2.5*grip/curve),5.8,22);
}
function rallyPreviewInput(car){
 const here=ie(car.c,car.d),ahead=ie(car.c,car.d+Math.max(3.5,2.5+Math.abs(car.vel)*.27)),heading=here[3]+car.yaw;
 const dx=ahead[0]-here[0]-Math.cos(here[3])*car.lat,dy=ahead[1]-here[1]+Math.sin(here[3])*car.lat;
 const curvature=2*(dx*Math.cos(heading)-dy*Math.sin(heading))/Math.max(25,dx*dx+dy*dy);
 const limit=.465/(1+Math.abs(car.vel)**2*.0047),target=rallyPreviewTarget(car);
 return {turn:Y(Math.atan(curvature*2.45)/limit,-1,1),
  gas:Y((target-car.vel)*.45,0,1),brake:Y((car.vel-target)*.34,0,1),slide:0,back:0,auto:true,brakeAssist:true};
}
function rallyPreviewStart(car){
 car.d=Y(Number(car.c.demo?.[0]?.[0])||0,0,Math.max(0,car.c.length-420));
 car.vel=Math.min(14,rallyPreviewTarget(car));car.gear=car.vel*3.6>35?2:1;
 car.rev=Mt(car.vel,car.gear);
 // Keep initial pose physically on the road; all subsequent changes
 // (steering, camera, suspension, wheel spin, acceleration) come from ticks.
 cl(car,1/60);RallyStage.suspension(car,1/60);
}
/* END_PREVIEW_AUTOPILOT */

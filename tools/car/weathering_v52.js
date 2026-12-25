/* V52 — wheel-driven visual contamination, independent of traction/handling.
 * Integrate deposition from actual rolling/slipping tyres on grounded steps;
 * retain it while parked and store it on the replay tape. This is a bounded
 * visual state only; it never feeds a force, grip, velocity or input. */
function rallyDirtSource(car){
 const k=car.c.stage?.typ||"fir",mat=RallyStage.surface(car.c.stage,car.d),sat=x=>Math.max(0,Math.min(1,x));
 let density={fir:.38,fin:.88,por:.86,sar:1,alp:.28,swe:.88,ger:.23,wal:1}[k]??.55;
 if(k==="por")density*=.26+.74*sat((.95-mat.grip)/.22);
 const snow=k==="swe"?1:k==="alp"?sat((.67-mat.grip)/.28):0;
 if(k==="alp")density+=.62*snow;
 if(k==="wal"&&car.d>=831&&car.d<=847)density=Math.max(density,1.1);
 return {density:Math.min(1.25,density+.32*sat(car.off||0)),snow};
}
function rallyDirtTick(car,dt){
 if(!(dt>0)||car.airborne)return;
 const m=rallyDirtSource(car),v=Math.abs(car.vel||0),lateral=Math.abs(car.side||0),clamp=x=>Math.max(0,Math.min(1,x));
 const fw=Math.abs(car.skid?.frontWheel??car.vel??0),rw=Math.abs(car.burnSpeed||car.skid?.wheel||v*(1-(car.rearLock||0)));
 const f=(fw+.42*Math.abs(fw-v)+.50*lateral)*m.density*dt;
 const r=(rw+.74*Math.abs(rw-v)+.72*lateral)*m.density*dt;
 car.dirtFront=clamp((car.dirtFront||0)+(1-(car.dirtFront||0))*f*.0025);
 car.dirtRear=clamp((car.dirtRear||0)+(1-(car.dirtRear||0))*r*.0036);
 car.dirtWake=clamp((car.dirtWake||0)+(1-(car.dirtWake||0))*(.20*f+.80*r)*.0020);
}
function rallyDirtRead(car){
 const m=rallyDirtSource(car),travel=Math.max(0,car.d||0);
 // Fixed-distance seed for menu previews starting part way along a stage or
 // diagnostic direct poses. Actual wheel deposition can exceed this floor.
 const expected=rate=>1-Math.exp(-m.density*travel*rate);
 return [Math.max(expected(.0025),car.dirtFront||0),Math.max(expected(.0036),car.dirtRear||0),Math.max(expected(.0020),car.dirtWake||0),m.snow];
}

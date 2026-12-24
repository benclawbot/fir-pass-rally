// Authored central pantograph wiper: the existing solid, pivoted arm and
// telescopic link stay on their real mounts. Angles are measured from +V in
// the windshield plane; the camera and particle/shader paths share this sweep.
const rallyWiperPark=-1.600,rallyWiperFar=1.547,rallyWiperPeriod=1.78;
const rallyWiperRubberInner=.106,rallyWiperRubberOuter=.619;
function rallyWiperSmoothMin(a,b,k){
 const h=Math.max(k-Math.abs(a-b),0)/k;
 return Math.min(a,b)-.25*k*h*h;
}
function rallyWiperExtension(a){
 const sn=Math.sin(a),cs=Math.cos(a);
 // Leave a few centimetres around the tapered A pillars/header. The radius
 // changes smoothly as the REAL sliding blade traverses the arched glass.
 // At maximum extension, its sleeve still overlaps the fixed arm.
 const header=(.695-.115*sn*sn)/Math.max(.001,cs);
 const pillar=(sn<0?.755:.636)/Math.max(.001,Math.abs(sn));
 return rallyWiperSmoothMin(rallyWiperSmoothMin(header,pillar,.035),.804,.026)-.626;
}
function nt(r){
 const phase=r*(2*Math.PI/rallyWiperPeriod);
 const travel=(rallyWiperFar-rallyWiperPark)*.5;
 const angle=rallyWiperPark+travel*(1-Math.cos(phase));
 return {angle,extension:rallyWiperExtension(angle),rate:travel*Math.sin(phase)*(2*Math.PI/rallyWiperPeriod)};
}
function rallyWiperRest(){return {angle:rallyWiperPark,extension:rallyWiperExtension(rallyWiperPark),rate:0}}
// Same contact envelope as the rubber geometry; check at the bead's actual
// angular location, not the averaged extension of two blade positions.
function rallyWiperContacts(d,a,r,previous,current){
 if(d<.065)return false;
 const pad=(.004+r)/d;
 if(a<Math.min(previous.angle,current.angle)-pad||a>Math.max(previous.angle,current.angle)+pad)return false;
 const ext=rallyWiperExtension(a);
 return d>=rallyWiperRubberInner+ext-r&&d<=rallyWiperRubberOuter+ext+r;
}

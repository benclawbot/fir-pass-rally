// Each view remembers its own tuning, even when revisiting it in a replay.
// Preserve the existing chase storage key unchanged.
const cameraTunings={chase:RallyStage.normalizeChase(),driver:normalizeInteriorCamera("driver"),behind:normalizeInteriorCamera("behind")};
const cameraModes={chase:"angle",driver:"angle",behind:"angle"};
const cameraStorage={chase:"firPass.chaseCamera",driver:"firPass.driverCamera",behind:"firPass.behindCamera"};
let cameraEditedView=null,cameraStickHeld=false,cameraHoldAt=0,cameraResetDone=true,cameraSaveAt=-Infinity;
const cameraDirty=new Set();
function cameraNormalize(view,input){return view==="chase"?RallyStage.normalizeChase(input):normalizeInteriorCamera(view,input)}
for(const view of Object.keys(cameraTunings)){try{cameraTunings[view]=cameraNormalize(view,JSON.parse(localStorage.getItem(cameraStorage[view])||"{}"))}catch{}}
function currentCameraView(){return rallyReplay?rallyReplay.view:cameraName()}
function cameraSupported(view){return Object.hasOwn(cameraTunings,view)}
function saveCameraTuning(){
 if(!cameraDirty.size)return;
 for(const view of cameraDirty){try{localStorage.setItem(cameraStorage[view],JSON.stringify(cameraTunings[view]))}catch{}}
 cameraDirty.clear();cameraSaveAt=performance.now();
}
function cameraTune(view,value,save=false){
 if(!cameraSupported(view))return;
 const prior=cameraTunings[view],next=cameraNormalize(view,value);
 if(Object.keys(next).some(k=>next[k]!==prior[k])){
  cameraTunings[view]=next;cameraDirty.add(view);Xt=true;
  if(cameraPanelOpen)syncCameraPanel();
  if(save)saveCameraTuning();
 }
}
function resetCameraTune(view=currentCameraView()){
 if(!cameraSupported(view))return;
 cameraTune(view,undefined,true);cameraModes[view]="angle";Xt=true;
}
function pollChaseCamera(o,dt,now=performance.now()){
 const down=!!o&&(o.buttons?.[11]?.value||0)>.52,view=currentCameraView(),scope=padMenuScope();
 if(cameraPanelOpen&&!cameraPanelAllowed())closeCameraPanel();
 const enabled=!!o&&o.mapping==="standard"&&cameraSupported(view)&&(!scope||scope==="replay")&&!document.hidden;
 // Finish the prior gesture on mode/view/menu changes. Releasing R3 from a
 // previous seat must never toggle a new seat or reset a different camera.
 if(!enabled||cameraEditedView!==view){
  cameraEditedView=enabled?view:null;cameraStickHeld=down;cameraHoldAt=now;cameraResetDone=true;saveCameraTuning();
  if(!enabled||down)return;
 }
 if(down&&!cameraStickHeld){cameraHoldAt=now;cameraResetDone=false;}
 if(down&&!cameraResetDone&&now-cameraHoldAt>=780){
  resetCameraTune(view);cameraResetDone=true;
  if(!rallyReplay)st("Camera centered");
 }
 if(!down&&cameraStickHeld&&!cameraResetDone){
  cameraModes[view]=cameraModes[view]==="angle"?"position":"angle";
  if(!rallyReplay)st(cameraModes[view]==="position"?"Camera position • ↑/↓ distance · ←/→ pan":"Camera angle • ↑/↓ elevation · ←/→ look");
 }
 cameraStickHeld=down;
 if(!down){
  const prior=cameraTunings[view],mode=cameraModes[view],x=o.axes?.[2]||0,y=o.axes?.[3]||0;
  const next=view==="chase"?RallyStage.adjustChase(prior,x,y,dt,mode):adjustInteriorCamera(view,prior,x,y,dt,mode);
  cameraTune(view,next);
  if(now-cameraSaveAt>400||next.yaw===prior.yaw&&next.pitch===prior.pitch&&next.distance===prior.distance&&next.offset===prior.offset)saveCameraTuning();
 }
}

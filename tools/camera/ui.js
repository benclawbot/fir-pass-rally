/* Optional mouse/touch controls. These ranges use exactly the same settings
 * as R3/right stick. They never bind a drive key or capture the road canvas. */
let cameraPanelOpen=false;
const cameraFields=["yaw","pitch","distance","offset"];
function cameraPanelAllowed(){
 const scope=padMenuScope(),view=currentCameraView();
 return cameraSupported(view)&&(!scope||scope==="preview"||scope==="replay");
}
function closeCameraPanel(focus=false){
 if(!cameraPanelOpen)return;
 cameraPanelOpen=false;V("camera-tune-panel").hidden=true;
 V("camera-adjust").setAttribute("aria-expanded","false");V("replay-adjust").setAttribute("aria-expanded","false");
 if(focus)(rallyReplay?V("replay-adjust"):V("camera-adjust"))?.focus();
}
function cameraValueLabel(view,key,v){
 if(key==="yaw"||key==="pitch")return Math.round(v*180/Math.PI)+"°";
 if(key==="offset")return Math.abs(v)<.005?"Center":Math.round(Math.abs(v)*100)+" cm "+(v<0?"left":"right");
 if(view==="chase")return Math.round(v*100)+"%";
 const cm=Math.round(Math.abs(v-1)*(interiorCameraLimits[view]?.dScale||.50)*100);
 return cm===0?"Default":cm+" cm "+(v>1?"back":"forward");
}
function syncCameraPanel(){
 const view=currentCameraView(),ok=cameraPanelAllowed(),replayButton=V("replay-adjust");
 replayButton.hidden=!!rallyReplay&&!cameraSupported(view);
 if(!cameraPanelOpen)return;
 if(!ok){closeCameraPanel();return}
 const values=cameraTunings[view],lo=cameraNormalize(view,{yaw:-1e6,pitch:-1e6,distance:-1e6,offset:-1e6}),hi=cameraNormalize(view,{yaw:1e6,pitch:1e6,distance:1e6,offset:1e6});
 V("camera-tune-title").textContent=view==="chase"?"Chase camera":view==="driver"?"Driver camera":"Behind-driver camera";
 for(const key of cameraFields){
  const el=V("camera-tune-"+key),str=String(values[key]);
  if(el.min!==String(lo[key]))el.min=String(lo[key]);if(el.max!==String(hi[key]))el.max=String(hi[key]);
  if(el.value!==str)el.value=str;
  const label=cameraValueLabel(view,key,values[key]);V("camera-tune-"+key+"-value").textContent=label;el.setAttribute("aria-valuetext",label);
 }
}
function toggleCameraPanel(){
 if(cameraPanelOpen){closeCameraPanel(true);return}
 if(!cameraPanelAllowed())return;
 cameraPanelOpen=true;V("camera-tune-panel").hidden=false;
 const button=rallyReplay?V("replay-adjust"):V("camera-adjust");button.setAttribute("aria-expanded","true");
 syncCameraPanel();V("camera-tune-yaw").focus();
}
function cameraPanelKey(event){
 if(!cameraPanelOpen)return false;
 if(event.code==="Escape"){event.preventDefault();closeCameraPanel(true);return true}
 // Native range/button keyboard handling instead of mapping arrow keys or
 // space to steer, throttle, handbrake or replay shortcuts.
 if(event.target?.id?.startsWith("camera-tune-"))return true;
 return false;
}
function installCameraPanel(){
 V("camera-adjust").onclick=toggleCameraPanel;V("replay-adjust").onclick=toggleCameraPanel;
 V("camera-tune-close").onclick=()=>closeCameraPanel(true);
 V("camera-tune-reset").onclick=()=>{resetCameraTune();syncCameraPanel()};
 for(const key of cameraFields)V("camera-tune-"+key).oninput=e=>{
  const view=currentCameraView();if(!cameraPanelOpen||!cameraPanelAllowed())return;
  cameraTune(view,{...cameraTunings[view],[key]:Number(e.target.value)},true);syncCameraPanel();
 };
}

/* Finish replay controls. The completed player car T is preserved throughout;
 * only the separate timeline state is sent to the renderer/audio system. */
let rallyTape=null,rallyReplay=null;
const replayViewNames={cinematic:"Cinematic",chase:"Chase",driver:"Cockpit",behind:"Behind driver",roof:"Roof camera"};
function replayAudioBaseline(state){
 // Reset occurrence counters before seeking, so a forward scrub does not
 // fire every skipped landing/impact or a false change of gear.
 ee.count=state.hits||0;ee.landingCount=state.landingCount||0;ee.landingImpact=0;ee.update(state,true);
}
function replaySync(){
 if(!rallyReplay)return;
 const session=rallyReplay,state=session.state,ended=session.time>=session.tape.duration;
 const text=(id,value)=>{const el=V(id);if(el.textContent!==value)el.textContent=value;};
 const attr=(el,key,value)=>{if(el.getAttribute(key)!==value)el.setAttribute(key,value);};
 const range=V("replay-timeline");if(range.max!==String(session.tape.duration))range.max=String(session.tape.duration);
 range.value=String(session.time);attr(range,"aria-valuetext",Di(session.time)+" of "+Di(session.tape.duration));
 text("replay-elapsed",Di(session.time));text("replay-total",Di(session.tape.duration));
 text("replay-speed",Math.round(Math.hypot(state.vel,state.side)*3.6)+" km/h");
 text("replay-gear",state.gear<0?"R":"G"+state.gear);text("replay-clock",Di(state.clock));
 text("replay-play",ended?"Play again":session.playing?"Pause":"Play");
 attr(V("replay-play"),"aria-label",ended?"Play replay again":session.playing?"Pause replay":"Play replay");
 text("replay-sound",ee.muted?"Sound off":"Sound on");attr(V("replay-sound"),"aria-pressed",String(!ee.muted));
 for(const view of rallyReplayViews)attr(V("replay-view-"+view),"aria-pressed",String(session.view===view));
 text("replay-status",ended?"Replay complete":session.playing?"Playing":"Paused");syncCameraPanel();
}
function replayStart(){
 if(!T.done||!rallyTape?.playable)return;
 rallyReplay=new RallyReplaySession(rallyTape);fe.clear();clearPadFocus();stopRoad();
 V("replay-stage").textContent=T.c.stage?.name||"Fir Pass";
 V("replay-result").textContent="Stage result "+Di(T.clock)+" · "+T.hits+" barrier contacts";
 Tt=performance.now();replaySync();Ce();replayAudioBaseline(rallyReplay.state);rallyReplay.audioReset=false;
 ee.update(rallyReplay.state,false);ee.wake();V("replay-play").focus();Xt=true;
}
function replayExit(focus=true){
 if(!rallyReplay)return;
 rallyReplay=null;fe.clear();clearPadFocus();stopRoad();Tt=performance.now();
 replayAudioBaseline(T);Ce();if(focus)V("replay").focus();Xt=true;
}
function replayPause(paused=true){
 if(!rallyReplay)return;
 if(!paused&&rallyReplay.time>=rallyReplay.tape.duration)rallyReplay.seek(0);
 rallyReplay.playing=!paused;Tt=performance.now();fe.clear();
 if(rallyReplay.audioReset){replayAudioBaseline(rallyReplay.state);rallyReplay.audioReset=false;}
 ee.update(rallyReplay.state,paused);if(!paused)ee.wake();replaySync();Xt=true;
}
function replaySeek(time,pause=false){
 if(!rallyReplay)return;
 if(pause)rallyReplay.playing=false;
 rallyReplay.seek(time);Tt=performance.now();replayAudioBaseline(rallyReplay.state);rallyReplay.audioReset=false;
 ee.update(rallyReplay.state,!rallyReplay.playing);if(rallyReplay.playing)ee.wake();replaySync();Xt=true;
}
function replayView(view){if(rallyReplay){rallyReplay.setView(view);replaySync();Xt=true;}}
function replayCycle(){if(rallyReplay)replayView(rallyReplayViews[(rallyReplayViews.indexOf(rallyReplay.view)+1)%rallyReplayViews.length]);}
function replaySound(){if(rallyReplay){ee.toggle(rallyReplay.playing);replaySync();}}
function replayKey(event){
 if(!rallyReplay)return false;
 // Native range keyboard semantics and focused button activation stay intact.
 if(event.altKey||event.ctrlKey||event.metaKey)return true;
 const tag=event.target?.tagName;
 if(event.code==="Tab"||event.code==="Enter"&&tag==="BUTTON"||event.code==="Space"&&tag==="BUTTON"||
   tag==="INPUT"&&["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","PageUp","PageDown"].includes(event.code))return true;
 let handled=true;
 switch(event.code){
  case "Escape":replayExit();break;
  case "Space":case "Enter":case "KeyP":if(!event.repeat)replayPause(rallyReplay.playing);break;
  case "ArrowLeft":replaySeek(rallyReplay.time-5);break;
  case "ArrowRight":replaySeek(rallyReplay.time+5);break;
  case "Home":replaySeek(0);break;
  case "End":replaySeek(rallyReplay.tape.duration);break;
  case "KeyR":if(!event.repeat){replaySeek(0);replayPause(false)}break;
  case "KeyC":if(!event.repeat)replayCycle();break;
  case "KeyM":if(!event.repeat)replaySound();break;
  case "KeyF":if(!event.repeat)rallyFullscreen(true);break;
  default:handled=false;
 }
 if(handled){event.preventDefault();clearPadFocus();}
 // Even unassigned keys never reach the live vehicle while watching.
 return true;
}
function installReplayUI(){
 V("replay").onclick=replayStart;
 V("replay-exit").onclick=()=>replayExit();
 V("replay-play").onclick=()=>replayPause(rallyReplay.playing);
 V("replay-restart").onclick=()=>{replaySeek(0);replayPause(false)};
 V("replay-back5").onclick=()=>replaySeek(rallyReplay.time-5);
 V("replay-next5").onclick=()=>replaySeek(rallyReplay.time+5);
 V("replay-sound").onclick=replaySound;
 V("replay-timeline").oninput=e=>replaySeek(Number(e.target.value),true);
 for(const view of rallyReplayViews)V("replay-view-"+view).onclick=()=>replayView(view);
}

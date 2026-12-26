"""Follow-up changes to initial Auto controller and loading/diagnostics.
Run after install_adaptive_desktop.py, before release fingerprinting.
"""
from pathlib import Path
import sys
p=Path(sys.argv[1] if len(sys.argv)>1 else 'dist/rally.js')
s=p.read_text()
def one(a,b):
 global s
 if b in s:return
 if s.count(a)!=1:raise ValueError(a[:120])
 s=s.replace(a,b,1)
one("let {scale,slow,fast,severe,msaa,cooldown}=state;cooldown=Math.max(0,cooldown-1);\n  severe=sample>p.target*2.7?severe+1:0;","""let {scale,slow,fast,severe,msaa,cooldown}=state;cooldown=Math.max(0,cooldown-1);
  // Repeated missed refreshes can have a 16.67ms median (e.g. two good
  // frames followed by one 33ms frame forever). Count their persistence
  // separately without allowing a single isolated hitch to resize targets.
  let repeatMiss=p.boost&&rawHistory.length===9&&rawHistory.filter(v=>v>p.target*1.25).length>=3?(state.repeatMiss||0)+1:0;
  severe=sample>p.target*2.7?severe+1:0;""")
one("if((cooldown===0&&(severe>=3||(slow>=15&&rawHistory.length>=5)))||(severe>=3&&avg>p.target*3)){","if((cooldown===0&&(severe>=3||(slow>=15&&rawHistory.length>=5)||repeatMiss>=15))||(severe>=3&&avg>p.target*3)){")
one('cooldown=90;slow=fast=severe=0;','cooldown=90;slow=fast=severe=repeatMiss=0;')
one('return{scale,avg,slow,fast,severe,msaa,cooldown,rawHistory};','return{scale,avg,slow,fast,severe,msaa,cooldown,rawHistory,repeatMiss};')
one("const next=GraphicsSettings.step(resolution,ms,!globalThis.document?.hidden),changed=next.msaa!==resolution.msaa;if(changed&&!next.msaa)next.scale=Math.min(next.scale,Math.round(100*renderW/Math.max(1,ot))/100);resolution=next;if(On!==next.scale||changed){On=next.scale;$t()}","""const previous=resolution,oldScale=On,next=GraphicsSettings.step(resolution,ms,!globalThis.document?.hidden);
 if(this.failedBoost&&next.scale>oldScale)next.scale=oldScale;
 const changed=next.msaa!==resolution.msaa;if(changed&&!next.msaa)next.scale=Math.min(next.scale,Math.round(100*renderW/Math.max(1,ot))/100);
 resolution=next;if(On!==next.scale||changed){On=next.scale;try{$t()}catch(err){if(next.scale<=oldScale)throw err;this.failedBoost=true;resolution={...previous,fast:0,cooldown:600};On=oldScale;$t();console.warn('Adaptive upscale rolled back:',err?.message||err);}}""")
one("fmt(q.fps)+' FPS · '+fmt(q.frameMs)+' ms/frame','Simulation '","fmt(q.fps)+' FPS · '+fmt(q.frameMs)+' ms/frame','P95 '+fmt(q.p95Ms)+' ms | P99 '+fmt(q.p99Ms)+' ms · slow frames '+q.slowFrames,'Simulation '")
one("q.opticalFaces!=null?'Probe faces '+q.opticalFaces","q.streamPerf?'Streaming slices '+q.streamPerf.slices+' | max '+q.streamPerf.maxSliceMs.toFixed(1)+' ms | stale '+(q.streamPerf.stale||0):'',q.opticalFaces!=null?'Probe faces '+q.opticalFaces")
one('prewarmWorld:worldRender?async(f,progress)=>{await worldRender.prewarm(f,progress);await lakeRender.prewarm();}:null','prewarmWorld:worldRender?async(f,progress,lakes)=>{await worldRender.prewarm(f,progress);await lakeRender.prewarm(lakes);}:null')
one('await Et.prewarmWorld(bootFrame,(done,total)=>progress(32+60*done/Math.max(1,total),"Building terrain and roads · "+done+" / "+total+" tiles"));','await Et.prewarmWorld(bootFrame,(done,total)=>progress(32+55*done/Math.max(1,total),"Building terrain and roads · "+done+" / "+total+" tiles"),(done,total)=>progress(87+7*done/Math.max(1,total),"Loading baked lake geometry · "+done+" / "+total));')
p.write_text(s)

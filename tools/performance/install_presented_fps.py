"""Distinguish real presented frames from a deferred decoration frame."""
from pathlib import Path
import sys
p=Path(sys.argv[1] if len(sys.argv)>1 else 'dist/rally.js')
s=p.read_text()
def rep(a,b):
 global s
 if s.count(a)!=1:raise ValueError(a[:120])
 s=s.replace(a,b,1)
rep('function tick(now,active,renderer){','function tick(now,active,renderer,presented=true){')
rep('if(!active||document.hidden){hide();return;}\n  if(!Number.isFinite(now))return;','if(!active||document.hidden){hide();return;}\n  if(!presented||!Number.isFinite(now))return;')
rep('if(!worldRender.pcVisualReady())return;}','if(!worldRender.pcVisualReady())return false;}')
rep('zn(output);je=x;Bn++;}return{','zn(output);je=x;Bn++;return true;}return{')
rep('paint:perfV64?function(x){perfV64.begin();try{js(x)}finally{perfV64.end(this.stats)}}:js','paint:function(x){if(perfV64)perfV64.begin();try{const v=js(x);this.lastPresented=v!==false;return v;}finally{if(perfV64)perfV64.end(this.stats)}}')
rep('observe(ms){trafficRender?.observe(ms);if(perfFixedWorld)return;','observe(ms){trafficRender?.observe(ms);if(perfFixedWorld)return;if(this.lastPresented===false){resolution={...resolution,fast:0};return;}')
rep('Et.paint(frame);RallyFPSIndicator.tick(r,replay.playing,Et);','RallyFPSIndicator.tick(r,replay.playing,Et,Et.paint(frame)!==false);')
rep('Et.paint(n),RallyFPSIndicator.tick(r,!Se&&!T.done&&!T.demo&&!V("garage").open,Et),','RallyFPSIndicator.tick(r,!Se&&!T.done&&!T.demo&&!V("garage").open,Et,Et.paint(n)!==false),')
rep('streamPerf:s.world?.streamPerf,cpuRenderMs:', 'streamPerf:s.world?.streamPerf,decorHolds:s.world?.pcDecor?.drawHolds,cpuRenderMs:')
rep("q.streamPerf?'Streaming slices '+q.streamPerf.slices+' | max '+q.streamPerf.maxSliceMs.toFixed(1)+' ms | stale '+(q.streamPerf.stale||0):''","q.streamPerf?'Streaming slices '+q.streamPerf.slices+' | max '+q.streamPerf.maxSliceMs.toFixed(1)+' ms | stale '+(q.streamPerf.stale||0)+' | held '+(q.decorHolds||0):''")
p.write_text(s)

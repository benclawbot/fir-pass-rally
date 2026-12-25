/* Local-only lightweight frame counter. Counts actual drawn driving/replay
   frames against wall time. Menu/pause/background periods never enter sample.
   Does not query GL, allocate or update layout per frame. */
const RallyFPSIndicator=(()=>{
 const query=typeof location!=='undefined'?new URLSearchParams(location.search):null;
 const enabled=query?.get('perf')!=='0'&&query?.get('perf')!=='1';
 let box=null,start=NaN,count=0,last=NaN,wasActive=false;
 function hide(){if(wasActive){wasActive=false;start=NaN;count=0;last=NaN;if(box)box.hidden=true;}}
 function tick(now,active,renderer){
  if(!enabled||typeof document==='undefined')return;
  if(!active||document.hidden){hide();return;}
  if(!Number.isFinite(now))return;
  if(!wasActive||!Number.isFinite(start)||now<last){
   wasActive=true;start=last=now;count=0;
   if(!box&&document.body){
    box=document.createElement('div');box.id='rally-fps-indicator';
    box.setAttribute('aria-label','Live frames per second');
    box.style.cssText='position:fixed;z-index:20;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);margin:0;padding:5px 9px;background:#101619dc;border:1px solid #ffffff38;border-radius:5px;color:#f6ffbd;font:600 12px/1.25 ui-monospace,monospace;white-space:nowrap;pointer-events:none;text-shadow:0 1px 2px #000';
    document.body.appendChild(box);
   }
   if(box){box.hidden=false;box.textContent='FPS · measuring';}
   return;
  }
  if(now===last)return;
  last=now;count++;
  const elapsed=now-start;
  if(elapsed<1000)return;
  const fps=count*1000/elapsed,ms=elapsed/count;
  if(box){const q=renderer?.stats;box.textContent=fps.toFixed(1)+' FPS · '+ms.toFixed(1)+' ms';if(q?.renderWidth&&q?.renderHeight){box.textContent+='\n'+(q.graphics==='auto'?'AUTO / ':'')+(q.graphicsLevel||'').toUpperCase()+' · '+q.renderWidth+'×'+q.renderHeight;box.style.whiteSpace='pre-line';box.style.textAlign='center';}}
  start=now;count=0;
 }
 return{tick,hide};
})();

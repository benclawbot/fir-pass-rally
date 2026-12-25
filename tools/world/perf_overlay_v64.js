/* Explicit opt-in, local-only performance instrumentation. Nothing is sent
   to a server; sampling does not block the GPU and is disabled by default. */
const RallyPerfV64=(()=>{
 const enabled=typeof location!=='undefined'&&new URLSearchParams(location.search).get('perf')==='1';
 const state={frame:[],cpu:[],gpu:[],physics:[],last:0,renderer:'Unknown',profile:'',stats:null};
 const add=(key,v)=>{if(Number.isFinite(v)&&v>=0&&v<3000){const a=state[key];a.push(v);if(a.length>90)a.shift();}};
 const last=(k)=>state[k].length?state[k][state[k].length-1]:null;
 const median=(k)=>{const a=state[k].slice().sort((x,y)=>x-y);return a.length?a[Math.floor(a.length*.5)]:null;};
 const fmt=v=>v===null?'n/a':v.toFixed(1);
 function snapshot(){const f=median('frame'),s=state.stats||{};return {fps:f>0?1000/f:null,frameMs:f,cpuRenderMs:median('cpu'),gpuMs:median('gpu'),physicsMs:median('physics'),lastFrameMs:last('frame'),renderer:state.renderer,profile:state.profile,renderWidth:s.renderWidth,width:s.width,renderHeight:s.renderHeight,height:s.height,msaa:s.msaa,hdr:s.hdr,worldTiles:s.world?.tiles,worldPending:s.world?.pending,worldDraws:s.world?.draws,opticalFaces:s.optical?.faces,opticalFullResets:s.optical?.full,lakeCaptures:s.lakes?.passes};}
 let box;
 function show(){if(!enabled||typeof document==='undefined'||!document.body)return;const now=performance.now();if(now-state.last<500)return;state.last=now;const q=snapshot();if(!box){box=document.createElement('pre');box.id='rally-perf-v64';box.setAttribute('role','status');box.style.cssText='position:fixed;z-index:9999;top:10px;left:10px;max-width:calc(100vw - 20px);margin:0;padding:8px 12px;white-space:pre-wrap;color:#f6ffbd;background:#111d;font:12px/1.45 monospace;pointer-events:none;border:1px solid #b6c46b;border-radius:5px';document.body.appendChild(box);}
 box.textContent=['RALLY WORLD  /  PERFORMANCE',fmt(q.fps)+' FPS · '+fmt(q.frameMs)+' ms/frame','Simulation '+fmt(q.physicsMs)+' ms | render CPU '+fmt(q.cpuRenderMs)+' ms','GPU '+fmt(q.gpuMs)+' ms (async timer)','Render '+q.renderWidth+'×'+q.renderHeight+' / output '+q.width+'×'+q.height+' · '+(q.hdr?'HDR':'SDR')+' · MSAA '+(q.msaa||0),q.renderer+(q.profile?' · '+q.profile:''),q.worldTiles!=null?'World tiles '+q.worldTiles+' / pending '+q.worldPending+' · terrain draws '+q.worldDraws:'',q.opticalFaces!=null?'Probe faces '+q.opticalFaces+' · full resets '+q.opticalFullResets+' · lake '+q.lakeCaptures:''].filter(Boolean).join('\n');}
 function make(gl,debug,profile){if(!enabled)return null;try{state.renderer=debug?String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)):String(gl.getParameter(gl.RENDERER));}catch{}state.profile=profile;
 const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2'),pending=[];let index=0,active=null,cpu=0;
 function poll(){if(!ext)return;if(gl.getParameter(ext.GPU_DISJOINT_EXT)){for(const q of pending)gl.deleteQuery(q);pending.length=0;state.gpu.length=0;return;}while(pending.length&&gl.getQueryParameter(pending[0],gl.QUERY_RESULT_AVAILABLE)){const q=pending.shift(),ns=gl.getQueryParameter(q,gl.QUERY_RESULT);gl.deleteQuery(q);add('gpu',ns/1e6);}}
 return{begin(){poll();cpu=performance.now();if(ext&&pending.length<6&&index++%3===0){active=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,active);}},end(stats){if(active){gl.endQuery(ext.TIME_ELAPSED_EXT);pending.push(active);active=null;}add('cpu',performance.now()-cpu);state.stats=stats;show();}};
 }
 if(enabled)globalThis.rallyPerformanceReport=snapshot;
 return{enabled,make,frame(ms){if(enabled)add('frame',ms);},physics(ms){if(enabled)add('physics',ms);}};
})();

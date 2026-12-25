/* Desktop measurement-driven prepass. No synchronous GL timing or forced
   waits. Absent timer support (or on touch): keep the original renderer. */
function createWorldRoadDepthPolicyV64(gl,desktop,search='',now=()=>performance.now()){
 if(!desktop)return null;
 const params=new URLSearchParams(search),mode=params.get('roadDepth');if(mode==='off')return null;if(mode==='on')return {begin:()=>({enabled:true}),end(){},get enabled(){return true;},get status(){return 'forced-on';}};
 // The opt-in full-frame perf HUD owns the sole TIME_ELAPSED_EXT query.
 // No nested timer, even during a previously settled prepass experiment.
 if(params.get('perf')==='1')return null;
 const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');if(!ext)return null;
 const median=a=>{a=a.slice().sort((a,b)=>a-b);return (a[(a.length-1)>>1]+a[a.length>>1])*.5;};
 let pending=[],history=[[],[]],seq=0,settled=0,decided=false,chosen=false,stopped=false;
 function reset(){for(const p of pending)gl.deleteQuery(p.q);pending=[];history=[[],[]];seq=0;settled=0;decided=false;}
 function disable(){reset();chosen=false;stopped=true;}
 function read(){
  if(gl.getParameter(ext.GPU_DISJOINT_EXT)){disable();return;}
  const next=[];for(const p of pending){if(!gl.getQueryParameter(p.q,gl.QUERY_RESULT_AVAILABLE)){next.push(p);continue;}const gpu=gl.getQueryParameter(p.q,gl.QUERY_RESULT)/1e6;gl.deleteQuery(p.q);if(Number.isFinite(gpu)&&gpu>0)history[p.on?1:0].push({gpu,cpu:p.cpu});}pending=next;
  if(!decided&&history.every(a=>a.length>=8)){
   const g0=median(history[0].map(x=>x.gpu)),g1=median(history[1].map(x=>x.gpu)),cpu0=median(history[0].map(x=>x.cpu)),cpu1=median(history[1].map(x=>x.cpu)),gain=g0-g1;
   // Require material GPU gain AND limit CPU submission overhead. This
   // prevents passing a purely GPU win through to CPU-limited machines.
   chosen=gain>=.30&&g1<=g0*.92&&cpu1-cpu0<=Math.min(.60,gain*.35);
   for(const p of pending)gl.deleteQuery(p.q);pending=[];decided=true;settled=0;
  }
 }
 return {
  begin(){if(stopped)return {enabled:false};try{if(decided&&settled++<240)return {enabled:chosen};if(decided)reset();read();if(stopped)return {enabled:false};if(decided)return {enabled:chosen};if(pending.length>=6)return {enabled:chosen};const on=!!(seq++&1),q=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,q);return {enabled:on,q,cpuStart:now()};}catch(_){disable();return {enabled:false};}},
  end(p){if(!p?.q)return;try{const cpu=now()-p.cpuStart;gl.endQuery(ext.TIME_ELAPSED_EXT);pending.push({q:p.q,on:p.enabled,cpu});}catch(_){gl.deleteQuery(p.q);disable();}},
  get enabled(){return chosen;},get status(){return stopped?'unsupported-after-disjoint':decided?(chosen?'enabled':'disabled'):'measuring';}
 };
}
if(typeof module!=='undefined')module.exports=createWorldRoadDepthPolicyV64;

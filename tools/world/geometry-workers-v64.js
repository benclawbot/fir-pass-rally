/* WORLD_GEOMETRY_WORKERS_V64: ordered, bounded producer of exact CPU mesh data.
   Never owns GL resources and never exposes the world before the original
   resident tile queue is complete. Stale worker or any error = sync fallback. */
(function(root){
'use strict';
const fingerprint='__GEOMETRY_FINGERPRINT_V64__';
function start(req,{seed=61,small=false,workerURL}={}){
 if(!Array.isArray(req)||!req.length||typeof root.Worker!=='function'||typeof root.URL!=='function')return null;
 const hw=Math.max(1,root.navigator?.hardwareConcurrency||2),mem=root.navigator?.deviceMemory;
 // Low-memory phones and two-core machines retain the exact progressive sync path.
 const count=small?(hw>=4&&mem>=4?1:0):(hw>=4?Math.min(3,Math.max(2,hw-2)):0);
 if(!count)return null;
 const tasks=req.map((q,id)=>({id,ix:q[1],iz:q[2],detail:q[3]})),byKey=new Map(tasks.map(t=>[t.ix+':'+t.iz+':'+t.detail,t.id]));
 const pool=[],result=new Map(),waiting=new Map(),limit=Math.max(2,count*2+1);
 let next=0,consumed=0,failed=false,closed=false;
 const key=(a,b,d)=>a+':'+b+':'+d;
 function stop(fail=false){if(closed)return;closed=true;failed=failed||fail;for(const state of pool){clearTimeout(state.timer);try{state.worker.terminate()}catch(_){}}for(const resolve of waiting.values())resolve(null);waiting.clear();result.clear();}
 function arm(state){clearTimeout(state.timer);state.timer=setTimeout(()=>stop(true),20000);}
 function pump(){if(closed)return;for(const state of pool){if(state.ready&&!state.busy&&next<tasks.length&&next-consumed<limit){let t=tasks[next++];state.busy=true;state.id=t.id;arm(state);try{state.worker.postMessage({type:'tile',...t});}catch(_){stop(true);return;}}}}
 function received(state,msg){if(closed)return;
  if(msg?.type==='ready'){if(msg.fingerprint!==fingerprint){stop(true);return;}clearTimeout(state.timer);state.ready=true;pump();return;}
  if(msg?.type!=='result'||!state.busy||msg.id!==state.id||!(msg.terrain instanceof Float64Array)||!(msg.road instanceof Float64Array)||!(msg.transition instanceof Float64Array)){stop(true);return;}
  clearTimeout(state.timer);state.busy=false;const t=tasks[msg.id],N=256/t.detail+1;
  if(msg.gridN!==N||msg.terrain.length!==N*N*13||msg.road.length%52!==0||msg.transition.length!==msg.road.length/13*7){stop(true);return;}
  msg.terrain.gridN=msg.gridN;msg.road.transition=msg.transition;
  const value={terrain:msg.terrain,road:msg.road};const resolve=waiting.get(msg.id);
  if(resolve){waiting.delete(msg.id);consumed++;resolve(value);}else result.set(msg.id,value);pump();
 }
 try{const base=root.document?.baseURI||root.location?.href;if(!base&&!workerURL)return null;const url=workerURL||new root.URL('world-geometry-worker-v64.js',base);
  for(let i=0;i<count;i++){const worker=new root.Worker(url),state={worker,ready:false,busy:false,timer:null};pool.push(state);worker.onmessage=e=>received(state,e.data);worker.onerror=()=>stop(true);worker.onmessageerror=()=>stop(true);arm(state);worker.postMessage({type:'init',seed});}
 }catch(_){stop(true);return null;}
 return {count,get(ix,iz,detail){if(closed||failed)return Promise.resolve(null);const id=byKey.get(key(ix,iz,detail));if(id===undefined||id<consumed)return Promise.resolve(null);
  if(result.has(id)){const value=result.get(id);result.delete(id);consumed++;pump();return Promise.resolve(value);}
  return new Promise(resolve=>{if(waiting.has(id)){resolve(null);return;}waiting.set(id,resolve);pump();});
 },close:()=>stop(false),get failed(){return failed;},get queued(){return next-consumed;}};
}
root.WorldGeometryWorkersV64={start,fingerprint};
})(globalThis);
/* END_WORLD_GEOMETRY_WORKERS_V64 */

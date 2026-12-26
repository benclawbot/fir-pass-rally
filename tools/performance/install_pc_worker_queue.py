from pathlib import Path
import sys
p=Path(sys.argv[1] if len(sys.argv)>1 else 'dist/rally.js')
s=p.read_text()
def rep(a,b):
 global s
 if s.count(a)!=1:raise ValueError(a[:140])
 s=s.replace(a,b,1)
rep('for(const state of pool.splice(1)){','for(const state of pool.splice(Math.min(2,count))){')
rep('if(closed||failed||next!==consumed)return Promise.resolve(null);\n  tasks.length=1;tasks[0]={ix,iz,detail,id:0,opts};next=consumed=0;\n  return new Promise(resolve=>{waiting.set(0,resolve);pump();});','if(closed||failed)return Promise.resolve(null);\n  if(next===consumed){tasks.length=0;next=consumed=0;}\n  const id=tasks.length;tasks.push({ix,iz,detail,id,opts});\n  return new Promise(resolve=>{waiting.set(id,resolve);pump();});')
rep('let pending=[],bootTileTotalV64=0,tileWorker=null,inFlight=null,activeLoad=null,evictQueue=[];','let pending=[],bootTileTotalV64=0,tileWorker=null,workerJobs=[],activeLoad=null,evictQueue=[];')
rep('const full=dist<(old?.full?1750:1450),fine=dist<(old?.fine?820:630),flora=dist<(old?.flora?(small?1990:2400):(small?1775:2180));','const full=generated?.opts?.full??(dist<(old?.full?1750:1450)),fine=generated?.opts?.fine??(dist<(old?.fine?820:630)),flora=generated?.opts?.flora??(dist<(old?.flora?(small?1990:2400):(small?1775:2180)));')
start=s.index('  if(!activeLoad){\n   if(inFlight){');end=s.index('  if(activeLoad){',start)
s=s[:start]+'''  // Keep two background jobs in flight after boot; out-of-order completion
  // is fine. Both target the same deterministic tile data. Prioritize
  // the near queue and do not regenerate jobs already being processed.
  const same=(q,j)=>q[1]===j.a&&q[2]===j.b&&q[3]===j.detail;
  if(tileWorker&&!tileWorker.failed){
   while(workerJobs.length<2&&pending.length){
    const idx=pending.findIndex(q=>!workerJobs.some(j=>same(q,j))&&(!activeLoad||!same(q,activeLoad)));
    if(idx<0)break;
    const [,a,b,detail]=pending.splice(idx,1)[0],old=tiles.get(tileKey(a,b)),distance=Math.hypot((a+.5)*TILE-cx,(b+.5)*TILE-cz);
    const opts={small,full:distance<(old?.full?1750:1450),fine:distance<(old?.fine?820:630),flora:distance<(old?.flora?(small?1990:2400):(small?1775:2180)),needTerrain:!old||old.step!==detail,needRoad:!old};
    const job={a,b,detail,ready:false};workerJobs.push(job);tileWorker.generate(a,b,detail,opts).then(result=>{job.geometry=result;job.ready=true;});
   }
  }
  if(!activeLoad){
   const j=workerJobs.findIndex(j=>j.ready);
   if(j>=0){const job=workerJobs.splice(j,1)[0];activeLoad={...job,work:loadSteps(job.a,job.b,job.detail,job.geometry)};}
   else if(!workerJobs.length&&pending.length&&(!tileWorker||tileWorker.failed)){
    const [,a,b,detail]=pending.shift();activeLoad={a,b,detail,work:loadSteps(a,b,detail)};
   }
  }
'''+s[end:]
rep("key!==tileKey(inFlight?.a,inFlight?.b)","!workerJobs.some(j=>key===tileKey(j.a,j.b))")
rep("pending.length+(activeLoad?1:0)+(inFlight?1:0)","pending.length+(activeLoad?1:0)+workerJobs.length")
p.write_text(s)

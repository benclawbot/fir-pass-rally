from pathlib import Path
import sys
p=Path(sys.argv[1] if len(sys.argv)>1 else 'dist/rally.js')
s=p.read_text()
def rep(a,b):
 global s
 if s.count(a)!=1:raise ValueError(f'{s.count(a)} {a[:140]}')
 s=s.replace(a,b,1)
rep('const tile=old?{...old}:{ix,iz,stamp:tick,step:detail,flora};\n  const compatible=', 'const tile=old?{...old}:{ix,iz,stamp:tick,step:detail,flora};let committed=false;\n  try{\n  const compatible=')
rep("tile.stamp=tick;tiles.set(key,tile);\n  if(old)for(const k of ['terrain','road','objects'])if(old[k]!==tile[k])drop(old[k]);\n  return tile;","tile.stamp=tick;tiles.set(key,tile);committed=true;\n  if(old)for(const k of ['terrain','road','objects'])if(old[k]!==tile[k])drop(old[k]);\n  return tile;\n  }finally{if(!committed)for(const k of ['terrain','road','objects'])if(tile[k]&&tile[k]!==old?.[k])drop(tile[k]);}")
rep("const {verts,indices,vertices,n,bounds}=pack,vao=gl.createVertexArray(),vbo=gl.createBuffer(),ibo=gl.createBuffer();\n gl.bindVertexArray(vao);","const {verts,indices,vertices,n,bounds}=pack,vao=gl.createVertexArray(),vbo=gl.createBuffer(),ibo=gl.createBuffer();let complete=false;\n try{gl.bindVertexArray(vao);")
rep("return {vao,vbo,ibo,vertices,count:indices.length,indexType:vertices<65537?5123:5125,bytes:verts.byteLength+indices.byteLength,quads:n,bounds};\n}\nfunction makeMesh", "complete=true;return {vao,vbo,ibo,vertices,count:indices.length,indexType:vertices<65537?5123:5125,bytes:verts.byteLength+indices.byteLength,quads:n,bounds};\n }finally{if(!complete){gl.deleteBuffer(vbo);gl.deleteBuffer(ibo);gl.deleteVertexArray(vao);}}\n}\nfunction makeMesh")
start=s.index('  const same=(q,j)=>q[1]===j.a');end=s.index('  if(activeLoad){\n   // Never start',start)
s=s[:start]+'''  const same=(q,j)=>q[1]===j.a&&q[2]===j.b;
  function desired(a,b){
   const old=tiles.get(tileKey(a,b)),distance=Math.hypot((a+.5)*TILE-cx,(b+.5)*TILE-cz);
   if(distance>baseResident+370)return null;
   return {a,b,distance,detail:distance<nearRadius?STEP:COARSE,opts:{small,full:distance<(old?.full?1750:1450),fine:distance<(old?.fine?820:630),flora:distance<(old?.flora?(small?1990:2400):(small?1775:2180)),needTerrain:!old||old.step!==(distance<nearRadius?STEP:COARSE),needRoad:!old},old};
  }
  function needed(d){return d&&(!d.old||d.old.step!==d.detail||d.old.full!==d.opts.full||d.old.fine!==d.opts.fine||d.old.flora!==d.opts.flora);}
  function valid(j){const d=desired(j.a,j.b);return needed(d)&&j.detail===d.detail&&['full','fine','flora','needTerrain','needRoad'].every(k=>j.opts[k]===d.opts[k]);}
  function requeue(j){const d=desired(j.a,j.b);pending=pending.filter(q=>!same(q,j));if(needed(d)){pending.push([d.distance,j.a,j.b,d.detail]);pending.sort((a,b)=>a[0]-b[0]);}}
  // A driver may turn back across a promotion boundary before a worker
  // finishes. Never publish stale coarse detail or old feature flags.
  if(activeLoad&&!valid(activeLoad)){const j=activeLoad;activeLoad=null;j.work.return();requeue(j);streamPerf.stale=(streamPerf.stale||0)+1;}
  for(let i=workerJobs.length-1;i>=0;i--)if(workerJobs[i].ready&&!valid(workerJobs[i])){const j=workerJobs.splice(i,1)[0];requeue(j);streamPerf.stale=(streamPerf.stale||0)+1;}
  if(tileWorker&&!tileWorker.failed){
   while(workerJobs.length<2&&pending.length){
    const idx=pending.findIndex(q=>!workerJobs.some(j=>same(q,j))&&(!activeLoad||!same(q,activeLoad)));
    if(idx<0)break;
    const [,a,b]=pending.splice(idx,1)[0],d=desired(a,b);if(!needed(d))continue;
    const job={a,b,detail:d.detail,opts:d.opts,ready:false};workerJobs.push(job);tileWorker.generate(a,b,d.detail,d.opts).then(result=>{job.geometry=result;job.ready=true;});
   }
  }
  if(!activeLoad){
   const j=workerJobs.findIndex(j=>j.ready);
   if(j>=0){const job=workerJobs.splice(j,1)[0];activeLoad={...job,work:loadSteps(job.a,job.b,job.detail,job.geometry)};}
   else if(!workerJobs.length&&pending.length&&(!tileWorker||tileWorker.failed)){
    const [,a,b]=pending.shift(),d=desired(a,b);if(needed(d))activeLoad={a,b,detail:d.detail,opts:d.opts,work:loadSteps(a,b,d.detail)};
   }
  }
'''+s[end:]
rep('if(next.done){const {a,b,detail}=activeLoad;activeLoad=null;pending=pending.filter(q=>q[1]!==a||q[2]!==b||q[3]!==detail);committed=true;streamPerf.commits++;break;}','if(next.done){const j=activeLoad;activeLoad=null;requeue(j);committed=true;streamPerf.commits++;break;}')
p.write_text(s)

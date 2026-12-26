from pathlib import Path
import sys
p=Path(sys.argv[1] if len(sys.argv)>1 else 'dist/rally.js')
s=p.read_text()
def rep(a,b):
 global s
 if s.count(a)!=1: raise ValueError(f'anchor count {s.count(a)}: {a[:120]}')
 s=s.replace(a,b,1)
# The original load() is kept as a synchronous wrapper at boot. During driving
# its exact work is a cooperative generator with atomic tile replacement.
start=s.index(' function load(ix,iz,detail,generated=null){');end=s.index(' function prepare(f,bootSlice=',start)
s=s[:start]+''' // PC_STREAM_V75: keep all resident resources and collision data until the
 // replacement is complete. Split CPU generation, packing, GL uploads and
 // disposal across frames. The boot path drains the identical generator.
 const streamClock=()=>typeof performance!=='undefined'?performance.now():Date.now();
 let pending=[],bootTileTotalV64=0,tileWorker=null,inFlight=null,activeLoad=null,evictQueue=[];
 const streamPerf=stats.streamPerf={slices:0,commits:0,steps:0,maxSliceMs:0,maxStepMs:0,stage:'idle',deferredEvictions:0};
 function* loadSteps(ix,iz,detail,generated=null){
  const key=tileKey(ix,iz),dist=Math.hypot((ix+.5)*TILE-cx,(iz+.5)*TILE-cz),old=tiles.get(key);
  const full=dist<(old?.full?1750:1450),fine=dist<(old?.fine?820:630),flora=dist<(old?.flora?(small?1990:2400):(small?1775:2180));
  const tile=old?{...old}:{ix,iz,stamp:tick,step:detail,flora};
  if(!old||old.step!==detail){
   const base=generated?.terrain??makeTerrain(world,ix,iz,detail,true);yield 'terrain source';
   tile.terrain=gridTile(ix,iz,detail,base);tile.step=detail;yield 'terrain upload';
  }
  if(!old){
   const road=generated?.road??makeRoad(world,ix,iz);yield 'road source';
   tile.road=roadMeshV69(gl,road);yield 'road upload';
  }
  if(!old||old.flora!==flora){
   tile.features=features(world,ix,iz,assets,{far:!flora});tile.flora=flora;tile.full=undefined;yield 'feature placement';
  }
  if(tile.full!==full||tile.fine!==fine){
   const o=[];
   for(const el of tile.features)if(el.asset){
    if((el.kind==='house'?full:fine))flattenAsset(o,assets[el.asset],el);
    else if(full&&el.geology&&globalThis.WorldGeologyV65){for(const v of globalThis.WorldGeologyV65.proxy(assets[el.asset],el))o.push(v);}
    else if(el.kind==='house'||el.asset==='desert_sandstone_tower')proxyAsset(o,assets[el.asset],el);
    yield 'prop batch';
   }
   if(fine&&globalThis.WorldShoreAssets){for(const o0 of globalThis.WorldShoreAssets.features(world,ix,iz,{small,assets,contactHeight:(w,x,z)=>driveHeight(w,x,z)}))if(assets[o0.key])flattenAsset(o,assets[o0.key],o0);yield 'shore props';}
   if(fine&&globalThis.WorldVerge){for(const v of globalThis.WorldVerge.geometry(world,ix,iz,(w,x,z)=>driveHeight(w,x,z),{small,stageUnderstory:!!globalThis.WorldUnderstory}))o.push(v);yield 'road verge';}
   if(full&&globalThis.WorldRoadside){for(const v of globalThis.WorldRoadside.geometry(world,ix,iz,(w,x,z)=>driveHeight(w,x,z),{small}))o.push(v);yield 'roadside';}
   if(fine&&globalThis.WorldProps){for(const v of globalThis.WorldProps.accessGeometry(world,ix,iz,houses(world).houses,(w,x,z)=>driveHeight(w,x,z)))o.push(v);yield 'access roads';}
   if(full){Greenvale.geometry(world,ix,iz,o,quad,driveHeight);yield 'event objects';}
   tile.objects=makeMesh(gl,o);tile.full=full;tile.fine=fine;yield 'object upload';
  }
  tile.stamp=tick;tiles.set(key,tile);
  if(old)for(const k of ['terrain','road','objects'])if(old[k]!==tile[k])drop(old[k]);
  return tile;
 }
 function load(ix,iz,detail,generated=null){const work=loadSteps(ix,iz,detail,generated);let r;do{r=work.next();}while(!r.done);return r.value;}
 function streamTile(){
  const started=streamClock();let work=false,committed=false,steps=0;
  // One outstanding worker request is pinned to its tile through a queue
  // refresh. Do not repeatedly throw away a completed near-visible job.
  if(!activeLoad){
   if(inFlight){
    if(!inFlight.ready)return false;
    const job=inFlight;inFlight=null;
    activeLoad={...job,work:loadSteps(job.a,job.b,job.detail,job.geometry)};
   }else if(pending.length){
    const [distance,a,b,detail]=pending.shift(),old=tiles.get(tileKey(a,b));
    if(tileWorker&&!tileWorker.failed&&(!old||old.step!==detail)){
     const job=inFlight={a,b,detail,ready:false};tileWorker.generate(a,b,detail).then(result=>{job.geometry=result;job.ready=true;});return false;
    }
    activeLoad={a,b,detail,work:loadSteps(a,b,detail)};
   }
  }
  if(activeLoad){
   // Never start two heavy GL/geometry jobs in one frame. Tiny prop steps may
   // share the same slice while headroom remains. A single costly primitive
   // cannot legally be preempted; record it rather than claiming a hard bound.
   do{const before=streamClock(),next=activeLoad.work.next(),cost=streamClock()-before;steps++;work=true;
    streamPerf.maxStepMs=Math.max(streamPerf.maxStepMs,cost);streamPerf.stage=next.done?'commit':next.value;
    if(next.done){const {a,b,detail}=activeLoad;activeLoad=null;pending=pending.filter(q=>q[1]!==a||q[2]!==b||q[3]!==detail);committed=true;streamPerf.commits++;break;}
   }while(steps<12&&streamClock()-started<1.6);
  }
  // Spread GPU buffer destruction as well; never delete a tile whose
  // replacement is in flight or which has become relevant again.
  if(evictQueue.length&&(!work||streamClock()-started<.4)){
   const key=evictQueue.shift(),old=tiles.get(key);
   if(old&&old.stamp<tick&&Math.hypot((old.ix+.5)*TILE-cx,(old.iz+.5)*TILE-cz)>baseResident+370+TILE&&key!==tileKey(activeLoad?.a,activeLoad?.b)&&key!==tileKey(inFlight?.a,inFlight?.b)){
    drop(old.terrain);drop(old.road);drop(old.objects);tiles.delete(key);committed=true;work=true;
   }
  }
  stats.streamWork=work;stats.streamChanged=committed;streamPerf.deferredEvictions=evictQueue.length;
  if(work){streamPerf.slices++;streamPerf.steps+=steps;streamPerf.lastSliceMs=streamClock()-started;streamPerf.maxSliceMs=Math.max(streamPerf.maxSliceMs,streamPerf.lastSliceMs);}
  return work;
 }
''' +s[end:]
rep('for(const [key,t] of tiles)if(t.stamp<tick&&Math.hypot((t.ix+.5)*TILE-cx,(t.iz+.5)*TILE-cz)>residentRadius+TILE){drop(t.terrain);drop(t.road);drop(t.objects);tiles.delete(key);}}','evictQueue=[];for(const [key,t] of tiles)if(t.stamp<tick&&Math.hypot((t.ix+.5)*TILE-cx,(t.iz+.5)*TILE-cz)>residentRadius+TILE)evictQueue.push(key);}')
rep('const start=Date.now();let uploads=0;\n if(!bootSlice&&tick>1){\n  uploads=streamTile()?1:0;','const start=Date.now();let uploads=0;stats.streamWork=stats.streamChanged=false;\n if(!bootSlice&&tick>1){\n  uploads=streamTile()?1:0;')
rep('if(changed||uploads||Math.abs(cx-bucketX)+Math.abs(cz-bucketZ)>8)','if(changed||stats.streamChanged||(!tick||bootSlice)&&uploads||Math.abs(cx-bucketX)+Math.abs(cz-bucketZ)>8)')
rep('if(changed||uploads){stats.tiles=tiles.size;stats.pending=pending.length;stats.quads=stats.bytes=0;','stats.pending=pending.length+(activeLoad?1:0)+(inFlight?1:0);if(changed||stats.streamChanged||bootSlice&&uploads){stats.tiles=tiles.size;stats.quads=stats.bytes=0;')
# Existing fake-GL tests expect first prepare() without prewarm to synchronously load full world.
# Keep that behavior and ensure stats count direct boot-like first prepare.
rep('||(!tick||bootSlice)&&uploads','||(tick===1||bootSlice)&&uploads')
rep('stats.streamChanged||bootSlice&&uploads','stats.streamChanged||(tick===1||bootSlice)&&uploads')
# Cache static tachometer dial into an offscreen canvas, same drawing code; dynamic
# numerals and needle are still updated at the existing cadence.
rep("let start,finish,plan,route,active,editing='from',moveStart=false,installed=false,done=false,prevTick=-1,lastRoute=-2000,rIndex=0,prevGauge='',world;","let start,finish,plan,route,active,editing='from',moveStart=false,installed=false,done=false,prevTick=-1,lastRoute=-2000,rIndex=0,prevGauge='',world,dialCache=null;")
rep("const arc=(a,b,w,col)=>{g.beginPath();g.arc(132,132,120,angle(a),angle(b));g.strokeStyle=col;g.lineWidth=w;g.stroke()};\n  arc(0,9,1.6,'#ffffff80');arc(7.5,9,5,'#ff3854');arc(0,rev,3.3,rev>7.5?'#ff7353':'#ffdc7a');\n  for(let i=0;i<=45;i++){","const arc=(a,b,w,col)=>{g.beginPath();g.arc(132,132,120,angle(a),angle(b));g.strokeStyle=col;g.lineWidth=w;g.stroke()};\n  if(!dialCache){dialCache=document.createElement('canvas');dialCache.width=v.width;dialCache.height=v.height;const d=dialCache.getContext('2d');d.setTransform(1.5,0,0,1.5,0,0);d.textAlign='center';d.textBaseline='middle';\n  for(const [a,b,w,col] of [[0,9,1.6,'#ffffff80'],[7.5,9,5,'#ff3854']]){d.beginPath();d.arc(132,132,120,angle(a),angle(b));d.strokeStyle=col;d.lineWidth=w;d.stroke();}\n  for(let i=0;i<=45;i++){")
rep("const t=i/5;g.beginPath();g.moveTo(...pt(t,117));g.lineTo(...pt(t,i%5?114:108));g.strokeStyle=i%5?'#ffffff69':'#fff';g.lineWidth=i%5?1:2;g.stroke();\n   if(i%5===0){g.fillStyle='#fff';g.font='600 13px Arial';g.fillText(t,...pt(t,95))}\n  }","const t=i/5;d.beginPath();d.moveTo(...pt(t,117));d.lineTo(...pt(t,i%5?114:108));d.strokeStyle=i%5?'#ffffff69':'#fff';d.lineWidth=i%5?1:2;d.stroke();\n   if(i%5===0){d.fillStyle='#fff';d.font='600 13px Arial';d.fillText(t,...pt(t,95))}\n  }}\n  g.drawImage(dialCache,0,0,264,264);arc(0,rev,3.3,rev>7.5?'#ff7353':'#ffdc7a');")
# Do not scan the entire road graph on minimap redraw when moving normally;
# cache the spatial query with a margin. Transform every point each update.
rep("prevGauge='',world,dialCache=null;","prevGauge='',world,dialCache=null,roadCache=null;")
rep("const region=180/k,roads=world.querySegments(p.x-region,p.z-region,p.x+region,p.z+region);","const region=180/k,margin=72;if(!roadCache||Math.abs(p.x-roadCache.x)+region>roadCache.r||Math.abs(p.z-roadCache.z)+region>roadCache.r){const r=region+margin;roadCache={x:p.x,z:p.z,r,roads:world.querySegments(p.x-r,p.z-r,p.x+r,p.z+r)};}const roads=roadCache.roads;")
# Render-scale controller: distinguish isolated slow frames from sustained
# overload. Existing preset ranges and visual quality choices stay intact.
rep('const sample=Math.min(ms,1000);\n  const avg=state.avg+(sample-state.avg)*.18;', 'const sample=Math.min(ms,1000);\n  // One late frame may be a one-off stream/OS hitch, not GPU overload.\n  const prev=state.rawHistory||[],rawHistory=[...prev.slice(-8),sample];const ordered=rawHistory.slice().sort((a,b)=>a-b),filtered=ordered[Math.floor(ordered.length*.5)];\n  const avg=state.avg+(filtered-state.avg)*.18;')
rep('if(severe>=2||(slow>=9&&cooldown===0)){','if(cooldown===0&&(severe>=3||(slow>=15&&rawHistory.length>=5))){')
rep('cooldown=24;slow=fast=severe=0;','cooldown=90;slow=fast=severe=0;')
rep('return{scale,avg,slow,fast,severe,msaa,cooldown};','return{scale,avg,slow,fast,severe,msaa,cooldown,rawHistory};')
# During initial render, allow all captures. During normal drive avoid combining
# a lake capture with the frame that renders an extra environment cube face.
rep('let worldProbeLast=null,worldPublished=null,worldProbeFaces=0,worldProbeFull=0;','let worldProbeLast=null,worldPublished=null,worldProbeFaces=0,worldProbeFull=0;let probeWorked=false,lastLakeCapture=-Infinity;')
rep('const policy=worldMode?RallyOpticalBudget:null;','const policy=worldMode?RallyOpticalBudget:null;probeWorked=false;')
rep('const refresh=cut||(!lowOptics||!worldMode||!worldRender.stats.uploadedThisFrame)&&Bn%stride===0&&(!policy||phase!==0||policy.probeNeeded(x,centreNow,worldProbeLast));','const refresh=cut||(!worldMode||!worldRender.stats.streamWork||x.t-(worldPublished??x.t)>.55)&&Bn%stride===0&&(!policy||phase!==0||policy.probeNeeded(x,centreNow,worldProbeLast));')
rep('if(refresh){\n if(cut||phase===0){','if(refresh){\n probeWorked=true;\n if(cut||phase===0){')
rep('function plan(f,cut=false){active=candidate(f);','function plan(f,cut=false,allow=true){active=candidate(f);')
rep('if(!changed)return null;inFlight={lake:active','if(!changed||!allow)return null;inFlight={lake:active')
rep('function lakeReflection(x,cut){const p=lakeRender?.plan(x,cut);if(!p)return;I(p.frame,probePrograms);Qe.use();kn(p.frame,p.matrix,4);Qe.filter();lakeRender.complete(p);I(x);}','function lakeReflection(x,cut){const due=x.t-lastLakeCapture>.22,allow=cut||!probeWorked&&!worldRender?.stats.streamWork||due&&!probeWorked;const p=lakeRender?.plan(x,cut,allow);if(!p)return;I(p.frame,probePrograms);Qe.use();kn(p.frame,p.matrix,4);Qe.filter();lakeRender.complete(p);lastLakeCapture=x.t;I(x);}')
# Prewarm all twelve lake meshes once on desktop instead of building then
# evicting a lake during a 200 km/h drive. Existing rendering/culling unchanged.
rep('if(pass===0){for(const [k,m] of cache)if(cache.size>4&&!keep.has(k)){drop(m);cache.delete(k);}stats.triangles=count;stats.bytes=bytes;}','if(pass===0){if(small)for(const [k,m] of cache)if(cache.size>4&&!keep.has(k)){drop(m);cache.delete(k);}stats.triangles=count;stats.bytes=bytes;}')
rep('return{plan,complete,uniforms,draw,stats,active:()=>active};','async function prewarm(){if(small)return;for(const l of world.lakes||[]){mesh(l);await new Promise(r=>setTimeout(r,0));}}\n return{plan,complete,uniforms,draw,stats,active:()=>active,prewarm};')
rep('prewarmWorld:worldRender?(f,progress)=>worldRender.prewarm(f,progress):null','prewarmWorld:worldRender?async(f,progress)=>{await worldRender.prewarm(f,progress);await lakeRender.prewarm();}:null')
# Frame pacing diagnostics: real intervals, percentiles + long frames,
# collected at one-second cadence without per-frame DOM layout or GL queries.
rep('let box=null,start=NaN,count=0,last=NaN,wasActive=false;','let box=null,start=NaN,count=0,last=NaN,wasActive=false,ring=new Float32Array(300),head=0,size=0;')
rep("if(box)box.hidden=true;}}","if(box)box.hidden=true;head=size=0;}}")
rep('last=now;count++;\n  const elapsed=now-start;','ring[head++%ring.length]=now-last;size=Math.min(ring.length,size+1);last=now;count++;\n  const elapsed=now-start;')
rep("box.textContent=fps.toFixed(1)+' FPS · '+ms.toFixed(1)+' ms';if(q?.renderWidth", "const ordered=Array.from(ring.subarray(0,size)).sort((a,b)=>a-b),p99=ordered[Math.max(0,Math.ceil(size*.99)-1)]||ms,p95=ordered[Math.max(0,Math.ceil(size*.95)-1)]||ms;box.textContent=fps.toFixed(1)+' FPS · '+ms.toFixed(1)+' ms'+(size>20?' · 1% low '+(1000/p99).toFixed(0)+' · P95 '+p95.toFixed(1)+'ms':'');if(q?.renderWidth")
# Existing opt-in frame trace carries percentiles; no telemetry.
rep("const fmt=v=>v===null?'n/a':v.toFixed(1);","const fmt=v=>v===null?'n/a':v.toFixed(1);const pct=(k,f)=>{const a=state[k].slice().sort((a,b)=>a-b);return a.length?a[Math.min(a.length-1,Math.max(0,Math.ceil(a.length*f)-1))]:null};")
rep('fps:f>0?1000/f:null,frameMs:f,cpuRenderMs:','fps:f>0?1000/f:null,frameMs:f,p95Ms:pct("frame",.95),p99Ms:pct("frame",.99),slowFrames:state.frame.filter(x=>x>33.33).length,streamPerf:s.world?.streamPerf,cpuRenderMs:')
p.write_text(s)

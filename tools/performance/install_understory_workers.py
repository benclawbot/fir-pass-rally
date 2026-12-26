"""Install exact desktop understory+verge streaming into an existing Rally World distribution. Pass dist/rally.js."""
import hashlib,re,sys
from pathlib import Path
p=Path(sys.argv[1]);s=p.read_text()
if 'PC_DECOR_STREAM_V75' in s: print('Already installed');sys.exit(0)
def rep(a,b):
 global s
 n=s.count(a)
 if n!=1:raise ValueError(f'{n}: {a[:130]}')
 s=s.replace(a,b,1)
# New wire format: deterministic, position-independent. 16 float64s preserve the JS simulation values;
# zero per-row structured clones. Metadata is bounded by 64 instancing bins.
core="""// PC_DECOR_STREAM_V75: no terrain omissions or distance-based density cuts.
function pcDecorSource(w,i,j,small,features){
 const eco=globalThis.WorldUnderstory,verge=globalThis.WorldVerge;
 const patch=eco.build(w,i,j,(world,x,z,ed)=>ed<SHOULDER?driveHeight(world,x,z):lattice(world,x,z),{small,obstacles:features});
 const trail=verge?verge.cards(w,i,j,(world,x,z)=>driveHeight(world,x,z),{small}):[];
 const keys=['x','z','y','kind','g','w','h','a','cs','sn','r','v','b','phase','mesh','maxRange'];
 const count=patch.bins.reduce((n,b)=>n+b.rows.length,0),rows=new Float64Array(count*16);let k=0;
 const bins=patch.bins.map(b=>{const d=[b.x,b.z,b.lo,b.hi,k/16,b.rows.length];for(const o of b.rows)for(const f of keys)rows[k++]=o[f];return d});
 return {rows,bins,counts:patch.counts,cap:patch.cap,small:patch.small,verge:Float64Array.from(trail)};
}
function* pcDecodeDecor(d){const a=d.rows,bins=[];
 for(const z of d.bins){const rows=[],bin={x:z[0],z:z[1],lo:z[2],hi:z[3],rows};bins.push(bin);
  for(let j=z[4]*16,k=0;k<z[5];k++,j+=16){rows.push({x:a[j],z:a[j+1],y:a[j+2],kind:a[j+3],g:a[j+4],w:a[j+5],h:a[j+6],a:a[j+7],cs:a[j+8],sn:a[j+9],r:a[j+10],v:a[j+11],b:a[j+12],phase:a[j+13],mesh:!!a[j+14],maxRange:a[j+15]});if((k&127)===127)yield;}
 }
 return {patch:{bins,counts:d.counts,small:d.small,cap:d.cap},verge:d.verge};
}
"""
rep('function packObjectsPC(data){',core+'function packObjectsPC(data){')
rep('SHOULDER,objectData,packObjectsPC};','SHOULDER,objectData,packObjectsPC,pcDecorSource,pcDecodeDecor};')
rep('function start(req,{seed=61,small=false,workerURL,assets={},event=false}={})','function start(req,{seed=61,small=false,workerURL,assets={},event=false,decorRadius=0}={})')
rep("flora:q[0]<(small?1775:2180),needTerrain:true,needRoad:true","flora:q[0]<(small?1775:2180),decor:decorRadius>0&&q[0]<=decorRadius,needTerrain:true,needRoad:true")
rep("msg.terrain.gridN=msg.gridN;msg.terrain.transition=msg.facies;","if(opts.decor&&(!msg.decor||!(msg.decor.rows instanceof Float64Array)||msg.decor.rows.length%16||!(msg.decor.verge instanceof Float64Array)||msg.decor.verge.length%16||!Array.isArray(msg.decor.bins)||msg.decor.bins.length>64)){stop(true);return;}\n  msg.terrain.gridN=msg.gridN;msg.terrain.transition=msg.facies;")
rep("features:msg.features,objectPack:msg.objectPack,opts","features:msg.features,objectPack:msg.objectPack,decor:msg.decor||null,opts")
# One authoritative main cache, independent of replaceable tile objects. All candidate work on a
# given coordinate uses the same seeded world/near house obstacles. Outer ring and directions have
# visual headroom for normal ~200km/h driving; exact old painted frame retained on mandatory miss.
a=" let pending=[],bootTileTotalV64=0,tileWorker=null,workerJobs=[],activeLoad=null,evictQueue=[];"
impl="""
 let pcActive=false,pcBootMode=false,pcDirty=true,pcLastX=NaN,pcLastZ=NaN,pcTodo=[],pcVisible=[];
 const pcReady=new Map,pcJobs=new Map,pcVisibleRadius=(leanWorld?190:565)+.708*TILE,pcWake=pcVisibleRadius+322,pcKeep=pcWake+224;
 const pcStat=stats.pcDecor={requested:0,ready:0,decoded:0,fallback:0,drawHolds:0,lateTiles:0,peakTiles:0,retainedBytes:0};
 const pcTick=()=>typeof performance!=='undefined'?performance.now():Date.now();
 function pcSameTile(t,item){if(t&&item){t.floraPatch=item.patch;t.floraTask=null;t.vergeCards=item.verge;}}
 function pcInstall(k,x,z,item){
  if(!item||Math.hypot((x+.5)*TILE-cx,(z+.5)*TILE-cz)>pcKeep)return;
  // Estimated cache footprint: source double scalars, plus typed verge. Excludes JS engine object overhead.
  const bytes=item.patch.bins.reduce((n,b)=>n+b.rows.length*16*8,0)+(item.verge.byteLength||item.verge.length*8);
  const entry={...item,x,z,bytes};if(pcReady.has(k))pcStat.retainedBytes-=pcReady.get(k).bytes;
  pcReady.set(k,entry);pcStat.retainedBytes+=bytes;pcSameTile(tiles.get(k),entry);pcStat.ready++;pcStat.peakTiles=Math.max(pcStat.peakTiles,pcReady.size);
 }
 function pcGet(t){return pcReady.get(tileKey(t.ix,t.iz));}
 function* pcFallback(t){
  const eco=globalThis.WorldUnderstory;
  const patch=yield* eco.buildSteps(world,t.ix,t.iz,(w,x,z,ed)=>ed<SHOULDER?driveHeight(w,x,z):lattice(w,x,z),{small,obstacles:t.features});
  yield;return {patch,verge:globalThis.WorldVerge?.cards(world,t.ix,t.iz,(w,x,z)=>driveHeight(w,x,z),{small})||[]};
 }
 function pcPlan(){
  pcTodo=[];pcVisible=[];
  const vx=Number.isFinite(pcLastX)?cx-pcLastX:0,vz=Number.isFinite(pcLastZ)?cz-pcLastZ:0,len=Math.hypot(vx,vz);
  for(const [k,t] of tiles){const x=(t.ix+.5)*TILE-cx,z=(t.iz+.5)*TILE-cz,d=Math.hypot(x,z);
   if(d<=pcWake+32){const rank=d-(d>pcVisibleRadius&&len>1&&d>1?85*Math.max(0,(vx*x+vz*z)/(len*d)):0);
    pcTodo.push({k,t,rank});if(d<=pcVisibleRadius+33)pcVisible.push({k,t});}
  }
  pcTodo.sort((a,b)=>a.rank-b.rank);
  for(const [k,item] of pcReady)if(Math.hypot((item.x+.5)*TILE-cx,(item.z+.5)*TILE-cz)>pcKeep){pcReady.delete(k);pcStat.retainedBytes-=item.bytes;const t=tiles.get(k);if(t){t.floraPatch=null;t.vergeCards=null;t.floraTask=null;}}
  pcLastX=cx;pcLastZ=cz;pcDirty=false;
 }
 function pcTickDecor(boot=false){
  if(!pcActive)return;
  if(pcDirty||Math.hypot(cx-pcLastX,cz-pcLastZ)>=28)pcPlan();
  const canWorker=tileWorker&&!tileWorker.failed;
  const limit=canWorker?2:1;
  for(const {k,t} of pcTodo){
   if(pcJobs.size>=limit)break;if(pcReady.has(k)||pcJobs.has(k))continue;
   const job={t,it:null};pcJobs.set(k,job);pcStat.requested++;
   if(canWorker)tileWorker.generate(t.ix,t.iz,t.step,{small,full:false,fine:false,flora:true,needTerrain:false,needRoad:false,decor:true,decorOnly:true}).then(g=>{
    if(pcJobs.get(k)!==job)return;if(g?.decor)job.it=pcDecodeDecor(g.decor);else{job.it=pcFallback(t);pcStat.fallback++;}
   },()=>{if(pcJobs.get(k)===job){job.it=pcFallback(t);pcStat.fallback++;}});
   else{job.it=pcFallback(t);pcStat.fallback++;}
  }
  const until=pcTick()+(boot?4.5:1.2);
  for(const [k,j] of pcJobs){if(!j.it)continue;
   if(Math.hypot((j.t.ix+.5)*TILE-cx,(j.t.iz+.5)*TILE-cz)>pcKeep){j.it.return?.();pcJobs.delete(k);continue;}
   do{const n=j.it.next();if(n.done){pcInstall(k,j.t.ix,j.t.iz,n.value);pcJobs.delete(k);pcStat.decoded++;break;} }while(pcTick()<until);
   if(pcTick()>=until)break;
  }
 }
 function pcVisualReady(){
  if(!pcActive||pcBootMode)return true;let missing=0;
  for(const {k,t} of pcVisible){if(Math.hypot((t.ix+.5)*TILE-cx,(t.iz+.5)*TILE-cz)<=pcVisibleRadius&&!pcReady.has(k))missing++;}
  if(missing){pcStat.drawHolds++;pcStat.lateTiles+=missing;return false;}return true;
 }
"""
rep(a,a+impl)
rep('tile.stamp=tick;tiles.set(key,tile);',"""if(pcActive){
   if(generated?.decor&&!pcReady.has(key)){const de=pcDecodeDecor(generated.decor);let v;do{v=de.next();}while(!v.done);pcInstall(key,ix,iz,v.value);}
   pcSameTile(tile,pcGet(tile));pcDirty=true;
  }
  tile.stamp=tick;tiles.set(key,tile);""")
# pcTickDecor only once per moving frame, not once per draw pass or boot tile.
rep('if(bootSlice)return {done:bootTileTotalV64,total:bootTileTotalV64};}', 'if(bootSlice)return {done:bootTileTotalV64,total:bootTileTotalV64};if(pcActive&&!pcBootMode)pcTickDecor();}')
rep('let p=prepare(f,"queue"),notify=0,slice=Date.now();const pool=globalThis.WorldGeometryWorkersV64?.start(pending.slice(),{seed:world.seed,small,assets,event:Greenvale.active})||null;', 'pcActive=!small&&!!globalThis.WorldUnderstory?.buildSteps;pcBootMode=pcActive;let p=prepare(f,"queue"),notify=0,slice=Date.now();const pool=globalThis.WorldGeometryWorkersV64?.start(pending.slice(),{seed:world.seed,small,assets,event:Greenvale.active,decorRadius:pcActive?pcWake+32:0})||null;')
rep('progress(p.done,p.total);','progress(pcActive?.97*p.done:p.done,p.total);')
rep('if(pool?.retain?.())tileWorker=pool;',"""if(pool?.retain?.())tileWorker=pool;
    if(pcActive){
     pcPlan();const total=pcTodo.length;let last=0;
     // Worker path usually completed these during tile boot. Without Workers, warm exact
     // visible assets cooperatively. Never push a full deterministic plant build into paint.
     while(pcTodo.some(e=>!pcReady.has(e.k))){pcTickDecor(true);const now=Date.now();if(now-last>80){last=now;progress(p.total*(.97+.03*(1-pcTodo.filter(e=>!pcReady.has(e.k)).length/Math.max(1,total))),p.total);}if(typeof scheduler!=='undefined'&&scheduler.yield)await scheduler.yield();else await new Promise(r=>setTimeout(r,1));}
     pcBootMode=false;progress(p.total,p.total);
    }""")
rep('if(td>(small?790:1010)){if(t.floraPatch)', 'if(!pcActive&&td>(small?790:1010)){if(t.floraPatch)')
rep('function foliageFinish(t){if(t.floraPatch)', 'function foliageFinish(t){if(pcActive){const ready=pcGet(t);if(ready){pcSameTile(t,ready);return ready.patch;}return null;}if(t.floraPatch)')
rep('function foliageWarm(){const eco=', 'function foliageWarm(){if(pcActive)return;const eco=')
rep('const p=foliageFinish(t);\n  for(const bin of p.bins)', 'const p=foliageFinish(t);if(!p)continue;\n  for(const bin of p.bins)')
rep("const source=t.vergeCards??=(globalThis.WorldVerge.cards(world,t.ix,t.iz,(w,x,z)=>driveHeight(w,x,z),{small}));", "const source=pcActive?pcGet(t)?.verge:(t.vergeCards??=globalThis.WorldVerge.cards(world,t.ix,t.iz,(w,x,z)=>driveHeight(w,x,z),{small}));if(!source)continue;")
rep('return{prepare,prewarm,draw,drawRoadDepthV64,drawPlants,stats,colliders:', 'return{prepare,prewarm,draw,drawRoadDepthV64,drawPlants,pcVisualReady,stats,colliders:')
rep('if(worldRender)worldRender.prepare(x);', 'if(worldRender){worldRender.prepare(x);if(!worldRender.pcVisualReady())return;}')
# Keep the final plant records typed on the main thread too. ~100-200k
# persistent boxed JS objects otherwise produce measurable GC stalls.
ra=s.index('function foliageBox()');rb=s.index(' function foliageBounds(',ra);helpers=s[ra:rb].replace('foliageBox','pcBaseBox').replace('foliageAdd','pcBaseAdd')
rep('function pcDecorSource(w,i,j,small,features){',helpers+'\nfunction pcDecorSource(w,i,j,small,features){')
rep("const bins=patch.bins.map(b=>{const d=[b.x,b.z,b.lo,b.hi,k/16,b.rows.length];for(const o of b.rows)for(const f of keys)rows[k++]=o[f];return d});",
"""const bins=patch.bins.map(b=>{const d=[b.x,b.z,b.lo,b.hi,k/16,b.rows.length],bb=pcBaseBox(),mesh=[];let range=0;
  for(const o of b.rows){const at=k/16;pcBaseAdd(bb,o.x,o.z,o.y,o.w*(o.kind===1?6:2),o.h*.5,o.h*(o.kind===1?20:o.kind===0?3:1.7));if(o.mesh)mesh.push(at);range=Math.max(range,o.maxRange);for(const f of keys)rows[k++]=o[f];}
  d.push(bb,range,mesh);return d});""")
a=s.index('function* pcDecodeDecor(d){');b=s.index('function packObjectsPC(',a);s=s[:a]+"""function* pcDecodeDecor(d){const bins=[];
 for(const z of d.bins){bins.push({x:z[0],z:z[1],lo:z[2],hi:z[3],pcStart:z[4],pcN:z[5],pcRows:d.rows,pcLeaf:{b:z[6],range:z[7],meshes:z[8]}});}
 return {patch:{bins,counts:d.counts,small:d.small,cap:d.cap},verge:d.verge};
}
"""+s[b:]
rep('n+b.rows.length*16*8,0)', 'n+(b.pcN??b.rows.length)*16*8,0)')
rep('const leaf=foliageLeaves(bin),status=foliageBounds(leaf.b,planes);','const leaf=bin.pcLeaf||foliageLeaves(bin),status=foliageBounds(leaf.b,planes);')
a=s.index('   for(const o of (pass===3?leaf.meshes:bin.rows)){');b=s.index('\n   }\n  }\n }',a)+len('\n   }');original=s[a:b]
new=original.replace('for(const o of (pass===3?leaf.meshes:bin.rows)){','const ar=bin.pcRows,only=pass===3,mi=leaf.meshes,end=only?mi.length:bin.pcN;for(let ii=0;ii<end;ii++){const j=(only?mi[ii]:(bin.pcStart+ii))*16;').replace('horizonHidesCached(o,','horizonHidesCached((bin.pcOccluders??={})[j]??=( {} ),')
for key,k in {x:i for i,x in enumerate(['x','z','y','kind','g','w','h','a','cs','sn','r','v','b','phase','mesh','maxRange'])}.items():new=re.sub(r'\bo\.'+key+r'\b','ar[j+'+str(k)+']',new)
s=s[:a]+'   if(bin.pcRows){\n'+new+'\n   }else{\n'+original+'\n   }'+s[b:]

# Rebuild fingerprinted worker using the same public main WorldRender implementation. Inputs and
# wire data are deterministic and versioned; no main source or production asset changes otherwise.
old=re.search(r"new root.URL\('(world-geometry-worker-[a-f0-9]{16}\.js)',base\)",s)[1]
w=(p.parent/old).read_text();a=w.index('(function(root,factory)',w.index('let Greenvale;'));b=w.index('\n});',a)+4
j=s.index('root.WorldRender=api;');sa=s.rfind('(function(root,factory)',0,j);sb=s.index('\n});',j)+4
w=w[:a]+s[sa:sb]+w[b:];token="objectPack=r.packObjectsPC(r.objectData(world,ix,iz,assets,features,opts)),"
assert w.count(token)==1;w=w.replace(token,"objectPack=r.packObjectsPC(opts.decorOnly?[]:r.objectData(world,ix,iz,assets,features,opts)),\n       decor=opts.decor?r.pcDecorSource(world,ix,iz,opts.small,features):null,")
t="features,objectPack},[a.buffer,f.buffer,b.buffer,c.buffer,objectPack.verts.buffer,objectPack.indices.buffer]";assert w.count(t)==1
w=w.replace(t,"features:opts.decorOnly?[]:features,objectPack,decor},[a.buffer,f.buffer,b.buffer,c.buffer,objectPack.verts.buffer,objectPack.indices.buffer,...(decor?[decor.rows.buffer,decor.verge.buffer]:[])]")
oldfp=re.search(r"const fingerprint='([a-f0-9]{64})';",s)[1]
fp=hashlib.sha256(w.replace(oldfp,'__FP__').encode()).hexdigest();new='world-geometry-worker-'+fp[:16]+'.js'
w=w.replace(oldfp,fp,1);s=s.replace(oldfp,fp,1).replace(old,new,1);(p.parent/new).write_text(w);p.write_text(s);print(new)

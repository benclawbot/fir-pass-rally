from pathlib import Path
import hashlib,re,sys
p=Path(sys.argv[1] if len(sys.argv)>1 else 'dist/rally.js')
s=p.read_text()
def rep(a,b):
 global s
 if s.count(a)!=1: raise ValueError(f'{s.count(a)}: {a[:90]}')
 s=s.replace(a,b,1)
# Extract and share the exact authored prop generator between the render thread
# and worker. Each operation uses the existing world sampler and source meshes.
a=s.index('   const o=[];\n   for(const el of tile.features)');b=s.index("   tile.objects=makeMesh(gl,o);",a)
body=s[a:b].replace('tile.features','roots')
fn='''function* objectSteps(world,ix,iz,assets,roots,{small,full,fine}){
'''+body+''' return o;
}
function objectData(world,ix,iz,assets,roots,opts){const job=objectSteps(world,ix,iz,assets,roots,opts);let r;do{r=job.next();}while(!r.done);return r.value;}
function primeFeatureCache(world,ix,iz,assets,far,roots){
 let bucket=featureCaches.get(world);if(!bucket||bucket.assets!==assets){bucket={assets,tiles:new Map};featureCaches.set(world,bucket);}
 const key=tileKey(ix,iz)+(far?':far':':near'),previous=bucket.tiles.get(key);
 if(previous)return previous;
 bucket.tiles.set(key,roots);while(bucket.tiles.size>640)bucket.tiles.delete(bucket.tiles.keys().next().value);return roots;
}
'''
s=s[:a]+'''   let o;
   if(compatible&&generated?.objects){o=generated.objects;yield 'worker props';}
   else o=yield* objectSteps(world,ix,iz,assets,tile.features,{small,full,fine});
'''+s[b:]
i=s.index('function create(gl,world,loaded,params={})')
s=s[:i]+fn+s[i:]
rep('const tile=old?{...old}:{ix,iz,stamp:tick,step:detail,flora};','const tile=old?{...old}:{ix,iz,stamp:tick,step:detail,flora};\n  const compatible=generated?.opts?.full===full&&generated?.opts?.fine===fine&&generated?.opts?.flora===flora;')
rep('tile.features=features(world,ix,iz,assets,{far:!flora});tile.flora=flora;', 'tile.features=compatible&&generated?.features?primeFeatureCache(world,ix,iz,assets,!flora,generated.features):features(world,ix,iz,assets,{far:!flora});tile.flora=flora;')
rep('mesh=makeMesh(gl,packWorldFaciesV65(world,base,i,j),!clip,','mesh=makeMesh(gl,base.worldFaciesV65?base:packWorldFaciesV65(world,base,i,j),!clip,')
rep('if(tileWorker&&!tileWorker.failed&&(!old||old.step!==detail)){\n     const job=inFlight={a,b,detail,ready:false};tileWorker.generate(a,b,detail).then(result=>{job.geometry=result;job.ready=true;});return false;','if(tileWorker&&!tileWorker.failed){\n     const opts={small,full:distance<(old?.full?1750:1450),fine:distance<(old?.fine?820:630),flora:distance<(old?.flora?(small?1990:2400):(small?1775:2180)),needTerrain:!old||old.step!==detail,needRoad:!old};\n     const job=inFlight={a,b,detail,ready:false};tileWorker.generate(a,b,detail,opts).then(result=>{job.geometry=result;job.ready=true;});return false;')
rep('WorldGeometryWorkersV64?.start(pending.slice(),{seed:world.seed,small})','WorldGeometryWorkersV64?.start(pending.slice(),{seed:world.seed,small,assets,event:Greenvale.active})')
# Add helpers to authoritative WorldRender public API; worker needs those only.
rep('packWorldFaciesV65,SHOULDER};','packWorldFaciesV65,SHOULDER,objectData};')
# Worker pool changes. Boot jobs receive exact initial full/fine/flora state.
rep("function start(req,{seed=61,small=false,workerURL}={}){","function start(req,{seed=61,small=false,workerURL,assets={},event=false}={}){")
rep("const tasks=req.map((q,id)=>({id,ix:q[1],iz:q[2],detail:q[3]}))","const tasks=req.map((q,id)=>({id,ix:q[1],iz:q[2],detail:q[3],opts:{small,full:q[0]<1450,fine:q[0]<630,flora:q[0]<(small?1775:2180),needTerrain:true,needRoad:true}}))")
rep("const t=tasks[msg.id],N=256/t.detail+1;\n  if(msg.gridN!==N||msg.terrain.length!==N*N*13||msg.road.length%52!==0||msg.transition.length!==msg.road.length/13*7){stop(true);return;}\n  msg.terrain.gridN=msg.gridN;msg.road.transition=msg.transition;\n  const value={terrain:msg.terrain,road:msg.road};","const t=tasks[msg.id],N=256/t.detail+1,opts=t.opts;\n  if((opts.needTerrain&&(msg.gridN!==N||msg.terrain.length!==N*N*13||!(msg.facies instanceof Float32Array)||msg.facies.length!==N*N*7))||msg.road.length%52!==0||msg.transition.length!==msg.road.length/13*7||!Array.isArray(msg.features)||!(msg.objects instanceof Float64Array)||msg.objects.length%52!==0){stop(true);return;}\n  msg.terrain.gridN=msg.gridN;msg.terrain.transition=msg.facies;msg.terrain.worldFaciesV65=true;msg.road.transition=msg.transition;\n  const value={terrain:opts.needTerrain?msg.terrain:null,road:opts.needRoad?msg.road:null,features:msg.features,objects:msg.objects,opts};")
rep("worker.postMessage({type:'init',seed});","worker.postMessage({type:'init',seed,assets,event});")
rep('function generate(ix,iz,detail){','function generate(ix,iz,detail,opts={small,full:true,fine:true,flora:true,needTerrain:true,needRoad:true}){')
rep('tasks[0]={ix,iz,detail,id:0};','tasks[0]={ix,iz,detail,id:0,opts};')
# Keep one worker after boot (only one job in flight). On PCs with no Workers,
# gracefully retain cooperative fallback. Browser worker globals match main data.
def module(token):
 j=s.index(token);a=s.rfind('(function(root,factory)',0,j);b=s.index('\n});',j)+4
 assert 0<=a<j<b,token
 return s[a:b]+'\n'
def iife(token):
 a=s.index(token);b=s.index('\n})();',a)+6
 return s[a:b]+'\n'
modules=''.join(module(k) for k in ['root.WorldGeography=','root.WorldEcology=','root.WorldUnderstory=','root.WorldLake=','root.WorldGeologyV65=','root.WorldVerge=','root.WorldRoadside=','root.WorldProps='])
modules+=iife('var RallyWorldAssets=(()=>{')+iife('var WorldShoreAssets=(()=>{')+'globalThis.WorldShoreAssets=WorldShoreAssets;\n'
event=iife('const Greenvale=(()=>{')
event=re.sub(r"const active=typeof location!==.*?;",'const active=!!globalThis.__rallyEvent;',event,count=1)
# Greenvale captures active once, so instantiate at init after event flag.
event=event.replace('const Greenvale=(()=>{','function initEvent(){return (()=>{',1).replace('\n})();','\n})();}',1)
modules+=event+'let Greenvale;\n'+module('root.WorldRender=api;')
body='''(function(root){
'use strict';const fingerprint='__FP__';let world=null,assets={};
root.onmessage=e=>{const msg=e.data;try{
 if(msg.type==='init'){world=root.WorldGeography.create(msg.seed);assets=msg.assets||{};root.__rallyEvent=msg.event;Greenvale=initEvent();root.postMessage({type:'ready',fingerprint});return;}
 if(msg.type!=='tile'||!world)throw Error('geometry worker not initialized');
 const {ix,iz,detail,opts}=msg,r=root.WorldRender;
 const terrain=opts.needTerrain?r.packWorldFaciesV65(world,r.makeTerrain(world,ix,iz,detail,true),ix,iz):[],
       road=opts.needRoad?r.makeRoad(world,ix,iz):[],features=r.features(world,ix,iz,assets,{far:!opts.flora}),
       objects=Float64Array.from(r.objectData(world,ix,iz,assets,features,opts)),
       a=Float64Array.from(terrain),f=Float32Array.from(terrain.transition||[]),b=Float64Array.from(road),c=Float64Array.from(road.transition||[]);
 root.postMessage({type:'result',id:msg.id,terrain:a,gridN:terrain.gridN,facies:f,road:b,transition:c,features,objects},[a.buffer,f.buffer,b.buffer,c.buffer,objects.buffer]);
 }catch(error){root.postMessage({type:'error',message:String(error?.stack||error)});}
};
})(globalThis);
'''
fp=hashlib.sha256((modules+body).encode()).hexdigest()
worker='world-geometry-worker-'+fp[:16]+'.js'
rep("const fingerprint='02ee3b8b490f21a2124641486ec7d2c658d0e8f298b44f35ce8c49a4922c2fba';","const fingerprint='"+fp+"';")
rep("'world-geometry-worker-02ee3b8b490f21a2.js'","'"+worker+"'")
(p.parent/worker).write_text('// Exact main-thread world geometry, objects and terrain facies.\n'+modules+body.replace('__FP__',fp))
p.write_text(s)
print(worker,fp)

"""Open World: actual phased loading progress and cooperative exact tile generation.
The first frame still has the entire original resident terrain, no early reveal.
"""
from pathlib import Path
import sys
for arg in sys.argv[1:]:
 p=Path(arg);s=p.read_text()
 def rep(a,b):
  global s
  assert s.count(a)==1,(p.name,a[:90],s.count(a))
  s=s.replace(a,b,1)
 if 'function prepare(f){foliageTiles=null;' in s:
  rep('let pending=[];\n function prepare(f){foliageTiles=null;', 'let pending=[],bootTileTotalV64=0;\n function prepare(f,bootSlice=false,generatedV64=null){foliageTiles=null;')
  rep('req.sort((a,b)=>a[0]-b[0]);pending=req;', 'req.sort((a,b)=>a[0]-b[0]);pending=req;if(bootSlice)bootTileTotalV64=pending.length;')
  old='const start=Date.now();let uploads=0;while(pending.length&&(tick===1||pending[0][0]<570||uploads<2&&Date.now()-start<5)){const [d,a,b,detail]=pending.shift();load(a,b,detail);uploads++;}'
  new='''if(bootSlice==="queue")return {done:bootTileTotalV64-pending.length,total:bootTileTotalV64};
 const start=Date.now();let uploads=0;while(pending.length&&(bootSlice?(bootSlice==="worker"?uploads===0:(uploads===0||Date.now()-start<24)):(tick===1||pending[0][0]<570||uploads<2&&Date.now()-start<5))){const [d,a,b,detail]=pending.shift();load(a,b,detail,bootSlice==="worker"?generatedV64:null);uploads++;}
 if(bootSlice&&pending.length)return {done:bootTileTotalV64-pending.length,total:bootTileTotalV64};'''
  rep(old,new)
  rep('stats.quads+=m.quads;stats.bytes+=m.bytes;}}}', 'stats.quads+=m.quads;stats.bytes+=m.bytes;}}if(bootSlice)return {done:bootTileTotalV64,total:bootTileTotalV64};}')
  rep(' function bind(program,matrix,pass){',''' async function prewarm(f,progress){
  // The same exact initial prepare queue is drained in bounded cooperative
  // chunks. Yield often enough that the browser can repaint the loading UI.
  let p=prepare(f,"queue"),notify=0,slice=Date.now();const pool=globalThis.WorldGeometryWorkersV64?.start(pending.slice(),{seed:world.seed,small})||null;
  try{do{if(pool&&!pool.failed&&pending.length){const [d,a,b,detail]=pending[0];let generated=null;try{generated=await pool.get(a,b,detail);}catch{}p=prepare(f,"worker",generated);}else p=prepare(f,true);const now=Date.now();if(now-notify>=60||p.done===p.total){notify=now;progress(p.done,p.total);}
    if(p.done<p.total&&(!pool||pool.failed||Date.now()-slice>=24)){if(typeof scheduler!=='undefined'&&typeof scheduler.yield==='function')await scheduler.yield();else await new Promise(r=>setTimeout(r,0));slice=Date.now();}
  }while(p.done<p.total);}finally{pool?.close();}
 }
 function bind(program,matrix,pass){''')
  # WorldRender return may or may not include optional adaptive road prepass in source.
  if 'return{prepare,draw,drawRoadDepthV64,drawPlants,stats,colliders:' in s:rep('return{prepare,draw,drawRoadDepthV64,drawPlants,stats,colliders:', 'return{prepare,prewarm,draw,drawRoadDepthV64,drawPlants,stats,colliders:')
  else:rep('return{prepare,draw,drawPlants,stats,colliders:', 'return{prepare,prewarm,draw,drawPlants,stats,colliders:')
 if 'async function Gl()' in s and '/* WORLD_BOOT_V64 */' not in s:
  rep('return{paint:perfV64?function(x){', 'return{prewarmWorld:worldRender?(f,progress)=>worldRender.prewarm(f,progress):null,paint:perfV64?function(x){')
  old='let r=await Vs(e=>Ui("#load i").style.width=Math.round(e*100)+"%");V("message").textContent="Preparing the cockpit\\u2026",T=new Sn(r["course.json"]),Et=Hs(V("road"),r),Hl(),stageUI(),garageUI(),WorldMenu.install(),Ce(),se("boot",!1),directStageStart'
  new='''/* WORLD_BOOT_V64 */ const worldBoot=RallyWorld.enabled(),bar=Ui("#load i"),message=V("message"),progress=(v,label)=>{bar.style.width=Math.max(0,Math.min(100,v)).toFixed(1)+"%";if(label)message.textContent=label;},yieldPaint=()=>new Promise(r=>{let done=false;const finish=()=>{if(done)return;done=true;r()};const timer=setTimeout(finish,32);if(typeof requestAnimationFrame==="function")requestAnimationFrame(()=>{clearTimeout(timer);setTimeout(finish,0)});});
 let r=await Vs(e=>progress(worldBoot?e*25:Math.round(e*100),worldBoot?"Loading game assets · "+Math.round(e*100)+"%":undefined));
 if(worldBoot){progress(27,"Preparing the graphics engine…");await yieldPaint();}
 else message.textContent="Preparing the cockpit…";
 T=new Sn(r["course.json"]);Et=Hs(V("road"),r);Hl();stageUI();garageUI();WorldMenu.install();Ce();
 if(worldBoot&&Et.prewarmWorld){
  T.chaseSettings=cameraTunings.chase;T.interiorSettings=cameraTunings;
  const bootFrame=T.frame(innerWidth/innerHeight,ze);
  progress(32,"Building your world…");await yieldPaint();
  await Et.prewarmWorld(bootFrame,(done,total)=>progress(32+60*done/Math.max(1,total),"Building terrain and roads · "+done+" / "+total+" tiles"));
  progress(94,"Preparing vegetation and reflections…");await yieldPaint();
  Et.paint(bootFrame);progress(100,"Ready to drive");await yieldPaint();
 }
 se("boot",!1);directStageStart'''
  rep(old,new)
  # Existing Gl expression relied on comma operator; preserve subsequent code after the explicit semicolon.
 p.write_text(s);print('progressive world prewarm installed',p)

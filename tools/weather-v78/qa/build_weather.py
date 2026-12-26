from pathlib import Path
here=Path(__file__).parent.resolve();repo=here.parents[2]
s=(here.parent.parent/'full-damage/qa/trace_damage.cjs').read_text()
a=s.index('if(process.env.RALLY_DAMAGE_BENCH){');b=s.index('else if(process.env.RALLY_RENDER_BENCH){',a)
s=s[:a]+(here/'damage_weather_fixture.js').read_text()+'else '+(here/'weather_fixture.js').read_text()+"\n"+s[b:]
# Actual source branch via explicit query and duplicate world loading logic
# from repository-owned offline QA. The canonical pack loader is still run.
s=s.replace('location:{search:"?qa=1&damage=surface&car="+(process.env.RALLY_CAR||"works")}', 'location:{search:"?qa=1&damage=off&car="+(process.env.RALLY_CAR||"works")+(process.env.QA_WORLD?"&mode=world&x="+(process.env.WORLD_X||0)+"&z="+(process.env.WORLD_Z||0):"")}')
s=s.replace('parseCockpitVariant};})();', 'parseCockpitVariant,RallyWorld,RallyWorldAssets,RallyWorldWeather,WorldRender,rallyPreviewInput,nt,rallyWiperContacts,Tn};})();')
w=(repo/'tools/world/trace_world_v62.cjs').read_text();start=w.index('Object.assign(assets,{"course.json":ctx.qa.RallyWorld.createCourse()');end=w.index('if(ctx.qa.RallyStage?.sedan)',start)
s=s.replace('if(ctx.qa.RallyStage?.sedan)', 'if(process.env.QA_WORLD){'+w[start:end]+'}\nif(ctx.qa.RallyStage?.sedan)',1)

# Native Node worker-thread adapter for the production tile worker protocol.
# The renderer's JS receives the actual typed messages and stable fingerprint.
s=s.replace('vm.createContext(ctx);',"""let weatherWorkers=[];
if(process.env.QA_WORLD_WORKERS){
 const {Worker}=require('node:worker_threads');
 const bridge=`const {parentPort,workerData}=require('node:worker_threads'),fs=require('fs');globalThis.postMessage=(v,t)=>parentPort.postMessage(v,t);new Function('module',fs.readFileSync(workerData.path,'utf8'))(undefined);parentPort.on('message',data=>globalThis.onmessage({data}));`;
 class WorkerAdapter{constructor(url){const name=path.basename(String(url));if(!/^world-geometry-worker-[a-f0-9]{16}\\.js$/.test(name))throw Error('unexpected worker '+name);this.worker=new Worker(bridge,{eval:true,workerData:{path:path.resolve('dist',name)}});weatherWorkers.push(this.worker);this.worker.on('message',v=>this.onmessage?.({data:v}));this.worker.on('error',e=>this.onerror?.(e));this.worker.on('messageerror',e=>this.onmessageerror?.(e));}postMessage(v,t){this.worker.postMessage(v,t);}terminate(){return this.worker.terminate();}}
 Object.assign(ctx,{Worker:WorkerAdapter,URL,Float32Array,Float64Array,Uint16Array,Uint32Array,Int32Array,Uint8Array,ArrayBuffer,navigator:{hardwareConcurrency:8,deviceMemory:8}});
}
vm.createContext(ctx);""",1)
s=s.replace("fs.closeSync(fd);fs.writeFileSync(out+'.json'", "for(const w of weatherWorkers)w.terminate();fs.closeSync(fd);fs.writeFileSync(out+'.json'")
s=s.replace('const commands=[],fd=', 'Object.assign(constants,{ZERO:0,ONE:1,ALPHA:0x1906,DEPTH_COMPONENT:0x1902});const commands=[],fd=',1)
# Optional prewarm world's real baked terrain/lake resources; for native QA
# local fetch adapter serves the specific authorized file. Renderer can run
# cooperative warm path when browser Workers are unavailable.
s=s.replace('const canvas={getContext:()=>gl},renderer=', """if(process.env.QA_WORLD){ctx.fetch=async (url)=>{const rel=String(url).replace(/^https?:\\/\\/[^/]+\\//,'');const file=path.resolve('dist',rel);if(!file.startsWith(path.resolve('dist')+path.sep)||!fs.existsSync(file))return new Response(null,{status:404});return new Response(fs.readFileSync(file),{status:200})};ctx.setTimeout=setTimeout;ctx.clearTimeout=clearTimeout;ctx.URL=URL;ctx.scheduler={yield:()=>new Promise(r=>setImmediate(r))};ctx.document.baseURI='http://localhost/';}
const canvas={getContext:()=>gl},renderer=""")
# Native timing labels reuse original QA format; shot marker for each frame.
(here/'trace_weather.cjs').write_text(s)

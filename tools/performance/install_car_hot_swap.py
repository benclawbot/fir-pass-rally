#!/usr/bin/env python3
"""Install Rally World's world-resident vehicle switching into a V74-derived dist/rally.js.
Usage: python3 hot-swap-patch.py path/to/dist/rally.js
Atomic at the file level. Anchors are checked; an unexpected revision is not overwritten.
"""
from pathlib import Path
import sys, os
target=Path(sys.argv[1]) if len(sys.argv)==2 else None
if not target: raise SystemExit(__doc__)
s=target.read_text()
marker='/* RALLY_RESIDENT_CAR_SWITCH_V75 */'
if marker in s: print('Vehicle hot switching is already installed.');sys.exit()
def rep(a,b):
 global s
 n=s.count(a)
 if n!=1: raise ValueError(f'Expected 1 exact anchor, got {n}: {a[:170]}')
 s=s.replace(a,b,1)

rep('const [power,steering,adhesion,inertia]=profiles[choice];\nconst sedan={...fleet[choice],id:choice,power,steering,adhesion,inertia};\nfunction unpackSedan(bytes){',"""function describeVehicle(id){
 if(!Object.hasOwn(fleet,id)||!Object.hasOwn(profiles,id))throw Error("Unknown car");
 const [power,steering,adhesion,inertia]=profiles[id];return {...fleet[id],id,power,steering,adhesion,inertia};
}
let sedan=describeVehicle(choice);
function unpackSedan(bytes,sedanSpec=sedan){""")
rep('n!==sedan.vertices||stride!==(sedan.paint?32:24)||count!==3*sedan.triangles','n!==sedanSpec.vertices||stride!==(sedanSpec.paint?32:24)||count!==3*sedanSpec.triangles')
rep('dryRain,files,sedan,fleet,chaseFrame','dryRain,files,get sedan(){return sedan},describeVehicle,activateVehicle(spec){sedan=spec},fleet,chaseFrame')
rep('uniform vec4 carHeading;','uniform vec4 carHeading;\nuniform vec2 carHub;')
rep('vec2 bodyExtent=vec2(${glFloat((sedan.track??.785)+.16)},${glFloat((sedan.half??1.275)+.94)});\n vec2 hubs=vec2(${glFloat(sedan.track??.785)},${glFloat(sedan.half??1.275)});','vec2 hubs=carHub;vec2 bodyExtent=hubs+vec2(.16,.94);')
rep('if(u.carHeading)gl.uniform4f(u.carHeading,','if(u.carHub)gl.uniform2f(u.carHub,sedan.track??.785,sedan.half??1.275);\n  if(u.carHeading)gl.uniform4f(u.carHeading,')
rep('function vehicleFS(k){','function vehicleFS(k,sedanSpec=sedan){')
rep('const id=sedan.id||"works";','const id=sedanSpec.id||"works";')
# vehicleFS is the only remaining occurrence of this template expression.
assert s.count('${(sedan.half??1.275).toFixed(4)}')==3
s=s.replace('${(sedan.half??1.275).toFixed(4)}','${(sedanSpec.half??1.275).toFixed(4)}')
start=' const buffers=unpackSedan(mesh),vao=gl.createVertexArray();'
end=' const car=compile("Works paint",vehicleVS,vehicleFS(k));'
old=s[s.index(start):s.index(end)+len(end)]
rep(old,""" // World, trail, shadows, probes and environment pipelines outlive the player's body.
 const paintPrograms=new Map();
 function stageBody(bytes,spec){
  const buffers=unpackSedan(bytes,spec),roofCull=stage?.world?roofCullRanges(buffers):null;
  let car=paintPrograms.get(spec.id);if(!car){car=compile("Works paint",vehicleVS,vehicleFS(k,spec));paintPrograms.set(spec.id,car);}
  const vao=gl.createVertexArray(),vb=gl.createBuffer(),ib=gl.createBuffer();
  const dispose=()=>{gl.deleteVertexArray(vao);gl.deleteBuffer(vb);gl.deleteBuffer(ib);};
  try{
   if(!vao||!vb||!ib)throw Error("Car graphics allocation failed");
   gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,buffers.vertices,gl.STATIC_DRAW);
   for(const [index,count,type,offset] of [[0,3,gl.FLOAT,0],[1,4,gl.SHORT,12],[2,4,gl.UNSIGNED_BYTE,20]]){
    gl.enableVertexAttribArray(index);gl.vertexAttribPointer(index,count,type,index!==0,buffers.stride,offset);
   }
   if(spec.paint){gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.FLOAT,false,32,24);}
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,buffers.index,gl.STATIC_DRAW);
   return {buffers,vao,roofCull,car,dispose};
  }catch(err){dispose();throw err}
 }
 let currentBody=stageBody(mesh,sedan),{buffers,vao,roofCull,car}=currentBody;
 function commitBody(next){
  const old=currentBody;currentBody=next;({buffers,vao,roofCull,car}=next);shadowCache=null;old.dispose();
 }""")
rep('return {prepare,cast,paint,reflection};','return {prepare,cast,paint,reflection,stageBody,commitBody};')

rep('async function kl(r){\n if(r===RallyStage.sedan.file){','async function kl(r,spec=RallyStage.sedan){\n if(r===spec.file){')
rep('!==RallyStage.sedan.sha256)throw Error("Car model failed its integrity check");','!==spec.sha256)throw Error("Car model failed its integrity check");')

# Use an ownership handle specifically for the cabin VAO; leave all terrain VAOs as-is.
rep('let earthVBO;function q(','''function prepareCabinGPU(mesh){
 const vao=t.createVertexArray();let vb,ib;
 const dispose=()=>{t.deleteVertexArray(vao);if(vb)t.deleteBuffer(vb);if(ib)t.deleteBuffer(ib)};
 try{
  if(!vao)throw Error("Cockpit allocation failed");t.bindVertexArray(vao);
  vb=J(mesh.vertices||e["cabin.raw"]);ib=J(mesh.indices,D);if(!vb||!ib)throw Error("Cockpit buffer allocation failed");
  X([3,3,2,3,1,4],64);return {vao,dispose};
 }catch(err){dispose();throw err}
}let earthVBO;function q(''')
rep('he=q(cockpit.vertices||e["cabin.raw"],[...$,4],cockpit.indices),','cabinGPU=prepareCabinGPU(cockpit),he=cabinGPU.vao,')
rep('const textures={...An,...extra};','let vehicleLivery=null;\nconst textures={...An,...extra};')
rep('let E=e[L];at(x,!0,!0),t.texImage2D','let E=e[L];const tex=at(x,!0,!0);if(x==="livery")vehicleLivery=tex;t.texImage2D')
a='const exterior=RallyStage.makeVehicle(t,e[RallyStage.sedan.file],terrain,l,$e,h);'
rep(a,a+'''
// Stage replacement assets off to the side, then commit synchronously. No world create/prewarm,
 // no touch to navigation, traffic, weather, course clock, motion or the terrain streaming window.
function installWorldCar(spec,assets){
 if(!worldMode||!spec||t.isContextLost())throw Error("Cannot change car in this session");
 const previous=RallyStage.sedan,previousRig=activeCockpitVariant;
 let nextBody=null,nextCabin=null,nextTexture=null,rig=null,installed=false;
 try{
  nextBody=exterior.stageBody(assets.mesh,spec);
  // cabinView chooses a fallback or imported mount. Do not leak its staging state on error.
  activeCockpitVariant=null;
  const cabin=cabinView({"cabin.raw":e["cabin.raw"],"indices.raw":e["indices.raw"],"cabin.json":e["cabin.json"],"cabin.variant":assets.variant});
  rig=activeCockpitVariant;activeCockpitVariant=previousRig;
  nextCabin=prepareCabinGPU(cabin);
  nextTexture=at("livery",true,true);if(!nextTexture)throw Error("Car paint texture allocation failed");
  if(assets.paint)t.texImage2D(U,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,assets.paint);
  else t.texImage2D(U,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
  if(n&&!s)t.texParameterf(U,n.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,t.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  t.generateMipmap(U);
  if(t.isContextLost())throw Error("Graphics context lost while changing car");
  const oldCabin=cabinGPU,oldLivery=vehicleLivery;
  exterior.commitBody(nextBody);cabinGPU=nextCabin;he=nextCabin.vao;Le=cabin.groups;cockpit=cabin;
  vehicleLivery=nextTexture;activeCockpitVariant=rig;RallyStage.activateVehicle(spec);
  installed=true;Fi="";cachedCabinEye=null;oldCabin.dispose();if(oldLivery)t.deleteTexture(oldLivery);
  delete e[previous.file];delete e[previous.paint];delete e["cabin.variant"];
 }finally{
  if(!installed){activeCockpitVariant=previousRig;nextBody?.dispose();nextCabin?.dispose();if(nextTexture)t.deleteTexture(nextTexture);$e("livery");t.bindTexture(U,vehicleLivery);}
  t.bindVertexArray(null);
 }
}''')
rep('return{prewarmWorld:worldRender?', 'return{installWorldCar:worldMode?installWorldCar:null,prewarmWorld:worldRender?')

# Reuse the ambience, worklet, limiter and actual audio context. Only replace the engine buffers.
# The recorded-engine source template may already carry the lifecycle guards.
rec=s[s.index('class RallyRecordedEngine',s.index('/* RECORDED_DRIVETRAIN */')):s.index('/* END_RECORDED_DRIVETRAIN */')]
rec_guards=['const comp=this.compressor=ctx.createDynamicsCompressor();comp.threshold.value=-8;', "if(ctx.state==='closed'||this.disposed)return;", "if(ctx.state!=='closed'&&!this.disposed){this.ready=true;onReady();}", 'dispose(){\n  this.disposed=true;this.ready=false;']
rec_present=[k in rec for k in rec_guards]
if any(rec_present) and not all(rec_present): raise ValueError("Partially upgraded RallyRecordedEngine template")
if not all(rec_present):
 rep('const comp=ctx.createDynamicsCompressor();comp.threshold.value=-8;', 'const comp=this.compressor=ctx.createDynamicsCompressor();comp.threshold.value=-8;')
 rep("if(ctx.state==='closed')return;\n    const entry={...t,buffer:b};", "if(ctx.state==='closed'||this.disposed)return;\n    const entry={...t,buffer:b};")
 rep("if(ctx.state!=='closed'){this.ready=true;onReady();}return this;", "if(ctx.state!=='closed'&&!this.disposed){this.ready=true;onReady();}return this;")
 rep(' get(kind){return Array.from(this.tracks.values()).filter(t=>t.kind===kind);}', ''' dispose(){
  this.disposed=true;this.ready=false;
  for(const t of this.tracks.values()){if(t.source){try{t.source.stop();t.source.disconnect()}catch{}}}
  for(const v of this.voices){try{v.s.stop()}catch{}}
  this.tracks.clear();this.bus.disconnect();this.compressor?.disconnect();
 }
 get(kind){return Array.from(this.tracks.values()).filter(t=>t.kind===kind);}''')
rep("const names=[car,'jump','land','crash','scrape','gravel','snow','wind','rain','meadow','spray','skid'];\n  this.loaded=Promise.allSettled(names.map(async name=>{",'''this.carTicket=0;
  const names=[car,'jump','land','crash','scrape','gravel','snow','wind','rain','meadow','spray','skid'];
  this.loadOne=async(name,isCar,ticket)=>{
   if(isCar&&name!==this.car)return;''')
rep("if(ctx.state==='closed')return;\n   const rec=this.bank[name]={buffer};", "if(ctx.state==='closed'||(isCar&&(ticket!==this.carTicket||name!==this.car)))return;\n   const rec=this.bank[name]={buffer};")
rep("if(name===car){\n    const f=ctx.createBiquadFilter();", "if(isCar){\n    const f=ctx.createBiquadFilter();")
rep("})).then(res=>{this.failed=res.filter(r=>r.status==='rejected').length});\n }\n cue(name,gain,rate,now){",'''};
  this.loaded=Promise.allSettled(names.map(name=>this.loadOne(name,name===car,0))).then(res=>{this.failed=res.filter(r=>r.status==='rejected').length});
 }
 changeCar(id){
  if(this.car===id)return;
  const old=this.bank[this.car];delete this.bank[this.car];this.car=id;
  if(old?.node){try{old.gain.cancelScheduledValues(this.ctx.currentTime);old.gain.setTargetAtTime(0,this.ctx.currentTime,.008);old.node.stop(this.ctx.currentTime+.035);old.node.onended=()=>old.node.disconnect()}catch{}}
  this.loadOne(id,true,++this.carTicket).catch(e=>console.warn("Car engine sample unavailable:",e.message));
 }
 cue(name,gain,rate,now){''')
rep(" wake(){\n  if(this.muted||document.hidden)return;",''' changeCar(id){
  const c=this.ctx;if(!c||c.state==="closed")return;
  this.scene?.changeCar(id);this.recorded?.dispose();this.recorded=null;this.recordedMix=null;
  if(rallyRecordedProfiles[id]&&typeof fetch==="function"&&c.decodeAudioData)this.recorded=new RallyRecordedEngine(c,this.gain,id,()=>{if(c===this.ctx){this.send();this.level(true)}});
  this.send();this.level(true);
 }
 wake(){
  if(this.muted||document.hidden)return;''')

rep('const RallyNav=(()=>{',r'''/* RALLY_RESIDENT_CAR_SWITCH_V75 */
let residentCarJob=null;
function switchResidentCar(id){
 if(!T?.c?.world||!Et?.installWorldCar)return Promise.reject(Error("Open World is not ready"));
 if(residentCarJob)return residentCarJob.id===id?residentCarJob.promise:Promise.reject(Error("Another car is being fitted"));
 if(RallyStage.sedan.id===id)return Promise.resolve(false);
 const car=T,renderer=Et,spec=RallyStage.describeVehicle(id);
 let ticket={id,promise:null};
 ticket.promise=(async()=>{
  let paint=null;
  try{
   // All requests settle before cleanup so a late bitmap after a failed sibling cannot leak.
   const [mesh,bitmap,variant]=await Promise.allSettled([kl(spec.file,spec),
    spec.paint?kl(spec.paint,spec):Promise.resolve(null),
    cockpitVariants[spec.id]?loadCockpitVariant(spec.id).catch(err=>{console.warn("Using original cockpit fallback:",err.message);return null}):Promise.resolve(null)]);
   if(bitmap.status==="fulfilled")paint=bitmap.value;
   if(mesh.status==="rejected")throw mesh.reason;if(bitmap.status==="rejected")throw bitmap.reason;if(variant.status==="rejected")throw variant.reason;
   if(T!==car||Et!==renderer||!T.c.world)throw Error("The active drive changed");
   renderer.installWorldCar(spec,{mesh:mesh.value,paint,variant:variant.value});
   if((id==="bmw"||id==="ferrari")&&typeof ze==="boolean"){ze="chase";Xs()}
   try{ee.changeCar(id)}catch(err){console.warn("Car audio:",err.message)}
   try{
    const u=new URL(location.href);u.searchParams.set("car",id);u.searchParams.set("view",cameraName());
    u.searchParams.set("x",T.c.pose.x.toFixed(3));u.searchParams.set("z",T.c.pose.y.toFixed(3));history.replaceState(history.state,"",u.href);
   }catch{}
   try{localStorage.setItem("firPass.car",id);localStorage.setItem("firPass.worldCar",id)}catch{}
   Xt=true;return true;
  }finally{paint?.close();if(residentCarJob===ticket)residentCarJob=null}
 })();residentCarJob=ticket;return ticket.promise;
}
const RallyNav=(()=>{''')
rep("editing='from',moveStart=false,installed=false", "editing='from',moveStart=false,routeEdited=false,installed=false")
rep('start=active?pos():snap(center);finish=route&&!done?route.finish:null;moveStart=false;', 'start=active?pos():snap(center);finish=route&&!done?route.finish:null;moveStart=false;routeEdited=false;')
rep("el('nav-reset').onclick=()=>{finish=null;plan=null;", "el('nav-reset').onclick=()=>{routeEdited=true;finish=null;plan=null;")
rep("function pick(p){\n  if(editing", "function pick(p){\n  routeEdited=true;if(editing")
rep(""" function apply(launch,close){
  if(finish&&!plan)return;
  if(active&&!moveStart&&el('world-map-car').value===RallyStage.sedan.id&&!Greenvale.active){
   follow(plan);const u=new URL(location.href);save(u,finish);history.replaceState(history.state,'',u.href);close();if(Se)rt(false)
  }else launch(start,false,finish);
 }""",""" let fitting=false;
 async function apply(launch,close){
  if(fitting||finish&&!plan)return;
  const id=el('world-map-car').value,changed=id!==RallyStage.sedan.id;
  if(active&&!moveStart&&(changed||!Greenvale.active)){
   const btn=el('world-map-spawn'),select=el('world-map-car');fitting=true;
   try{
    if(changed){btn.disabled=select.disabled=true;btn.textContent='Changing car…';await switchResidentCar(id)}
    // Opening the map to change cars must not restart an event or rewind an existing route.
    if(routeEdited&&!Greenvale.active){follow(plan);const u=new URL(location.href);save(u,finish);history.replaceState(history.state,'',u.href)}
    close();if(Se)rt(false)
   }catch(err){st('Could not change car: '+(err?.message||err));}
   finally{if(changed)btn.disabled=select.disabled=false;fitting=false;}
  }else launch(start,false,finish);
 }""")
rep('cards=V("cars"),active=RallyStage.sedan.id;', 'cards=V("cars");let active=RallyStage.sedan.id,fitting=false;')
rep('picked=id;preview(id);','if(fitting)return;picked=id;preview(id);')
rep('id===active?"Current car":T.demo||T.done?', 'id===active?"Current car":T.c.world?"Keeps your position, route and weather":T.demo||T.done?')
rep('choose(active);menu.showModal();','active=RallyStage.sedan.id;choose(active);menu.showModal();')
rep('V("accept-car").onclick=()=>{\n  if(active===picked){menu.close();return}', '''V("accept-car").onclick=async()=>{
  if(fitting)return;
  if(RallyStage.sedan.id===picked){menu.close();return}
  if(T.c.world){
   const button=V("accept-car"),id=picked;fitting=true;button.disabled=true;
   button.textContent="Changing car…";V("car-note").textContent="Loading this car only. Your world stays here.";
   try{await switchResidentCar(id);active=RallyStage.sedan.id;menu.close();}
   catch(err){V("car-note").textContent="Could not change car: "+(err?.message||err);button.textContent="Try again";}
   finally{fitting=false;button.disabled=false;}return;
  }''')
# Scene-specific labels: preserve active event and GPS rather than promise a new route.
rep("el('world-map-spawn').textContent=finish?'Start route':", "el('world-map-spawn').textContent=active&&!moveStart&&el('world-map-car').value!==RallyStage.sedan.id?(routeEdited&&!Greenvale.active&&finish?'Change car & start route':'Change car & resume'):finish?'Start route':")
rep('el.value=worldCarIds[(i+dir+worldCarIds.length)%worldCarIds.length];}', 'el.value=worldCarIds[(i+dir+worldCarIds.length)%worldCarIds.length];if(opened)draw();}')
rep('V("world-map-spawn").onclick=()=>RallyNav.apply(spawn,close);','V("world-map-car").onchange=draw;V("world-map-spawn").onclick=()=>RallyNav.apply(spawn,close);')
rep('for(const file of new Set(Object.values(textures)))e[file].close();','''for(const file of new Set(Object.values(textures)))e[file].close();
if(worldMode&&!vehicleLivery){vehicleLivery=at("livery",true,true);t.texImage2D(U,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));t.generateMipmap(U);}''')
# No changes to the WRC selector's stage/restart policy.
temp=target.with_name(target.name+'.hot-swap.tmp');temp.write_text(s);os.replace(temp,target)
print(f'Installed resident car switching into {target} ({len(s)} characters).')

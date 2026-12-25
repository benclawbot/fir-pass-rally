// Compare the production shader factories before/after across 4 cars x 8 WRC stages,
// 2 HDR paths, plus capture, reversal, frame-rate and screen-space camera determinant checks.
'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto');
const [base='dist/rally-7bf11500113edec0.js',edited='dist/rally.js']=process.argv.slice(2);
function load(file,id){
 let src=fs.readFileSync(file,'utf8');
 const ctx={console,TextDecoder,URLSearchParams,location:{search:'?car='+id},matchMedia:()=>({matches:false}),innerWidth:960,innerHeight:540,devicePixelRatio:1,addEventListener(){},document:{createElement:()=>({getContext:()=>({})})}};
 vm.createContext(ctx);const cut=src.indexOf('var Cn=');assert(cut>0);src=src.slice(0,cut).replace('makeVehicle,chaseLens}', 'makeVehicle,chaseLens,qaVehicleFS:vehicleFS}');
 vm.runInContext(src+';globalThis.qa={RallyStage,O,Bs,zs,RallyWorldWeather,RallyWorldExtreme,rallyHdrShader,rallyLensAA};})();',ctx);return ctx;
}
const stages=['fir-pass','ouninpohja','fafe','monte-lerno','turini-entrevaux','vargasen','panzerplatte','sweet-lamb'];
let count=0,baseHash=crypto.createHash('sha256'),afterHash=crypto.createHash('sha256'),worldVariants=0;
for(const id of ['works','a3','gr','i20','bmw','ferrari']){
 const b=load(base,id),e=load(edited,id);
 function prepared(ctx,st,name,world,hdr){
  const {RallyStage:R,Bs,zs,RallyWorldWeather:weather,RallyWorldExtreme:extreme,rallyHdrShader:encode,rallyLensAA:AA}=ctx.qa;
  let src=name==='Works paint'?R.qaVehicleFS(st.typ):name==='Chase lens'?R.chaseLens:name==='Windscreen'?Bs:zs;
  src=R.shade(name,src,st);if(world){src=extreme.shade(name,weather.shade(name,ctx.WorldRender.shade(name,src)),false,false);if(ctx.RallyWorldOptics)src=ctx.RallyWorldOptics.shade(name,src)}
  return AA(name,encode(name,src,hdr));
 }
 for(const stage of stages){
  const st=b.qa.RallyStage.find(stage);assert.equal(st.id,stage);
  if(id==='bmw'||id==='ferrari')continue;
  for(const name of ['Works paint','Chase lens','Windscreen','Lens'])for(const hdr of [false,true]){
    const a=prepared(b,st,name,false,hdr),z=prepared(e,st,name,false,hdr);
    assert.equal(z,a,id+' '+stage+' '+name);baseHash.update(a);afterHash.update(z);count++;
  }
 }
 const worldStage={...e.qa.RallyStage.find('ouninpohja'),id:'open-world',world:true};
 for(const hdr of [false,true]){
  const paint=prepared(e,worldStage,'Works paint',true,hdr),lens=prepared(e,worldStage,'Chase lens',true,hdr),glass=prepared(e,worldStage,'Windscreen',true,hdr);
  assert(paint.includes('worldFilm')&&paint.includes('worldPowder')&&paint.includes('localIBL(R,clearRough')&&paint.includes('budget*=1.+worldFilm'));
  assert(lens.includes('rwMotion')&&lens.includes('rwDepthAccept')&&!lens.includes('vec2 away=uv-vec2(.5,.57)'));
  assert(glass.includes('uniform highp sampler2D sceneDepth;')&&glass.includes('rwMotion(center,z0')&&!glass.includes('extent=q*speed'));
  worldVariants+=3;
 }
 if(id!=='works')continue;
 const {O}=e.qa,cam=e.RallyWorldOptics.camera(O);const idm=new O();
 const p=(t,v,offset,angle=0,mode={})=>({t,vel:v,chase:true,world:new O().makeRotationZ(angle).multiply(new O().makeTranslation(-offset,0,0)).elements,...mode});
 cam.step(p(0,45,0),true,false,1440);assert.equal(cam.params[0],0,'first frame');
 cam.step(p(1/60,45,.75),false,false,1440);assert(Math.abs(cam.project.elements[12]-.75)<1e-9);assert(Math.abs(cam.params[0]-.57)<.00001,'physical shutter, 60 Hz');
 cam.step(p(1/60+1/30,45,2.25),false,false,1440);assert(Math.abs(cam.project.elements[12]-1.5)<1e-9);assert(Math.abs(cam.params[0]-.285)<.00001,'same shutter, 30 Hz');assert(Math.abs(1.5*cam.params[0]-.75*.57)<1e-9);
 cam.step(p(.07,0,2.25),false,false,1440);assert.equal(cam.params[0],0,'parked');
 cam.step(p(.086,11,2.25,.16),false,false,1440);assert(Math.abs(cam.project.elements[1])>.1,'turning camera');
 cam.step(p(.106,42,2.25,.16,{roof:true}),false,false,1440);assert.equal(cam.params[0],0);
 cam.step(p(.116,45,2.75,.16,{roof:true}),true,false,1440);assert.equal(cam.params[0],0,'teleport');
 cam.step(p(3,45,4),false,false,1440);assert.equal(cam.params[0],0,'stalled');
 cam.step(p(1,45,4),false,false,1440);assert.equal(cam.params[0],0,'rewound');
}
// V62 hard-coded analytic traffic sky is gone, actual emitted material contains both complete scene atlases.
const traffic=fs.readFileSync('tools/world/traffic-render.js','utf8'),live=fs.readFileSync(edited,'utf8');
assert(live.includes(traffic.trim()));for(const n of ['textureLod(npcPrevious','textureLod(npcLive','texture(npcSun','npcFinish.x','npcFinish.y','clamp(sqrt(rough','return {draw,traffic,setProbe}'])assert(traffic.includes(n),n);
const a=baseHash.digest('hex'),z=afterHash.digest('hex');assert.equal(a,z);
console.log(JSON.stringify({wrcShaderVariantsIdentical:count,wrcSha256:z,worldShaderVariantsValidated:worldVariants,shutterContracts:'cuts/parked/reverse-time/30/60Hz/projection/turns/camera-switch passed'}));

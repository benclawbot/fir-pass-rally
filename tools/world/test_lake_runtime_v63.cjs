'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(process.argv[2]||'dist/rally.js','utf8');
const ctx={console,TextDecoder,URLSearchParams,location:{search:'?mode=world&x=0&z=0'},matchMedia:()=>({matches:false}),innerWidth:960,innerHeight:540,devicePixelRatio:1,addEventListener(){},document:{createElement(){return {getContext(){return {}}}}}};
vm.createContext(ctx);const cut=src.indexOf('var Cn=');assert(cut>0);vm.runInContext(src.slice(0,cut)+';globalThis.qa={RallyWorld,WorldRender:globalThis.WorldRender,WorldLake:globalThis.WorldLake};})();',ctx);
const {RallyWorld,WorldRender,WorldLake}=ctx.qa,w=RallyWorld.get();assert.equal(w.lakes.length,12);assert(WorldLake&&WorldRender);
let n=0,wet=0,dry=0,maxCross=0,maxWaterDelta=0;
for(const lake of w.lakes){
 const stride=Math.max(1,Math.floor(lake.shoreline.length/20));
 for(let i=0;i<lake.shoreline.length;i+=stride){
  const s=lake.shoreline[i];let prev=null;
  for(let offset=-1;offset<=1.00001;offset+=.1){
   const x=s.x+s.nx*offset,z=s.z+s.nz*offset,geo=w.lakeAt(x,z),h=WorldRender.driveHeight(w,x,z);
   assert(Number.isFinite(h));assert.equal(geo.lake.name,lake.name);
   if(offset<-.11){assert(geo.water);wet++;maxWaterDelta=Math.max(maxWaterDelta,Math.abs(h-lake.level));}
   if(offset>.11){assert(!geo.water);dry++;}
   if(prev!==null)maxCross=Math.max(maxCross,Math.abs(h-prev));prev=h;n++;
  }
 }
}
assert(n>4000&&wet>1000&&dry>1000&&maxCross<.10&&maxWaterDelta<.35);
console.log(JSON.stringify({runtimeShoreContactSamples:n,wet,dry,maxStepPer10cm:maxCross,maxShallowContactDepth:maxWaterDelta},null,2));

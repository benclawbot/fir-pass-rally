'use strict';
// Contracts for the material-only pass; native filters are tested on the
// actual stage draw stream with trace_stage.cjs + replay_stage.py.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const previous=fs.readFileSync('dist/rally-4027e35a335e515c.js','utf8');
const current=fs.readFileSync('dist/rally.js','utf8');
const road=fs.readFileSync('tools/stages/road.js','utf8');
const terrain=fs.readFileSync('tools/stages/materials.js','utf8').split('function terrainMaterial(k){')[1].split('function foliageColour(k){')[0];
assert(current.includes(road)&&current.includes(terrain),'authored + runtime materials differ');
function boot(src){
 const c={TextDecoder,URLSearchParams,console},end=src.indexOf('var Cn=');
 assert(end>0);vm.runInNewContext(src.slice(0,end)+';globalThis.stage=RallyStage;})();',c);return c.stage;
}
const a=boot(current),b=boot(previous),reads=s=>(s.match(/\btexture(?:Lod|Grad)?\s*\(/g)||[]).length;
for(const st of a.all){
 const stage=st.id==='fir-pass'?undefined:st;
 const shader=a.shade('Asphalt','',stage),prior=b.shade('Asphalt','',stage);
 // No new per-surface texture taps even on wet stages.
 assert.equal(reads(shader),reads(prior),st.id+' gained shader texture taps');
 assert.deepEqual(Object.entries(a.maps(stage)),Object.entries(b.maps(stage)),st.id+' changed material asset/sampler inventory');
 assert(shader.includes('max(length(mdx),length(mdy))'),'missing derivative footprint');
 assert(shader.includes('if(visibleBeds>.001 && drySolid>.001)'),'unresolved surface detail has no gate');
 assert(shader.includes('float coverage=clamp(footprintM*grainCells'),'unfiltered analytic facet');
 assert(shader.includes('texture(roadScan,chipUV)'), 'no independently oriented scanned aggregate');
 // Rain basins are fixed in world/route space, with a real scene mirror.
 if(['fir-pass','sweet-lamb'].includes(st.id)){
  assert(shader.includes('water=max(water,.985*puddle)')&&shader.includes('strength=mix(strength,.52+.43*glance,puddle)'));
  assert(shader.includes('(1.-puddle)*(1.-.48*smoothFilm)')&&shader.includes('mirror*vec4(P,1.)'));
 }else assert(!shader.includes('roadBasin('),st.id+' has rain basins on dry material');
 if(st.id==='sweet-lamb')assert(shader.includes('(1.-ford)*(1.-puddle)'), 'added microrelief over the water crossing');
 if(st.id==='vargasen')assert(shader.includes('float crustRelief=')&&shader.includes('p*vec2(.32,.156)')&&shader.includes('mat2(roadX,vec2(-roadX.y,roadX.x))'),'snow strata do not follow the route');
 if(st.id==='fafe')assert(shader.includes('smallGrain*(1.-.72*black)'),'no tarmac transition');
}
assert.equal(a.all.length,8);
console.log('PASS: 8 substrate shaders; authoring/runtime agree, filtered relief, retained asset and texture-tap budgets, wet reflections and ford preserved, snow grooves follow route.');

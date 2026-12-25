'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('tools/stages/lighting.js','utf8');
const bundle=fs.readFileSync('dist/rally.js','utf8'),prior=fs.readFileSync('dist/rally-8e48b2f09245d6ab.js','utf8');
const climateStart=bundle.indexOf('const climates={'),lightEnd=bundle.indexOf('// A snapped orthographic depth texture',climateStart);
const scope=source.slice(source.indexOf('const climates={'),source.indexOf('// A snapped orthographic depth texture'));
assert.equal(bundle.slice(climateStart,lightEnd),scope,'authored lighting source must match canonical runtime');
const ctx={};vm.runInNewContext(scope+';globalThis.qa={climates,aerialProfiles,directionalAir,sceneryLight};',ctx);
const {climates,aerialProfiles,directionalAir,sceneryLight}=ctx.qa;
const prev={};vm.runInNewContext(prior.slice(prior.indexOf('const climates={'),prior.indexOf('// The broad dipped lamps and distance spots share the actual chassis pose.'))+';globalThis.climatesOld=climates;',prev);
const before=prev.climatesOld;
const air=(k,d,old=false)=>old?1-Math.exp(-before[k][4]*d-(k==='fir'||k==='wal'?.000077:.000010)*d*d):1-Math.exp(-climates[k][4]*d-aerialProfiles[k][1]*Math.max(0,d-aerialProfiles[k][0])**2);
for(const k of Object.keys(climates)){
 assert.equal(JSON.stringify(climates[k].slice(0,4)),JSON.stringify(before[k].slice(0,4)),'preserve sun position, ambient, direct irradiance and air chromaticity');
 assert.equal(climates[k][5],before[k][5],'sky panorama rotation unchanged');
 let previous=-1; for(let d=0;d<=1000;d+=2){const f=air(k,d);assert(f>=previous&&f>=0&&f<=1);previous=f}
 for(const d of [10,25,50,100])if(k==='alp')assert.equal(air(k,d),air(k,d,true));else assert(air(k,d)<air(k,d,true),k+' foreground extinction did not decrease');
 assert(air(k,1000)>.90,'distant aerial perspective lost');
 const shader=sceneryLight(k);
 assert(shader.includes('float far=max(0.,dist-'));
 assert(shader.includes('return mix(c,air,1.-smoothstep(-.26,-.052,r.z));'));
}
const smooth=(a,b,x)=>{let u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)};
const oldPhase=mu=>.095+.905*mu**3,phase=mu=>smooth(.30,.76,mu)*(.018+.982*mu**8);
assert.equal(phase(0),0);assert.equal(phase(.2),0);assert(phase(.5)<oldPhase(.5)*.1);assert.equal(phase(1),1);
for(const k of ['fin','por','sar']){
 const shader=sceneryLight(k);
 assert(shader.includes('float phase=smoothstep(.30,.76,mu)*(.018+.982*pow(mu,8.))'));
 assert(shader.includes('vis+=shaftVisibility(eye.xyz+dir*')&&shader.includes('if(phase>.001)'));
 assert(directionalAir[k][0]>0&&directionalAir[k][1]>40);
}
assert(sceneryLight('alp').includes('vec3 beamScatter=')&&sceneryLight('alp').includes('flare.w'));
const phys=t=>t.slice(t.indexOf('// The original no-metadata Fir Pass intentionally keeps its V7 mix bit for bit.'),t.indexOf('var Cn='));
assert.equal(phys(bundle),phys(prior),'V48 drive controls, physics and handling retained');
console.log('PASS: weather-specific distance density, reduced near haze, directional canopy rays, preserved key/sky irradiance, distant atmosphere and byte-identical V48 physics.');

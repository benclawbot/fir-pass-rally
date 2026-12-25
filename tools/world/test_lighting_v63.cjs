'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const base=process.argv[3]||'dist/rally-7bf11500113edec0.js',current=process.argv[2]||'dist/rally.js';
function boot(file){
 const src=fs.readFileSync(file,'utf8'),cut=src.indexOf('var Cn=');
 const q={console,TextDecoder,URLSearchParams,location:{search:''},matchMedia:()=>({matches:false}),innerWidth:960,innerHeight:540,devicePixelRatio:1,addEventListener(){},document:{createElement:()=>({getContext:()=>({})})}};
 vm.runInNewContext(src.slice(0,cut)+';globalThis.q={RallyStage,RallyWorldWeather,RallyWorld,WorldRender,src:{terrain:Pi,road:Fs,clouds:Us,foliage:Pi,tufts:Cs,cockpit:Os},methods:{hdr:rallyHdrShader}};})();',q);
 return q.q;
}
const b=boot(base),n=boot(current),pairs=[['Forest floor','terrain'],['Asphalt','road'],['Clouds','clouds'],['Foliage','foliage'],['Forest edge','tufts'],['Cockpit','cockpit']];
let exact=0;
for(const stage of b.RallyStage.all){
 const a=b.RallyStage.find(stage.id),c=n.RallyStage.find(stage.id);
 assert.equal(JSON.stringify(n.RallyStage.maps(c)),JSON.stringify(b.RallyStage.maps(a)),stage.id+' WRC maps differ');
 for(const [name,kind] of pairs){const first=b.RallyStage.shade(name,b.src[kind],a),second=n.RallyStage.shade(name,n.src[kind],c);for(const hdr of [false,true]){assert.equal(n.methods.hdr(name,second,hdr),b.methods.hdr(name,first,hdr));exact++;}}
}
const world=n.RallyWorld.get(),scene=n.RallyWorld.createCourse().stage,assets=n.RallyStage.maps(scene);
const extendedSky=assets.skyMap==='openworld/world-skylight-five-v63.png';assert(extendedSky||assets.skyMap==='openworld/world-skylight-three-v63.png');assert(!assets.skyRadiance);assert(fs.existsSync('dist/assets/'+assets.skyMap));assert(scene.world);assert(assets.roadScan);
const sample=(t,x,z)=>n.RallyWorldWeather.sample(t,{x,z,world});
for(const pos of [[-11246,-2602],[-3519,6480],[-10559,-7200]])for(let t=0;t<=3600;t+=4){
 const v=sample(t,...pos),old=b.RallyWorldWeather.sample(t,{x:pos[0],z:pos[1],world});for(const k of ['hour','cover','phase','condition','daylight','rain','snow','wetness','snowCover','fog','temperature'])assert.deepEqual(v[k],old[k],k);
 for(const rgb of [v.ambient,v.key,v.air,v.rad])for(const x of rgb)assert(Number.isFinite(x)&&x>=0&&x<4);
 assert(Math.abs(Math.hypot(...v.lightDir)-1)<1e-8);
}
const sun=sample(0,-11246,-2602),rain=sample(300,-11246,-2602),night=sample(1850,-11246,-2602);
const lum=x=>x[0]*.213+x[1]*.715+x[2]*.072,ratio=x=>lum(x.key)/lum(x.ambient);
assert(ratio(sun)>4);assert(ratio(rain)<1.2);assert(lum(night.key)<.012&&lum(night.ambient)<.035);assert.equal(night.daylight,0);assert(night.lamps>.99);
const g=n.RallyWorldWeather.shade('Clouds',n.RallyStage.shade('Clouds',n.src.clouds,scene));const t=n.RallyWorldWeather.shade('Forest floor',n.WorldRender.shade('Forest floor',n.RallyStage.shade('Forest floor',n.src.terrain,scene)));assert(g.includes('clearPlate*clearPlate*(6.*.66)')&&g.includes(extendedSky?'(v+2.)/5.':'(v+2.)/3.')&&g.includes('worldSkyDrift')&&!g.includes('float threshold=mix(.78,.30,worldWeather.x)'));
if(extendedSky){assert(g.includes('(av+3.)/5.')&&g.includes('(v+4.)/5.')&&g.includes('exp2(nc*8.)')&&g.includes('az-sunAz+.6001')&&!g.includes('float star=pow(rwHash(floor(r*770.))'));}
assert(t.includes('z3=1.-texture(sunDepth')&&t.includes('*.00072,.53,1.26')&&(t.includes('3.50)')||t.includes('3.70)'))&&!t.includes('sampleWeather('));
console.log(JSON.stringify({unchangedWRCPrograms:exact,unchangedWeatherStates:2703,sourceSky:assets.skyMap,directionalToAmbient:{sun:ratio(sun),overcast:ratio(rain),night:ratio(night)},nightAmbient:night.ambient,nightHeadlamps:night.lamps},null,2));

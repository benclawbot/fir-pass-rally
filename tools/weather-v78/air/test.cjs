'use strict';
/* Test actual installed air renderer's uniform/command submission and preserve
 * shader inputs for the native GLES fixture.  No mock-generated image. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'weather-air.js'),'utf8'),shader={};let submitted=[],uniforms={},draws=0,alloc=0,uploads=0;
const gl=new Proxy({VERTEX_SHADER:35633,FRAGMENT_SHADER:35632,COMPILE_STATUS:35713,LINK_STATUS:35714,
 createShader:a=>({a}),shaderSource:(s,x)=>shader[s.a]=x,getShaderParameter:()=>true,getProgramParameter:()=>true,createProgram:()=>({}),
 createVertexArray:()=>{alloc++;return{}},getUniformLocation:(_,n)=>n,bufferSubData:()=>{uploads++;},
 uniformMatrix4fv:(a,_,m)=>uniforms[a]=Array.from(m),uniform4f:(a,...v)=>uniforms[a]=v,uniform2f:(a,...v)=>uniforms[a]=v,
 drawArraysInstanced:(a,b,c,n)=>{draws++;submitted.push({n,u:JSON.parse(JSON.stringify(uniforms))});}
},{get:(o,k)=>k in o?o[k]:k===k.toUpperCase()?k:()=>{}});
const c={console};vm.createContext(c);vm.runInContext(src+';globalThis.build=rallyAirWeather;',c);
const cam=(eye,target)=>{
 const norm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0);
 const z=norm(eye.map((x,i)=>x-target[i])),x=norm(cross([0,0,1],z)),y=cross(z,x),view=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1],near=.05,far=1000,s=1/Math.tan(.52),p=[s*9/16,0,0,0,0,s,0,0,0,0,-(far+near)/(far-near),-1,0,0,-2*far*near/(far-near),0];
 const out=[];for(let i=0;i<4;i++)for(let j=0;j<4;j++)out.push(p[j]*view[4*i]+p[4+j]*view[4*i+1]+p[8+j]*view[4*i+2]+p[12+j]*view[4*i+3]);return out;
};
const f={t:3,world:cam([0,-4,2.7],[0,3,1.7]),eye:[0,-4,2.7],ambient:.75,weather:{elapsed:3,daylight:.8,rain:0,snow:0,wind:[0,0],extreme:{wind:[0,0],sandstorm:{local:0}}}};
const fx=c.build(gl,{typ:'fir'},false);const setup=alloc;assert.equal(setup,1);
for(let i=0;i<1000;i++)fx.draw(f,false,1280,720);assert.equal(draws,0);assert.equal(uploads,0);
const scenes={};function record(key,cut=false){const start=draws;fx.draw(f,cut,1280,720);assert.equal(draws-start,1);const v=submitted.at(-1);assert(v.n>0&&v.n<=1152);assert.equal(v.n,v.u.airCounts.slice(0,3).reduce((a,b)=>a+b,0));scenes[key]=v;}
f.weather.rain=1;record('parked-rain',true);
f.t+=1/60;f.weather.elapsed+=1/60;f.eye=[0,-3.4,2.7];f.world=cam(f.eye,[0,3.6,1.7]);record('fast-rain');
assert.notDeepEqual(scenes['fast-rain'].u.vp,scenes['fast-rain'].u.prevVP);
f.t+=1/60;f.weather.elapsed+=1/60;f.eye=[.11,-2.8,2.7];f.world=cam(f.eye,[1.7,3.9,1.7]);record('turning-rain');
f.t+=.1;f.weather.elapsed+=.1;f.weather.rain=0;f.weather.snow=1;f.weather.wind=[1.8,0];record('snow');
f.t+=.1;f.weather.elapsed+=.1;f.weather.snow=0;f.weather.extreme.sandstorm.local=1;f.weather.extreme.wind=[22,4];record('desert-dust');
f.t+=.1;f.weather.elapsed+=.1;f.weather.rain=1;f.weather.snow=1;record('mixed-cap');assert(scenes['mixed-cap'].n<=1152&&scenes['mixed-cap'].n>=1149);assert.equal(alloc,setup);
assert.equal(uploads,0);
const dry=c.build(gl,{typ:'ger',rain:false},true),wet=c.build(gl,{typ:'wal',rain:true},true),q={...f,weather:null};let prior=draws;
dry.draw(q,true,640,360);assert.equal(draws,prior);wet.draw(q,true,640,360);assert.equal(draws-prior,1);assert(wet.stats.instances<=512);
const fixturePath=path.join(__dirname,'shader-fixtures.json');
const baseline=process.argv[2]||path.resolve(__dirname,'../../../dist/rally-571cf4e9646fdaf6.js');
let old;
if(fs.existsSync(baseline)){const before=fs.readFileSync(baseline,'utf8'),a=before.indexOf(' const prec=`'),b=before.indexOf('`;\n function shade',a);if(a>=0&&b>a)old=before.slice(a+13,b);}
if(!old&&fs.existsSync(fixturePath))old=JSON.parse(fs.readFileSync(fixturePath,'utf8')).old;
assert(old,'Pass the archived V77 rally.js, or preserve the V77 shader fixture for the before/after.');
fs.writeFileSync(path.join(__dirname,'shader-fixtures.json'),JSON.stringify({vs:shader[35633],fs:shader[35632],old,scenes}));
console.log(JSON.stringify({dryFrames:1000,dryDraws:0,activeScenes:Object.keys(scenes),activeDrawsPerFrame:1,desktopMax:fx.stats.peak,smallTest:wet.stats.instances,vertexUploads:0,runtimeAllocations:0,relativeMotion:true,stageWeatherPreserved:true},null,2));

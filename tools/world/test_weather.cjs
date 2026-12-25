const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const ctx=vm.createContext({Math,console});
vm.runInContext(fs.readFileSync(__dirname+'/extreme.js','utf8')+'\n'+fs.readFileSync(__dirname+'/weather.js','utf8')+'\nglobalThis.api={RallyWorldWeather,RallyWorldExtreme}',ctx);
const {RallyWorldWeather:w,RallyWorldExtreme:e}=ctx.api,world=require('./geography.js').create(61),weathers=new Set(),phases=new Set();let n=0;
for(let t=0;t<3600;t+=5)for(const z of [-7500,-3800,0,4000,7500])for(const x of [-10500,0,9000]){
 const r=w.sample(t,{x,z,world});weathers.add(r.condition);phases.add(r.phase);for(const k of ['cover','rain','snow','fog','wetness','snowCover','daylight','lamps'])assert(r[k]>=0&&r[k]<=1,k);assert(Math.abs(Math.hypot(...r.sun)-1)<1e-6);assert(Number.isFinite(r.hour));n++;
}
assert.equal(weathers.size,5);assert.equal(phases.size,5);assert.equal(w.sample(3600).timeLabel,w.sample(0).timeLabel);
let ext=0,maxWind=0,maxSand=0;
for(let t=470;t<800;t+=3){let storm=e.sample(t,{world}).tornado,s=e.sample(t,{world,x:storm.x+storm.radius,z:storm.z}),far=e.sample(t,{world,x:storm.x+1500,z:storm.z});assert(far.tornado.local===0);maxWind=Math.max(maxWind,Math.hypot(...s.wind));assert(Number.isFinite(s.wind[0]));ext++;}
for(let t=1030;t<1390;t+=3){let storm=e.sample(t,{world}).sandstorm,z=8000,x=(storm.front-z*storm.nz-500)/storm.nx,s=e.sample(t,{world,x,z}),far=e.sample(t,{world,x,z:-7500});assert(far.sandstorm.local===0);maxSand=Math.max(maxSand,s.sandstorm.local);assert(Number.isFinite(s.wind[0]));ext++;}
assert(maxWind>55&&maxWind<82);assert(maxSand>.9);
const c={world,pose:{x:0,y:0},weatherElapsed:320},m={grip:.8,rough:.2,wet:0,snow:0,typ:'ger'},mat=w.updateMaterial(c,{grip:.8},m);assert(mat.grip<.8);
console.log({weatherCases:n,weathers:[...weathers],phases:[...phases],extremeCases:ext,maxWind,maxSand,wetGrip:mat.grip});

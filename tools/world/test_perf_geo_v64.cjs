'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),{performance}=require('perf_hooks');
const before=process.argv[2]||'dist/rally-9085042139620664.js',after=process.argv[3]||'dist/rally.js';
function boot(f){const src=fs.readFileSync(f,'utf8'),ctx={console,TextDecoder,URLSearchParams,location:{search:'?mode=world&x=-11246&z=-2602'},matchMedia:()=>({matches:false}),innerWidth:960,innerHeight:540,devicePixelRatio:1,addEventListener(){}};vm.createContext(ctx);vm.runInContext(src.slice(0,src.indexOf('var Cn='))+';globalThis.qa={RallyWorld,Sn,WorldRender};})();',ctx);const q=ctx.qa,w=q.RallyWorld.get();return {q,w};}
const a=boot(before),b=boot(after),data=[];
for(let i=0;i<6000;i++){const x=-16000+(i*1799.13)%32000,z=-9000+(i*1297.319)%18000;data.push([x,z]);}
for(const e of a.w.edges.filter((_,i)=>i%4===0))for(const p of e.points.filter((_,i)=>i%19===0))data.push([p.x,p.z]);
function canonical(r){return JSON.stringify(r,(k,v)=>k==='edge'||k==='lake'?v?.id:v);}
let n=0;for(const [x,z] of data){for(const q of [w=>w.lakeAt(x,z),w=>w.biomeMix(x,z),w=>w.nearestRoad(x,z,65),w=>w.nearestRoad(x,z,1200),w=>w.sample(x,z),w=>w.terrainHeight(x,z)]){assert.equal(canonical(q(a.w)),canonical(q(b.w)));n++;}}
function perf(A){const t=performance.now();let sum=0;for(let j=0;j<3;j++)for(const [x,z] of data.slice(0,1500)){const s=A.w.sample(x,z);sum+=s.height+s.grip+A.q.WorldRender.driveHeight(A.w,x,z);}return {ms:performance.now()-t,sum};}
const old=perf(a),now=perf(b);assert.equal(now.sum,old.sum);
const ca=a.q.RallyWorld.createCourse(),cb=b.q.RallyWorld.createCourse(),ga=new a.q.Sn(ca),gb=new b.q.Sn(cb);ga.reset(false);gb.reset(false);
function drive(g){const t=performance.now();for(let i=0;i<2400;i++)g.tick(1/120,{gas:.37,turn:.04,auto:true});return performance.now()-t;}
const dtA=drive(ga),dtB=drive(gb);for(const key of ['worldDistance','vel','side','slip','gear','hits','rev'])assert.equal(ga[key],gb[key],key);assert.equal(JSON.stringify(ga.c.pose),JSON.stringify(gb.c.pose));
console.log(JSON.stringify({exactComparisons:n,driveTicks:2400,geoMs:{before:old.ms,after:now.ms},driveMs:{before:dtA,after:dtB}},null,2))

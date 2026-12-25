'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx={console,TextDecoder,URLSearchParams,location:{search:'?mode=world&x=0&z=0'}};
const s=fs.readFileSync('dist/rally.js','utf8');vm.runInNewContext(s.slice(0,s.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,RallyWorld};})();',ctx);
for(const f of ['render.js','roadside.js','verge.js'])vm.runInNewContext(fs.readFileSync('tools/world/'+f,'utf8'),ctx);
const {RallyWorld,Sn}=ctx.qa,w=RallyWorld.get();let checked=0;
for(const reg of w.regions){
 const p=w.nearestRoad(reg.x,reg.z),ix=Math.floor(p.x/256),iz=Math.floor(p.z/256);
 const rail=ctx.WorldRoadside.candidates(w,ix,iz).find(r=>r.kind==='guardrail');if(!rail)continue;
 const e=w.nearestRoad(rail.x,rail.z,30),dx=e.x-rail.x,dz=e.z-rail.z,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L;
 const c=RallyWorld.createCourse(),car=new Sn(c);
 c.pose={x:rail.x+ux*.35,y:rail.z+uz*.35,heading:Math.atan2(-ux,-uz)};
 car.d=car.lat=car.yaw=car.side=0;car.vel=15;car.air=0;car.airborne=false;
 RallyWorld.contact(car,1/120);
 assert(Number.isFinite(car.d)&&Number.isFinite(car.lat)&&Number.isFinite(car.vel));
 assert(car.vel<14.0,'guardrail should oppose motion');
 assert(Math.hypot(car.d,car.lat)>.1,'guardrail contact separates penetration');
 checked++;
}
assert(checked>=4);console.log('PASS',checked,'different biome guardrail contact tests using actual runtime collision.');

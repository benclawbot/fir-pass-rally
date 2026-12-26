'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const input=process.argv[2]||'trial-build.js',src=fs.readFileSync(input,'utf8');
const a=src.indexOf('const roadData='),b=src.lastIndexOf('(function(root,factory)',a),c=src.indexOf('\n});',a)+4;
const env=vm.createContext({console});vm.runInContext(src.slice(b,c),env);
const api=require('./trial-core.js'),world=env.WorldGeography.create(61),routes=api.routes(world),report=[];
assert.equal(routes.length,8);
assert.ok(routes.every(t=>t.length>1500&&t.gates.length>=25));
assert.strictEqual(api.routes(world),routes);
const store=new Map(),adapter={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
function sim(route,car,speed=24,change=null,session=api.createSession(adapter)){
 const edge=world.edges[route.edge],sign=Math.sign(route.to-route.from),step=speed/120;
 let prev=null,total=0,seen=0;session.arm(route);
 for(let m=-10;m<=route.length+10;m+=step){
  const point=api.atEdge(edge,route.from+sign*m);
  if(prev){const out=session.tick(prev,point,1/120,change&&m>route.length/2?change:car);if(out==='started'||out==='split'||out==='finished')seen++}
  if(session.state.phase==='finished')break;prev=point;total+=1/120;
 }
 return {result:session.state,seen,total};
}
for(const route of routes){
 assert.ok(route.route.points.length>10&&route.route.points[0].m===0);
 for(const g of route.gates){
  assert.equal(world.sample(g.x,g.z).region,route.region,route.id+' region');
  assert.ok(Math.abs(Math.hypot(g.fx,g.fz)-1)<1e-7&&g.width>3);
  const a={x:g.x-2*g.fx,z:g.z-2*g.fz},b={x:g.x+2*g.fx,z:g.z+2*g.fz};
  assert.ok(Math.abs(api.crossing(g,a,b)-.5)<1e-8);assert.equal(api.crossing(g,b,a),null);
  const u={x:a.x+g.fz*(g.width+3),z:a.z-g.fx*(g.width+3)},v={x:b.x+g.fz*(g.width+3),z:b.z-g.fx*(g.width+3)};
  assert.equal(api.crossing(g,u,v),null);
 }
 const {result,seen}=sim(route,'works');
 assert.equal(result.phase,'finished',route.id);assert.equal(seen,route.gates.length);
 assert.ok(result.valid&&result.record&&result.best>0);
 assert.ok(Math.abs(result.elapsed-route.length/24)<.15,route.id+' time');
 const faster=sim(route,'works',30).result;
 assert.ok(faster.record&&faster.best<result.best);
 const rival=sim(route,'bmw',20).result;
 assert.ok(rival.record&&rival.best>faster.best);
 const changed=sim(route,'ferrari',28,'bmw').result;
 assert.equal(changed.phase,'finished');assert.ok(!changed.valid&&!changed.record&&changed.reason.includes('Changed car'));
 assert.equal(store.has(api.storageKey(route,'ferrari')),false);
 const s=api.createSession(adapter);s.arm(route);
 // Reverse gate or teleport cannot start an attempt.
 const gate=route.gates[0],a={x:gate.x-.2*gate.fx,z:gate.z-.2*gate.fz},b={x:gate.x+.2*gate.fx,z:gate.z+.2*gate.fz};
 s.tick(b,a,1/120,'gr');assert.equal(s.state.phase,'armed');
 s.tick({x:gate.x-400*gate.fx,z:gate.z-400*gate.fz},{x:gate.x+400*gate.fx,z:gate.z+400*gate.fz},1/120,'gr');assert.equal(s.state.phase,'armed');
 s.tick(a,b,1/120,'gr');assert.equal(s.state.next,1);
 s.invalidate('Recovered car');assert.equal(s.state.valid,false);
 // Skipping ahead doesn't advance the current checkpoint even before timeout.
 const last=route.gates.at(-1);s.tick({x:last.x-.2*last.fx,z:last.z-.2*last.fz},{x:last.x+.2*last.fx,z:last.z+.2*last.fz},1/120,'gr');assert.equal(s.state.next,1);
 s.cancel();assert.equal(s.state,null);assert.equal(s.active,false);
 report.push({id:route.id,region:route.region,edge:route.edge,surface:route.surface,type:route.type,metres:route.length,checkpoints:route.gates.length-1,elevationChange:Math.round(route.elevation),testTime:faster.elapsed,pbKey:api.storageKey(route,'works'),approach:route.approach});
}
// Preserve native runtime rather than insert full-world calls.
assert.ok(src.includes('else if(RegionalTrialsUI.active())RegionalTrialsUI.physics(car,old,nx,ny,dt);'));
const ui=src.slice(src.indexOf('/* RALLY_REGIONAL_TRIALS_V1 */'),src.indexOf('const RallyWorld=(()=>{'));
assert.ok(!/location\.assign|prewarmWorld|\.fetchPack\(|createCourse\(/.test(ui),'resident event must not reload or create a world');
console.log(JSON.stringify({source:input,roads:world.edges.length,events:report,assertions:'all passed: exact graph route, directional checkpoint, timed interpolation, best per vehicle, invalid car swap/recovery, skip/teleport guards'},null,2));

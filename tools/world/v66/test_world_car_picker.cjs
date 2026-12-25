'use strict';
const fs=require('fs'),assert=require('node:assert/strict');
const harness=fs.readFileSync('tools/test_stage_entry.cjs','utf8');
const boundary=harness.indexOf('(async()=>');assert(boundary>0);
const base=harness.slice(0,boundary).replace("+'&z='+worldSpawn.z:''", "+'&z='+worldSpawn.z+'&worldRange=2100&worldResident=2100':''");
const context=new Function('require',base+';return context;')(require);
const ready=async sys=>{const deadline=Date.now()+240000;while(Date.now()<deadline&&!sys.c.stageTest&&!sys.log.some(x=>x.startsWith('ERROR')))await new Promise(r=>setTimeout(r,10));assert(sys.c.stageTest,sys.log.filter(x=>x.startsWith('ERROR')).join(';'));};
(async()=>{
 const main=context('',{'firPass.worldCar':'ferrari'});await ready(main);
 main.node('#drive').click();assert.equal(main.node('#world-map-car').value,'ferrari');
 for(const id of ['works','i20','gr','a3','bmw','ferrari']){
  main.node('#world-map-car').value=id;main.node('#world-map-spawn').click();
  const u=new URL(main.nav);assert.equal(u.searchParams.get('mode'),'world');assert.equal(u.searchParams.get('car'),id);assert.equal(u.searchParams.get('start'),'1');
  if(['bmw','ferrari'].includes(id))assert.equal(u.searchParams.get('view'),'chase');
  assert.equal(main.store.get('firPass.worldCar'),id);
 }
 main.node('#world-map-car').value='bmw';main.node('#world-map-canvas').emit('click',{clientX:290,clientY:430,preventDefault(){}});assert.equal(new URL(main.nav).searchParams.get('car'),'bmw');
 console.log('PASS six-car map selector, remembered selection, marker drive and direct tap spawn');
 for(const id of ['bmw','ferrari']){
  const sys=context('',{'firPass.car':id},true,{x:-10177,z:-3702});await ready(sys);
  const meta=JSON.parse(fs.readFileSync('dist/assets/world-traffic/'+id+'.json'));
  assert(sys.log.includes('assets/'+meta.file),'Selected full player pack missing for '+id);
  const run=sys.c.stageTest.run;
  assert(run.c.world&&!run.done&&!run.demo);
  for(let i=0;i<240;i++)run.tick(1/120,{gas:1,auto:true,turn:.03});
  assert(run.worldDistance>0);assert(run.frame(16/9,'chase').eye.every(Number.isFinite));
  sys.node('#pause').click();sys.node('#garage-pause').click();const cards=sys.node('#cars').children;
  assert.equal(cards.length,6);assert(cards.some(b=>b.dataset.car===id&&b.getAttribute('aria-pressed')==='true'));console.log('PASS '+id+' actual full player asset, movement, six-car World garage');
 }
})().catch(e=>{console.error(e);process.exitCode=1});

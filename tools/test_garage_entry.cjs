/* Exercise the released HTML entry's garage UI using the same instrumented
 * DOM/Gamepad loader as test_stage_entry. Native visual proof is separate. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const harness=fs.readFileSync('tools/test_stage_entry.cjs','utf8');
const boundary=harness.indexOf('(async()=>');
assert(boundary>0,'Stage harness boundary missing');
const context=new Function('require',harness.slice(0,boundary)+';return context;')(require);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function settle(fn){for(let i=0;i<160;i++){if(fn())return;await wait(20);}throw Error('Timed out waiting for real garage UI');}
(async()=>{
 const sys=context('fafe'),{c,node,log,draws,doc}=sys;
 c.cancelAnimationFrame=()=>{};
 await settle(()=>c.stageTest);assert(c.stageTest);
 const canvas=node('#showroom'),hint=node('#car-status'),menu=node('#garage');canvas.clientWidth=900;canvas.clientHeight=380;canvas.setPointerCapture=()=>{};
 const cards=node('#cars').children;assert.equal(cards.length,4);
 node('#garage-open').click();assert(menu.open);await settle(()=>hint.textContent===''&&canvas.style.opacity===1);
 assert.equal(doc.activeElement?.dataset.car,'works');
 const runtime=fs.readFileSync('dist/rally.js','utf8'),ledger=JSON.parse(runtime.match(/const garageIdentity=(\{[^\n]+\});/)[1]);
 for(const id of ['works','i20','gr','a3']){
  const button=cards.find(x=>x.dataset.car===id);assert(button);
  const item=ledger[id],thumb=fs.readFileSync('dist/assets/'+item.thumb);
  assert.equal(crypto.createHash('sha256').update(thumb).digest('hex'),item.thumbSha);
  assert(button.innerHTML.includes(item.thumb),'Old thumbnail still selected');
  button.click();assert.equal(button.getAttribute('aria-pressed'),'true');
  await settle(()=>hint.textContent===''&&canvas.style.opacity===1);
  const count=draws.n;c.nextFrame(c.performance.now()+30);assert(draws.n>count,'No garage draw');
  canvas.onpointerdown({pointerId:1,clientX:10});canvas.onpointermove({clientX:70});canvas.onlostpointercapture();
  const next=draws.n;c.nextFrame(c.performance.now()+62);assert(draws.n>next,'Pointer orbit did not render');
  canvas.onkeydown({key:'ArrowLeft',preventDefault(){}});const last=draws.n;c.nextFrame(c.performance.now()+95);assert(draws.n>last,'Keyboard orbit did not render');
  sys.connect();sys.pad.axes[2]=.8;c.stageTest.controls();const stick=draws.n;c.nextFrame(c.performance.now()+125);assert(draws.n>stick,'Garage right-stick orbit did not render');
  sys.pad.axes[2]=0;c.stageTest.controls();
 }
 node('#accept-car').click();assert(sys.nav.includes('car=a3')&&sys.nav.includes('view=chase'),'Selecting an actual current car must retain navigation');
 assert(!log.some(s=>s.startsWith('ERROR:')),log.filter(s=>s.startsWith('ERROR:')).join('\n'));
 console.log('PASS all four released garage cards, exact thumbnail hashes, real pack loads, selection, click/drag/keyboard/joypad orbit and car navigation.');
})().catch(e=>{console.error(e);process.exitCode=1;});

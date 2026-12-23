/* Production entry in an actual browser, no replacement WebGL functions.
   Run from the repository root with Playwright and Chrome installed.
   An optional URL tests an already hosted copy against the local release. */
'use strict';
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve('dist'),dir=process.env.RALLY_SCREENSHOTS;
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const entry=html.match(/<script src="(rally-[a-f0-9]{16}.js)"/)[1];
const slugs=['fir-pass',...JSON.parse(fs.readFileSync(path.join(root,'assets/stage-tour/manifest.json'),'utf8')).map(s=>s.id)];
const mimes={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.jpg':'image/jpeg','.json':'application/json','.mp3':'audio/mpeg'};
const host=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 if(pathname==='/favicon.ico'){res.writeHead(204);return res.end()}
 const file=path.resolve(root,pathname==='/'?'index.html':pathname.slice(1));
 if(!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',mimes[path.extname(file)]||'application/octet-stream');
 fs.createReadStream(file).pipe(res);
});
async function verify(page,origin,stages,device){
 const problems=[];
 let urls=[];
 page.on('pageerror',e=>problems.push(e.message));
 page.on('response',res=>{
   const p=new URL(res.url()).pathname;urls.push(p);
   // A hosted copy can revalidate cached assets when the stage changes.
   if(!res.ok()&&res.status()!==304&&(p.includes('/assets/')||p.includes('/rally-')))problems.push(res.status()+' '+p);
 });
 page.on('console',m=>{
  if(/GL_INVALID|GL_OUT_OF_MEMORY|WebGL: CONTEXT_LOST|shader ERROR|uncaught|INVALID_OPERATION/.test(m.text()))problems.push(m.text().slice(0,240));
 });
 const snap=async name=>{if(dir)await page.screenshot({path:path.join(dir,name+'.jpg'),quality:95})};
 const state=()=>page.evaluate(()=>stageTest.data);
 const probe=async name=>{
  const result=await state();
  assert.equal(result.error,0);
  assert.equal(result.view,name);assert.equal(result.fp,name==='driver');
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  const car=await page.evaluate(()=>{
   const qa=window.stageTest;
   const f=qa.run.frame(innerWidth/innerHeight,'chase');
   return {width:qa.game.stats.width,height:qa.game.stats.height,d:f.s,view:f.world,steer:f.vehicle.steer,
     vertices:f.vehicle.tyre.flat(),front:qa.run.frontSpin,rear:qa.run.rearSpin,contact:f.vehicle.pivots,alpha:f.vehicle.brake};
  });
  assert(car.width>0&&car.height>0&&car.view.every(Number.isFinite));
  assert(car.vertices.length===64&&car.vertices.every(Number.isFinite));
  assert.equal(car.contact.length,4);
  assert.equal((await state()).error,0);
  return car;
 };
 async function waitReady(){
  await page.waitForFunction(()=>!!window.stageTest||/failed|invalid|could not|error/i.test(document.getElementById('message')?.innerText||''),null,{timeout:100000});
  const boot=await page.evaluate(()=>window.stageTest?'':document.getElementById('message').innerText);
  assert(!boot,boot);
  await page.locator('#boot').waitFor({state:'hidden'});
  assert(urls.some(u=>u.endsWith('/'+entry)),'unexpected release '+urls.filter(u=>/rally-.*js$/.test(u)));
 }
 for(const [ordinal,slug] of stages.entries()){
  urls=[];
  const url=new URL(origin);url.searchParams.set('stage',slug);
  url.searchParams.set('qa','1');
  if(ordinal||device==='touch')url.searchParams.set('view','chase');
  await page.goto(url.href,{waitUntil:'domcontentloaded'});await waitReady();
  const pose=await probe('chase');
  assert.equal(await page.evaluate(()=>stageTest.run.c.stage?.id||'fir-pass'),slug);
  assert(urls.some(u=>/works-.*\.bin\.gz$/.test(u)));
  assert.equal(urls.filter(u=>/stage-tour\/.+\.bin\.gz$/.test(u)).length,slug==='fir-pass'?0:1);
  assert.equal(urls.filter(u=>u.includes('scenery/sky-')).length,1);
  await snap(slug+'-'+device);
  if(!ordinal){
   await page.locator('#camera').click();await probe('driver');
   await snap('driver-'+device);
   await page.keyboard.press('c');await probe('behind');
   await snap('behind-'+device);
   await page.keyboard.press('c');await probe('chase');
   assert.equal(new URL(page.url()).searchParams.get('view'),'chase');
   await page.locator('#drive').click();
   if((await state()).demo)await page.locator('#drive').click();
   await page.waitForFunction(()=>!window.stageTest.data.demo,null,{timeout:10000});
   const from=await probe('chase');
   await page.keyboard.down('w');
   await page.waitForFunction(()=>stageTest.data.speed>11,null,{timeout:15000});
   await page.keyboard.down('a');
   await page.waitForFunction(()=>stageTest.run.steer<-.35);
   const underLoad=await probe('chase');
   assert(underLoad.d>from.d&&underLoad.steer<0);
   assert.notEqual(underLoad.front,from.front);
   await page.keyboard.down('Space');
   // Read the lock and the brake material on the same simulation tick.
   // After two render frames a low-speed car can already be stationary.
   const locked=await page.waitForFunction(()=>{
    const run=stageTest.run;
    if(run.rearLock>.62)return run.frame(innerWidth/innerHeight,'chase').vehicle.brake;
   });
   assert((await locked.jsonValue())>.62);
   await page.keyboard.up('Space');await page.keyboard.up('w');await page.keyboard.up('a');
   await page.keyboard.down('s');await page.waitForFunction(()=>stageTest.run.brake>.5);
   const braking=await probe('chase');assert(braking.alpha>.5);
   await page.keyboard.up('s');
   await snap('driving-'+device);
   await page.keyboard.press('c');await probe('driver');
   await page.keyboard.press('c');await probe('behind');
   await page.locator('#camera').click();await probe('chase');
   await page.keyboard.press('p');assert((await state()).paused);
   await page.locator('#stage-pause').click();
   const next=slug==='fafe'?'vargasen':'fafe';
   await page.locator('#stage-list button[data-id="'+next+'"]').click();
   urls=[];
   await Promise.all([page.waitForURL(u=>u.searchParams.get("stage")===next),page.locator('#stage-confirm').click()]);
   await waitReady();await probe('chase');
   assert.equal(new URL(page.url()).searchParams.get('view'),'chase');
   console.log(device,'Live camera, steering, acceleration, lock, brake and stage selection OK');
  }else{
   await page.keyboard.press('c');await probe('driver');
   await page.keyboard.press('c');await probe('behind');
   await page.keyboard.press('c');await probe('chase');
  }
  assert.deepEqual(problems,[]);
  console.log(slug,pose.width+'x'+pose.height,'three views OK');
 }
}
async function main(){
 if(dir)fs.mkdirSync(dir,{recursive:true});
 let url=process.argv[2];
 if(!url){
  await new Promise(r=>host.listen(0,'127.0.0.1',r));
  url='http://127.0.0.1:'+host.address().port+'/';
 }
 const browser=await chromium.launch({channel:process.env.RALLY_CHROMIUM?undefined:'chrome',args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']});
 try{
  for(const device of ['desktop','touch']){
   const touch=device==='touch';
   const page=await browser.newPage({viewport:touch?{width:915,height:412}:{width:1440,height:810},hasTouch:touch,isMobile:touch});
   try{await verify(page,url,touch?['fafe']:slugs,device)}catch(e){
    if(dir)await page.screenshot({path:path.join(dir,'error.jpg')});
    throw e;
   }finally{await page.close()}
  }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>host.close());

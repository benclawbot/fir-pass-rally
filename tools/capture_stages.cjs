/* Reproducible local WebGL 2 screenshots. Run from the repository root.
   node tools/capture_stages.cjs <output folder> [slug[:metres,metres] ...]
   Requires Playwright + Chrome (or RALLY_CHROMIUM=1 for Playwright Chromium).
   As in trace_stage.cjs, use the production loader, camera and paint functions
   with a fixed pose instead of the menu loop. No test entry is shipped. */
'use strict';
const {chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs'),http=require('node:http');
const assert=require('node:assert/strict');
const dst=path.resolve(process.argv[2]||'captures'),root=path.resolve('dist');
const options=process.env,width=+(options.RALLY_WIDTH||1440);
const height=+(options.RALLY_HEIGHT||Math.round(width*9/16));
const positions={
 'fir-pass':[42,501,1150],ouninpohja:[96,522,1186],fafe:[761,1698,1748],
 'monte-lerno':[174,798,1493],'turini-entrevaux':[248,720,1542],
 vargasen:[230,956,1154],panzerplatte:[105,333,707],'sweet-lamb':[542,813,1190]
};
const jobs=process.argv.slice(3);
const input=fs.readFileSync(path.join(root,'index.html'),'utf8');
const script=input.match(/src="(rally-[a-f0-9]{16}\.js)"/)[1];
const source=fs.readFileSync(path.join(root,options.RALLY_DEV?'rally.js':script),'utf8');
const cut=source.indexOf('var Cn=');
assert(cut>0);
async function capture(){
 const cv=document.querySelector('canvas'),args=new URLSearchParams(location.search);
 const assets=await Vs(()=>{});
 const game=new Sn(assets['course.json']),renderer=Hs(cv,assets);
 const gl=cv.getContext("webgl2"),hw=gl.getExtension('WEBGL_debug_renderer_info');
 const gpu=hw&&gl.getParameter(hw.UNMASKED_RENDERER_WEBGL);
 const measure=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
 const frames=[],fp=args.get("seat")==="chase"?"chase":args.get("seat")!=="back";
 game.reset(false);
 for(const s of args.get("poses").split(',')){
  const d=Number(s);
  game.d=d;game.yaw=Number(args.get('yaw')||0);game.t=1;game.vel=Number(args.get('speed')||10);
  game.steer=Number(args.get("steer"));game.side=Number(args.get("side"));game.brake=Number(args.get("brake"));game.roll=Number(args.get("roll"));
  const prior=+args.get('prior');
  for(let j=prior;j>0;j--){
   game.t=1-j/46;game.d=d-game.vel*j/46;
   game.frontSpin=game.rearSpin=-game.t*game.vel/.339;
   renderer.paint(game.frame(innerWidth/innerHeight,fp));
  }
  game.t=1;game.d=d;game.frontSpin=game.rearSpin=-game.t*game.vel/.339;
  renderer.paint(game.frame(innerWidth/innerHeight,fp));
  frames.push({d,image:cv.toDataURL('image/jpeg',.96)});
  if(renderer.error())throw Error('GL error at '+s);
 }
 const count=+args.get('bench');
 let ms=0;
 if(count>0){
  game.d=Number(args.get("poses").split(',')[0]);game.vel=19;
  for(let j=0;j<5;j++){game.t+=1/60;game.d+=19/60;renderer.paint(game.frame(innerWidth/innerHeight,fp))}
  measure();
  const start=performance.now();
  for(let j=0;j<count;j++){game.t+=1/60;game.d+=19/60;renderer.paint(game.frame(innerWidth/innerHeight,fp))}
  measure();ms=(performance.now()-start)/count;
 }
 if(renderer.error())throw Error('GL error after benchmark');
 globalThis.results={frames,gpu,stats:renderer.stats,ms};
}
const runtime=source.slice(0,cut)+';('+capture.toString()+')().catch(e=>{globalThis.failure=e.stack||String(e)});})();';
const server=http.createServer((req,res)=>{
 const p=new URL(req.url,'http://localhost').pathname;
 if(p==='/')return res.end('<!doctype html><meta charset="UTF-8"><link rel="icon" href="data:,"><canvas></canvas><script src="/qa.js"></script>');
 if(p==='/qa.js'){res.setHeader('Content-Type','text/javascript');return res.end(runtime)}
 const name=path.resolve(root,p.slice(1));
 if(!name.startsWith(path.join(root,'assets')+path.sep)||!fs.existsSync(name)||!fs.statSync(name).isFile()){
  res.writeHead(404);return res.end()
 }
 res.setHeader('Content-Type',({'.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.json':'application/json'})[path.extname(name)]||'application/octet-stream');
 fs.createReadStream(name).pipe(res);
});
async function main(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 fs.mkdirSync(dst,{recursive:true});
 const browser=await chromium.launch({channel:options.RALLY_CHROMIUM?undefined:'chrome',headless:true,
  args:['--mute-audio','--enable-gpu','--enable-unsafe-swiftshader']});
 try{
  let first=true;
  for(const job of jobs.length?jobs:Object.keys(positions)){
   const [stage,values]=job.split(':');
   assert(Object.hasOwn(positions,stage));
   const poses=values||positions[stage].join(',');
   assert(poses.split(',').every(x=>Number.isFinite(+x)));
   const page=await browser.newPage({viewport:{width,height},hasTouch:options.RALLY_DEVICE==='touch'});
   const issues=[];
   page.on('pageerror',e=>issues.push(e.message));
   page.on('console',m=>{if(m.type()==='error')issues.push(m.text())});
   page.on('response',r=>{if(!r.ok())issues.push(r.url())});
   const query=new URLSearchParams({stage,poses,prior:options.RALLY_PRIOR||'0',bench:options.RALLY_BENCH||'0',seat:options.RALLY_SEAT||'driver',
    yaw:options.RALLY_YAW||'0',speed:options.RALLY_SPEED||'10',steer:options.RALLY_STEER||'0',
    side:options.RALLY_SIDE||'0',brake:options.RALLY_BRAKE||'0',roll:options.RALLY_ROLL||'0'});
   await page.goto('http://127.0.0.1:'+server.address().port+'/?'+query);
   await page.waitForFunction(()=>window.failure||window.results,{},{timeout:120000});
   const result=await page.evaluate(()=>window.failure||window.results);
   assert.equal(issues.length,0,issues.join('\n'));if(typeof result==='string')throw Error(result);
   const {gpu,frames,stats,ms}=result;
   if(first)console.log(script,options.RALLY_DEV?'(working source)':'',gpu,stats.width+'x'+stats.height);
   first=false;
   for(const f of frames){
    const jpg=Buffer.from(f.image.split(',')[1],'base64');
    assert(jpg.length>9000,'empty frame');
    fs.writeFileSync(path.join(dst,stage+'-'+f.d+'.jpg'),jpg);
   }
   console.log(stage,poses,ms?'average render '+ms.toFixed(2)+' ms':'','OK');
   await page.close();
  }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());

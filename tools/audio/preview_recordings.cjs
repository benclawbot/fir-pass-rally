// Minimal local driver for the actual production audio class and car physics.
// Run with Node, then open http://127.0.0.1:8765/ in a WebAudio-capable browser.
// No WebGL, build dependencies, microphone or external downloads required.
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'../..'),dist=path.join(root,'dist'),src=fs.readFileSync(path.join(dist,'rally.js'),'utf8');
const cut=src.indexOf(';function Es(r,e,t)'),start=src.indexOf('function rallyStageTyres('),end=src.indexOf('var Cn=',start);
const qa=src.slice(0,cut)+';globalThis.Sn=Sn;globalThis.RallyStage=RallyStage;})();\n'+src.slice(start,end)+';globalThis.sound=new Rn();';
const raw=JSON.parse(fs.readFileSync(path.join(dist,'assets/course.json'),'utf8'));
const course={...raw,solid:[],length:3200,road:Array.from({length:3450},(_,i)=>[0,i-50,0,0,0,80])};
const page=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Fir Pass · Sample audio proof</title>
<style>body{background:#10171c;color:#eef3ed;font:17px system-ui;padding:30px;max-width:720px;margin:auto}button,select{min-height:44px;font:inherit;margin:5px;padding:5px 14px;color:#18202a;background:#ecf1f8;border:0;border-radius:8px}button:active{background:#49d1ec}output{display:block;font:700 36px system-ui;color:#55e2d6;margin:22px 0}small{color:#b1ced0}</style>
<h1>Fir Pass sample audio</h1><p>Actual game drivetrain and uploaded sample playback, without 3D graphics. Hold gas and release for overrun. Automatic gearbox. Sound requires your tap.</p>
<select id="car" aria-label="Vehicle"><option value="works">Impreza / Works Sedan</option><option value="a3">Audi A3</option><option value="gr">GR Yaris Rally1</option><option value="i20">Hyundai i20</option></select>
<p><button id="go">START</button><button id="gas">HOLD GAS</button><button id="brake">HOLD BRAKE</button><button id="mute">MUTE</button><button id="reset">RESET</button></p>
<output id="status">0 km/h · 1250 RPM · 1</output><small id="samples">Ready. Clips for the selected vehicle only will load.</small>
<script src="/audio.js"></script><script>
const course=${JSON.stringify(course)},drive=new Sn(course);drive.reset(false);drive.d=100;
const $=s=>document.getElementById(s),ctl={gas:0,brake:0,active:false};
$('car').value=RallyStage.sedan.id;$('car').onchange=()=>location.search='?car='+$('car').value;
$('go').onclick=()=>{ctl.active=true;sound.wake();sound.update(drive,false)};
$('mute').onclick=()=>{sound.toggle();$('mute').textContent=sound.muted?'UNMUTE':'MUTE'};
$('reset').onclick=()=>{drive.reset(false);drive.d=100};
for(const n of ['gas','brake']){$(n).onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);ctl.active=true;sound.wake();ctl[n]=1}
 $(n).onpointerup=$(n).onpointercancel=$(n).onlostpointercapture=()=>{ctl[n]=0};}
let old=performance.now(),acc=0;function update(t){acc+=Math.min(.1,(t-old)/1000);old=t;
 while(acc>=1/120){if(ctl.active)drive.tick(1/120,{gas:ctl.gas,brake:ctl.brake,auto:true});acc-=1/120;}
 if(ctl.active)sound.update(drive,false);
 $('status').textContent=Math.round(drive.vel*3.6)+' km/h · '+Math.round(drive.rev)+' RPM · '+drive.gear;
 const s=sound.recorded;$('samples').textContent=s?.ready?s.tracks.size+' selected-car clips decoded · '+Math.round((sound.recordedMix?.engine||0)*100)+'% supplied engine mix':
 ctl.active?'Loading selected-car audio…':'Ready. Tap START.';
 requestAnimationFrame(update);}requestAnimationFrame(update);
</script></html>`;
http.createServer((req,res)=>{
 const f=req.url.split('?')[0];if(f==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(page);}
 if(f==='/audio.js'){res.setHeader('Content-Type','application/javascript');return res.end(qa);}
 const p=path.resolve(dist,'.'+f);
 if(!p.startsWith(path.join(dist,'assets')+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.statusCode=404;return res.end();}
 res.setHeader('Content-Type',p.endsWith('.wav')?'audio/wav':p.endsWith('.js')?'application/javascript':'application/octet-stream');fs.createReadStream(p).pipe(res);
}).listen(8765,'127.0.0.1',()=>console.log('Open http://127.0.0.1:8765/ for the actual Web Audio player proof.'));

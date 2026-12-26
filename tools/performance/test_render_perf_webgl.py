"""Matched production engine frames. Run from checkout with two bundles; no user hardware claims."""
from pathlib import Path
import sys, re, os, base64, threading, json
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import urlsplit
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
dist=Path('dist').resolve();out=Path(os.environ.get('QA_OUTPUT',str(Path(__file__).resolve().parent)));out.mkdir(exist_ok=True)
srcs=[Path(p).read_text() for p in sys.argv[1:3]]
# Disable automatic rendering to rule out startup/probe/dither/clock differences; step the real game
# from identical deterministic poses. The shader programs and all geometry/textures are unchanged.
def harness(s):
 s=s.replace('function js(x){if(worldMode)updateRidges', 'function js(x){if(!window._proofDrawV75)return;if(worldMode)updateRidges')
 a='return{installWorldCar:worldMode?'
 b="""return{testSnapshotV75(){window._proofDrawV75=true;try{
 window._proofStats={native:0,batches:0,logical:0};const v=new Sn(e["course.json"]);v.reset(false);v.clock=90;if(v.c.world){v.c.weatherElapsed=90;v.c.weather=RallyWorldWeather.sample(90,{world:v.c.world,x:v.c.pose.x,z:v.c.pose.y});}v.d=602;v.t=2;v.vel=25;v.gear=3;v.steer=.3;v.yaw=.07;v.rev=5350;
 const view=window._proofView||'roof';let f=v.frame(ot/lt,view==='driver'?true:view);js(f);const first={...window._proofStats};window._proofStats={native:0,batches:0,logical:0};v.t+=1/60;v.d+=.38;f=v.frame(ot/lt,view==='driver'?true:view);js(f);
 const bytes=new Uint8Array(ot*lt*4);t.readPixels(0,0,ot,lt,t.RGBA,t.UNSIGNED_BYTE,bytes);
 let q='';for(let j=0;j<bytes.length;j+=8192)q+=String.fromCharCode(...bytes.subarray(j,j+8192));
 return {sky:f.weather?[f.weather.elapsed,f.weather.hour,f.weather.cover,f.weather.fog]:null, info:f.info, phaseT:f.t, exposure:photoExposure.ev, eye:f.eye, width:ot,height:lt,seat:view,counterFirst:first,counterSteady:{...window._proofStats},px:btoa(q),gl:t.getError(),renderW,renderH};}finally{window._proofDrawV75=false}},installWorldCar:worldMode?"""
 assert a in s;s=s.replace(a,b)
 a='window.stageTest={run:T,';assert a in s
 return s.replace(a,'window.stageTest={testSnapshotV75(){return Et.testSnapshotV75()},run:T,').encode()
scripts=[harness(s) for s in srcs]
class Server(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory=str(dist),**k)
 def do_GET(self):
  name=urlsplit(self.path).path
  if re.fullmatch(r'/rally-[\da-f]+\.js',name) or name=='/rally.js':
   body=scripts[self.server.idx];self.send_response(200);self.send_header('Content-Type','text/javascript');self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body)
  else:super().do_GET()
 def log_message(self,*a):pass
def init(i):
 s=ThreadingHTTPServer(('127.0.0.1',0),Server);s.idx=i;threading.Thread(target=s.serve_forever,daemon=True).start();return s
servers=[init(i) for i in [0,1]];reports=[]; allmodes=sys.argv[3:] or ['wrc-roof','wrc-driver','world-roof']
opts={'args':['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],'executable_path':'/tmp/chromium'}
with sync_playwright() as p:
 b=p.chromium.launch(**opts)
 for mode in allmodes:
  shots=[];names=[];counts=[]
  for i,server in enumerate(servers):
   ctx=b.new_context(viewport={'width':512,'height':288},device_scale_factor=1,service_workers='block')
   ctx.add_init_script("""(()=>{let n=12345;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);const p=WebGL2RenderingContext.prototype,ge=p.getExtension,c=(k,n)=>{const q=window._proofDrawV75&&window._proofStats;if(q){q[k]++;q.logical+=n;}};for(const m of ['drawElements','drawArrays','drawArraysInstanced','drawElementsInstanced']){const f=p[m];p[m]=function(...a){c('native',1);return f.apply(this,a);};}p.getExtension=function(...a){const ext=ge.apply(this,a);if(a[0]==='WEBGL_multi_draw'&&ext&&!ext.__proofWrapped){const multi=ext.multiDrawElementsWEBGL;ext.multiDrawElementsWEBGL=function(...k){c('batches',k[6]);return multi.apply(this,k);};ext.__proofWrapped=true;}return ext;};})()""");
   page=ctx.new_page();errs=[];page.on('pageerror',lambda err:errs.append(str(err)))
   url='http://127.0.0.1:%d/?%s&car=a3&start=1&qa=1&graphics=low'%(server.server_port, 'stage=ouninpohja' if mode.startswith('wrc') else 'mode=world&event=greenvale')
   page.goto(url,wait_until='domcontentloaded',timeout=90000)
   page.wait_for_function('()=>window.stageTest?.testSnapshotV75',timeout=135000)
   # Two frames at fixed pose permit capturing GL in the regular public page. No software framerate reported.
   snap=page.evaluate("(seat)=>{window._proofView=seat;return stageTest.testSnapshotV75();}",mode.split('-')[1])
   counts.append([snap['counterFirst'],snap['counterSteady']]);print(mode,i, {k:v for k,v in snap.items() if k!='px'},errs,flush=True)
   assert snap['gl']==0 and not errs
   img=np.frombuffer(base64.b64decode(snap['px']),dtype='uint8').reshape(snap['height'],snap['width'],4)[::-1,:,:3].copy(); assert img.std()>8
   shots.append(img); file=out/(mode+'-'+('after' if i else 'before')+'.png');names.append(file.name);Image.fromarray(img).save(file);ctx.close()
  d=np.abs(shots[1].astype('int16')-shots[0].astype('int16'));report={'mode':mode,'size':list(shots[0].shape[:2][::-1]),'changedPixels':int((d.max(axis=2)>0).sum()),'maxChannelDiff':int(d.max()),'meanAbsDiff':float(d.mean()),'frames':names,'renderer':'Chromium ANGLE SwiftShader','initialAndSteadyLogicalAndDriverCalls':counts};reports.append(report);print(report,flush=True);(out/'webgl-results.json').write_text(json.dumps(reports,indent=2))
 b.close()

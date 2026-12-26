#!/usr/bin/env python3
"""Production WebGL game QA. Takes dist root, patched JS, optional browser binary/args JSON.
Browser is pointed at a localhost fixture serving the exact production assets and patched bundle.
The injected, test-only hooks expose object identity without changing the simulation/render loop.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import sys,json,threading,time,re,os
from urllib.parse import urlsplit,unquote
dist=Path(sys.argv[1]).resolve();bundle=Path(sys.argv[2]).read_text(); opts=json.loads(Path(sys.argv[3]).read_text()) if len(sys.argv)>3 else {'exe':'/usr/bin/chromium','args':['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']}
ids=['works','i20','bmw','ferrari','gr','a3','works']
assert '/* RALLY_RESIDENT_CAR_SWITCH_V75 */' in bundle
# Test-only access to the renderer/world/route by reference. No hot switching via test APIs.
bundle=bundle.replace('return {setup,begin,edit,pick,apply,overlay,tick,save};','return {snapTest(){return [route,rIndex,done]},setup,begin,edit,pick,apply,overlay,tick,save};')
bundle=bundle.replace('return{installWorldCar:worldMode?','return{cabinQATest(){return {mesh:cabinGPU.vao,referenceDetail:cockpit.referenceDetail,gauge:Fi,groups:Le.slice(),frame:je?{chase:je.chase,fp:je.fp,roof:je.roof,eye:je.eye,parts:je.parts}:null}},snapTest(){return [worldRender,lakeRender,trafficRender,solar,worldPlantConfig]},installWorldCar:worldMode?')
bundle=bundle.replace('window.stageTest={run:T,','window.stageTest={changeView(){cycleCamera();Xt=true;Ce()},tuneForQA(v,y){cameraTune(v,{...cameraTunings[v],yaw:y},true);Xt=true;},swapQA(){return {id:RallyStage.sedan.id,seat:activeCockpitVariant,scene:ee.scene?.car,nav:RallyNav.snapTest(),render:Et.snapTest(),event:Greenvale.active,cabin:Et.cabinQATest(),cameraView:cameraName()}},steeringQA(){const old=T.steer;try{T.steer=-.7;const a=T.frame(innerWidth/innerHeight,true).parts;T.steer=.7;const b=T.frame(innerWidth/innerHeight,true).parts;return [1,2,4,5,6,7,8,9].every(k=>a[k].every(Number.isFinite)&&b[k].every(Number.isFinite)&&a[k].some((x,i)=>Math.abs(x-b[k][i])>.001))}finally{T.steer=old}},run:T,')
script=bundle.encode()
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(dist),**kw)
 def do_GET(self):
  name=urlsplit(self.path).path
  if re.fullmatch(r'/rally-[\da-f]+\.js',name) or name=='/rally.js':
   self.send_response(200);self.send_header('Content-Type','text/javascript');self.send_header('Content-Length',str(len(script)));self.end_headers();self.wfile.write(script)
  else: super().do_GET()
 def log_message(self,format,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start();origin='http://127.0.0.1:'+str(server.server_port)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=opts['exe'],args=opts['args'],headless=True,timeout=30000)
 ctx=b.new_context(viewport={'width':450,'height':300},service_workers='block');page=ctx.new_page();page.set_default_timeout(90000)
 errors=[];traffic=[];bad=[]
 page.on('pageerror',lambda e:(errors.append(str(e)),print('PAGE ERROR',e,flush=True)))
 page.on('console',lambda m:print('CONSOLE',m.text[:200],flush=True) if m.type=='error' else None)
 page.on('request',lambda r:traffic.append(urlsplit(r.url).path))
 page.on('response',lambda r:bad.append([r.status,urlsplit(r.url).path]) if r.status>=400 else None)
 page.goto(origin+'/?mode=world&event=greenvale&car=works&start=1&qa=1&view=driver&graphics=low',wait_until='domcontentloaded',timeout=120000)
 for i in range(130):
  state=page.evaluate("()=>[!!window.stageTest,document.getElementById('message')?.textContent]")
  if state[0]:break
  if i%6==0: print('boot:',state[1],flush=True)
  if errors or 'failed' in (state[1] or '').lower() or 'error' in (state[1] or '').lower(): raise AssertionError([state,errors,bad])
  page.wait_for_timeout(650)
 else: raise AssertionError(['World boot did not finish',bad])
 page.evaluate("""()=>{stageTest.action('Escape');let a=stageTest.swapQA(),c=stageTest.run.c;window._rwQA={run:stageTest.run,c,world:c.world,pose:c.pose,geom:a.render,nav:a.nav,weather:c.weather,heading:c.pose.heading,urlTime:performance.timeOrigin,routeClock:c.weather?.elapsed,x:c.pose.x,y:c.pose.y,initialDistance:stageTest.run.worldDistance};}""")
 # Pause world while comparing the exact Greenvale, GPS, player and terrain objects.
 result=[]
 for id in ids[1:]:
  mark=len(traffic)
  page.evaluate("()=>document.querySelector('#garage-pause').click()")
  page.evaluate("id=>document.querySelector('#cars [data-car='+id+']').click()",id)
  page.evaluate("()=>document.querySelector('#accept-car').click()")
  page.wait_for_function("id=>stageTest.swapQA().id===id && !document.querySelector('#garage').open",arg=id,timeout=100000)
  q=page.evaluate("""()=>{const a=stageTest.swapQA(),w=window._rwQA,c=stageTest.run.c;return {id:a.id,seat:a.seat,camera:stageTest.data.view,gl:stageTest.data.error,sameRun:w.run===stageTest.run,sameWorld:c===w.c&&w.world===c.world,samePose:w.pose===c.pose&&w.heading===c.pose.heading&&w.x===c.pose.x&&w.y===c.pose.y,sameWeather:w.weather===c.weather,sameEvent:a.event===true,sameGPS:w.nav.every((x,i)=>a.nav[i]===x),sameResources:w.geom.every((x,i)=>a.render[i]===x),samePage:w.urlTime===performance.timeOrigin}}""")
  req=traffic[mark:]; worlds=[x for x in req if ('world-geo' in x or '/stages/' in x or x in ('/','/index.html') or x.endswith('cockpit-e31025d5f51b9448.bin.gz') or x.endswith('course.json'))]
  assert all(v is True for k,v in q.items() if k.startswith('same')),q
  assert not worlds and q['gl']==0,(worlds,q);assert q['seat']==("shared" if id in ['ferrari','bmw'] else id),q
  if id in ("bmw","ferrari"):
   # Immediately after garage swap the original driver view is preserved, not
   # forced to chase. Paint the real frames using the same renderer/VAO.
   assert q["camera"]=="driver",q
   for view in ("driver","behind","roof","chase"):
    page.wait_for_function("v=>{const q=stageTest.swapQA(),f=q.cabin.frame;if(!f||q.cameraView!==v)return false;if(v==='driver'||v==='behind')return !f.chase&&!!f.fp===(v==='driver');return !!f.chase&&!!f.roof===(v==='roof')}",arg=view,timeout=120000)
    if view in ("driver","behind"):
     page.wait_for_function("id=>stageTest.swapQA().cabin.gauge.startsWith(id+'/')",arg=id)
    checks=page.evaluate("""()=>{const q=stageTest.swapQA(),c=q.cabin;return {detail:c.referenceDetail,groups:c.groups.length,gear:c.gauge,err:stageTest.data.error}}""")
    assert checks["detail"]["vertices"]>1000 and checks["groups"]==12 and not checks["err"], checks
    if view in ("driver","behind"):
     assert checks["gear"].startswith(id+"/"),checks
     assert page.evaluate("()=>stageTest.steeringQA()"),"wheel or glove did not follow steering"
     before=page.evaluate("()=>Array.from(stageTest.run.frame(innerWidth/innerHeight,stageTest.data.view==='driver').view)")
     # Side offset/yaw panels and right-stick share this setting path.
     page.evaluate("(v)=>stageTest.tuneForQA(v,.22)",view)
     page.wait_for_function("(v)=>stageTest.cameras[v].yaw>.20",arg=view)
     assert page.evaluate("(m)=>Array.from(stageTest.run.frame(innerWidth/innerHeight,stageTest.data.view==='driver').view).some((x,i)=>Math.abs(x-m[i])>.001)",before), "interior camera has not moved"
     page.evaluate("(v)=>stageTest.tuneForQA(v,0)",view)
    if os.environ.get("RALLY_STREET_SHOTS"):
     path=Path(os.environ["RALLY_STREET_SHOTS"])/(id+"-"+view+".png")
     # Hide both menu and HUD purely for evidence (actual production scene).
     page.evaluate("()=>document.getElementById('menu').style.visibility='hidden'")
     page.screenshot(path=str(path))
     page.evaluate("()=>document.getElementById('menu').style.visibility=''")
    page.evaluate("()=>stageTest.changeView()")
   print("Street camera cycle and live instrumentation",id,flush=True)
  result.append([q, len(req)]);print('Garage:',q['id'],'ok',flush=True)
 # A genuinely corrupt car response after the showroom model was picked must
 # keep the old vehicle, render targets and physics, and leave a working retry.
 page.evaluate("()=>document.getElementById('garage-pause').click()")
 page.evaluate("()=>document.querySelector('#cars [data-car=i20]').click()")
 page.wait_for_function("()=>document.getElementById('car-status').textContent===''",timeout=90000)
 glt=page.evaluate("()=>stageTest.data.error")
 assert not glt,glt
 bad_mesh='**/i20-wheel-roles*.bin.gz*'
 page.route(bad_mesh,lambda r:r.fulfill(status=200,body=b'not a valid car'))
 page.evaluate("()=>document.getElementById('accept-car').click()")
 page.wait_for_function("()=>document.getElementById('accept-car').textContent==='Try again'")
 fail=page.evaluate("""()=>{const a=stageTest.swapQA(),w=_rwQA;return {id:a.id,seat:a.seat,route:a.nav[0]===w.nav[0],resident:w.geom.every((x,i)=>a.render[i]===x),sameRun:stageTest.run===w.run,err:document.getElementById('car-note').textContent,gl:stageTest.data.error}}""")
 assert fail['id']=='works' and fail['resident'] and fail['route'] and fail['sameRun'] and not fail['gl'],fail
 page.unroute(bad_mesh);page.evaluate("()=>document.getElementById('close-car').click()")
 print('Failed model retained previous car:',fail,flush=True)
 # Verify map changes preserve the event and current destination as well (no explicit respawn).
 page.evaluate("""()=>document.getElementById('world-pause').click()""");page.select_option('#world-map-car','i20')
 mark=len(traffic);page.evaluate("()=>document.getElementById('world-map-spawn').click()")
 page.wait_for_function("()=>stageTest.swapQA().id==='i20'&&document.getElementById('world-map-panel').hidden",timeout=100000)
 data=page.evaluate("""()=>{const a=stageTest.swapQA(),w=window._rwQA;return {car:a.id,event:a.event,samePage:performance.timeOrigin===w.urlTime,sameRun:stageTest.run===w.run,route:a.nav[0]===w.nav[0],resources:w.geom.every((x,i)=>a.render[i]===x),gl:stageTest.data.error}}""")
 assert data['event'] and data['samePage'] and data['sameRun'] and data['resources'] and data['route'] and not data['gl'],data
 assert not errors,errors
 # The map has closed; capture an optional genuine running frame, not the garage preview.
 if os.environ.get('RALLY_SWAP_SCREENSHOT'):page.screenshot(path=os.environ['RALLY_SWAP_SCREENSHOT'])
 print(json.dumps({'garage':result,'failedCandidate':fail,'map':data,'httpErrors':bad,'pageErrors':errors}),flush=True)
 # Cold unpainted street model then a paint-bearing model; first vehicle must not determine the shader set.
 if os.environ.get('RALLY_SWAP_EXTRA'):
  page.goto(origin+'/?mode=world&car=ferrari&start=1&qa=1&graphics=low',wait_until='domcontentloaded')
  page.wait_for_function('()=>window.stageTest',timeout=135000)
  assert page.evaluate("()=>stageTest.swapQA().id==='ferrari'&&stageTest.swapQA().seat==='shared'&&stageTest.data.error===0")
  # A cold direct driver URI must be respected. Actual renderer must contain a
  # driver cockpit, and not a camera flag without geometry.
  page.goto(origin+'/?mode=world&car=bmw&start=1&qa=1&view=driver&graphics=low',wait_until='domcontentloaded')
  page.wait_for_function("()=>window.stageTest&&stageTest.swapQA().cabin.frame&&!stageTest.swapQA().cabin.frame.chase",timeout=135000)
  assert page.evaluate("()=>stageTest.swapQA().seat==='shared'&&stageTest.swapQA().cameraView==='driver'&&stageTest.data.error===0")
  page.goto(origin+'/?mode=world&car=ferrari&start=1&qa=1&view=behind&graphics=low',wait_until='domcontentloaded')
  page.wait_for_function("()=>window.stageTest&&stageTest.swapQA().cabin.frame&&!stageTest.swapQA().cabin.frame.chase",timeout=135000)
  assert page.evaluate("()=>stageTest.swapQA().seat==='shared'&&stageTest.swapQA().cameraView==='behind'&&stageTest.data.error===0")
  page.evaluate("()=>{stageTest.action('Escape');document.getElementById('garage-pause').click();document.querySelector('#cars [data-car=works]').click();document.getElementById('accept-car').click()}")
  page.wait_for_function("()=>stageTest.swapQA().id==='works'&&!document.getElementById('garage').open",timeout=90000)
  assert page.evaluate("()=>stageTest.swapQA().seat==='works'&&stageTest.data.error===0")
  # WRC/timed-stage restart remains the original one. Navigation must keep the stage; repaint follows.
  page.goto(origin+'/?stage=fafe&car=works&start=1&qa=1&graphics=low',wait_until='domcontentloaded')
  page.wait_for_function('()=>window.stageTest',timeout=135000);stamp=page.evaluate('()=>performance.timeOrigin')
  page.evaluate("()=>{stageTest.action('Escape');document.getElementById('garage-pause').click();document.querySelector('#cars [data-car=gr]').click();document.getElementById('accept-car').click()}")
  page.wait_for_url('**/*car=gr*',timeout=90000)
  page.wait_for_function('()=>window.stageTest',timeout=120000)
  assert page.evaluate("t=>performance.timeOrigin!==t&&stageTest.swapQA().id==='gr'&&!stageTest.run.c.world&&stageTest.data.error===0",stamp)
  print("Cold BMW driver, Ferrari behind-driver, painted Subaru and WRC Fafe restart verified.",flush=True)
 b.close()
server.shutdown()

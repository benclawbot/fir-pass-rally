#!/usr/bin/env python3
"""Real Chromium/WebGL2 lake prewarm, GPU readback and unchanged canonical-source comparison.
Uses local source/pack files, an HTTP loopback fixture and Playwright; requires Chromium.
The timings are only this fixture (no playable FPS / physical-GPU claim).
"""
from pathlib import Path
import sys,shutil,json,threading,os,contextlib
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve()
assets=(Path(sys.argv[2]).resolve() if len(sys.argv)>2 else root)/'dist/assets/openworld'
src=(root/'dist/rally.js').read_text()
entry=(src[:src.index('var Cn=')]+';globalThis.LakeTest={WorldLake,WorldGeography};})();').encode()
allowed={p.name for p in assets.glob('lake-v1-*.bin.gz')}
class Handler(BaseHTTPRequestHandler):
 def log_message(self,*a): pass
 def do_GET(self):
  if self.path=='/' or self.path=='/?mode=world': data=b'<!doctype html><meta charset=utf-8><script src="/fixture.js"></script><canvas width="8" height="8"></canvas>';kind='text/html'
  elif self.path=='/fixture.js':data=entry;kind='text/javascript; charset=utf-8'
  elif self.path=='/manifest':data=(assets/'lake-bakes-v1.json').read_bytes();kind='application/json'
  elif self.path.startswith('/assets/openworld/') and self.path.split('/')[-1] in allowed:data=(assets/self.path.split('/')[-1]).read_bytes();kind='application/octet-stream'
  else:self.send_error(404);return
  self.send_response(200);self.send_header('Content-Type',kind);self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)
http=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=http.serve_forever,daemon=True).start()
js=r"""async()=>{
 const manifest=await (await fetch('/manifest')).json(),{WorldLake:L,WorldGeography:G}=LakeTest;
 const gl=document.querySelector('canvas').getContext('webgl2');if(!gl)throw Error('WebGL2 unavailable');
 const ext=gl.getExtension('WEBGL_debug_renderer_info'),info=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
 const enc=a=>Array.from(new Uint8Array(a),v=>v.toString(16).padStart(2,'0')).join('');
 const sha=async bytes=>enc(await crypto.subtle.digest('SHA-256',bytes));
 // Standard real GPU upload (without any debug hooks).
 const w=G.create(61),baked=L.create(gl,w,{}),t=performance.now();await baked.prewarm();gl.finish();const ms=performance.now()-t;
 if(baked.stats.baked!==manifest.lakes.length||baked.stats.bakeFallback)throw Error('canonical bake not used '+JSON.stringify(baked.stats));
 // Read every GL upload using WebGL2, then verify against generator output hashes.
 const captured=new Map(),tasks=[],seen=[],mapByN=new Map(manifest.lakes.map(x=>[x.n,x])),f=gl.bufferData.bind(gl);
 let last;
 gl.bufferData=(target,input,usage)=>{
   f(target,input,usage);
   const copy=new Uint8Array(input.byteLength);gl.getBufferSubData(target,0,copy);
   if(gl.getError()!==gl.NO_ERROR)throw Error('GL readback failed');
   if(target===gl.ARRAY_BUFFER){const n=(input.length/20-1)/21,e=mapByN.get(n);if(!e)throw Error('unknown geometry count');last=e;seen.push(e.id);captured.set(String(e.id),new Float32Array(input));
     tasks.push((async()=>{if(await sha(copy)!==e.sourceSHA256[0])throw Error('vertex GPU bytes differ on '+e.id);})());}
   else{const e=last,k=66*e.n*4;tasks.push((async()=>{if(await sha(copy.subarray(0,k))!==e.sourceSHA256[1]||await sha(copy.subarray(k))!==e.sourceSHA256[2])throw Error('index GPU bytes differ on '+e.id);})());}
 };
 const verify=L.create(gl,w,{});await verify.prewarm();await Promise.all(tasks);gl.bufferData=f;
 if(seen.length!==manifest.lakes.length||new Set(seen).size!==seen.length)throw Error('coverage failed');
 // Same browser, same world, unmodified canonical source + same target upload streams.
 const w2=G.create(61),tg=performance.now(),gpuBuffers=[],native=[];
 for(const lake of w2.lakes){const g=L.build(w2,lake,false),v=gl.createBuffer(),i=gl.createBuffer(),vao=gl.createVertexArray(),ix=new Uint32Array(g.land.length+g.water.length);ix.set(g.land);ix.set(g.water,g.land.length);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,g.vertices,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);gpuBuffers.push(vao,v,i);native.push([lake,g]);}
 gl.finish();const sourceMs=performance.now()-tg;if(gl.getError()!==gl.NO_ERROR)throw Error('source upload failed');
 let maxCoordDelta=0,maxNormalDelta=0,maxAttributeDelta=0,changed=0,total=0;
 for(const [lake,g] of native){const baked=captured.get(String(lake.id??lake.name)),e=manifest.lakes.find(i=>i.id===String(lake.id??lake.name));if(!baked||baked.length!==g.vertices.length)throw Error('vertex size differs from browser native source');if(await sha(g.water)!==e.sourceSHA256[2]||await sha(g.land)!==e.sourceSHA256[1])throw Error('browser native indices differ');
 for(let i=0;i<baked.length;i++){const d=Math.abs(g.vertices[i]-baked[i]),c=i%20;total++;if(d){changed++;if(c<3)maxCoordDelta=Math.max(maxCoordDelta,d);else if(c<6)maxNormalDelta=Math.max(maxNormalDelta,d);else maxAttributeDelta=Math.max(maxAttributeDelta,d);}}}
 if(maxCoordDelta>.005||maxNormalDelta>.005)throw Error('native browser geometry diverges '+JSON.stringify({maxCoordDelta,maxNormalDelta,maxAttributeDelta}));
 return {sourceComparison:{nativeIndexStreamsExact:true,valuesCompared:total,attributeValuesDiffering:changed,maxPositionDeltaMetres:maxCoordDelta,maxNormalComponentDelta:maxNormalDelta,maxOtherAttributeDelta:maxAttributeDelta},renderer:info,chromium:navigator.userAgent,lakes:seen.length,historicalGPUInputsVerified:3*seen.length,bytesOnWire:manifest.lakes.reduce((v,e)=>v+e.bytes,0),rawGPUBytes:manifest.lakes.reduce((v,e)=>v+(21*e.n+1)*80+(66+51)*e.n*4,0),startupMs:{canonicalGeometryAndUpload:sourceMs,localFetchIntegrityInflateAndUpload:ms},sourceFallbacks:baked.stats.bakeFallback};
}"""
try:
 with sync_playwright() as p:
  opts=json.loads(Path(sys.argv[3]).read_text()) if len(sys.argv)>3 else {'exe':shutil.which('chromium'),'args':['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}
  b=p.chromium.launch(executable_path=opts['exe'],args=opts['args'],headless=True)
  page=b.new_page();page.goto('http://127.0.0.1:%d/?mode=world'%http.server_port,wait_until='load');print(json.dumps(page.evaluate(js),indent=2));b.close()
finally:http.shutdown();http.server_close()

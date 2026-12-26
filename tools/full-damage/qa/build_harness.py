"""Adapt repository-owned real JS→native EGL tracing without editing canonical game.
No browser emulation or fabricated geometry. Call from any directory.
"""
from pathlib import Path
import sys
home=Path(__file__).parent.resolve()
repo=home.parents[2]
src=(repo/'tools/trace_stage.cjs').read_text()
# Source fixture RNG deterministic, real WRC collision solver and rendering.
src=src.replace("const fs=require('fs'),path=require('path'),vm=require('vm'),zlib=require('zlib');","const fs=require('fs'),path=require('path'),vm=require('vm'),zlib=require('zlib');const {performance}=require('perf_hooks');")
# Offline fixture can explicitly choose a street-only car without turning the stage
# into OW. The production bundle, menu, solver and model pack remain untouched.
src=src.replace("src=fs.readFileSync(srcPath,'utf8');", "src=fs.readFileSync(srcPath,'utf8').replace('if(RallyWorld.enabled())Object.assign(fleet,streetFleet);','Object.assign(fleet,streetFleet);');")
src=src.replace('location:{search:"?car="','performance,atob:b=>Buffer.from(b,"base64").toString("binary"),location:{search:"?qa=1&damage=surface&car="')
src=src.replace("vm.createContext(ctx);let cut=src.indexOf", "vm.createContext(ctx);vm.runInContext('let _r=12345;Math.random=()=>((_r=(Math.imul(_r,1664525)+1013904223)>>>0)/4294967296);',ctx);let cut=src.indexOf")
src=src.replace("const commands=[],fd=", "Object.assign(constants,{TEXTURE_3D:0x806f,TEXTURE_2D_ARRAY:0x8c1a,RG:0x8227,RG8:0x822b,TEXTURE_WRAP_R:0x8072,CULL_FACE:0x0b44,UNSIGNED_SHORT:0x1403});const commands=[],fd=",1)
src=src.replace("if(k==='texImage2D'&&a.length===6)", "if(k==='texImage3D'&&ArrayBuffer.isView(a[9]))a[9]=bin(a[9]);if(k==='texImage2D'&&a.length===9&&ArrayBuffer.isView(a[8]))a[8]=bin(a[8]);if(k==='texImage2D'&&a.length===6)")
src=src.replace("if(k==='uniform4fv')", "if(k==='uniform4fv'||k==='uniform3fv')")
src=src.replace('if(process.env.RALLY_RENDER_BENCH){', (home/'fixture.js').read_text()+"\nelse if(process.env.RALLY_RENDER_BENCH){",1)

# V77 sidecars: run production loader, but provide an in-memory, local-file
# fetch fixture for the exact selected pack. No internet access; the real
# checksum, gzip decoder, byte-size fallback and selected-car packing run.
src=src.replace("const canvas={getContext:()=>gl},renderer=", """if(ctx.qa.RallyStage.loadWreckSidecarV3){
 const spec=ctx.qa.RallyStage.sedan,pack=ctx.qa.RallyStage.wreckProfiles()[spec.id],packRoot=process.env.WRECK_PACK_DIR;
 if(!pack)throw Error('no sidecar descriptor for selected model '+spec.id);
 const expected='assets/'+pack.file,fetchLog=[];
 Object.assign(ctx,{AbortController,setTimeout,clearTimeout,Blob,DecompressionStream,Response,crypto:require('node:crypto').webcrypto,
  fetch:async (url,opts)=>{if(String(url)!==expected)throw Error('unexpected asset fetch '+url);
   fetchLog.push(String(url));
   if(process.env.WRECK_PACK_FAIL==='missing')return new Response(null,{status:404});
   const file=packRoot?path.join(packRoot,path.basename(pack.file)):path.join('dist',expected);
   const bytes=fs.readFileSync(file);
   if(process.env.WRECK_PACK_FAIL==='corrupt')bytes[Math.floor(bytes.length/2)]^=1;
   return new Response(bytes,{status:200});
  }});
 const start=performance.now(),loaded=await ctx.qa.RallyStage.loadWreckSidecarV3(spec),ms=performance.now()-start;
 if(!loaded&&!process.env.WRECK_PACK_FAIL)throw Error('actual production sidecar loader returned fallback');
 if(loaded&&process.env.WRECK_PACK_FAIL)throw Error('expected safe loader fallback');
 if(loaded)assets['wreck.pack']=loaded;
 fs.writeFileSync(out+'-asset-loader.json',JSON.stringify({selected:spec.id,expected,decodeMs:ms,requested:fetchLog,decodedBytes:loaded?.byteLength??0,ok:!!loaded,fallBack:process.env.WRECK_PACK_FAIL||null}));
}
const canvas={getContext:()=>gl},renderer=""",1)
src="(async()=>{\n"+src+"\n})().catch(e=>{console.error(e);process.exitCode=1;});\n"
(home/'trace_damage.cjs').write_text(src)
p=(repo/'tools/replay_stage.py').read_text()
p=p.replace("prefix=sys.argv[1];mode=sys.argv[2] if len(sys.argv)>2 else 'normal'", "prefix=sys.argv[1];mode=sys.argv[2] if len(sys.argv)>2 else 'normal';active=False;timings=[]")
p=p.replace("'Uniform1i':'ii',","'Uniform1i':'ii','Uniform1f':'if','Uniform2f':'iff',")
p=p.replace("'TexImage2D':'uiiiiiuup',","'TexImage2D':'uiiiiiuup','TexImage3D':'uiiiiiiuup','TexSubImage3D':'uiiiiiiuup',")
p=p.replace("sizes[txref[unit]]=(a[3],a[4]);formats", "if isinstance(a[-1],dict):a[-1]=binary(a[-1])\n  sizes[txref[unit]]=(a[3],a[4]);formats")
p=p.replace(" if name=='bufferData':\n  target,value", " if name in ('texImage3D','texSubImage3D') and isinstance(a[-1],dict):a[-1]=binary(a[-1])\n if name=='bufferData':\n  target,value")
a=p.index(" if name in ('qaPerfStart','qaPerfEnd'):")
b=p.index(" if name=='qaLakeFrame':",a)
p=p[:a]+'''
 if name=='qaDamageWarm':
  finish();continue
 if name=='qaDamageStart':
  finish();perfLast=time.perf_counter();active=True;counts={"draws":0,"triangles":0,"uploaded":0,"uniforms":0};continue
 if name=='qaDamageEnd':
  finish();stamp=time.perf_counter();timings.append(dict(i=aa[0],impact=bool(aa[1]),trial=aa[2] if len(aa)>2 else 'single',block=aa[3] if len(aa)>3 else 0,ms=1000*(stamp-perfLast),**counts));active=False;continue
 if name=='qaDamageShot':
  finish();pixels=np.empty((H,W,4),'u1')
  fn['bindFramebuffer'](0x8d40,0);read(0,0,W,H,0x1908,0x1401,pixels.ctypes.data)
  Image.fromarray(pixels[::-1].copy()).save(prefix+'-'+str(aa[0])+'.png')
  fn['bindFramebuffer'](0x8d40,fbo);assert geterr()==0;continue
 if active:
  if name.startswith('draw'):
   counts['draws']+=1
   if name in ('drawElements','drawElementsInstanced'):n=aa[1]
   else:n=aa[2]
   counts['triangles']+=(n//3 if aa[0]==4 else max(0,n-2) if aa[0]==5 else 0)*(aa[-1] if 'Instanced' in name else 1)
  if name.startswith('uniform'):counts['uniforms']+=1
  if name=='bufferSubData':counts['uploaded']+=aa[2]['n']
  if name=='bufferData':counts['uploaded']+=aa[1] if isinstance(aa[1],int) else aa[1]['n']
''' + p[a:b]+p[b:]
p=p.replace("if perf:\n",'''
if timings:
 def summary(rows):
  if not rows:return None
  ms=np.array([r['ms'] for r in rows])
  return dict(count=len(rows),meanMs=float(ms.mean()),p50Ms=float(np.quantile(ms,.5)),p95Ms=float(np.quantile(ms,.95)),p99Ms=float(np.quantile(ms,.99)),maxMs=float(ms.max()),over16ms=int((ms>16.67).sum()),completedSoftwareFramesPerSecond=float(1000/ms.mean()),onePercentLowSoftware=float(1000/ms[ms.argsort()][-max(1,int(np.ceil(.01*len(ms)))):].mean()),drawsP50=float(np.median([r['draws'] for r in rows])),trianglesP50=float(np.median([r['triangles'] for r in rows])),uploadedBytesP50=float(np.median([r['uploaded'] for r in rows])),uniformsP50=float(np.median([r['uniforms'] for r in rows])))
 renderer=gf('GetString','u',S)(0x1f01).decode()
 out=dict(renderer=renderer,resolution=[W,H],gpuTiming="Unavailable; CPU/software GLES executes real draw stream synchronously, includes Python dispatch. Not physical PC or browser FPS.",all=summary(timings),impact=summary([r for r in timings if r['impact']]),normal=summary([r for r in timings if not r['impact']]),byTrial={m:summary([r for r in timings if r['trial']==m]) for m in dict.fromkeys(r['trial'] for r in timings)},byBlock={str(m):summary([r for r in timings if r['block']==m]) for m in dict.fromkeys(r['block'] for r in timings)},impactByTrial={m:summary([r for r in timings if r['trial']==m and r['impact']]) for m in dict.fromkeys(r['trial'] for r in timings)},nonImpactByTrial={m:summary([r for r in timings if r['trial']==m and not r['impact']]) for m in dict.fromkeys(r['trial'] for r in timings)},frames=timings,glErrors=0)
 Path(prefix+'-native.json').write_text(json.dumps(out,indent=2));print("DAMAGE NATIVE",json.dumps({k:v for k,v in out.items() if k!='frames'}),flush=True)
if perf:
''',1)
(home/'replay_damage.py').write_text(p)

#!/usr/bin/env python3
"""All validated V77 severe variants on V76/Full candidate. Compressed sidecars load only for active player car."""
import sys,subprocess,tempfile,json,hashlib
from pathlib import Path
if len(sys.argv)!=3:raise SystemExit('Usage: install_wreck_all.py source.js output.js')
src,out=map(Path,sys.argv[1:]);assert src.resolve()!=out.resolve()
root=Path(__file__).resolve().parent
allmeta=json.loads((root/'all-wreck-manifest-v3.json').read_text())
packs={k:{**{n:v for n,v in p.items() if n not in ('zones','worstBlends','strategies','gains')},'bound':round(p['worstBlends']['maxDisplacement']+.27,4)} for k,p in allmeta.items() if p.get('supported',False)}
with tempfile.TemporaryDirectory() as tmp:
 temp=Path(tmp)/'subaru.js';subprocess.run([sys.executable,str(root/'install_wreck.py'),str(src),str(temp)],check=True);s=temp.read_text()
def rep(a,b):
 global s
 if s.count(a)!=1:raise RuntimeError(f'{s.count(a)}: {a[:110]}')
 s=s.replace(a,b,1)
# Discard embedded Subaru raw block; load only active car's gzipped file.
start=s.index('const wreckPackV3=')
end=s.index(';\nconst wreckWarmStateV3=',start)
s=s[:start]+'const wreckPacksV3='+json.dumps(packs,separators=(',',':'))+s[end:]
rep('function unpackWreckV3(spec,buffers){\n try{\n  const pack=wreckPackV3;',
'''async function loadWreckSidecarV3(spec){
 const pack=wreckPacksV3[spec?.id];if(!pack||pack.sourceSHA256!==spec.sha256||typeof fetch!=="function")return null;
 // Optional asset: bounded fetch; a missing/corrupt pack retains V76 visual
 // rather than holding startup or preventing the original mesh from loading.
 const controller=typeof AbortController==="function"?new AbortController():null;
 const timer=controller?setTimeout(()=>controller.abort(),8000):null;
 try{
  const response=await fetch("assets/"+pack.file,controller?{signal:controller.signal}:{});
  if(!response.ok)throw Error("wreck sidecar unavailable");const compressed=await response.arrayBuffer();
  if(compressed.byteLength!==pack.compressedBytes)throw Error("wreck sidecar size");
  if(globalThis.crypto?.subtle){
   const sha=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",compressed)),v=>v.toString(16).padStart(2,"0")).join("");
   if(sha!==pack.compressedSHA256)throw Error("wreck sidecar checksum");
  }
  const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream("gzip"));
  const raw=await new Response(stream).arrayBuffer();if(raw.byteLength!==pack.decodedBytes)throw Error("wreck unpack size");
  return raw;
 }catch(err){console.warn("Wreck sidecar optional fallback:",err?.message||err);return null;}
 finally{if(timer)clearTimeout(timer);}
}
function unpackWreckV3(spec,buffers,rawBytes){
 try{
  const pack=wreckPacksV3[spec.id];''')
rep("if(!pack||spec.id!=='works'||spec.sha256!==pack.sourceSHA256||spec.vertices!==pack.sourceVertices||buffers.index.length!==pack.sourceTriangles*3)return null;\n  const raw=decodeRallyBytes(pack.b64),view=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);",
'''if(!pack||!rawBytes||spec.sha256!==pack.sourceSHA256||spec.vertices!==pack.sourceVertices||buffers.index.length!==pack.sourceTriangles*3)return null;
  const raw=rawBytes instanceof Uint8Array?rawBytes:new Uint8Array(rawBytes),view=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);''')
rep('function makeVehicle(gl,mesh,stage,small,bind,compile){','function makeVehicle(gl,mesh,stage,small,bind,compile,wreckRaw){')
rep('wreckDepthPass=null,wreckPaintProgram=null,activeWreck=false;const warmedDamageBodies=new Set(),warmedWreckBodies=new Set();','wreckDepthPass=null,activeWreck=false;const wreckPaintPrograms=new Map(),warmedDamageBodies=new Set(),warmedWreckBodies=new Set();')
rep('function stageBody(bytes,spec){','function stageBody(bytes,spec,wreckRaw){')
rep("if(cage&&spec.id==='works'){\n    const packed=unpackWreckV3(spec,buffers);",
'''if(cage&&wreckPacksV3[spec.id]){
    const packed=unpackWreckV3(spec,buffers,wreckRaw);''')
rep('if(!wreckPaintProgram)wreckPaintProgram=compile("Works paint",wreckVertexV3(),wreckFragmentV3(vehicleFS(k,spec)));',
'''let wreckPaintProgram=wreckPaintPrograms.get(spec.id);
     if(!wreckPaintProgram){wreckPaintProgram=compile("Works paint",wreckVertexV3(),wreckFragmentV3(vehicleFS(k,spec)));wreckPaintPrograms.set(spec.id,wreckPaintProgram);}''')
rep('let currentBody=stageBody(mesh,sedan),','let currentBody=stageBody(mesh,sedan,wreckRaw),')
rep('stats.wreckBufferBytes=currentBody.wreckVB?wreckPackV3.gpuBytes:0;',
'stats.wreckBufferBytes=currentBody.wreckVB?(wreckPacksV3[currentBody.vehicleID]?.gpuBytes||0):0;')
rep('stats.maxDisplacementBound=activeWreck?.68:.25;', 'stats.maxDisplacementBound=activeWreck?(wreckPacksV3[currentBody.vehicleID]?.bound||.94):.25;')
rep('roofCull.frame(localVP,v.tyre,which,activeWreck?.68:activeDamage?.25:0)', 'roofCull.frame(localVP,v.tyre,which,activeWreck?(wreckPacksV3[currentBody.vehicleID]?.bound||.94):activeDamage?.25:0)')
# The material bands are expressed in normalized Subaru-reference
# coordinates; original color/UV/roughness/etc remain model-specific.
a=s.index('function wreckFragmentV3(source){');b=s.index('function makeVehicle(',a)
mat=s[a:b]
mat=mat.replace('float crumple=smoothstep(.045,.39,wreckMagnitude);',
'''vec3 wreckRest=rest/vec3(damageCageScale.x,rest.y>=0.?damageCageScale.y:damageCageScale.z,damageCageScale.w);
 float crumple=smoothstep(.045,.39,wreckMagnitude);''')
start=mat.index('float crumple=')
mat=mat[:start]+mat[start:].replace('rest.x','wreckRest.x').replace('rest.y','wreckRest.y').replace('rest.z','wreckRest.z')
s=s[:a]+mat+s[b:]
# Extend source startup and atomic garage swap. Only selected car sidecar
# requested; active renderer's old VAO/buffer disposed on successful swap.
rep('adjustChase,makeVehicle,chaseLens}', 'adjustChase,makeVehicle,chaseLens,loadWreckSidecarV3,wreckProfiles:()=>wreckPacksV3}')
rep('const exterior=RallyStage.makeVehicle(t,e[RallyStage.sedan.file],terrain,l,$e,h);',
'const exterior=RallyStage.makeVehicle(t,e[RallyStage.sedan.file],terrain,l,$e,h,e["wreck.pack"]);\n delete e["wreck.pack"];')
rep('nextBody=exterior.stageBody(assets.mesh,spec);','nextBody=exterior.stageBody(assets.mesh,spec,assets.wreck);')
rep('const requested=Ri.concat(visual,RallyStage.sedan.file);if(RallyStage.sedan.paint)requested.push(RallyStage.sedan.paint);',
'''const requested=Ri.concat(visual,RallyStage.sedan.file);if(RallyStage.sedan.paint)requested.push(RallyStage.sedan.paint);
 const wreckPromise=RallyStage.loadWreckSidecarV3(RallyStage.sedan);''')
rep('if(globalThis.BUNDLE&&selected.id!=="fir-pass")Object.assign(t,await RallyStage.fetchPack(selected));return t;',
'''if(globalThis.BUNDLE&&selected.id!=="fir-pass")Object.assign(t,await RallyStage.fetchPack(selected));
 const wreck=await wreckPromise;if(wreck)t["wreck.pack"]=wreck;return t;''')
rep('const [mesh,bitmap,variant]=await Promise.allSettled([kl(spec.file,spec),',
'const [mesh,bitmap,variant,wreck]=await Promise.allSettled([kl(spec.file,spec),')
rep('cockpitVariants[spec.id]?loadCockpitVariant(spec.id).catch(err=>{console.warn("Using original cockpit fallback:",err.message);return null}):Promise.resolve(null)]);',
'''cockpitVariants[spec.id]?loadCockpitVariant(spec.id).catch(err=>{console.warn("Using original cockpit fallback:",err.message);return null}):Promise.resolve(null),RallyStage.loadWreckSidecarV3(spec)]);''')
rep('renderer.installWorldCar(spec,{mesh:mesh.value,paint,variant:variant.value});',
'renderer.installWorldCar(spec,{mesh:mesh.value,paint,variant:variant.value,wreck:wreck.status==="fulfilled"?wreck.value:null});')
out.parent.mkdir(parents=True,exist_ok=True);out.write_text(s)
print('Installed validated wreck packs:',list(packs),hashlib.sha256(out.read_bytes()).hexdigest())

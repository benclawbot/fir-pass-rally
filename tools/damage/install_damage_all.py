#!/usr/bin/env python3
"""V75 experimental Surface renderer, all six validated authored cars; explicit isolated target."""
from pathlib import Path
import sys,subprocess,tempfile,json,hashlib
if len(sys.argv)!=3:raise SystemExit('Usage: install_damage_all.py source.js output.js')
src,out=map(Path,sys.argv[1:])
if src.resolve()==out.resolve():raise SystemExit('isolated output only')
with tempfile.TemporaryDirectory() as tmp:
 p=Path(tmp)/'subaru.js'
 subprocess.run([sys.executable,str(Path(__file__).with_name('install_damage_render.py')),str(src),str(p)],check=True)
 s=p.read_text()
def edit(a,b):
 global s
 if s.count(a)!=1:raise ValueError(f'{s.count(a)} {a[:90]}')
 s=s.replace(a,b,1)
# Measured F32 source-local body extents from the original player packs.
# Digest gate prevents applying assumptions to a new mesh revision.
profiles={
'works':('11621cdce8bed3bb5522f788369986ee0fd2618645ae9d2a89a3c8892a8aebc2',[1.0115557,2.1924624,2.2476406,1.5369741]),
'i20':('a7b51481986b500dcd632f30f5d8ec47df94cdced8a3db94be75d495ceefd45d',[1.0045,2.0349998,1.9599999,1.4429001]),
'a3':('264d62db8917824e33ee4fe088727ad5fff81e14bd8aedea465276b896f10124',[1.002644,2.212327,2.201639,1.4647499]),
'gr':('95b898407b889955b0164552a1ed29c61dac9f0f4ac52e9b44f5ff20f9d7aad0',[1.008314,2.2265985,1.9752775,1.589943]),
'bmw':('487b9c0fb95ac2529e755ee4892e41d3f2f263d07855c77b621fe7386ae3be94',[.91564786,2.245489,2.4187448,1.3161875]),
'ferrari':('72a1c2bc0a5a28b02a085fbad4c00c533f29dc107403800221281a8eb381cad8',[1.1894231,2.622963,2.077037,1.2292445])}
data={key:{'sha':sha,'scale':[round(q/r,7) for q,r in zip(bounds,profiles['works'][1])],'gain':(.84 if key in ('gr','bmw') else .68 if key=='ferrari' else 1)} for key,(sha,bounds) in profiles.items()}
edit('// RALLY_DAMAGE_RENDER_PROTOTYPE_V2 (isolated Subaru-only proof).',
'// RALLY_DAMAGE_RENDER_PROTOTYPE_V2: six authored vehicle packs, digest-checked metric cages.\nconst damageProfilesV2='+json.dumps(data,separators=(',',':'))+';\nconst damageWarmStateV2=Object.freeze({front:.20,rear:.20,left:.20,right:.20});')
edit('uniform vec4 damageZones; // front, rear, left, right','uniform vec4 damageZones; // front, rear, left, right\nuniform vec4 damageCageScale; // width, +Y nose, -Y tail, height ratios to the 22B')
edit('void subaruCrumple(in vec3 p,inout vec3 v,inout vec3 n,out float scuff){\n vec3 d=vec3(0.);mat3 J=mat3(1.);',
'''void subaruCrumple(in vec3 pOriginal,inout vec3 v,inout vec3 n,out float scuff){
 vec3 S=vec3(damageCageScale.x,pOriginal.y>=0.?damageCageScale.y:damageCageScale.z,damageCageScale.w);
 vec3 p=pOriginal/S;
 float gain=min(1.,1.10/max(max(damageCageScale.x,damageCageScale.y),max(damageCageScale.z,damageCageScale.w)));
 vec3 d=vec3(0.);mat3 J=mat3(1.);''')
# Restrict side deformation below glazing, preserving door/window fit on all models.
edit('if(abs(p.x)>.66 && abs(p.y)<.87 && p.z>.25 && p.z<1.07){','if(abs(p.x)>.66 && abs(p.y)<.87 && p.z>.25 && p.z<.80){')
edit('cageFall(p.z,.76,1.07)','cageFall(p.z,.64,.80)')
edit('vec3(-side*.123,.007,.017)','vec3(-side*.123,0.,.017)')
# Raise the normalized hood front bound to avoid a reachable windshield edge.
edit('if(damageZones.x>0. && p.y>.89 && p.z>.17 && p.z<1.28){','if(damageZones.x>0. && p.y>1.06 && p.z>.17 && p.z<1.28){')
# Extend support cutoff smoothly: original h0's 1.49-.43=1.06, and skew can reach lower.
# Never hard clip any cage field: use original support test and suppress glazing via smooth product.
edit('if(damageZones.x>0. && p.y>1.06 && p.z>.17 && p.z<1.28){','if(damageZones.x>0. && p.y>.89 && p.z>.17 && p.z<1.28){')
edit('vec2 h0=cageBell(p.y-.20*p.x,1.49,.43);','vec2 h0=cageBell(p.y-.12*p.x,1.51,.38);')
edit('hood.y-=.20*hood.z;','hood.y-=.12*hood.z;')
edit('v=p+d;\n vec3 corrected=n.x*cross(J[1],J[2])+n.y*cross(J[2],J[0])+n.z*cross(J[0],J[1]);\n n=length(corrected)>1.e-5?normalize(corrected):n;\n scuff=clamp(length(d)*5.,0.,1.);',
'''vec3 delta=d*S*gain;
 v=pOriginal+delta;scuff=clamp(length(delta)*5.,0.,1.);
 if(scuff>0.){
  J=mat3(1.)+gain*(J-mat3(1.));
  vec3 ns=n*S;
  // Cofactor under the authored metric scaling S: inverse-transpose
  // of diag(S) * J * diag(1/S), then normalize.
  vec3 corrected=(ns.x*cross(J[1],J[2])+ns.y*cross(J[2],J[0])+ns.z*cross(J[0],J[1]))/S;
  n=length(corrected)>1.e-5?normalize(corrected):n;
 }''')
edit('let damageDepthPass=null,activeDamage=false,override=null;','let damageDepthPass=null,activeDamage=false,override=null;const warmedDamageBodies=new Set();')
edit('depthDraws:0,damageDraws:0,zones:[0,0,0,0]','depthDraws:0,damageDraws:0,warmRenders:0,car:null,zones:[0,0,0,0]')
edit("let damagePaint=null;\n  if(spec.id==='works'){","let damagePaint=null;const profile=damageProfilesV2[spec.id],cage=profile?.sha===spec.sha256?new Float32Array(profile.scale):null;\n  if(cage){")
edit('damageDepthPass=compile("Works shadow",damageVertexV2(),','if(!damageDepthPass)damageDepthPass=compile("Works shadow",damageVertexV2(),')
edit('damagePaint=null;damageDepthPass=null;console.warn("Subaru damage preview disabled:",err?.message||err)','damagePaint=null;console.warn("Vehicle damage preview disabled:",err?.message||err)')
edit('return {buffers,vao,roofCull,car,damagePaint,dispose};','return {buffers,vao,roofCull,car,damagePaint,cage,damageGain:profile?.gain??1,vehicleID:spec.id,dispose};')
edit('const state=damagePaint&&(override||x.vehicle?.damage||globalThis.RallyDamagePrototype?.state?.(\'player\'));',
'''const state=damagePaint&&(x.damageWarmV2?damageWarmStateV2:override||x.vehicle?.damage||globalThis.RallyDamagePrototype?.state?.('player'));
  stats.car=currentBody.vehicleID;''')
edit('if(q!==dz[i]){changed=true;dz[i]=q;}','const shaderQ=Math.fround(q*currentBody.damageGain);if(shaderQ!==dz[i]){changed=true;dz[i]=shaderQ;}')
edit('if(u.damageZones)gl.uniform4fv(u.damageZones,dz);','if(u.damageZones){gl.uniform4fv(u.damageZones,dz);gl.uniform4fv(u.damageCageScale,currentBody.cage);}')
edit('return {prepare,cast,paint,reflection,stageBody,commitBody};',
'''return {prepare,cast,paint,reflection,stageBody,commitBody,
 damageWarmNeeded(){return !!(damagePaint&&damageDepthPass&&!warmedDamageBodies.has(currentBody.vehicleID));},
 damageWarmDone(){warmedDamageBodies.add(currentBody.vehicleID);stats.warmRenders++;}};''')
# Use actual scene draw calls and programs (incl depth and transparent pass) once
# while the existing loading screen or garage covers the canvas; no draw work
# or buffer allocation is added on later frames. Restore healthy image before return.
edit('return{installWorldCar:worldMode?installWorldCar:null,prewarmWorld:',
'''function prewarmDamage(x){
 if(!x?.chase||!exterior.damageWarmNeeded())return false;
 const saved=x.replayReset;let shown=false;
 try{
  x.damageWarmV2=true;x.replayReset=true;
  shown=js(x)!==false;
  if(shown)exterior.damageWarmDone();
 }finally{
  x.damageWarmV2=false;x.replayReset=saved;
  if(shown){
   const restore=x.replayReset;x.replayReset=true;
   try{js(x);}finally{x.replayReset=restore;}
  }
 }
 return shown;
}
return{prewarmDamage,installWorldCar:worldMode?installWorldCar:null,prewarmWorld:''')
edit('Et.paint(bootFrame);progress(100,"Ready to drive");await yieldPaint();',
'Et.prewarmDamage(T.frame(innerWidth/innerHeight,"chase"));Et.paint(bootFrame);progress(100,"Ready to drive");await yieldPaint();')
edit('}\n se("boot",!1);directStageStart&&','}\n if(!worldBoot){progress(96,"Preparing vehicle shaders…");await yieldPaint();Et.prewarmDamage(T.frame(innerWidth/innerHeight,"chase"));}\n se("boot",!1);directStageStart&&')
# The Garage overlay remains present during the atomic mesh/cockpit swap.
edit('renderer.installWorldCar(spec,{mesh:mesh.value,paint,variant:variant.value});',
'''renderer.installWorldCar(spec,{mesh:mesh.value,paint,variant:variant.value});
   try{renderer.prewarmDamage?.(car.frame(innerWidth/innerHeight,"chase"))}catch(err){console.warn("Vehicle shader warm-up:",err?.message||err)}''')
# If streaming held the initial warm-up, retry on an early chase frame.
# Note the call is at most once per program/body, with no added work after success.
edit('paint:function(x){if(perfV64)perfV64.begin();try{const v=js(x);',
'''paint:function(x){if(perfV64)perfV64.begin();try{
 if(x.chase&&exterior.damageWarmNeeded()&&!(x.vehicle?.damage?.total>0)){
  if(prewarmDamage(x)){this.lastPresented=true;return true;}
 }
 const v=js(x);''')
# Enhanced local material damage; all safe geometry fields and clean path unchanged.
fragment=Path(__file__).with_name('material_damage_fragment.txt').read_text()
start=s.index('function damageFragmentV2(source){')
end=s.index('function makeVehicle(gl,mesh,stage,small,bind,compile){',start)
s=s[:start]+fragment+s[end:]
out.parent.mkdir(parents=True,exist_ok=True);out.write_text(s)
print('All-six damage variant installed',out,hashlib.sha256(out.read_bytes()).hexdigest())

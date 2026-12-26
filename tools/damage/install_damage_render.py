#!/usr/bin/env python3
"""Subaru (works) damage preview installer. Never overwrite the production bundle: pass explicit output."""
import sys, pathlib
if len(sys.argv)!=3: raise SystemExit("Usage: install_damage_render.py source.js candidate.js")
src,out=map(pathlib.Path,sys.argv[1:])
if src.resolve()==out.resolve():raise SystemExit("write to an isolated output bundle")
s=src.read_text()
def edit(a,b):
 global s
 if s.count(a)!=1: raise RuntimeError(f"anchor count {s.count(a)}: {a[:120]}")
 s=s.replace(a,b,1)
# Author car coordinate frame +X right, +Y forward, +Z up. Keep body and original UV pose immutable.
shader=r'''
// Subaru cage: deliberately excludes the wheel bones, cage, roof, window panes
// and wheel arches. Attached front/rear lamp housings and registration plate
// follow the same spatial field as the adjoining metal, no seam-weight jumps.
// Each product has an analytical gradient; normal uses the cofactor Jacobian.
uniform vec4 damageZones; // front, rear, left, right
centroid out float damageScuff;
vec2 cageRise(float x,float lo,float hi){
 float t=clamp((x-lo)/(hi-lo),0.,1.);
 return vec2(t*t*(3.-2.*t),6.*t*(1.-t)/(hi-lo));
}
vec2 cageFall(float x,float lo,float hi){vec2 a=cageRise(x,lo,hi);return vec2(1.-a.x,-a.y);}
vec2 cageBell(float x,float centre,float width){
 float q=(x-centre)/width,t=clamp(abs(q),0.,1.);
 return vec2(1.-t*t*(3.-2.*t),-6.*t*(1.-t)*sign(q)/width);
}
vec2 cageMul(vec2 a,vec2 b){return vec2(a.x*b.x,a.y*b.x+a.x*b.y);}
vec4 cageProduct(vec2 x,vec2 y,vec2 z){
 return vec4(x.x*y.x*z.x,x.y*y.x*z.x,x.x*y.y*z.x,x.x*y.x*z.y);
}
void cageAdd(inout vec3 shift,inout mat3 J,vec3 delta,vec4 f){
 shift+=delta*f.x;
 J+=outerProduct(delta,f.yzw);
}
void subaruCrumple(in vec3 p,inout vec3 v,inout vec3 n,out float scuff){
 vec3 d=vec3(0.);mat3 J=mat3(1.);
 // Front bumper compresses inward, concentrated toward an off-centre impact.
 // Bumper skin, hard grilles and lens edges move continuously with the cage.
 if(damageZones.x>0. && p.y>.89 && p.z>.17 && p.z<1.28){
  float k=damageZones.x;
  vec2 x=cageBell(p.x,.22,1.12);x=vec2(.35+.65*x.x,.65*x.y);
  vec2 y=cageRise(p.y,1.43,2.07);
  vec2 z=cageMul(cageRise(p.z,.17,.34),cageFall(p.z,.78,1.19));
  cageAdd(d,J,k*vec3(-.009,-.201,.010),cageProduct(x,y,z));
  // Hood has one asymmetrical raised buckle and a second depressed fold;
  // broad smooth factors avoid inverted triangles or exposed panel seams.
  vec2 hz=cageMul(cageRise(p.z,.56,.76),cageFall(p.z,.96,1.28));
  vec2 hx=cageBell(p.x,.19,.82);
  vec2 h0=cageBell(p.y-.20*p.x,1.49,.43);
  vec4 hood=cageProduct(hx,h0,hz);hood.y-=.20*hood.z;
  cageAdd(d,J,k*vec3(.005,-.022,.104),hood);
  vec2 h1=cageBell(p.y+.10*p.x,1.82,.30);
  vec4 fold=cageProduct(hx,h1,hz);fold.y+=.10*fold.z;
  cageAdd(d,J,k*vec3(.003,-.012,-.044),fold);
 }
 // Rear lower bumper and trunk trailing edge, independent of the front.
 if(damageZones.y>0. && p.y<-1.15 && p.z>.17 && p.z<1.27){
  float k=damageZones.y;vec2 x=cageBell(p.x,-.18,1.10);x=vec2(.39+.61*x.x,.61*x.y);
  vec2 y=cageRise(-p.y,1.46,2.10);y.y=-y.y;
  vec2 z=cageMul(cageRise(p.z,.17,.34),cageFall(p.z,.87,1.27));
  cageAdd(d,J,k*vec3(.011,.208,.032),cageProduct(x,y,z));
  vec2 fy=cageBell(-p.y+.17*p.x,1.83,.34);fy.y=-fy.y;
  vec2 fz=cageMul(cageRise(p.z,.42,.61),cageFall(p.z,.85,1.20));
  vec4 fold=cageProduct(x,fy,fz);fold.y-=.17*fold.z;
  cageAdd(d,J,k*vec3(-.005,.015,-.055),fold);
 }
 // Mid-door dents stop before the two wheel envelopes and glazing.
 if(abs(p.x)>.66 && abs(p.y)<.87 && p.z>.25 && p.z<1.07){
  float side=sign(p.x),k=side<0.?damageZones.z:damageZones.w;
  if(k>0.){
   vec2 x=cageRise(abs(p.x),.66,.98);x.y*=side;
   vec2 y=cageBell(p.y,-.08,.79);
   vec2 z=cageMul(cageRise(p.z,.25,.44),cageFall(p.z,.76,1.07));
   cageAdd(d,J,k*vec3(-side*.123,.007,.017),cageProduct(x,y,z));
  }
 }
 // The fields have disjoint support, with max norm analytically bounded
 // below .25m by each zone's combined constant magnitudes. Original
 // normals use J's cofactor instead of reconstructing/uploading triangles.
 v=p+d;
 vec3 corrected=n.x*cross(J[1],J[2])+n.y*cross(J[2],J[0])+n.z*cross(J[0],J[1]);
 n=length(corrected)>1.e-5?normalize(corrected):n;
 scuff=clamp(length(d)*5.,0.,1.);
}
'''
# Keep zero-state compiled shader and every other car byte-identical. The
# damaged variants are precompiled when Subaru's body is staged, never on hit.
edit('function makeVehicle(gl,mesh,stage,small,bind,compile){',
"""// RALLY_DAMAGE_RENDER_PROTOTYPE_V2 (isolated Subaru-only proof).
const damageCageV2=`"""+shader+"""`;
function damageVertexV2(){
 return vehicleVS.replace('void main(){',damageCageV2+'\\nvoid main(){')
  .replace('vec4 local=model*vec4(vertex,1.);','vec3 warped=vertex,damagedNormal=normal.xyz;damageScuff=0.;if(axle==0)subaruCrumple(vertex,warped,damagedNormal,damageScuff);vec4 local=model*vec4(warped,1.);')
  .replace('mat3(model)*normal.xyz','mat3(model)*damagedNormal');
}
function damageFragmentV2(source){
 return source.replace('void main(){','centroid in float damageScuff;\\nvoid main(){')
  .replace('rough=clamp(rough+mud*.53+(fine.r-.5)*.055,.15,.98);',
  `if(paint && damageScuff>.025){
    // Paint transfer/scuffs are local material response, not white shards.
    // Original livery remains sampled in the ORIGINAL undeformed UV.
    float abrasion=smoothstep(.32,.82,damageScuff);
    float streak=smoothstep(.50,.74,.62*fine.g+.38*cloud.r);
    float scar=abrasion*(.20+.80*streak)*(1.-mud*.68);
    tint=mix(tint,mix(vec3(.29,.28,.25),vec3(.52,.52,.49),streak),scar*.23);
    rough+=scar*.25;
  }
  rough=clamp(rough+mud*.53+(fine.r-.5)*.055,.15,.98);`);
}
function makeVehicle(gl,mesh,stage,small,bind,compile){""")
edit('const paintPrograms=new Map();\n function stageBody(bytes,spec){',
"""const paintPrograms=new Map(),damagePaintPrograms=new Map();
 let damageDepthPass=null,activeDamage=false,override=null;
 const dz=new Float32Array(4),damagedQA=new URLSearchParams(typeof location!=='undefined'?location.search:'').get('qa')==='1';
 const stats={active:false,applied:0,updates:0,shadowInvalidations:0,depthDraws:0,damageDraws:0,zones:[0,0,0,0],maxDisplacementBound:.25};
 if(damagedQA)globalThis.RallyDamageRenderQA={set(state){override=state||null},get stats(){return {...stats,zones:stats.zones.slice()}}};
 function stageBody(bytes,spec){""")
edit('let car=paintPrograms.get(spec.id);if(!car){car=compile("Works paint",vehicleVS,vehicleFS(k,spec));paintPrograms.set(spec.id,car);}',
"""let car=paintPrograms.get(spec.id);if(!car){car=compile("Works paint",vehicleVS,vehicleFS(k,spec));paintPrograms.set(spec.id,car);}
  let damagePaint=null;
  if(spec.id==='works'){
   damagePaint=damagePaintPrograms.get(spec.id);
   if(!damagePaint){
    try{
     damagePaint=compile("Works paint",damageVertexV2(),damageFragmentV2(vehicleFS(k,spec)));
     damageDepthPass=compile("Works shadow",damageVertexV2(),`#version 300 es
      precision highp float;
      centroid in vec2 paintUV;
      flat in int part;
      uniform sampler2D livery;
      void main(){if(part==17&&texture(livery,paintUV).a<.48)discard;}`);
     damagePaintPrograms.set(spec.id,damagePaint);
    }catch(err){damagePaint=null;damageDepthPass=null;console.warn("Subaru damage preview disabled:",err?.message||err)}
   }
  }""")
edit('return {buffers,vao,roofCull,car,dispose};','return {buffers,vao,roofCull,car,damagePaint,dispose};')
edit('let currentBody=stageBody(mesh,sedan),{buffers,vao,roofCull,car}=currentBody;',
'let currentBody=stageBody(mesh,sedan),{buffers,vao,roofCull,car,damagePaint}=currentBody,paintActive=car;')
edit('const old=currentBody;currentBody=next;({buffers,vao,roofCull,car}=next);shadowCache=null;old.dispose();',
'const old=currentBody;currentBody=next;({buffers,vao,roofCull,car,damagePaint}=next);paintActive=car;activeDamage=false;dz.fill(0);shadowCache=null;old.dispose();')
edit('let sun=null,shadowCache=null;\n function pose(prog,x,view){',
"""let sun=null,shadowCache=null;
 function sampleDamage(x){
  // The active body is already transactionally selected. Only Subaru may
  // read damage data, so other models keep program, geometry and draws.
  const state=damagePaint&&(override||x.vehicle?.damage||globalThis.RallyDamagePrototype?.state?.('player'));
  let changed=false,amount=0;
  for(let i=0;i<4;i++){
   const key=i===0?'front':i===1?'rear':i===2?'left':'right',raw=Number(state?.[key]||0);
   const q=Math.fround(Number.isFinite(raw)?Math.max(0,Math.min(1,raw)):0);
   if(q!==dz[i]){changed=true;dz[i]=q;}
   amount+=q;stats.zones[i]=q;
  }
  activeDamage=!!(damagePaint&&damageDepthPass&&amount>0);paintActive=activeDamage?damagePaint:car;stats.active=activeDamage;
  if(activeDamage)stats.applied++;
  // Re-render even at rest if the damage field just changed or was repaired.
  if(changed){stats.updates++;stats.shadowInvalidations++;shadowCache=null;}
 }
 function pose(prog,x,view){""")
edit('gl.uniformMatrix4fv(u.body,false,x.vehicle.model);\n  for(let j=0;j<4;j++)',
'gl.uniformMatrix4fv(u.body,false,x.vehicle.model);\n  if(u.damageZones)gl.uniform4fv(u.damageZones,dz);\n  for(let j=0;j<4;j++)')
edit('function prepare(x){\n  const center=new C(...x.vehicle.model.slice(12,15));',
'function prepare(x){\n  sampleDamage(x);\n  const center=new C(...x.vehicle.model.slice(12,15));')
edit('pose(depthPass,x,sun);\n  gl.drawElements(gl.TRIANGLES,buffers.solid,gl.UNSIGNED_INT,0);',
'pose(activeDamage?damageDepthPass:depthPass,x,sun);\n  if(activeDamage)stats.depthDraws++;\n  gl.drawElements(gl.TRIANGLES,buffers.solid,gl.UNSIGNED_INT,0);')
edit('const localVP=pose(car,x,x.world);\n  const u=car.u,v=x.vehicle;',
'const localVP=pose(paintActive,x,x.world);\n  const u=paintActive.u,v=x.vehicle;\n  if(activeDamage)stats.damageDraws++;')
edit('roofCull.frame(localVP,v.tyre,which))','roofCull.frame(localVP,v.tyre,which,activeDamage?.25:0))')
edit('function frame(vp,tyres,which){','function frame(vp,tyres,which,padding=0){')
edit('if(!(v< -q[4])){outsidePlane=false;break;}',
'if(!(v< -q[4]-(axle===0&&padding>0?padding*Math.hypot(q[0],q[1],q[2]):0))){outsidePlane=false;break;}')
edit('function reflection(current,previous,blend,size,blur,from,to){\n   gl.useProgram(car.p);\n   const u=car.u;',
'function reflection(current,previous,blend,size,blur,from,to){\n   gl.useProgram(paintActive.p);\n   const u=paintActive.u;')
out.parent.mkdir(parents=True,exist_ok=True);out.write_text(s)
print(f"Installed prototype: {len(s)-len(src.read_text())} bytes added to {out}")

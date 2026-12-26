#!/usr/bin/env python3
"""Install isolated Subaru severe exterior on a V76-compatible bundle; no production edits."""
from pathlib import Path
import json,sys,hashlib
if len(sys.argv)!=3:raise SystemExit('Usage: install_wreck.py source.js output.js')
src,out=map(Path,sys.argv[1:])
if src.resolve()==out.resolve():raise SystemExit('write isolated output only')
meta=json.loads(Path(__file__).with_name('wreck-sidecar.json').read_text())
s=src.read_text()
def rep(a,b):
 global s
 if s.count(a)!=1:raise RuntimeError(f'anchor count {s.count(a)}: {a[:130]}')
 s=s.replace(a,b,1)
# Embed sparse pack directly. A changed/missing/corrupt source or delta falls
# back to V76; no asynchronous file fetch can block boot at point of impact.
pack={k:meta[k] for k in ('schema','sourceSHA256','sourceVertices','sourceTriangles','sidecarSHA256','decodedBytes','fnv32','recordsByZone','gpuBytes','b64')}
helper=r'''
// WRECK V3: immutable Subaru sparse delta pack from original supplied vertices.
// Four body-zone deltas and transported normals, authored and checked offline.
const wreckPackV3=PACK_PLACEHOLDER;
const wreckWarmStateV3=Object.freeze({front:1,rear:1,left:1,right:1,total:1,wrecked:true,failure:"wrecked",catastrophicZone:"front",catastrophicSeverity:1});
function unpackWreckV3(spec,buffers){
 try{
  const pack=wreckPackV3;
  if(!pack||spec.id!=='works'||spec.sha256!==pack.sourceSHA256||spec.vertices!==pack.sourceVertices||buffers.index.length!==pack.sourceTriangles*3)return null;
  const raw=decodeRallyBytes(pack.b64),view=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);
  if(raw.byteLength!==pack.decodedBytes||String.fromCharCode(...raw.subarray(0,8))!=='RWRECK01'||view.getUint32(8,true)!==spec.vertices||view.getUint32(12,true)!==4)return null;
  let hash=2166136261;for(let i=0;i<raw.length;i++)hash=Math.imul(hash^raw[i],16777619)>>>0;
  if(hash!==pack.fnv32)return null;
  const dense=new Int16Array(spec.vertices*24),roles=buffers.vertices;let offset=16;
  for(let z=0;z<4;z++){
   if(offset+4>raw.length)return null;const count=view.getUint32(offset,true);offset+=4;
   if(count!==pack.recordsByZone[z]||offset+count*16>raw.length)return null;
   let previous=-1;
   for(let i=0;i<count;i++,offset+=16){
    const index=view.getUint32(offset,true);
    if(index>=spec.vertices||index<=previous||(roles[index*buffers.stride+23]>>5)!==0)return null;
    previous=index;const where=index*24+z*6;
    for(let j=0;j<6;j++)dense[where+j]=view.getInt16(offset+4+j*2,true);
   }
  }
  if(offset!==raw.length)return null;
  return dense;
 }catch(err){console.warn('Safe intact wreck fallback:',err?.message||err);return null;}
}
function wreckVertexV3(){
 const attrs=`layout(location=4) in vec3 wfD;layout(location=5) in vec3 wfN;
 layout(location=6) in vec3 wrD;layout(location=7) in vec3 wrN;
 layout(location=8) in vec3 wlD;layout(location=9) in vec3 wlN;
 layout(location=10) in vec3 wxD;layout(location=11) in vec3 wxN;
 uniform vec4 wreckZones;centroid out float wreckMagnitude;
 `;
 return damageVertexV2().replace('void main(){',attrs+'\nvoid main(){')
  .replace('if(axle==0)subaruCrumple(vertex,warped,damagedNormal,damageScuff);',
  `wreckMagnitude=0.;
  if(axle==0){
   subaruCrumple(vertex,warped,damagedNormal,damageScuff);
   vec3 d=2.*(wfD*wreckZones.x+wrD*wreckZones.y+wlD*wreckZones.z+wxD*wreckZones.w);
   vec3 dn=2.*(wfN*wreckZones.x+wrN*wreckZones.y+wlN*wreckZones.z+wxN*wreckZones.w);
   warped+=d;wreckMagnitude=length(d);
   if(wreckMagnitude>0.)damagedNormal=normalize(damagedNormal+dn);
   damageScuff=max(damageScuff,clamp(wreckMagnitude*3.1,0.,1.));
  }`);
}
function wreckFragmentV3(source){
 return damageFragmentV2(source)
 .replace('void main(){',`uniform vec4 wreckZones;centroid in float wreckMagnitude;
 void main(){`)
 .replace('rough=clamp(rough+mud*.53+(fine.r-.5)*.055,.15,.98);',
 `// Severe folded panel material. Treat dark interior-looking creases and
 // shredded coating as local features on the precomputed crushed shell.
 float crumple=smoothstep(.045,.39,wreckMagnitude);
 float tearCore=smoothstep(.20,.51,wreckMagnitude);
 float frontHit=wreckZones.x,rearHit=wreckZones.y;
 float sgn=rest.y>=0.?1.:-1.;
 float extreme=rest.y>=0.?frontHit:rearHit;
 if(crumple>.002 && !glass && !lens && (paint||part==1||metal)){
  float broken=smoothstep(.30,.68,.50*cloud.r+.30*fine.g+.20*fine.b);
  float coarse=smoothstep(.37,.73,.72*cloud.g+.28*fine.r);
  vec3 rawSteel=mix(vec3(.14,.15,.16),vec3(.57,.59,.56),broken);
  tint=mix(tint,rawSteel,crumple*(.22+.58*broken)*(1.-.35*mud));
  // Pressed-in bumper recess: deeper crease shading varies spatially on the
  // original panel. No alpha-hole revealing an absent engine or chassis.
  float cavity=smoothstep(1.45,2.0,abs(rest.y))*(1.-smoothstep(.45,.77,rest.z))*smoothstep(.16,.34,wreckMagnitude);
  float tornEdge=smoothstep(.28,.49,tearCore)*(1.-smoothstep(.54,.73,tearCore))*(.35+.65*coarse);
  float shadowCrush=tearCore*crumple*(.18+.26*coarse);
  tint=mix(tint,vec3(.021,.027,.035),clamp(cavity*.72+shadowCrush,0.,.87));
  tint=mix(tint,vec3(.62,.62,.57),tornEdge*.34);
  rough=mix(rough,.82,crumple*.85);
  damageBareMetal=max(damageBareMetal,broken*crumple*.68*(1.-cavity));
 }
 rough=clamp(rough+mud*.53+(fine.r-.5)*.055,.15,.98);`)
 .replace('pixel=vec4(displayColour(col),alpha);',
 `// Impact-cracked laminated windows and smashed-looking optical covers
 // are drawn on the original exterior surfaces. Preserve the actual beam
 // system and cabin camera; no fake detached planes. Mip-safe crack widths.
 float frontGlass=smoothstep(.15,.48,rest.y)*(1.-smoothstep(1.12,1.35,rest.y))*smoothstep(.91,1.10,rest.z)*(1.-smoothstep(.69,.84,abs(rest.x)));
 float rearGlass=smoothstep(.76,1.19,-rest.y)*(1.-smoothstep(1.84,2.02,-rest.y))*smoothstep(.91,1.09,rest.z)*(1.-smoothstep(.69,.84,abs(rest.x)));
 float sideGlass=smoothstep(.59,.75,abs(rest.x))*(1.-smoothstep(.80,1.32,abs(rest.y)))*smoothstep(.89,1.10,rest.z);
 float windowHit=max(max(frontGlass*frontHit,rearGlass*rearHit),sideGlass*(rest.x<0.?wreckZones.z:wreckZones.w));
 float lampHit=extreme*smoothstep(1.39,1.62,abs(rest.y))*(1.-smoothstep(.90,1.11,rest.z))*smoothstep(.09,.26,wreckMagnitude);
 // One center-biased spiderweb with irregular angular rays and cross rings.
 vec2 gcoord=sideGlass>.35?vec2(rest.y+.10,rest.z-1.08):vec2(rest.x-.17,rest.z-1.12);
 float radius=length(gcoord),angle=atan(gcoord.y,gcoord.x);
 float splitPhase=angle*7.+.56*sin(13.*angle)+5.2*radius;
 float rayDist=abs(sin(splitPhase))*max(radius,.04);
 float ringDist=abs(sin(39.*radius+.95*sin(angle*6.)+.26*sin(angle*19.)));
 float aa=max(.0017,max(length(dFdx(gcoord)),length(dFdy(gcoord))));
 float spokes=(1.-smoothstep(.004,.012+aa*.50,rayDist));
 float web=(1.-smoothstep(.08,.24+min(.2,aa*16.),ringDist));
 float ringBreak=smoothstep(-.5,.25,sin(angle*9.+radius*21.));
 float center=1.-smoothstep(.026,.10,radius);
 float fracture=(spokes*.92+web*ringBreak*.60+center*.85)*(1.-smoothstep(.46,1.00,radius));
 if(glass&&windowHit>.10){
  float shatter=clamp(fracture*windowHit,0.,1.);
  float clouded=smoothstep(.35,.74,.72*cloud.g+.28*fine.r)*windowHit*(1.-smoothstep(.12,.72,radius));
  col=mix(col,col*.52+vec3(.16,.18,.19),clouded*.55);
  col=mix(col,vec3(.62,.68,.70),shatter*.88);
  alpha=max(alpha,clamp(shatter*.88+clouded*.56,0.,.97));
 }else if((glass||lens)&&lampHit>.12){
  vec2 lc=vec2(abs(rest.x)-.61,rest.z-.71);
  float lrad=max(.025,length(lc)),la=atan(lc.y,lc.x);
  float ray=abs(sin(la*5.+.45*sin(la*9.)))*lrad;
  float split=(1.-smoothstep(.0025,.010+aa*.6,ray))*(1.-smoothstep(.09,.24,lrad));
  float chips=smoothstep(.40,.74,.62*cloud.r+.38*fine.g);
  // Crushed recesses in the lamp cluster preserve an underlying dim shape,
  // interrupted by pale fractured lens strips rather than a uniform grey lens.
  col=mix(col,vec3(.013,.018,.024),lampHit*(.66+.25*chips));
  col=mix(col,vec3(.53,.58,.59),lampHit*split*.72);
  if(glass)alpha=max(alpha,lampHit*(.52+.42*split));
 }
 pixel=vec4(displayColour(col),alpha);`);
}
'''
helper=helper.replace('PACK_PLACEHOLDER',json.dumps(pack,separators=(',',':')))
rep('function makeVehicle(gl,mesh,stage,small,bind,compile){',helper+'\nfunction makeVehicle(gl,mesh,stage,small,bind,compile){')
rep('let damageDepthPass=null,activeDamage=false,override=null;const warmedDamageBodies=new Set();',
'let damageDepthPass=null,activeDamage=false,override=null,wreckDepthPass=null,wreckPaintProgram=null,activeWreck=false;const warmedDamageBodies=new Set(),warmedWreckBodies=new Set();')
rep('const dz=new Float32Array(4),damagedQA=','const dz=new Float32Array(4),wz=new Float32Array(4),damagedQA=')
rep('warmRenders:0,car:null,zones:[0,0,0,0],maxDisplacementBound:.25',
'warmRenders:0,wreckWarmRenders:0,wreckDepthDraws:0,wreckDraws:0,wreckBufferBytes:0,wrecked:false,wreckActive:false,car:null,zones:[0,0,0,0],wreckZones:[0,0,0,0],maxDisplacementBound:.25')
rep('get stats(){return {...stats,zones:stats.zones.slice()}}','get stats(){return {...stats,zones:stats.zones.slice(),wreckZones:stats.wreckZones.slice()}}')
rep('const vao=gl.createVertexArray(),vb=gl.createBuffer(),ib=gl.createBuffer();\n  const dispose=()=>{gl.deleteVertexArray(vao);gl.deleteBuffer(vb);gl.deleteBuffer(ib);};',
'''const vao=gl.createVertexArray(),vb=gl.createBuffer(),ib=gl.createBuffer();
  let wreckVAO=null,wreckVB=null,wreckPaint=null;
  const dispose=()=>{gl.deleteVertexArray(vao);gl.deleteBuffer(vb);gl.deleteBuffer(ib);if(wreckVAO)gl.deleteVertexArray(wreckVAO);if(wreckVB)gl.deleteBuffer(wreckVB);};''')
rep('return {buffers,vao,roofCull,car,damagePaint,cage,damageGain:profile?.gain??1,vehicleID:spec.id,dispose};',
'''// Separate VAO references the same original vertex/index buffers. The
   // ordinary path never enables or fetches the extra wreck attributes.
   if(cage&&spec.id==='works'){
    const packed=unpackWreckV3(spec,buffers);
    if(packed)try{
     if(!wreckPaintProgram)wreckPaintProgram=compile("Works paint",wreckVertexV3(),wreckFragmentV3(vehicleFS(k,spec)));
     if(!wreckDepthPass)wreckDepthPass=compile("Works shadow",wreckVertexV3(),`#version 300 es
      precision highp float;centroid in vec2 paintUV;flat in int part;
      uniform sampler2D livery;void main(){if(part==17&&texture(livery,paintUV).a<.48)discard;}`);
     wreckVAO=gl.createVertexArray();wreckVB=gl.createBuffer();
     if(!wreckVAO||!wreckVB)throw Error("wreck buffers");
     gl.bindVertexArray(wreckVAO);gl.bindBuffer(gl.ARRAY_BUFFER,vb);
     for(const [index,count,type,offset] of [[0,3,gl.FLOAT,0],[1,4,gl.SHORT,12],[2,4,gl.UNSIGNED_BYTE,20]]){gl.enableVertexAttribArray(index);gl.vertexAttribPointer(index,count,type,index!==0,buffers.stride,offset);}
     if(spec.paint){gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.FLOAT,false,32,24);}
     gl.bindBuffer(gl.ARRAY_BUFFER,wreckVB);gl.bufferData(gl.ARRAY_BUFFER,packed,gl.STATIC_DRAW);
     for(let i=0;i<8;i++){gl.enableVertexAttribArray(4+i);gl.vertexAttribPointer(4+i,3,gl.SHORT,true,48,i*6);}
     gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);wreckPaint=wreckPaintProgram;
    }catch(err){if(wreckVAO)gl.deleteVertexArray(wreckVAO);if(wreckVB)gl.deleteBuffer(wreckVB);wreckVAO=wreckVB=wreckPaint=null;console.warn("Wreck variant unavailable; retaining V76:",err?.message||err);}
   }
   gl.bindVertexArray(vao);
   return {buffers,vao,roofCull,car,damagePaint,cage,damageGain:profile?.gain??1,vehicleID:spec.id,wreckVAO,wreckVB,wreckPaint,dispose};''')
rep('paintActive=car;activeDamage=false;dz.fill(0);shadowCache=null;old.dispose();','paintActive=car;activeDamage=false;activeWreck=false;dz.fill(0);wz.fill(0);shadowCache=null;old.dispose();')
rep("const state=damagePaint&&(x.damageWarmV2?damageWarmStateV2:override||x.vehicle?.damage||globalThis.RallyDamagePrototype?.state?.('player'));",
'''const state=damagePaint&&(x.wreckWarmV3?wreckWarmStateV3:x.damageWarmV2?damageWarmStateV2:override||x.vehicle?.damage||globalThis.RallyDamagePrototype?.state?.('player'));''')
rep('let changed=false,amount=0;\n  for(let i=0;i<4;i++){','let changed=false,amount=0,wreckAmount=0;\n  const severe=!!(currentBody.wreckPaint&&wreckDepthPass&&state?.wrecked===true);\n  stats.wrecked=!!state?.wrecked;stats.wreckBufferBytes=currentBody.wreckVB?wreckPackV3.gpuBytes:0;\n  for(let i=0;i<4;i++){')
rep('const shaderQ=Math.fround(q*currentBody.damageGain);if(shaderQ!==dz[i]){changed=true;dz[i]=shaderQ;}\n   amount+=q;stats.zones[i]=q;',
'''// A terminal run from accumulated minor hits must not invent a deep
   // frontal wreck. Only an actual catastrophic zone or a near-saturated
   // individual zone invokes the precomputed deformation for that zone.
   let w=0;
   if(severe){
    if(state.catastrophicZone===key)w=Math.max(.9,Math.min(1,Number(state.catastrophicSeverity)||1));
    else if(q>=.92)w=Math.max(.68,Math.min(1,(q-.80)/.20));
   }
   w=Math.fround(w);if(w!==wz[i]){changed=true;wz[i]=w;}
   const shaderQ=Math.fround((w>0?0:q)*currentBody.damageGain);if(shaderQ!==dz[i]){changed=true;dz[i]=shaderQ;}
   amount+=q;wreckAmount+=w;stats.zones[i]=q;stats.wreckZones[i]=w;''')
rep('activeDamage=!!(damagePaint&&damageDepthPass&&amount>0);paintActive=activeDamage?damagePaint:car;stats.active=activeDamage;',
'activeWreck=!!(currentBody.wreckPaint&&wreckDepthPass&&wreckAmount>0);activeDamage=!!(damagePaint&&damageDepthPass&&(amount>0||activeWreck));paintActive=activeWreck?currentBody.wreckPaint:activeDamage?damagePaint:car;stats.active=activeDamage;stats.wreckActive=activeWreck;stats.maxDisplacementBound=activeWreck?.68:.25;')
rep('gl.useProgram(prog.p);gl.bindVertexArray(vao);\n  const u=prog.u;',
'gl.useProgram(prog.p);gl.bindVertexArray(activeWreck?currentBody.wreckVAO:vao);\n  const u=prog.u;')
rep('if(u.damageZones){gl.uniform4fv(u.damageZones,dz);gl.uniform4fv(u.damageCageScale,currentBody.cage);}',
'if(u.damageZones){gl.uniform4fv(u.damageZones,dz);gl.uniform4fv(u.damageCageScale,currentBody.cage);}if(u.wreckZones)gl.uniform4fv(u.wreckZones,wz);')
rep('pose(activeDamage?damageDepthPass:depthPass,x,sun);\n  if(activeDamage)stats.depthDraws++;',
'pose(activeWreck?wreckDepthPass:activeDamage?damageDepthPass:depthPass,x,sun);\n  if(activeDamage)stats.depthDraws++;if(activeWreck)stats.wreckDepthDraws++;')
rep('if(activeDamage)stats.damageDraws++;','if(activeDamage)stats.damageDraws++;if(activeWreck)stats.wreckDraws++;')
rep('roofCull.frame(localVP,v.tyre,which,activeDamage?.25:0)','roofCull.frame(localVP,v.tyre,which,activeWreck?.68:activeDamage?.25:0)')
rep('damageWarmNeeded(){return !!(damagePaint&&damageDepthPass&&!warmedDamageBodies.has(currentBody.vehicleID));},\n damageWarmDone(){warmedDamageBodies.add(currentBody.vehicleID);stats.warmRenders++;}',
'''damageWarmNeeded(){return !!(damagePaint&&damageDepthPass&&!warmedDamageBodies.has(currentBody.vehicleID)||currentBody.wreckPaint&&wreckDepthPass&&!warmedWreckBodies.has(currentBody.vehicleID));},
 mildWarmNeeded(){return !!(damagePaint&&damageDepthPass&&!warmedDamageBodies.has(currentBody.vehicleID));},
 wreckWarmNeeded(){return !!(currentBody.wreckPaint&&wreckDepthPass&&!warmedWreckBodies.has(currentBody.vehicleID));},
 damageWarmDone(){warmedDamageBodies.add(currentBody.vehicleID);stats.warmRenders++;},
 wreckWarmDone(){warmedWreckBodies.add(currentBody.vehicleID);stats.wreckWarmRenders++;}''')
rep('''const saved=x.replayReset;let shown=false;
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
 return shown;''',
'''const saved=x.replayReset;let shown=false;
 try{
  x.replayReset=true;
  if(exterior.mildWarmNeeded()){
   x.damageWarmV2=true;shown=js(x)!==false;x.damageWarmV2=false;
   if(shown)exterior.damageWarmDone();else return false;
  }
  if(exterior.wreckWarmNeeded()){
   x.wreckWarmV3=true;const wreckShown=js(x)!==false;x.wreckWarmV3=false;
   if(wreckShown){shown=true;exterior.wreckWarmDone();}
  }
 }finally{
  x.damageWarmV2=false;x.wreckWarmV3=false;x.replayReset=saved;
  if(shown){
   const restore=x.replayReset;x.replayReset=true;
   try{js(x);}finally{x.replayReset=restore;}
  }
 }
 return shown;''')
out.parent.mkdir(parents=True,exist_ok=True);out.write_text(s)
print('Wreck V3 installed',out,hashlib.sha256(out.read_bytes()).hexdigest())

"""Private source-quality BMW and bounded mixed-traffic policy; no diagnostic bypass or source-full asset."""
from pathlib import Path
import json,sys,re,shutil,hashlib
R=Path(sys.argv[1]);P=Path(__file__).parent/'pack';m=json.load(open(P/'bmw.json'));assets=R/'dist/assets'
for obj in [m,m['npcClose']]:
 f=P/Path(obj['file']).name
 assert hashlib.sha256(f.read_bytes()).hexdigest()==obj['sha256']
 shutil.copyfile(f,assets/obj['file'])
assert 'npcFullDiagnostic' not in m
(assets/'world-traffic/bmw.json').write_text(json.dumps(m,indent=2)+'\n')
policy=(Path(__file__).with_name('source-budget-policy.cjs')).read_text();policy=policy[policy.index('const CAP='):policy.index('if(typeof module')]
def patch(s):
 a=s.index('globalThis.RallyWorldTrafficRender=');b=s.index('return {load,create};',a);f=s[a:b]
 def rep(x,y):
  nonlocal f
  assert f.count(x)==1,(x[:90],f.count(x));f=f.replace(x,y)
 rep('bool ferrari=hubs.w>.5;vec3 v=','bool sourceBMW=npcAtlasNear==2;bool ferrari=hubs.w>.5;vec3 v=')
 rep('pigment=ferrari?clamp(paintTint,vec3(0.),vec3(.95)):clamp(paintTint*lightness,vec3(.015),vec3(.95));','pigment=(ferrari||sourceBMW)?clamp(paintTint,vec3(0.),vec3(.95)):clamp(paintTint*lightness,vec3(.015),vec3(.95));')
 rep('bool painted=part==0,glass=part==2,blackAlloy=part==14','bool painted=part==0,glass=part==2||(sourceBMW&&part==15),blackAlloy=part==14')
 rep('vec3 color=ferrari?mix(srgb/12.92,','vec3 color=(ferrari||sourceBMW)?mix(srgb/12.92,')
 rep('if(ferrari&&painted)rough=mix(.145,.125,wet)+grit*.62;', '''if(ferrari&&painted)rough=mix(.145,.125,wet)+grit*.62;
 if(sourceBMW){if(painted)rough=mix(.16,.125,wet)+grit*.60;if(blackCoat)rough=.12;if(part==16)rough=.44721;if(glass)rough=.12;}''')
 rep('if(part==9)base+=vec3(.50,.012,.005)*(weather.w>.5?2.1:.20+weather.x*.62);','if(part==9)base+=sourceBMW?vec3(1.15,.012,.009)*(weather.w>.5?2.1:.42+weather.x*.62):vec3(.50,.012,.005)*(weather.w>.5?2.1:.20+weather.x*.62);')
 rep('if(part==8)base+=ferrari?','if(part==8)base+=sourceBMW?vec3(.90,.92,.94)*(.30+.85*weather.x):ferrari?')
 rep('vec3 rgb=base+coat;float fog=', '''vec3 rgb=base+coat;float alpha=0.;
 if(sourceBMW&&glass){float gF=.041+.509043*pow(1.-ndv,5.);float transmission=(part==15?.86:.68373585)*(1.-gF);alpha=clamp(1.-transmission,.07,.9);vec3 reflection=env*gF*.509043+min(dielectric,1.7)*sunKey*.38;rgb=(reflection+vec3(.003)*alpha)/max(alpha,.05);}
 float fog=''')
 rep("outColor=vec4(rgb,0.);}","outColor=vec4(rgb,alpha);}")
 rep(' async function load(){const ids=Object.keys(RallyWorldTraffic.byType);',policy+'\n async function load(){const ids=Object.keys(RallyWorldTraffic.byType);')
 rep('meta.npcClose?pack(meta.npcClose):null', '(meta.npcClose&&(id!=="bmw"||(!globalThis.matchMedia?.("(pointer:coarse)").matches&&!/Android|iPhone|iPad|iPod/i.test(globalThis.navigator?.userAgent||""))))?pack(meta.npcClose):null')
 rep('return {vao,count:n,vertices:nv,meta,textured:stride===28};','return {vao,count:n,solid:v.getUint32(16,true),vertices:nv,meta,textured:stride===28,sourceBMW:id==="bmw"&&!!expected.glassTriangles};')
 # Real renderer.observe(ms) is updated by the game's actual RAF frame sample.
 rep('let capture=null;const localVP=new Float32Array(16);let budget=null,prevPos=new Map(),prevEye=null,elapsed=0;',
 '''let capture=null;const localVP=new Float32Array(16);let budget=null,prevPos=new Map(),prevEye=null,elapsed=0;
 let sourceEMA=16.7,sourceSamples=0,sourceSlow=0,sourceHeadroom=false;
 function observe(ms){if(opts.small||!Number.isFinite(ms)||ms<1)return;sourceSamples++;sourceEMA+=.065*(Math.min(80,ms)-sourceEMA);if(sourceEMA<=22&&sourceSamples>=30){sourceHeadroom=true;sourceSlow=0;}else if(sourceEMA>29){if(++sourceSlow>=12)sourceHeadroom=false;}else sourceSlow=0;}''')
 # Move source support computation before projected size so the same actual ground is reused.
 ground='const grounds=cars.map(c=>typeof globalThis.WorldRender?.driveHeight===\'function\'?globalThis.WorldRender.driveHeight(world,c.x,c.z)+.020:world.terrainHeight(c.x,c.z)+.035);'
 rep(ground,'')
 rep('const specs=cars.map(c=>{const p=models.get(c.kind),d=Math.hypot(c.x-eye[0],c.z-eye[1]),last=prevPos.get(c.id);',
 ''''''+ground+'''
 const specs=cars.map((c,i)=>{const p=models.get(c.kind),d=Math.hypot(c.x-eye[0],c.z-eye[1]),last=prevPos.get(c.id);
 const z=grounds[i]+.7,x=c.x,y=c.z,clipW=vp[3]*x+vp[7]*y+vp[11]*z+vp[15],clipX=vp[0]*x+vp[4]*y+vp[8]*z+vp[12],clipY=vp[1]*x+vp[5]*y+vp[9]*z+vp[13];
 const marginX=Math.hypot(vp[0],vp[4],vp[8])*2.75,marginY=Math.hypot(vp[1],vp[5],vp[9])*2.75;
 const onScreen=clipW>0&&Math.abs(clipX)<=clipW+marginX&&Math.abs(clipY)<=clipW+marginY,screenFraction=clipW>0?marginX/clipW:0;''')
 rep('moving:delta>.04||!last||Math.hypot(c.x-last[0],c.z-last[1])>.04};','onScreen,screenFraction,moving:delta>.04||!last||Math.hypot(c.x-last[0],c.z-last[1])>.04};')
 rep('budget=planCloseBudget(specs,budget,{small:opts.small,now,enter:12,exit:16});','budget=planSourceBudget(specs,budget,{small:opts.small,now,headroom:sourceHeadroom});')
 rep('const m=pair[selected.get(c.id)]||pair.near;gl.uniform1i(u.npcAtlasNear,withAtlas&&m.textured?1:0);','const m=pair[selected.get(c.id)]||pair.near;gl.uniform1i(u.npcAtlasNear,withAtlas&&m.textured?(m.sourceBMW?2:1):0);')
 rep('for(let i=0;i<cars.length;i++){const c=cars[i];\n    const surface=', 'let glassPass=null;for(let i=0;i<cars.length;i++){const c=cars[i];\n    const surface=')
 rep('gl.uniform3fv(u.paintTint,c.tint||RallyWorldTraffic.paintFor(c.kind,c.id));gl.uniform4f(u.weather,w?.lamps||0,w?.fog||0,w?.rain||0,c.brake?1:0);gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_INT,0);',
 '''gl.uniform3fv(u.paintTint,c.tint||RallyWorldTraffic.paintFor(c.kind,c.id));gl.uniform4f(u.weather,w?.lamps||0,w?.fog||0,w?.rain||0,c.brake?1:0);gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.sourceBMW?m.solid:m.count,gl.UNSIGNED_INT,0);
 if(m.sourceBMW&&m.count>m.solid)glassPass={m,c,ground,local:new Float32Array(localVP),loose,cover};''')
 rep('   gl.bindVertexArray(null);\n  }\n  return {draw,traffic,setProbe,budget:()=>budget};',
 '''   if(glassPass){const {m,c,ground,local,loose,cover}=glassPass;
    gl.uniform4f(u.npcFinish,Math.min(1,Math.max(w?.wetness||0,(w?.rain||0)*.85)),Math.min(.48,loose*(.73+.27*Math.min(1,c.speed/15))+.2*(w?.extreme?.sandstorm?.local||0)),cover,w?.daylight??1);
    gl.uniform1i(u.npcAtlasNear,2);gl.uniformMatrix4fv(u.vp,false,local);gl.uniform4f(u.pose,c.x,c.z,ground,c.heading);gl.uniform4f(u.hubs,m.meta.track,m.meta.half,m.meta.radius,0);gl.uniform3f(u.motion,c.roll%(2*Math.PI),-c.turn,c.pitch);
    gl.uniform3fv(u.paintTint,c.tint||RallyWorldTraffic.paintFor(c.kind,c.id));gl.uniform4f(u.weather,w?.lamps||0,w?.fog||0,w?.rain||0,c.brake?1:0);
    gl.bindVertexArray(m.vao);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.enable(gl.CULL_FACE);gl.drawElements(gl.TRIANGLES,m.count-m.solid,gl.UNSIGNED_INT,m.solid*4);
    gl.disable(gl.CULL_FACE);gl.depthMask(true);gl.disable(gl.BLEND);
   }
   gl.bindVertexArray(null);
  }
  return {draw,traffic,setProbe,observe,budget:()=>budget};''')
 return s[:a]+f+s[b:]
J=R/'dist/rally.js';s=J.read_text();ma=re.search(r'const streetFleet=(\{.*?\});if\(RallyWorld.enabled\(\)\)',s);assert ma;fleet=json.loads(ma[1]);fleet['bmw']=m;s=s[:ma.start(1)]+json.dumps(fleet,separators=(',',':'))+s[ma.end(1):];s=patch(s)
anchor='observe(ms){if(perfFixedWorld)return;';assert s.count(anchor)==1;s=s.replace(anchor,'observe(ms){trafficRender?.observe(ms);if(perfFixedWorld)return;')
J.write_text(s)
T=R/'tools/world/traffic-render.js'
if T.exists():T.write_text(patch(T.read_text()))
print('Private guarded source BMW and mixed-traffic fixed ceiling installed, no diagnostic bypass.')

#!/usr/bin/env python3
from pathlib import Path
import argparse
P=Path(__file__).resolve().parent
ap=argparse.ArgumentParser();ap.add_argument('runtime',type=Path);ap.add_argument('--out',type=Path)
a=ap.parse_args();s=a.runtime.read_text()
if '/* WORLD_RENDER_INSTALLED */' in s: raise SystemExit("already installed")
def rep(old,new):
 global s
 if s.count(old)!=1: raise RuntimeError(f'expected one integration hook {old!r}: {s.count(old)}')
 s=s.replace(old,new,1)
rep('function Hs(r,e){', (P/'render.js').read_text()+'\n/* WORLD_RENDER_INSTALLED */\nfunction Hs(r,e){')
rep('function Hs(r,e){RallyStage.prepareBackdrop(e);','function Hs(r,e){const worldMode=!!e["course.json"]?.world;if(!worldMode)RallyStage.prepareBackdrop(e);')
rep('E=RallyStage.shade(x,E,e["course.json"]?.stage);E=rallyLensAA','E=RallyStage.shade(x,E,e["course.json"]?.stage);if(worldMode){E=globalThis.WorldRender.shade(x,E);L=globalThis.WorldRender.vertexShader(L);}E=rallyLensAA')
if 'const cover=RallyStage.groundCover(e,Je);' in s: rep('const cover=RallyStage.groundCover(e,Je);','const cover=worldMode?new Float32Array(0):RallyStage.groundCover(e,Je);')
rep('fixedTrees=RallyStage.treeModels(Je,e["course.json"],l);','fixedTrees=worldMode?Je.map(()=>new Uint8Array(0)):RallyStage.treeModels(Je,e["course.json"],l);')
rep('const solar=RallyStage.makeSun(t,terrain,l,$e,h,Ci,Is,Ct,ce,Ve,Je,be,src=>{','const worldRender=worldMode?globalThis.WorldRender.create(t,e["course.json"].world,e,{small:l}):null;\nconst worldPlantConfig={plantVAO:Ve,cardVAO:qt,plantMeta:be,cardMeta:Ke};\nconst solar=RallyStage.makeSun(t,terrain,l,$e,h,Ci,Is,Ct,ce,Ve,Je,be,src=>{')
rep('},landscape);\nconst exterior=RallyStage.makeVehicle','},landscape,worldRender,worldPlantConfig);\nconst exterior=RallyStage.makeVehicle')
rep('plantVAO,groups,plantInfo,setInstances,terrainPages){','plantVAO,groups,plantInfo,setInstances,terrainPages,worldRender=null,worldPlantConfig=null){')
rep('const planes=landscapePlanes(matrix,new Float64Array(24),4);\n  if(terrainPages){','const planes=landscapePlanes(matrix,new Float64Array(24),4);\n  if(worldRender){worldRender.draw(solid,matrix,3);gl.useProgram(leaf.p);gl.uniform4f(leaf.u.info,0,0,0,0);worldRender.drawPlants(leaf,null,matrix,3,frame,worldPlantConfig);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return;}\n  if(terrainPages){')
rep('const drawPlane=RallyStage.landscapePlanes(L,new Float64Array(24),E===0?(l?2.4:3.5):E===1?2.2:3.5);','if(worldRender){worldRender.draw(u,L,E);worldRender.drawPlants(f,b,L,E,x,worldPlantConfig);t.useProgram(p.p);M(p.u.skyRay,R);if(p.u.skyCapture)t.uniform1i(p.u.skyCapture,E);background(p);return;}\n const drawPlane=RallyStage.landscapePlanes(L,new Float64Array(24),E===0?(l?2.4:3.5):E===1?2.2:3.5);')
rep('const syncYielding=RallyBarriers.propRenderer(t,earthVBO,e["earth.raw"]);function js(x){syncYielding(x);','const syncYielding=worldMode?()=>{}:RallyBarriers.propRenderer(t,earthVBO,e["earth.raw"]);function js(x){syncYielding(x);if(worldRender)worldRender.prepare(x);')
rep('hdr,probes:Bn,drops:At.beads.length','hdr,probes:Bn,drops:At.beads.length,...(worldRender?{world:worldRender.stats}:{})')
(a.out or a.runtime).write_text(s)

#!/usr/bin/env python3
"""World-only water module and narrow runtime splice. Apply AFTER other
renderer source edits (terrain/vegetation), no replacement of their code."""
from pathlib import Path
import argparse
P=Path(__file__).resolve().parent
ap=argparse.ArgumentParser();ap.add_argument('runtime',type=Path);ap.add_argument('--out',type=Path)
a=ap.parse_args();s=a.runtime.read_text()
def rep(old,new,count=1):
 global s
 n=s.count(old)
 if n!=count:raise RuntimeError(f'V63 lake hook {n} != {count}: {old[:100]}')
 s=s.replace(old,new)
if '/* WORLD_LAKE_V63 */' in s:raise SystemExit('already installed')
rep('/* Rally World renderer.',(P/'lake.js').read_text()+'\n/* WORLD_LAKE_V63 */\n/* Rally World renderer.')
# Remove legacy 8/32m cell water, leaving terrain mesh and separate new lake.
start=s.index(' // The local lake polygon is tessellated in the same grid.',s.index('/* WORLD_LAKE_V63 */'));end=s.index(' return out;}',start);s=s[:start]+s[end:]
rep('if(support.y===undefined||support.d>=SHOULDER)return lattice(world,x,z);','if(support.y===undefined||support.d>=SHOULDER){const h=lattice(world,x,z);return globalThis.WorldLake?.contact(world,x,z,h)??h;}')
rep('return lerp(road,lattice(world,x,z),f);','const h=lattice(world,x,z),land=globalThis.WorldLake?.contact(world,x,z,h)??h;return lerp(road,land,f);')
# Optional separately loaded shoreline kit, existing static asset pipeline.
rep('if(fine&&globalThis.WorldVerge)for(const v of globalThis.WorldVerge.geometry','if(fine&&globalThis.WorldShoreAssets)for(const o0 of globalThis.WorldShoreAssets.features(world,ix,iz,{small,assets,contactHeight:(w,x,z)=>driveHeight(w,x,z)}))if(assets[o0.key])flattenAsset(o,assets[o0.key],o0);if(fine&&globalThis.WorldVerge)for(const v of globalThis.WorldVerge.geometry')
rep('globalThis.WorldRender.shade(x,E)),false,l)','globalThis.WorldLake.shade(x,globalThis.WorldRender.shade(x,E))),false,l)')
rep('const worldPlantConfig={plantVAO:Ve','const lakeRender=worldMode?globalThis.WorldLake.create(t,e["course.json"].world,{small:l,mirrorUnit:c.indexOf("mirrorTex"),fallbackUnit:c.indexOf("roadScan")}):null;\nconst worldPlantConfig={plantVAO:Ve')
rep('Qe.resize(Math.max(148,Math.floor(L*.38)),Math.max(112,Math.floor(E*.38)));','if(worldMode){const rw=Math.max(256,Math.min(l?640:1024,Math.floor(renderW*(l?.48:.62))));Qe.resize(rw,Math.max(144,Math.round(rw*renderH/renderW)));}else Qe.resize(Math.max(148,Math.floor(L*.38)),Math.max(112,Math.floor(E*.38)));')
rep('if(worldRender){worldRender.draw(u,L,E);worldRender.drawPlants(f,b,L,E,x,worldPlantConfig);trafficRender?.draw(x,L,E);','if(worldRender){lakeRender.uniforms([u,f,b],E,x);worldRender.draw(u,L,E);worldRender.drawPlants(f,b,L,E,x,worldPlantConfig);lakeRender.draw(u,L,E,x);trafficRender?.draw(x,L,E);')
rep('const syncYielding=worldMode?()=>{}:RallyBarriers.propRenderer','function lakeReflection(x,cut){const p=lakeRender?.plan(x,cut);if(!p)return;I(p.frame,probePrograms);Qe.use();kn(p.frame,p.matrix,4);Qe.filter();lakeRender.complete(p);I(x);}\nconst syncYielding=worldMode?()=>{}:RallyBarriers.propRenderer')
rep('if(!terrain||["fir","wal","swe","alp"].includes(terrain.typ)){Qe.use();kn(x,x.mirror,2);Qe.filter()}','if(worldMode)lakeReflection(x,cut);else if(!terrain||["fir","wal","swe","alp"].includes(terrain.typ)){Qe.use();kn(x,x.mirror,2);Qe.filter()}',2)
rep('...(worldRender?{world:worldRender.stats}:{})','...(worldRender?{world:worldRender.stats,lakes:lakeRender.stats}:{})')
(a.out or a.runtime).write_text(s)

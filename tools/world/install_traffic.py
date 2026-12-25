"""Integrate verified street models + NPC traffic after install_world/render/weather."""
from pathlib import Path
import json,sys
p=Path(sys.argv[1] if len(sys.argv)>1 else 'dist/rally.js')
s=p.read_text()
if '/* OPEN_WORLD_TRAFFIC */' in s:raise SystemExit('Traffic already installed')
def rep(a,b):
 global s
 if a not in s:raise SystemExit('Missing traffic integration anchor: '+a)
 s=s.replace(a,b,1)
root=Path(__file__).resolve().parents[2]
rep('var RallyStage=(()=>{','/* OPEN_WORLD_TRAFFIC */\n'+(root/'tools/world/traffic.js').read_text()+'\n'+(root/'tools/world/traffic-render.js').read_text()+'\nvar RallyStage=(()=>{')
street={k:json.loads((root/'dist/assets/world-traffic'/f'{k}.json').read_text()) for k in ('bmw','ferrari')}
rep('const audiSprintPower=1.024;','const streetFleet='+json.dumps(street,separators=(',',':'))+';if(RallyWorld.enabled())Object.assign(fleet,streetFleet);\nconst audiSprintPower=1.024;')
rep('a3:[audiSprintPower,.945,1.012,1.095]','a3:[audiSprintPower,.945,1.012,1.095],bmw:[1.10,.97,1.07,1.10],ferrari:[1.26,1.02,1.09,1.02]')
rep('["a3","Audi A3 Sportback","Pegasus 3 · Concept","Steadier at speed with slower rotation."]];','["a3","Audi A3 Sportback","Pegasus 3 · Concept","Steadier at speed with slower rotation."]];\n if(T.c.world)choices.push(["bmw","BMW M4 F82","Street · RWD","A fast road coupe with measured turn-in."],["ferrari","LaFerrari concept","Street · Hypercar","High-performance road car with sharp response."]);')
# Both source interiors are incomplete for our first-person animation. Don't pretend.
rep('Ys==="roof"&&(ze="roof");','Ys==="roof"&&(ze="roof");if(["bmw","ferrari"].includes(RallyStage.sedan.id)&&ze!=="roof")ze="chase";')
rep('ze=ze==="chase"?true:ze===true?false:ze===false?"roof":"chase";','ze=["bmw","ferrari"].includes(RallyStage.sedan.id)?(ze==="roof"?"chase":"roof"):(ze==="chase"?true:ze===true?false:ze===false?"roof":"chase");')
# Traffic runtime update and collision, after current chassis transform; contacts are never cached.
rep('car.d=car.lat=car.yaw=0;updateMaterial(car);car.heave=0;','car.d=car.lat=car.yaw=0;updateMaterial(car);RallyWorldTraffic.active(c.world).update(dt,{x:nx,z:ny,heading,speed:Math.max(0,car.vel),length:4.7,width:1.85});car.heave=0;')
rep('for(const o of cache.objects||[]){','const trafficContacts=RallyWorldTraffic.active(c.world).contacts(origin[0],origin[1],origin[2],10).map(o=>({...o,heading:-o.heading,bounds:[[-o.r,-o.length*.5,0],[o.r,o.length*.5,1.8]],scale:1}));\n for(const o of [...(cache.objects||[]),...trafficContacts]){')
rep('if(o.kind==="house"&&o.bounds){','if((o.kind==="house"||o.kind==="traffic")&&o.bounds){')
# World-only load, GPU upload and scene pass. Decompression occurs before start.
rep('t.worldAssets=t["world.assets"];r(++e/total)','t.worldAssets=t["world.assets"];t.worldTraffic=await RallyWorldTrafficRender.load();r(++e/total)')
rep('const worldPlantConfig={plantVAO:Ve,cardVAO:qt,plantMeta:be,cardMeta:Ke};','const worldPlantConfig={plantVAO:Ve,cardVAO:qt,plantMeta:be,cardMeta:Ke};\nconst trafficRender=worldMode?RallyWorldTrafficRender.create(t,e["course.json"].world,e.worldTraffic,{small:l,hdr}):null;')
rep('worldRender.drawPlants(f,b,L,E,x,worldPlantConfig);t.useProgram(p.p);','worldRender.drawPlants(f,b,L,E,x,worldPlantConfig);trafficRender?.draw(x,L,E);t.useProgram(p.p);')
p.write_text(s)

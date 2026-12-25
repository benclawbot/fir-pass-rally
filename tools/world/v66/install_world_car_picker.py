#!/usr/bin/env python3
"""Make all six playable World cars selectable before initial spawn.
WRC remains the original four-car fleet; no model/render/physics changes.
"""
from pathlib import Path
import sys
root=Path(sys.argv[1] if len(sys.argv)>1 else '.')
p=root/'dist/rally.js';s=p.read_text()
def one(a,b):
 global s
 assert s.count(a)==1,(s.count(a),a[:100])
 s=s.replace(a,b,1)
one('let cursor=null,wasPaused=false,opened=false,canvas,lastRegion="",lastWeather="",lastPad=0,terrainImage=null,zoom=1,zoomCenter={u:.5,v:.5};','''let cursor=null,wasPaused=false,opened=false,canvas,lastRegion="",lastWeather="",lastPad=0,terrainImage=null,zoom=1,zoomCenter={u:.5,v:.5};
 const worldCarIds=["works","i20","gr","a3","bmw","ferrari"];
 function getWorldCar(){const v=V("world-map-car").value;return worldCarIds.includes(v)?v:"works";}
 function rememberedWorldCar(){if(T.c.world&&worldCarIds.includes(RallyStage.sedan.id))return RallyStage.sedan.id;
   try{const id=localStorage.getItem("firPass.worldCar");if(worldCarIds.includes(id))return id;}catch{}
   return worldCarIds.includes(RallyStage.sedan.id)?RallyStage.sedan.id:"works";}
 function cycleWorldCar(dir){const el=V("world-map-car"),i=worldCarIds.indexOf(getWorldCar());el.value=worldCarIds[(i+dir+worldCarIds.length)%worldCarIds.length];}''')
one('u.searchParams.set("start","1");rallyFullscreen();location.assign(u.href);}', '''u.searchParams.set("start","1");const id=getWorldCar();u.searchParams.set("car",id);if(id==="bmw"||id==="ferrari")u.searchParams.set("view","chase");try{localStorage.setItem("firPass.worldCar",id);localStorage.setItem("firPass.car",id)}catch{}rallyFullscreen();location.assign(u.href);}''')
one('V("world-map-panel").hidden=false;canvas=V("world-map-canvas");','V("world-map-panel").hidden=false;V("world-map-car").value=rememberedWorldCar();canvas=V("world-map-canvas");')
one('V("world-map-zoom-in"),canvas,V("world-map-spawn")','V("world-map-zoom-in"),V("world-map-car"),canvas,V("world-map-spawn")')
one('const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code||e.key];','if(e.target?.id==="world-map-car"&&e.code!=="Escape"&&e.key!=="Escape")return true;const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code||e.key];')
one('function pad(o,pressed,edges){if(edges[0]){spawn(cursor);return}', 'function pad(o,pressed,edges){if(edges[4]){cycleWorldCar(-1);return}if(edges[5]){cycleWorldCar(1);return}if(edges[0]){spawn(cursor);return}')
one('try{localStorage.setItem("firPass.car",picked)}catch{}','try{localStorage.setItem("firPass.car",picked);if(T.c.world)localStorage.setItem("firPass.worldCar",picked)}catch{}')
p.write_text(s)
p=root/'dist/index.html';h=p.read_text()
old='<footer><div><strong id="world-map-location"></strong><p>Click or tap any place to spawn. Keyboard / controller: move marker, Enter / A to drive.</p></div><button id="world-map-spawn" type="button">Drive at marker</button></footer>'
new='''<footer><div><strong id="world-map-location"></strong><p>Pick a car, then tap the map or drive at the marker. Controller: LB/RB selects car, A drives.</p></div><div id="world-map-actions"><label for="world-map-car">CAR <select id="world-map-car"><optgroup label="Rally cars"><option value="works">Subaru Impreza 22B STi</option><option value="i20">Hyundai i20 WRC</option><option value="gr">Toyota GR Yaris Rally1</option><option value="a3">Audi A3 Sportback</option></optgroup><optgroup label="Road cars"><option value="bmw">BMW M4 F82</option><option value="ferrari">LaFerrari concept</option></optgroup></select></label><button id="world-map-spawn" type="button">Drive at marker</button></div></footer>'''
assert h.count(old)==1;h=h.replace(old,new)
key='#world-map-stats{'
i=h.index(key)
h=h[:i]+'''#world-map-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end}#world-map-actions label{display:flex;align-items:center;gap:6px;color:#ffdb77;font:700 11px var(--mono)}#world-map-car{pointer-events:auto;touch-action:manipulation;max-width:min(72vw,260px);padding:9px 8px;min-height:40px;background:#172329;color:#fff;border:1px solid #adbcaa88;border-radius:5px;font:600 13px system-ui}#world-map-car:focus-visible{outline:2px solid #ffdb77}#world-map-car option,#world-map-car optgroup{color:#fff;background:#172329}@media(max-height:500px){#world-map-car{min-height:33px;padding:4px 6px}}
'''+h[i:]
p.write_text(h)

from pathlib import Path
import json
p=Path('dist/index.html');s=p.read_text()
def sub(a,b):
 global s
 if s.count(a)!=1:raise ValueError((a[:80],s.count(a)))
 s=s.replace(a,b)
sub('<title>Fir Pass Rally · World Tour</title>','<title>Rally World · Open World &amp; WRC Stages</title>')
sub('<canvas id="road" aria-label="Fir Pass 3D rally stage">','<canvas id="road" aria-label="Rally World 3D driving simulator">')
sub('<div class="brand"><b>Fir Pass</b><span class="mono">SS 01 &nbsp; / &nbsp; 1.85 KM</span>','<div class="brand"><b>Rally World</b><span class="mono">OPEN WORLD &nbsp; / &nbsp; WRC STAGES</span>')
sub('Stage preview</label><div class="stage-actions"><button class="primary" id="drive">Drive stage','Choose your mode</label><div class="stage-actions"><button class="primary" id="drive">Open World')
sub('<button id="stage-open">STAGES</button>','<button id="stage-open">WRC Stages</button>')
sub('<button class="secondary" id="garage-pause">Cars</button>','<button class="secondary" id="garage-pause">Cars</button>\n          <button class="secondary" id="world-pause">Open World Map</button>')
sub('FIR PASS RALLY <span>/</span> WORLD TOUR','RALLY WORLD <span>/</span> WRC STAGES')
sub('<div id="stat" hidden><span id="clock">','<div id="stat" hidden><span id="world-time" hidden></span><span id="clock">')
sub('</style>',Path('tools/world/ui.css').read_text()+'\n</style>')
sub('<!-- END_STAGE_TOUR -->','<!-- END_STAGE_TOUR -->\n'+Path('tools/world/ui.html').read_text())
p.write_text(s)
p=Path('dist/manifest.webmanifest');m=json.loads(p.read_text());m.update(name='Rally World · Open World & WRC Stages',short_name='Rally World',description='Explore a procedural 576 km² open world or race eight detailed WRC-inspired rally stages.');p.write_text(json.dumps(m,indent=2)+'\n')

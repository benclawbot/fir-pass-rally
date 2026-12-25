#!/usr/bin/env python3
"""Deterministically combine the already credited rally scan files into one
world-only 2048² material atlas. Packed road maps retain all RGB channels;
ground tiles retain original photo colour. Periodic 8px gutters, no external
downloads or licence changes."""
from pathlib import Path
import json,hashlib
from PIL import Image
import numpy as np
root=Path(__file__).resolve().parents[2]; src=root/'dist/assets/scenery';dst=root/'dist/assets/openworld'
names=['worn_asphalt','gravel_road','gravelly_sand','rocky_trail_02','snow_04','snow_03','aerial_grass_rock','leaves_forest_ground','dry_ground_rocks','stone','brown_mud_rocks_01','gravel_concrete_02','shingle','soil.jpg','asphalt.jpg','grit.jpg']
atlas=Image.new('RGB',(2048,2048)); sources=[]
for i,name in enumerate(names):
 p=next(src.glob(name+'-*')) if '.' not in name else root/'dist/assets'/name
 a=np.asarray(Image.open(p).convert('RGB').resize((496,496),Image.Resampling.LANCZOS))
 tile=np.pad(a,((8,8),(8,8),(0,0)),mode='wrap')
 atlas.paste(Image.fromarray(tile),((i%4)*512,(i//4)*512));sources.append({'tile':i,'file':str(p.relative_to(root)),'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
dst.mkdir(exist_ok=True);target=dst/'world-surfaces-v62.webp';atlas.save(target,format='WEBP',quality=92,method=6)
(dst/'world-surfaces-v62.json').write_text(json.dumps({'layout':'4x4,512px cell,496px content,8px periodic gutters','source':'existing repository scan assets; see scenery credits','sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'materials':sources},indent=2)+'\n')
print(target,target.stat().st_size)

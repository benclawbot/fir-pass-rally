"""Pack three *original WRC* sky-only hemispheres without a second active sampler.
No outside source/build-time downloads. V55 PNG pixels store sqrt(linear RGB/6).
The small baked illumination maximum is removed from the sunlit plate; the
running simulation supplies the only solar disk and directional shadows.
"""
from pathlib import Path
import hashlib, json
import numpy as np
from PIL import Image
r=Path(__file__).resolve().parents[2]
ledger=json.loads((r/'tools/stages/radiance-ledger.json').read_text())['assets']
pages=[]
for key,minimum in [('swe',10.5),('fin',11.),('wal',5.2)]:
    item=ledger[key]; data=(r/'dist/assets/scenery'/item['texture'])
    assert hashlib.sha256(data.read_bytes()).hexdigest()==item['textureSha256']
    lin=(np.asarray(Image.open(data),dtype=np.float32)/255.)**2*6.
    # The original photos have buildings and a treeline BELOW the selected
    # elevation. They never appear on our sky dome or in its reflections.
    h,w=lin.shape[:2]
    if key in ('fin','swe'):
        # Azimuth/elevation of the directly photographed sun (not the runtime
        # sun). Blend the nearest undisturbed sky azimuths, in linear light.
        y,x=np.mgrid[:h,:w]
        cx,cy,dy=(608,135,50.) if key=='fin' else (614,177,54.)
        radius=np.sqrt(((x-cx)/72.)**2+((y-cy)/dy)**2)
        t=np.clip((1.65-radius)/.9,0,1);t=t*t*(3.-2*t)
        a=lin[:,(x[0]-107)%w,:];b=lin[:,(x[0]+107)%w,:]
        # Robust lower directional envelope prevents a bright cloud on one
        # side replacing the disk with a second bright spot.
        neutral=np.minimum(a,b)*.78+(a+b)*.11
        lin+= (neutral-lin)*t[...,None]
    off={'fin':.014,'swe':.024,'wal':.061}[key]
    # Equirectangular, horizontal repeat-safe. Shader's hemisphere mapping
    # matches the pack; the first and last rows are safe for bilinear filtering.
    ymin=(.5-(np.pi/2-off)/np.pi)*h
    ymax=(.5-(np.deg2rad(minimum)-off)/np.pi)*h
    sy=np.linspace(max(0,ymin),ymax,256)
    j=np.floor(sy).astype(int);f=(sy-j)[:,None,None]
    packed=lin[j]*(1-f)+lin[np.minimum(j+1,h-1)]*f
    pages.append(np.uint8(np.round(255*np.sqrt(np.clip(packed/6,0,1)))))
a=np.concatenate(pages)
out=r/'dist/assets/openworld/world-skylight-three-v63.png'
Image.fromarray(a).save(out,optimize=True)
print(out.name,len(out.read_bytes()),hashlib.sha256(out.read_bytes()).hexdigest())

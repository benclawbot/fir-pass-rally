"""Sky-only CC0 supplement. Takes offline official 1K RGBE inputs and the verified
three-source V63 daytime atlas. No HTTP or paid service is used by this build.
Night uses logarithmic RGB to preserve real stars as well as low-level airglow.
Sunset removes only the baked sun and stores the remaining diffuse radiance.
"""
import argparse,hashlib,json,subprocess
from pathlib import Path
import numpy as np
from PIL import Image
root=Path(__file__).resolve().parents[2]
ap=argparse.ArgumentParser();ap.add_argument('cache',type=Path);cache=ap.parse_args().cache
base=root/'dist/assets/openworld/world-skylight-three-v63.png'
assert hashlib.sha256(base.read_bytes()).hexdigest()=='edaefd8bf6938cc25bedab683110de7ffa1a96f677443fc186d5b946df10e665'
pages=[np.asarray(Image.open(base).convert('RGB'))]
ledger={}
for k,sha in [('qwantani_sunset_puresky','e90f2130848de0364b76d2b3da7a72ce31bbb95d66bd86d5b4f85f0626421b8d'),('qwantani_night_puresky','480d67a67c8d7f8b69fe2334461b2004d7b420a61db1f68fa9043d91ee702b98')]:
    p=cache/(k+'.hdr')
    if not p.exists():p=cache/(k+'_1k.hdr')
    assert hashlib.sha256(p.read_bytes()).hexdigest()==sha,k+' source does not match the official verified 1K HDR file'
    s=subprocess.check_output(['ffmpeg','-threads','1','-v','error','-i',str(p),'-pix_fmt','gbrpf32le','-f','rawvideo','-'])
    a=np.frombuffer(s,np.float32).reshape(3,512,1024)[[2,0,1],:256,:].transpose(1,2,0).copy()
    if 'sunset' in k:
        # The real disk is at x614, y238. Preserve the warm aureole but
        # reconstruct its center from unoccluded sky at neighboring angles.
        y,x=np.mgrid[:256,:1024];rr=np.sqrt(((x-614)/9.)**2+((y-238)/9.)**2)
        v=np.clip((1.85-rr)/.9,0,1);v=v*v*(3-2*v)
        a+=(.5*(np.roll(a,17,axis=1)+np.roll(a,-17,axis=1))-a)*v[...,None]
        # Preserve photographed ratios even when compressing the sunny horizon.
        gain=.41;peak=np.maximum(1.e-6,(a*gain).max(axis=-1));shoulder=3.+2.85*(1.-np.exp(-np.maximum(peak-3.,0.)/2.85))
        a*=gain*np.minimum(1.,shoulder/peak)[...,None]
        p8=np.sqrt(np.clip(a/6.,0.,1.))
    else:p8=np.log2(1.+4.*np.minimum(a,63.75))/8.
    pages.append(np.round(255.*p8).astype(np.uint8))
    ledger[k]={'license':'CC0-1.0','author':'Greg Zaal (capture), Jarod Guest (processing)','url':'https://polyhaven.com/a/'+k,'source':'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/'+k+'_1k.hdr','sourceSha256':sha,'size':p.stat().st_size}
dst=root/'dist/assets/openworld/world-skylight-five-v63.png'; Image.fromarray(np.concatenate(pages)).save(dst,optimize=True)
ledger['runtime']={'file':dst.name,'sha256':hashlib.sha256(dst.read_bytes()).hexdigest(),'size':dst.stat().st_size,'sizeIncrementOverDay':dst.stat().st_size-base.stat().st_size}
(root/'tools/world/sky-extension-sources-v63.json').write_text(json.dumps(ledger,indent=2)+'\n');print(json.dumps(ledger['runtime']))

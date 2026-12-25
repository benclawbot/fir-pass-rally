"""Pack actual CC0 source sky radiance for daylight probes, not the LDR skyline.

Usage: python tools/stages/pack_radiance.py /path/to/2k-hdri-cache
Accepts <name>_2k.hdr or <name>_hdri_2k.hdr. Requires ffmpeg, PIL, numpy.
The upper-hemisphere irradiance constants are printed for the lighting module.
The authored night sky is deliberately not assigned a daylight HDRI.
"""
import argparse, hashlib, json, subprocess
from pathlib import Path
import numpy as np
from PIL import Image
ap=argparse.ArgumentParser();ap.add_argument('cache',type=Path);args=ap.parse_args()
root=Path(__file__).resolve().parents[2];out=root/'dist/assets/scenery';manifest=out/'manifest.json';m=json.loads(manifest.read_text())
sources={'fir':('misty_pines',None,.16,.014),'fin':('rural_asphalt_road',1.9,.30,.014),'por':('clarens_midday',1.9,.755,.033),'sar':('autumn_hill_view',1.9,.95,.038),'swe':('horn-koppe_snow',1.5,.30,.024),'ger':('belfast_open_field',1.5,.37,.014),'wal':('kloofendal_overcast',None,.32,.061)}
ledger={};coeff={}
for k,(name,target,rot,off) in sources.items():
 f=next((x for x in [args.cache/(name+'_2k.hdr'),args.cache/(name+'_hdri_2k.hdr')] if x.exists()),None)
 if f is None:raise FileNotFoundError(name)
 w,h=2048,1024
 raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(f),'-pix_fmt','gbrpf32le','-f','rawvideo','-'])
 rgb=np.frombuffer(raw,np.float32).reshape(3,h,w)[[2,0,1]].transpose(1,2,0)
 N=w*h;g=rgb[:,:,1].ravel()
 if target is None:
  ref=1.18/np.exp(np.log(.0001+g[N*3//8:N*15//32:8]).sum()*256/(3*N));gain=ref*.22
  # Preserve the original overcast exposure after restoring dynamic range.
  energy=rgb*ref*.22
 else:
  lum=rgb@np.array([.213,.715,.072],np.float32)
  gain=target/max(float(np.quantile(lum[:h//2],.90)),.0001)
  energy=rgb*gain
  peak=energy.max(axis=-1,keepdims=True)
  shoulder=3.8+1.6*(1-np.exp(-np.maximum(peak-3.8,0)/1.6))
  energy*=np.minimum(1.,shoulder/np.maximum(.000001,peak))
 # 2x2 linear box filter before sqrt compression, no sRGB tone-map.
 small=energy.reshape(h//2,2,w//2,2,3).mean(axis=(1,3))
 e=np.sqrt(np.clip(small/6.,0.,1.));img=Image.fromarray(np.round(e*255).astype('uint8'),'RGB')
 tmp=out/f'radiance-{k}-draft.png';img.save(tmp,optimize=True);sha=hashlib.sha256(tmp.read_bytes()).hexdigest()
 dest=tmp.with_name(f'radiance-{k}-{sha[:14]}.png');tmp.rename(dest)
 m['stages'][k]['skyRadiance']='scenery/'+dest.name
 # cosine-weighted sky irradiance relative to an isotropic upper hemisphere.
 im=(np.asarray(Image.open(dest)).astype(float)/255)**2*6.;hh,ww=im.shape[:2];v,u=np.mgrid[:hh,:ww]
 el=(.5-(v+.5)/hh)*np.pi+off;phi=2*np.pi*((u+.5)/ww-rot);ct=np.cos(el);X=ct*np.cos(phi);Y=ct*np.sin(phi);Z=np.sin(el);weight=np.maximum(0,ct)*(Z>0)
 vals=[np.sum(im*(weight*np.maximum(0,axis))[:,:,None],axis=(0,1)) for axis in [X,-X,Y,-Y,Z]]
 coeff[k]=np.clip(np.array(vals[:-1])/vals[-1]/.5,.65,1.45).round(4).tolist()
 ledger[k]={'source':'https://polyhaven.com/a/'+name,'sourceSha256':hashlib.sha256(f.read_bytes()).hexdigest(),'license':'CC0','texture':dest.name,'textureSha256':sha,'gain':float(gain)}
 print(k,dest.name,coeff[k])
manifest.write_text(json.dumps(m,indent=2)+'\n')
(root/'tools/stages/radiance-ledger.json').write_text(json.dumps({'assets':ledger,'skyHorizon':coeff},indent=2)+'\n')

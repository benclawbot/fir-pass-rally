"""Refine the existing user-authorized engine samples, using only their PCM.
Adds phase-safe lower-throttle loops from clean falling-pitch tails of each
original uploaded demo, never from the launch limiter or complete demo run.

The car-specific RPM anchors are *estimated* from the 720-degree harmonic
comb; these are edited excerpts, not externally measured steady-RPM recordings.
No new sound generation, reconstructed material, or external audio downloads.

Run after import_recordings.py, before install_recorded_engine.py:
    python tools/audio/refine_coast.py --source /folder/with/four/demo/wavs
Original WAV filenames and hashes must exactly match recorded-profiles.json.
"""
from pathlib import Path
import argparse, hashlib, json, wave
import numpy as np
from excerpt_bands import measure

ROOT=Path(__file__).resolve().parents[2]
PROFILE=ROOT/'tools/audio/recorded-profiles.json'
DEST=ROOT/'dist/assets/recorded-engine'
# Each interval was checked for a falling harmonic ridge, roughly constant
# short-time energy, and no sharp pop or shift in the chosen material.
WINDOWS={
 'works':[(11.47,11.78,4400,3800),(11.87,12.17,3700,3200),(12.17,12.47,3100,2750)],
 'a3':[(12.14,12.44,4100,3500),(12.70,13.02,3100,2600)],
 'gr':[(12.41,12.72,4900,4110),(12.71,13.01,4020,3350)],
 'i20':[(12.11,12.41,4430,3620),(12.42,12.72,3680,3100)],
}
def digest(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def stabilise(x,sr,a,b,guide_high,guide_low):
    tr,anchor,dev,contrast=measure(x,sr,a,b,guide_high,guide_low)
    i,j=round(a*sr),round(b*sr)
    original=x[i:j]
    q=np.array([np.sqrt(np.mean(v*v)) for v in np.array_split(original,10)])
    dynamic=float(q.max()/q.min())
    span=np.polyval(tr,np.array([a,b]))*120
    if tr[0]>=0 or dev>.022 or contrast<.30 or dynamic>1.9:
        raise ValueError((a,b,anchor,dev,contrast,dynamic,'not a clean coasting excerpt'))
    t=np.arange(i,j)/sr; varirate=np.polyval(tr,t)/(anchor/120)
    if np.any(varirate<.70) or np.any(varirate>1.30):raise ValueError('unsafe pitch stretch')
    times=np.r_[0,np.cumsum((varirate[1:]+varirate[:-1])*.5/sr)]
    target=np.arange(round(times[-1]*sr)+1)/sr
    y=np.column_stack([np.interp(target,times,original[:,k]) for k in range(x.shape[1])])
    return y,anchor,dict(excerpt_s=[a,b],guide_rpm=[guide_high,guide_low],measured_rpm=round(anchor,2),
         pitch_ridge_median_error_pct=round(dev*100,3),pitch_span_ratio=[float(varirate.min()),float(varirate.max())],
         harmonic_contrast=round(contrast,3),source_rms_window_ratio=round(dynamic,3),
         source_rpm_fall=[float(round(v,2)) for v in span],edit='varispeed glide compensation and circular overlap from original decelerating demo')
def loop(x,sr):
    # Overlap naturally matching regions, circularise with a Hann ramp, then
    # pick a closely adjacent PCM pair for the native Web Audio loop boundary.
    N=round(sr*.026);R=round(sr*.008)
    lengths=range(max(40,N-R),min(len(x)//5,N+R),4)
    def error(n):
        a,b=x[-n:],x[:n];s=max(1,n//512)
        return float(np.mean((a[::s]-b[::s])**2))
    n=min(lengths,key=error)
    w=(.5-.5*np.cos(np.linspace(0,np.pi,n,endpoint=True)))[:,None]
    y=np.concatenate((x[n:-n],x[-n:]*(1-w)+x[:n]*w),axis=0)
    scan=min(round(sr*.035),len(y)//4)
    at=1+int(np.argmin(np.max(abs(np.diff(y[:scan],axis=0)),axis=1)))
    return np.concatenate((y[at:],y[:at]),axis=0),n,at

def main(src):
    profiles=json.loads(PROFILE.read_text())
    for car,windows in WINDOWS.items():
        tracks=profiles[car]['tracks']
        demo=next(t for t in tracks if t['kind']=='reference')
        # Reproduce from either user's four-WAV folder or original importer
        # layout with per-car subfolders. Never load any unknown replacement.
        folder={'works':'','a3':'audi','gr':'yaris','i20':'i20'}[car]
        p=src/demo['source']
        if not p.exists():p=src/folder/demo['source']
        if digest(p)!=demo['source_sha256']:raise ValueError('Unexpected user demo hash: '+str(p))
        with wave.open(str(p)) as w:
            channels,sr,n=w.getnchannels(),w.getframerate(),w.getnframes()
            if w.getsampwidth()!=2 or channels not in (1,2):raise ValueError('Expected supplied PCM16')
            x=np.frombuffer(w.readframes(n),dtype='<i2').reshape(-1,channels).astype(np.float64)/32768
        existing=[t for t in tracks if not t['name'].startswith('derived_coast_')]
        new=[]
        for a,b,hi,lo in windows:
            y,rpm,info=stabilise(x,sr,a,b,hi,lo)
            y,overlap,at=loop(y,sr)
            pcm=np.clip(np.round(y*32768),-32768,32767).astype('<i2')
            name=f'derived_coast_{round(rpm/100)*100}'
            asset=car+'-'+name+'-'+hashlib.sha256(pcm.tobytes()).hexdigest()[:12]+'.wav'
            dest=DEST/asset
            with wave.open(str(dest),'wb') as w:
                w.setnchannels(channels);w.setsampwidth(2);w.setframerate(sr);w.writeframes(pcm.tobytes())
            joined=float(np.max(abs(y[-1]-y[0])))
            if joined>.004 or np.max(abs(y))>=.94:raise ValueError('Unexpected seam or clip '+asset)
            row=dict(name=name,kind='coast',source=demo['source'],source_sha256=demo['source_sha256'],
              duration=(b-a),rate=sr,rpm=round(rpm),**info,overlap_frames=overlap,phase_rotation_frames=at,
              asset=asset,rms=float(np.sqrt(np.mean(y*y))),peak=float(np.max(abs(y))),loop=True,
              frames=len(y),channels=channels,sha256=digest(dest),join=joined)
            new.append(row);print(car,round(rpm),row['frames'],round(joined,6),asset)
        profiles[car]['tracks']=existing+new
    PROFILE.write_text(json.dumps(profiles,indent=2)+'\n')
if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('--source',type=Path,required=True)
    main(ap.parse_args().source)

"""Import user-provided engine WAVs (no new synthesis; no downloaded material).
Edits consist of cyclic overlap, tiny one-shot end fades, and user-requested
pitch stabilization of selected accelerating demo excerpts. Complete demo runs
are identified as provenance, never played as full backing tracks.
Usage: python tools/audio/import_recordings.py --source /path/to/user/wav/folders
"""
import argparse, hashlib, json, re, wave
from pathlib import Path
import numpy as np
from excerpt_bands import edit_bands

root=Path(__file__).resolve().parents[2]
parser=argparse.ArgumentParser()
parser.add_argument('--source',type=Path,required=True)
args=parser.parse_args()
out=root/'dist/assets/recorded-engine'
out.mkdir(parents=True,exist_ok=True)
profiles={}
names={'works':'Impreza / Works Sedan','a3':'Audi A3 (five-cylinder)','gr':'GR Yaris Rally1','i20':'Hyundai i20 WRC'}
srcs={'works':args.source,'a3':args.source/'audi','gr':args.source/'yaris','i20':args.source/'i20'}
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def classify(name):
    if 'demo' in name:return 'reference',None
    if 'launch' in name or 'limiter' in name:return 'limiter',8500
    if 'gearbox' in name:return 'gearbox',None
    if 'hybrid' in name:return 'hybrid',None
    if 'idle' in name:return 'idle',1250
    rpm=re.search(r'(?<!\d)([1-9]\d{3})(?!\d)',name)
    if rpm and ('throttle' in name or 'engine' in name or 'load' in name or 'rpm' in name):
        return ('coast' if ('off' in name or 'coast' in name or 'decel' in name) else 'power'),int(rpm[1])
    if 'antilag' in name or 'anti_lag' in name or 'exhaust_pop' in name:return 'bang',None
    if 'flutter' in name:return 'flutter',None
    if 'blowoff' in name or 'blow_off' in name:return 'psh',None
    return None,None
def pack(car,name,category,rate,width,channels,x,record):
    total=len(x)
    loop=category in ('idle','coast','power','limiter','gearbox','hybrid')
    if loop:
        # Smooth equal-voltage overlap with zero-weight derivative at both
        # boundaries. Choose overlap length near 26 ms by phase similarity.
        N=round(rate*.026);R=round(rate*.008)
        trials=range(max(40,N-R),min(total//5,N+R),4)
        def mismatch(n):
            a=x[-n:];b=x[:n];M=min(512,n);a=a[::max(1,n//M)];b=b[::max(1,n//M)]
            return float(np.mean((a-b)**2))
        n=min(trials,key=mismatch);t=np.linspace(0,np.pi,n,endpoint=True)[:,None]
        weight=.5-.5*np.cos(t)
        y=np.concatenate((x[n:-n],x[-n:]*(1-weight)+x[:n]*weight),axis=0)
        record['overlap_frames']=n
        # Phase rotate the already closed loop to a naturally gentle adjacent
        # pair. This changes no samples and makes the native loop boundary
        # exceptionally low-step even at high playback rates.
        scan=min(round(rate*.035),len(y)//4)
        j=1+int(np.argmin(np.max(abs(np.diff(y[:scan],axis=0)),axis=1)))
        y=np.concatenate((y[j:],y[:j]),axis=0)
        record['phase_rotation_frames']=j
    else:
        y=x.copy();n=min(total//6,round(rate*.003))
        t=np.linspace(0,np.pi,n,endpoint=True)[:,None];fade=.5-.5*np.cos(t)
        y[:n]*=fade;y[-n:]*=fade[::-1]
    code=np.clip(np.round(y*32768),-32768,32767).astype('<i2')
    pcmhash=hashlib.sha256(code.tobytes()).hexdigest()
    fn=car+'-'+name+'-'+pcmhash[:12]+'.wav'
    dest=out/fn
    with wave.open(str(dest),'wb') as w:
        w.setnchannels(channels);w.setsampwidth(width);w.setframerate(rate);w.writeframes(code.tobytes())
    record.update(asset=fn,rms=float(np.sqrt(np.mean(y*y))),peak=float(np.max(np.abs(y))),loop=loop,
                  frames=len(y),sha256=digest(dest),join=float(np.max(np.abs(y[-1]-y[0]))))
    return record
for car,folder in srcs.items():
    if not folder.is_dir():continue
    tracks=[];seen=set()
    for p in sorted(folder.glob('*.wav')):
        name=re.sub(r'\s*\(\d+\)$','',p.stem).lower()
        category,rpm=classify(name)
        if category is None:raise ValueError('unclassified sound: '+str(p))
        if name in seen:raise ValueError('duplicate canonical filename: '+str(p))
        seen.add(name)
        with wave.open(str(p)) as w:
            channels,rate,width,total=w.getnchannels(),w.getframerate(),w.getsampwidth(),w.getnframes()
            if width!=2 or channels not in (1,2):raise ValueError('expected user PCM16 mono/stereo: '+str(p))
            x=np.frombuffer(w.readframes(total),dtype='<i2').reshape(-1,channels).astype(np.float64)/32768
        record=dict(name=name,kind=category,source=p.name,source_sha256=digest(p),duration=total/rate,rate=rate)
        if rpm:record['rpm']=rpm
        if category=='reference':
            tracks.append(record)
            for edit_name,edit_rpm,edited,info in edit_bands(car,x,rate):
                meta=dict(name=edit_name,kind='power',source=p.name,source_sha256=digest(p),duration=len(edited)/rate,rate=rate,rpm=edit_rpm,**info)
                tracks.append(pack(car,edit_name,'power',rate,width,channels,edited,meta))
            if car!='gr':continue
            # Supplied Yaris demo contains a measured stationary launch plateau,
            # 3.05–4.30 s (roughly 166 Hz primary repeating harmonic). No
            # moving, shift, braking or accelerating audio is looped.
            a,b=round(rate*3.05),round(rate*4.30)
            x=x[a:b];total=len(x)
            name='launch_demo_excerpt';category='limiter';rpm=6667
            record=dict(name=name,kind=category,source=p.name,source_sha256=digest(p),duration=total/rate,rate=rate,rpm=rpm,excerpt_s=[3.05,4.30])
        elif category=='limiter':
            # Launch plateau in each existing source, not an assumed redline
            # loop. Use nominal label inferred from matching demo's harmonics;
            # the engine's instantaneous rpm still controls playback rate.
            rpm={'works':4500,'a3':5000,'i20':5000,'gr':6667}[car]
            record['rpm']=rpm
        tracks.append(pack(car,name,category,rate,width,channels,x,record))
    if tracks:profiles[car]={'name':names[car],'tracks':tracks}
# No wildcard fallback to another car's recordings: each set is selected explicitly.
(root/'tools/audio/recorded-profiles.json').write_text(json.dumps(profiles,indent=2)+'\n')
keep={t['asset'] for p in profiles.values() for t in p['tracks'] if t.get('asset')}
for f in out.glob('*.wav'):
    if f.name not in keep:f.unlink() # stale generated sample only; original user WAVs are untouched
for car,meta in profiles.items():
    print(car,meta['name'],', '.join(t['name'] for t in meta['tracks']))

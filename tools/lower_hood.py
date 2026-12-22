"""Give the V4 bonnet a lower, gently falling nose, keeping the cowl fixed.

Use once on the V4 mesh (with the arched windshield); no index/group or
non-bonnet vertex changes. UV t follows the stamped panel, vents and front lip.
"""
from pathlib import Path
import gzip
import numpy as np
BASE=Path(__file__).resolve().parents[1]/'dist'/'assets'/'cabin.raw.gz'
DROP=.060  # metres of additional drop at the tip
ENAMEL=[.929,.916,.876] # neutral-warm white, shaded externally
def profile(vertices,amount=DROP,repaint=True):
    v=vertices.copy()
    mask=v[:,11]==14
    assert mask.sum()==3924
    a=v[mask].astype('d');u=2*a[:,6]-1.;t=a[:,7]
    # Ease out of the rear hem, then continue a modest straight downhill rake.
    # Unlike smoothstep it doesn't flatten back out and turn into a nose-up lip.
    k=.10; denom=1+k*np.expm1(-1/k)
    fall=amount*(t+k*np.expm1(-t/k))/denom
    slope=amount*(-np.expm1(-t/k))/denom
    xu=.86-.065*t+.025*np.sin(np.pi*t)
    xt=u*(-.065+.025*np.pi*np.cos(np.pi*t))
    yu=-.13*t**8*u
    yt=1.15-.52*t**7*u*u
    det=xu*yt-xt*yu;assert det.min()>.47
    # Pull t derivative through curved panel parameterisation (not just tilt normals).
    normal=a[:,3:6].copy()
    normal[:,0]+=a[:,5]*slope*(-yu/det)
    normal[:,1]+=a[:,5]*slope*(xu/det)
    normal/=np.linalg.norm(normal,axis=1)[:,None]
    a[:,2]-=fall
    # Preserve seam vertices and seam normals exactly, not just within tolerance.
    a[t>0,3:6]=normal[t>0]
    if repaint:
        paint=np.all(np.isclose(a[:,8:11],[.30,.36,.40],atol=1e-6),axis=1)
        assert paint.sum()==57*49
        a[paint,8:11]=ENAMEL
    v[mask]=a.astype('<f4')
    return v
if __name__=='__main__':
    raw=gzip.decompress(BASE.read_bytes())
    old=np.frombuffer(raw,'<f4').reshape(-1,16)
    mask=old[:,11]==14
    midnose=mask&(old[:,7]==1.)&(old[:,6]==.5)
    assert midnose.sum()==1 and abs(old[midnose,2].item()+.420)<.001,'Expected original V4 tip; do not lower twice.'
    new=profile(old)
    assert np.array_equal(old[~mask],new[~mask])
    assert np.array_equal(old[mask&(old[:,7]==0),:6],new[mask&(old[:,7]==0),:6])
    assert np.array_equal(old[mask,11:],new[mask,11:]) and np.array_equal(old[mask,:2],new[mask,:2])
    assert np.array_equal(old[mask,6:8],new[mask,6:8])
    # Border/panel gaps and vent slats remain their original dark colours.
    trim=mask&(old[:,8]<.2);assert np.array_equal(old[trim,8:11],new[trim,8:11])
    BASE.write_bytes(gzip.compress(new.tobytes(),compresslevel=6,mtime=0))
    print(f'Bonnet nose {DROP*100:.1f} cm lower. Rear seam/other geometry unchanged.')

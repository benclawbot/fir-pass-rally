"""Curve the windshield header and increase the flare of the A-pillars.
This changes the actual mesh, not the camera or a screen-space overlay.
"""
from pathlib import Path
import gzip, json, numpy as np, math
P=Path(__file__).resolve().parents[1]/'dist'/'assets'
v=np.frombuffer(gzip.decompress((P/'cabin.raw.gz').read_bytes()),dtype='<f4').reshape(-1,16).copy()
ix=np.frombuffer(gzip.decompress((P/'indices.raw.gz').read_bytes()),dtype='<u4')
counts=json.loads((P/'cabin.json').read_text())
indices=np.unique(ix[:counts[0]])
indices=indices[v[indices,11]!=14]  # hood is independent and unmodified
pivot=np.array([-.072,1.546,-.329])
forward=np.array([0.,.82196,.56997]);up=np.array([0.,-.56997,.82196])
def smooth(a,b,t):
    t=np.clip((t-a)/(b-a),0,1);return t*t*(3-2*t)
def deform(pos):
    pos=pos.copy();relative=pos-pivot
    a=relative@forward;t=relative@up
    # Blend the shape through connected roof/door structure; the lower cowl
    # and dashboard, seat, driver, controls, and wiper bases stay in place.
    weight=(1-smooth(.09,.35,np.abs(a)))*smooth(.02,.13,t)
    u=(pos[:,0]+.13)/.80
    flare=(.14*np.clip(t/.72,0,1.12)-.025)*weight
    pos[:,0]+=(pos[:,0]+.13)*flare
    return pos
old=v[indices,:3].astype(float)
new=deform(old)
changed=np.linalg.norm(new-old,axis=1)>1e-7
indices=indices[changed];old=old[changed];new=new[changed]
axes=[]
for axis in range(3):
    d=np.zeros(3);d[axis]=1e-4
    axes.append((deform(old+d)-deform(old-d))/(2e-4))
n=v[indices,3:6].astype(float)
# Cofactor transforms normals correctly under the spatially varying warp.
nn=n[:,0,None]*np.cross(axes[1],axes[2])+n[:,1,None]*np.cross(axes[2],axes[0])+n[:,2,None]*np.cross(axes[0],axes[1])
nn/=np.maximum(np.linalg.norm(nn,axis=1)[:,None],1e-12)
assert np.all(np.isfinite(nn))
v[indices,:3]=new;v[indices,3:6]=nn
# A physical arched, curved headliner trim, continuing into both A-pillars.
# The lower edge of the strip is the new upper windshield opening.
base=len(v);verts=[];tri=[];steps=64
for row in range(5):
    for i in range(steps+1):
        u=2*i/steps-1
        lateral=.78*u
        edge=.728-.112*abs(u)**2.1
        t=edge+(row/4)*(.85-edge)
        # Match the pillar flare and put the padded trim just inside the glass.
        f=(.14*min(1.12,max(0,t/.72))-.025)*smooth(.02,.13,t)
        pos=pivot+np.array([lateral*(1+f)-.058,0,0])+t*up-.013*forward
        norm=-forward
        verts.append([*pos,*norm,(u+1)/2,row/4,.032,.035,.037,0,0,0,.9,.85])
for row in range(4):
    for i in range(steps):
        a=base+row*(steps+1)+i
        tri.extend([a,a+1,a+steps+2,a,a+steps+2,a+steps+1])
v=np.concatenate([v,np.asarray(verts,dtype='<f4')])
offset=counts[0]
ix=np.concatenate([ix[:offset],np.asarray(tri,dtype='<u4'),ix[offset:]])
counts[0]+=len(tri)
(P/'cabin.raw.gz').write_bytes(gzip.compress(v.astype('<f4').tobytes(),compresslevel=6,mtime=0))
(P/'indices.raw.gz').write_bytes(gzip.compress(ix.astype('<u4').tobytes(),compresslevel=6,mtime=0))
(P/'cabin.json').write_text(json.dumps(counts,separators=(',',':')))
print('Reshaped',len(indices),'body vertices; maximum displacement',round(np.linalg.norm(new-old,axis=1).max(),3),'metres')

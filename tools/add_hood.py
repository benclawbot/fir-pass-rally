"""Append a body-fixed sculpted bonnet to the existing indexed cabin mesh.
Input is the original V2 cabin, with the front windscreen base at y=1.5.
Coordinates: X across, +Y forward, +Z up. Run once on the V2 assets.
"""
from pathlib import Path
import gzip, json, math, struct
p=Path(__file__).resolve().parents[1]/'dist'/'assets'
v=gzip.decompress((p/'cabin.raw.gz').read_bytes())
ix=gzip.decompress((p/'indices.raw.gz').read_bytes())
counts=json.loads((p/'cabin.json').read_text())
assert counts[0]==229173, 'Expected the V2 cabin; bonnet must not be appended twice'
base=len(v)//64
verts=[]; inds=[]
def surface(u,t):
    # A broad stamped centre panel, raised shoulders and a rounded drooping nose.
    width=.86-.065*t+.025*math.sin(math.pi*t)
    x=-.13+u*width
    y=1.49+1.15*t-.065*t**8*u*u
    z=-.317-.061*t-.042*t**8-.023*u*u
    z+=.022*math.exp(-((abs(u)-.78)/.17)**2)*math.sin(math.pi*(.13+.73*t))
    z+=.009*math.exp(-(u/.43)**4)*math.sin(math.pi*t)
    return x,y,z
def normal(u,t):
    a=surface(u+.0001,t);b=surface(u-.0001,t)
    c=surface(u,t+.0001);d=surface(u,t-.0001)
    a=[x-y for x,y in zip(a,b)];c=[x-y for x,y in zip(c,d)]
    n=[a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]]
    mag=math.sqrt(sum(x*x for x in n));return [x/mag for x in n]
def vertex(u,t,col,tag=14,offset=.0):
    x,y,z=surface(u,t);idx=base+len(verts)
    verts.append([x,y,z+offset,*normal(u,t),(u+1)*.5,t,*col,tag,0,0,1,1]);return idx
def patch(u0,u1,t0,t1,nu,nt,col,tag=14,offset=0):
    b=base+len(verts)
    for i in range(nt+1):
        for j in range(nu+1):vertex(u0+(u1-u0)*j/nu,t0+(t1-t0)*i/nt,col,tag,offset)
    for i in range(nt):
        for j in range(nu):
            a=b+i*(nu+1)+j; inds.extend([a,a+1,a+nu+2,a,a+nu+2,a+nu+1])
# Stamped painted steel, dark desaturated slate, not glossy plastic.
patch(-1,1,0,1,56,48,[.30,.36,.40])
# Fine panel gap edges and compact recessed motorsport vents, geometry locked to hood.
for sign in (-1,1):
    u=sign*.91
    patch(u-.005,u+.005,.025,.96,2,33,[.035,.047,.054],14,.0015)
    for j in range(5):
        t=.39+j*.044
        a,b=sorted((sign*.40,sign*.62))
        patch(a,b,t,t+.015,12,2,[.022,.031,.036],14,.0025)
        patch(a,b,t+.015,t+.021,12,2,[.15,.19,.22],14,.005)
# Narrow front panel separation, follows the actual sculpted nose.
patch(-.97,.97,.98,.986,48,2,[.04,.05,.055],14,.0018)
raw=b''.join(struct.pack('<16f',*a) for a in verts);idx=b''.join(struct.pack('<I',a) for a in inds)
off=counts[0]*4
(p/'cabin.raw.gz').write_bytes(gzip.compress(v+raw,compresslevel=6,mtime=0))
(p/'indices.raw.gz').write_bytes(gzip.compress(ix[:off]+idx+ix[off:],compresslevel=6,mtime=0))
counts[0]+=len(inds)
(p/'cabin.json').write_text(json.dumps(counts,separators=(',',':')))
print(f'Added {len(verts)} vertices and {len(inds)//3} triangles to body mesh group 0')

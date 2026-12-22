"""Numerical check of the released vertex-weighted steering rig, incl. paddle presses.

Python 3 + NumPy and Node. A stale index/group mismatch fails the material &
geometric checks even if all group counts look plausible/fit the index buffer.
"""
from pathlib import Path
import gzip,json,subprocess
import numpy as np
HERE=Path(__file__).resolve().parent
ROOT=HERE.parent
ASSETS=ROOT/'dist'/'assets'
def read_mesh():
    # Source geometry (and the V4 deployment). The production cockpit pack test
    # separately verifies the current upload contains these bytes as one unit.
    vertices=np.frombuffer(gzip.decompress((ASSETS/'cabin.raw.gz').read_bytes()),'<f4').reshape(-1,16)
    ix=np.frombuffer(gzip.decompress((ASSETS/'indices.raw.gz').read_bytes()),'<u4')
    counts=json.loads((ASSETS/'cabin.json').read_text())
    assert len(counts)==12 and sum(counts)==len(ix) and ix.max()<len(vertices)
    return vertices,ix,counts

def read_poses():
    return json.loads(subprocess.check_output(['node',str(HERE/'cockpit_poses.cjs')],cwd=ROOT))
def transform(p,m):
    return p@m[:3,:3].T+m[:3,3]
def deform(p,w,g,parts):
    """Matches the order of shader LBS, row-major NumPy, column-major WebGL."""
    if g not in [6,7,8,9]:return transform(p,parts[g])
    a=transform(p,parts[1 if g<8 else g]); b=transform(p,parts[g if g<8 else g-2])
    d=a+(b-a)*w[:,:1]
    return d+(transform(p,parts[4+(g&1)])-d)*w[:,1:2] if g<8 else d
def groups(v,ix,counts):
    out=[]
    for g,idx in enumerate(np.split(ix,np.cumsum(counts)[:-1])):
        ids, loc=np.unique(idx,return_inverse=True);tri=loc.reshape((-1,3));xyz=v[ids,:3].astype('d')
        edge=np.concatenate([tri[:,[0,1]],tri[:,[1,2]],tri[:,[2,0]]])
        edge=np.unique(np.sort(edge,axis=1),axis=0)
        rests=np.linalg.norm(xyz[edge[:,1]]-xyz[edge[:,0]],axis=1)
        ok=rests>.001 # sub-millimetre seam and UV quilting edges not physical length gauges
        out.append((ids,xyz,v[ids,12:14],edge[ok],rests[ok]))
    return out
def test():
    v,ix,counts=read_mesh();data=read_poses();gs=groups(v,ix,counts); poses=data['poses']
    want={6:7,7:7,8:8,9:8}
    for g,tag in want.items():assert set(v[gs[g][0],11].tolist())=={tag},f'group {g} incorrectly contains cabin or other anatomy'
    assert set(v[gs[1][0],11])=={0,1,2,9,11,12} and np.ptp(gs[1][1],axis=0).max()<.38,'wheel contains non-wheel triangles'
    assert np.all((v[:,12:14]>=0)&(v[:,12:14]<=1))
    stats={g:[0.,0.,0.,0.,0.] for g in want}
    for f in poses:
        parts=np.array(f['parts']).reshape(12,4,4).transpose(0,2,1)
        assert np.allclose(parts[0],np.eye(4),atol=1e-8)
        joints=f.get('joints')
        if joints:
            lengths=np.linalg.norm(np.diff(joints,axis=1),axis=2)
            assert np.allclose(lengths,[[.314,.348]]*2,atol=1e-7),('bone at',f['angle'],lengths)
        for g in want:
            ids,xyz,w,edge,rests=gs[g];d=deform(xyz,w,g,parts)
            assert np.isfinite(d).all()
            spans=np.ptp(d,axis=0)
            dist=np.linalg.norm(d[edge[:,1]]-d[edge[:,0]],axis=1)
            ratio=dist/rests
            st=stats[g];st[0]=max(st[0],spans.max());st[1]=max(st[1],np.quantile(ratio,.99));st[2]=max(st[2],ratio.max());st[3]=max(st[3],dist.max());st[4]=max(st[4],(dist-rests).max())
            if g<8:
                # Rest vertices assigned solely to the wheel must remain exactly on
                # it even when slamming either paddle at either steering limit.
                sole=(w[:,0]==0)&(w[:,1]==0);assert sole.any()
                assert np.allclose(d[sole],transform(xyz[sole],parts[1]),atol=1e-8)
    for g,row in stats.items():print('group',g,'axis-span / p99 / maximum edge ratio / maximum edge m / maximum elongation m',np.round(row,5))
    for g,(span,p99,peak,longest,extra) in stats.items():
        # Deliberately test changes in physical length, not ratios of tiny UV seams.
        # Even at full manual lock a glove must not become a sheet across the glass.
        assert span < (.33 if g<8 else .61), (g,'span',span)
        assert extra < (.015 if g<8 else .005), (g,'edge elongation',extra)
        assert longest < (.080 if g<8 else .13), (g,'edge length',longest)
    print(f'PASS: {len(poses)} production poses; manual +/-1.43 rad; demo range {data["demoRange"]}.')
    return stats
if __name__=='__main__':test()

"""Reclass the Yaris' low centre bumper insert from glazing to opaque matte trim.
Keeps all positions, normals, UVs, triangle vertex triples and license unchanged.
Run from repo root; writes new content-addressed pack and prints the digest.
"""
from pathlib import Path
import gzip,hashlib,struct
import numpy as np
source=Path('dist/assets/gr-02cb2f134a65.bin.gz')
r=bytearray(gzip.decompress(source.read_bytes()))
n,count,solid,stride=struct.unpack_from('<IIII',r,8)
assert stride==32
p=np.ndarray((n,3),dtype='<f4',buffer=r,offset=24,strides=(stride,4))
tags=np.ndarray((n,),dtype='u1',buffer=r,offset=47,strides=(stride,))
# Actual exported Yaris bumper insert is the discrete cluster of 21 verts.
pick=(tags%32==2)&(p[:,1]<-1.2)&(p[:,2]<.73)&(np.abs(p[:,0])<.63)
indices=np.frombuffer(r,dtype='<u4',count=count,offset=24+n*stride).copy().reshape(-1,3)
assert not np.any(np.any(pick[indices[:solid//3]],axis=1))
insert=np.all(pick[indices[solid//3:]],axis=1)
assert np.all(np.any(pick[indices[solid//3:]],axis=1)==insert)
assert pick.sum()==21 and insert.sum()==24
tags[pick]-=1
new=np.concatenate([indices[:solid//3],indices[solid//3:][insert],indices[solid//3:][~insert]],axis=0)
struct.pack_into('<I',r,16,solid+3*int(insert.sum()))
r[24+n*stride:]=new.astype('<u4').tobytes()
b=gzip.compress(r,mtime=0);sha=hashlib.sha256(b).hexdigest()
target=source.with_name('gr-'+sha[:12]+'.bin.gz');target.write_bytes(b)
print(target,sha)

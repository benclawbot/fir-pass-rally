"""Build immutable, atomic cockpit asset from the three mesh inputs."""
from pathlib import Path
import gzip,hashlib,json,struct
root=Path(__file__).resolve().parents[1]/'dist'/'assets'
def pack():
    vertices=gzip.decompress((root/'cabin.raw.gz').read_bytes())
    indices=gzip.decompress((root/'indices.raw.gz').read_bytes())
    groups=json.loads((root/'cabin.json').read_text())
    assert len(vertices)%64==0 and len(indices)%4==0 and len(groups)==12
    assert sum(groups)==len(indices)//4 and all(n>0 and n%3==0 for n in groups)
    header=struct.pack('<8sIIII12I',b'FIRCOCK6',6,len(vertices)//64,len(indices)//4,len(groups),*groups)
    raw=header+vertices+indices
    # Reuse an identical, verified pack. A platform-specific gzip header
    # should never force an otherwise unchanged cockpit download.
    for candidate in sorted(root.glob('cockpit-????????????????.bin.gz')):
        encoded=candidate.read_bytes()
        sha=hashlib.sha256(encoded).hexdigest()
        if candidate.name=='cockpit-'+sha[:16]+'.bin.gz' and gzip.decompress(encoded)==raw:
            return candidate.name,sha
    payload=gzip.compress(raw,6,mtime=0)
    sha=hashlib.sha256(payload).hexdigest()
    name='cockpit-'+sha[:16]+'.bin.gz'
    (root/name).write_bytes(payload)
    print(name,sha)
    return name,sha
if __name__=='__main__':pack()

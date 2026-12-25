"""Reassemble the exact V66 texture from GitHub-safe parts; verifies all hashes."""
from pathlib import Path
import hashlib,json
root=Path(__file__).resolve().parents[4]; directory=Path(__file__).parent/'asset-parts'
manifest=json.loads((directory/'manifest.json').read_text())
h=lambda b:hashlib.sha256(b).hexdigest()
target=root/manifest['target']
if target.exists() and h(target.read_bytes())==manifest['sha256']:
    print('V66 texture already verified');raise SystemExit(0)
data=[]
for part in manifest['parts']:
    b=(directory/part['name']).read_bytes()
    assert len(b)==part['bytes'] and h(b)==part['sha256'],part['name']
    data.append(b)
b=b''.join(data);assert len(b)==manifest['bytes'] and h(b)==manifest['sha256']
target.parent.mkdir(parents=True,exist_ok=True)
target.write_bytes(b)
print('Reassembled and verified exact V66 texture:',target)

"""Apply the V6 1 cm bonnet tweak to V5 only, preserving the enamel, vents and seam."""
import gzip,numpy as np
from lower_hood import BASE,profile
v=np.frombuffer(gzip.decompress(BASE.read_bytes()),'<f4').reshape(-1,16)
hood=v[:,11]==14; nose=hood&(v[:,7]==1)&(v[:,6]==.5)
assert np.isclose(v[nose,2].item(),-.48,atol=.0001),'Expected exactly the V5 bonnet'
new=profile(v,.010,repaint=False)
assert np.array_equal(v[~hood],new[~hood]) and np.array_equal(v[hood,6:],new[hood,6:])
assert np.array_equal(v[hood&(v[:,7]==0)],new[hood&(v[:,7]==0)])
assert np.isclose(new[nose,2].item(),-.49,atol=.0001)
BASE.write_bytes(gzip.compress(new.tobytes(),compresslevel=6,mtime=0))

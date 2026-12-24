"""Actual native GLES regression for false purple/blue terrain reflections.

Run from the repository: python tools/test_reflection_colour_native.py
By default this traces the currently served content-addressed entry. An explicit
path lets the same test verify a staged build before publication.

This fixture is an Audi A3 on Fir Pass at 250 m, where V31's reflective wing,
tail lamps and diffuser turned strongly magenta despite only green vegetation,
neutral asphalt and brown earth being present in the visible scene. It verifies
the local environment capture and final chase pixels, not just shader strings.
It requires the existing native EGL replay dependencies (NumPy, Pillow, GLES3).
"""
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
os.chdir(ROOT)
entry = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("dist") / re.search(
    r'<script src="(rally-[a-f0-9]+\.js)"', Path("dist/index.html").read_text()
).group(1)
env = {**os.environ, "RALLY_CAR": "a3", "RALLY_SEAT": "chase",
       "RALLY_GPU_PROFILE": "hardware", "RALLY_WIDTH": "1200",
       "RALLY_HEIGHT": "600", "RALLY_YAW": "0", "RALLY_DEVICE": "desktop"}
with tempfile.TemporaryDirectory(prefix="rally-reflection-colour-") as tmp:
    prefix = str(Path(tmp) / "audi")
    subprocess.run(["node", "tools/trace_stage.cjs", "250", prefix,
                    str(entry), "fir-pass"], env=env, check=True)
    subprocess.run([sys.executable, "tools/replay_stage.py", prefix], check=True)
    pixels = {name: np.array(Image.open(prefix + "-normal-" + name + ".png"))
              [:, :, :3].astype(np.int16) for name in ["environment", "scene"]}

def false_magenta(a):
    r, g, b = a.transpose(2, 0, 1)
    return int(((r > g + 25) & (b > g + 25)).sum())

atlas, scene = pixels["environment"], pixels["scene"]
for name, a in pixels.items():
    magenta = false_magenta(a)
    print(f"{name}: {magenta} false magenta pixels of {a.shape[0] * a.shape[1]}")
    assert magenta == 0, f"{name}: unrelated magenta in actual render"
# The renderer must not solve the problem by painting everything grayscale:
# there is green vegetation in the probe and red artwork on the actual Audi.
r, g, b = atlas.transpose(2, 0, 1)
assert ((g > r + 5) & (g > b + 8)).sum() > 200
r, g, b = scene.transpose(2, 0, 1)
assert ((r > g + 25) & (r > b + 25)).sum() > 200
print("PASS actual environment and chase: no spurious magenta, foliage and livery retained.")

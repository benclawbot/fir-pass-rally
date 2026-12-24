# Environment lighting: V39 → V40

This comparison isolates the environment changes. The renderer, native resolution,
lens, camera, car mesh, weather setting and stage station match within each pair.
These are rendered game frames, not the photographic references.

![Before and after: Finnish forest, Swedish snow, and a Monte Carlo night stage](environment-before-after.webp)

## What changed

* **Clear gravel:** A directional sun and cooler sky independently illuminate the
  real, alpha-cut foliage and track. The clear-sky shadow filter has a narrower
  penumbra; cloudy weather keeps softer transitions. Diffuse surfaces receive
  orientation-dependent sky-and-ground fill. Whole-tree silhouettes no longer
  use a single upward normal: lighting rolls around the fixed crown. Fine blades
  in backlit leaves transmit more green light, not a glow around every tree.
* **Overcast and wet:** Fir Pass, Sweet Lamb and Panzerplatte retain more broad
  skylight, a weaker, neutral key and the original mirrored wet surface where
  applicable. Indirect views sample actual world-anchored sunlight occlusion with
  one inexpensive shadow comparison. The abrupt 72 m on/off shadow decision is
  gone; the atlas coverage fades smoothly on its world-space boundary. PCF
  receiver bias follows the light incidence angle, texel footprint and filter
  radius to avoid ridged self-shadowing on low-sun winter roads.
* **Snow:** Broad sky fill and light returned by the ground preserve the snow
  shapes in shade. Compaction differs from exposed, dirty gravel; only scoured
  patches darken strongly. Frost masks favour upward branchlets without painting
  trunks and transparent gaps. Diffuse material highlights approach white
  monotonically and preserve RGB ratios.
* **Night:** The sky and unlit ground have independent low exposure. Two
  chassis-attached optical patterns combine: a broad, slightly warm near fan
  and a neutral, tighter distance hotspot extending beyond 100 m. The total
  envelope fades out at 164 m; this is not a guarantee that a sign is visible
  at that range. The world-space beam pitches with the chassis, brightens actual
  surfaces according to their facing, and avoids making the steel rail an
  emissive strip. Turning the replay camera does not steer the headlights.
* No mesh, texture downloads, draw passes or collision model were added. The
  existing static sun map is reused; **headlamps do not cast separate dynamic
  obstacle shadows**. Hemisphere bounce and leaf transmission are approximations,
  not hardware ray tracing or path-traced GI.

## Verification

[Machine-readable native results](environment-native.json). Matched the public V39
runtime to the isolated V40 environment build on all eight stages (ten 960×540
views plus two 844×390 compact-profile views). Their non-shader GL command lists
and binary vertex/instance uploads were byte-for-byte identical within each pair.
Each native OpenGL ES 3.2 run linked 17 programs without errors and passed
active framebuffer/sample-feedback checks. This is Mesa llvmpipe evidence for
the actual render path, **not** handset GPU/FPS/power evidence.

At Turini's 266 m cockpit position, a fixed region in the sky above the road
dropped from 14.3 to 8.7 in display luma (0–255), while a lit road region rose
from 54.2 to 90.6. The bright guardrail region dropped from 119.3 to 108.1. At
Vargåsen 950 m, pixels with all three channels above 247 dropped from 3.0% to
less than 0.01% while mean luma rose from 150.5 to 159.9. These describe these
exact views, not a universal exposure target.

With the camera fixed at Turini 600 m, rotating the chassis from −0.48 to +0.48
rad moved the centroid of bright geometry in the upper roadside crop from x=380
to x=729 (of 960 px). A separate camera orbit with the chassis straight preserved
the exact live world-space lamp origin and direction. A Vargåsen drift
regression at 230 m also checked the new receiver bias: measured along the
diagonal of the formerly visible self-shadow bands, RMS luma ripple fell from
3.57 to 0.78 while retaining the under-car and tyre contact shadows. This last
measurement used the integrated particle/game render (800×450, drift tick 110),
not the lighting-only static frames. The time-sliced reflection
atlas intentionally retains its frozen capture pose while its six faces complete.

### Reproduce the captures

Run from the repository root with Node, Python, NumPy, Pillow and Mesa EGL/GLES.
Example (repeat for each stage and runtime from the JSON; `old` is the V39 file
`dist/rally-4f36479338f6db62.js`, `final` is your current candidate):

```sh
mkdir -p /tmp/rally-v40-qa
RALLY_GPU_PROFILE=hardware RALLY_WIDTH=960 RALLY_HEIGHT=540 RALLY_SEAT=driver RALLY_CAR=a3 \
  node tools/trace_stage.cjs 266 /tmp/rally-v40-qa/final-turini-entrevaux-driver-0 dist/rally.js turini-entrevaux
LP_NUM_THREADS=2 python tools/replay_stage.py /tmp/rally-v40-qa/final-turini-entrevaux-driver-0 normal
RALLY_GPU_PROFILE=hardware RALLY_WIDTH=960 RALLY_HEIGHT=540 RALLY_SEAT=chase RALLY_CAR=a3 RALLY_HEADLAMP_VERIFY=1 \
  node tools/trace_stage.cjs 600 /tmp/rally-v40-qa/lamps dist/rally.js turini-entrevaux
LP_NUM_THREADS=2 python tools/replay_stage.py /tmp/rally-v40-qa/lamps normal
python tools/test_environment_light_v40.py /tmp/rally-v40-qa --isolate
```

To run the entire matrix rather than one view:

```sh
bash tools/check_environment_v40.sh /tmp/rally-v40-qa dist/rally.js
```

The final Python command in the individual example expects the full capture matrix. The fixed-camera lamp fixture
stands alone. Omit `--isolate` for a combined release whose other components
deliberately change uniforms, commands or buffers.

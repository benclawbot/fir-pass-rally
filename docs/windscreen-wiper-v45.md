# V45 · Windscreen wiper

The real mounted windshield arm now parks just below horizontal on the cowl, rather than about 23° above the bottom edge. On Fir Pass and Sweet Lamb the central telescoping blade sweeps approximately 180° in a 1.78 s cycle, slowing smoothly through both reversals. Its physical sleeve extends to follow the tapered glass perimeter without losing overlap with the fixed arm. The rainy-stage droplet contact, water ridge, last-wipe age and shutter blur match the same 3D blade contact envelope. Dry stages keep the blade parked. Side-window beads remain independent. Driver and behind views use the same physical mechanism.

## Acceptance

Run `node tools/test_wiper_v45.cjs` against the hashed shipping entry or set `RALLY_TEST_SOURCE=dist/rally.js` to verify a candidate. It reads the actual base cabin geometry and production pose matrices, the production rain-particle simulation, and the shader from the selected release. It does not create a proxy blade.

| Measurement | V44 | V45 |
|---|---:|---:|
| Maximum parked blade height projected onto transparent glass in sampled poses | 31.1 cm | 6.1 cm |
| Wiper clears full pane (stationary test droplets) | 55.39% | 76.71% |
| Wiper clears central driving-glass region | 71.67% | 86.82% |
| Sweep width | ~137° | 180.31° |

The test covers 168 poses of all four cars, two cabin seats and three aspect ratios, 720 phase checks, 6,835 grid droplets with zero missed expected contacts, and 100 unaffected side-glass beads. Percentage is a spatial sweep-coverage measurement on the actual glass aperture, not an estimate of the continuously dry area in fresh rain. A narrow bottom band and the extreme upper corners correctly remain outside the blade's path. Native EGL additionally rendered 32 exact captures across all four cars, both cabin seats, rain and dry weather, linking 17 programs per trace with zero GL errors. Physical phone GPU performance is not measured.

[Native EGL contact sheet: before vs after rest and rainy sweep](v45-qa/wiper-comparison.jpg). These are actual program captures, not reference illustrations or generated artwork.

To reproduce a three-position native trace from the released renderer:

```sh
RALLY_GPU_PROFILE=hardware RALLY_HDR_PROFILE=1 RALLY_WIDTH=960 RALLY_HEIGHT=434 RALLY_CAR=works RALLY_SEAT=driver RALLY_WIPER_TRACE='[["park",0,"driver"],["center",0.45,"driver"],["far",0.89,"driver"]]' node tools/trace_stage.cjs 525 /tmp/wiper dist/rally.js sweet-lamb
python tools/replay_stage.py /tmp/wiper normal
```

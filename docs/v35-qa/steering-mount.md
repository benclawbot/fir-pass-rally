# V35 — physically attached steering assembly

![Audi, Vargåsen, 2041 × 1332 native game frame](a3-steering-mounted-2041x1332.jpg)

## Cause and fix

The dashboard and wheel were not intentionally different physical assemblies. V34 fitted the animated wheel, spokes, rotating hub, paddles, arms, gloves, and driver as one rigid transform. The original gold quick-release receiver and forward column were **fixed static geometry**, so the receiver remained on the Works steering axis while the three car-specific wheels moved. The original source mesh has contiguous, independently owned static ranges: 668 steering-column triangles, 1,936 quick-release/receiver triangles, and 4,146 instrument-pod triangles. The V35 startup checks source counts, exact physical bounds, material classes and independent vertices before applying the adaptation.

The stationary receiver now uses precisely the same seating transform as the steering wheel, but does not rotate with it. It remains concentric with the rotating hub throughout steering motion; the far end of the column returns smoothly to the original hidden dash/firewall anchor. The original 13 mm axial engagement between receiver and hub is preserved. Both original grip surfaces, skin weights, steering animation and paddle controls are unchanged.

The entire digital display, including its fasteners, LEDs, case and the Hyundai source instrument binnacle, is fixed just to the right of the wheel on a short physically supported dash mount. This makes gear, speed, and RPM visible at both lock limits while preserving the road view; the original Works display stays in its original position. The small mount uses 96 vertices, 48 triangles, existing textured cockpit materials and the same draw group, with no new downloads.

## Which interiors are genuine

Following the user's direction, **clean geometry that exists in the provided models is retained; else the high-quality original cockpit remains with its distinct wheel marker**. No new supposed exact vehicle-specific cockpit was fabricated. Hyundai retains verified source bucket/cage/binnacle/spoke components fitted to the original rig; Audi retains its verified source dash and door-panel geometry fitted to the original. Toyota's available model has clean source door trim but lacks a complete usable cockpit. It therefore retains the original detailed cabin/driver assembly and red marker, alongside its existing fitted clean trim. All original exterior models, textures, and source licence credits remain unchanged. See the source cutaway and exact component accounting in [V34 source audit](../v34-qa/cockpits.md); these are fitted source parts, not full manufacturer interior scans.

![All four actual production cockpit views](four-cockpits-native.jpg)

## Physical and visual QA

| Car | V34 offset between stationary and wheel axes | V35 residual geometric fitting error | Minimum axial coupling overlap |
|---|---:|---:|---:|
| Works Sedan | 0 mm | 0 mm | 13.001 mm |
| Hyundai i20 WRC | 26.350 mm | <0.000066 mm | 13.001 mm |
| Toyota GR Yaris Rally1 | 17.395 mm | <0.000061 mm | 13.001 mm |
| Audi A3 Pegasus 3 | 26.913 mm | <0.000061 mm | 13.001 mm |

The production-matrix regression tests 162 actual poses per car (81 combinations of steering angle and both paddle states, each in driver and behind-driver view), 648 total. The rotating axis and receiver axis match at every sampled pose, the rear shaft anchor is unchanged, and the instrument support intersects the actual housing. The original 606 car-specific rig/seat pose checks, four garage transitions, legacy pack checks and corrupt-addendum fallback remain passing.

![Both steering locks with paddles, actual native touch-profile driver frames](full-lock-paddles-native.jpg)

![Behind driver at full lock and paddle, actual native touch-profile frames](behind-driver-native.jpg)

Native draw-stream QA: four neutral cockpit views at 960 × 630, four behind-driver views at 960 × 540, eight full-left/right steering-lock + matching paddle-deflection frames at 960 × 540, and the reported Audi snowy stage at its exact 2041 × 1332 aspect, all rendering 17 GLES programs without GL errors. The contact sheets resize and label those actual captures; no scene pixels are retouched. Native Mesa software rendering does not establish physical-phone GPU FPS, frame latency or controller hardware performance.

Reproduce:

```sh
python tools/install_atomic_cockpit.py
node tools/test_cabin_mounts.cjs
node tools/test_cabin_variants.cjs
node tools/verify_cockpit_pack.cjs
OPENBLAS_NUM_THREADS=1 python tools/verify_steering.py
RALLY_CAR=a3 RALLY_SEAT=driver RALLY_WIDTH=2041 RALLY_HEIGHT=1332 RALLY_STEER=0 \
  node tools/trace_stage.cjs 20 /tmp/a3-mounted dist/rally.js vargasen
python tools/replay_stage.py /tmp/a3-mounted
RALLY_CAR=a3 RALLY_DEVICE=touch RALLY_SEAT=behind RALLY_WIDTH=960 RALLY_HEIGHT=540 \
  RALLY_STEER=1.43 RALLY_PADDLE_SIDE=1 RALLY_PADDLE_PRESS=.85 \
  node tools/trace_stage.cjs 20 /tmp/a3-lock dist/rally.js vargasen
python tools/replay_stage.py /tmp/a3-lock
```

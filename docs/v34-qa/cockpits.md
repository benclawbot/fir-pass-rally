# Car-specific cockpits — source audit and native verification

![Actual game draw stream through native Mesa GLES, driver and behind-driver views for all four cars](cockpit-fleet-native.jpg)

These are car-specific **adapted interiors**, not complete manufacturer CAD scans. The untouched Works cockpit is the original project model. The current car packs are derived from the previously supplied GLB files, but the unconverted GLBs were not present in the accessible Library or workspace during this audit. We inspected the shipped geometry itself rather than treating an exterior render as proof of a genuine interior.

## Source geometry and provenance

![Cutaway audit of actual GLB-derived packed geometry](source-mesh-cutaway.jpg)

The cutaway physically clips the actual supplied-mesh triangles to the beltline and cabin volume, samples their existing livery colors, and renders their remaining topology. It is an audit image, not an in-game cockpit render. The component extraction script welds coordinates within approximately 0.03 mm, groups connected triangles by material, verifies component-specific triangle counts and preserves their topology and source color. See `tools/car/cabin-variants.json` for the component IDs, source triangle counts, source/fitted bounds, and packed SHA-256 values. Geometry is adjusted to fit the high-detail original game rig; no claim is made that these are exact measurements of the actual competition cars.

| Car | Verified contents from supplied packed mesh | Game treatment | What is not an exact source reproduction |
|---|---|---|---|
| Works sedan | Original project model | Untouched original high-detail cabin and animation. No addendum downloaded. | Not a Subaru or other licensed production scan. |
| 2013 Hyundai i20 WRC | Two low-poly bucket seats (158 triangles each), steering wheel/spokes, steering column, discrete side/cross cage pieces and instrument binnacle (31 triangles). | Source seat shells, cage members, instrument binnacle, and the source wheel's central spoke subset are fitted to the original high-resolution driver/wheel rig and photographed material channels. Blue wheel index, discrete vents, switch bank and live WRC-style readout. | Original wheel grip, paddles, driver, windshield shell, detailed dash substrate, controls and some trim are project-built adaptations. |
| Toyota GR Yaris Rally1 | Actual inner door/frame trim (1,225 triangles per side); no usable source dashboard, seats, steering wheel or cage. | Exact source door trim geometry is fitted to the original cabin; an original competition-inspired control/vent layout, exposed frame elements, red wheel index, button array and live Rally1-style readout complete it. The high-resolution original dash and glove textures remain. | Not a genuine GR Rally1 interior scan. To reproduce it exactly, supply an interior-bearing GLB/CAD or suitably licensed reference model. |
| Audi A3 Pegasus 3 rally concept | Actual dashboard profile (2,397 triangles), left and right inner door panels (5,310 triangles each), other hub/interior pieces. | Exact connected dash and door geometry is fitted to the existing detailed substrate, with tactile flock/fibre materials, satin trim, circular air vents, switch bank, white index marker and live A3-style readout. | Original project-built driver/rig, roll cage, steering grip, windshield and control hardware; a complete exact factory or concept interior was not contained in the source. |

Actual mesh credits and licences remain those in `dist/assets/car-credits.txt`: Hyundai by amogusstrikesback2 (CC BY 4.0); Toyota by vecarz (CC BY 4.0); Audi by Ddiaz Design (CC BY-NC-SA 4.0); Works is project-original. The fitted source components and screenshots incorporating them retain those same applicable licence terms. No third-party reference photography was embedded. Toyota reference for the design direction: [Toyota Gazoo Racing's 2022 Rally1 technical overview](https://toyotagazooracing.com/wrc/cars/2022/) and [2019 Yaris WRC engineering/cockpit overview](https://toyotagazooracing.com/wrc/special/2019/yaris_wrc/) (the latter is an earlier WRC car, not a claim of exact Rally1 details). Hyundai reference: [Hyundai Motorsport WRC history](https://motorsport.hyundai.com/manufacturer-programmes/wrc).

## Rendering and loading

- The validated original FIRCOCK6 mesh, photo textures, and animated wipers/gloves/helmet/visor reflection machinery remain unchanged. New source/authoring materials reuse the existing high-resolution fibre, flock, grit and reflection samplers. No new texture download or separate render pass. The driver and behind-driver views draw one combined immutable GPU buffer, and the existing cabin reflection captures include the new static geometry.
- One small content-addressed `FIRCAV34` addendum per selected car, SHA-256 verified when WebCrypto is available. Independent indices cannot offset the old wheel or hand groups. The variant is loaded in parallel with selected route and exterior; if missing/corrupt/incompatible, the original fully validated cockpit is shown and controls still work. The old offline BUNDLE path continues to use original cockpit only; the normal PWA cache can reuse previously visited variant assets. Choose the car in the existing Garage; confirming navigation selects its matching cabin on reload. Every transition was tested (Works→i20→GR→A3→Works), preserving the selected stage and opening chase view as before. No change to the four exterior models or selection. The missing/corrupt variant fallback is logged in the browser console; it does not add an extra launch dialog.
- The adaptation applies one rigid seating matrix to the original driver, wheel, both hands, arms and paddles together. Bone lengths and wheel-attachment geometry are not changed. The original skin weights and both paddle hit targets are retained. The original windscreen frame, glass-wiper positioning, hood suppression, stage cameras and exterior model remain unchanged.
- Three model-specific dynamic telemetry displays show real current gear, speed in km/h and engine RPM, with an RPM strip. The Works dashboard retains its original display.

| Variant | Additional vertices | Additional triangles | Compressed bytes |
|---|---:|---:|---:|
| i20 | 8,198 | 5,473 | 101,212 |
| GR | 10,982 | 8,782 | 171,890 |
| A3 | 17,798 | 18,559 | 385,217 |

## Verification

```sh
python tools/install_atomic_cockpit.py
node tools/test_cabin_variants.cjs
node tools/verify_cockpit_pack.cjs
OPENBLAS_NUM_THREADS=1 python tools/verify_steering.py
node tools/test_garage_entry.cjs
node tools/verify_stage_loader.cjs
node tools/test_stage_entry.cjs --replay-quick
```

The real hashed entry loaded all four cars and verified exactly one selected addendum (none for Works); a deliberately corrupted addendum booted the original cabin and retained usable controls. The exact original index ranges remain intact for every animated group, including the four hand/arm groups. 101 steering/paddle samples in each of two seats per car compare every production part matrix to its original pose under the prescribed rigid seating transform; maximum matrix error 4.44e-16. Existing 127-pose IK/mesh stretch test passed. Native mesh tests across the original 127 poses measured added wheel-spoke/control mesh vertices at least 3.95 mm (i20), 37.32 mm (GR), and 34.90 mm (A3) from deformed glove vertices; no sampled pose has added wheel vertices within 2 mm of the gloves (a vertex-clearance screen, not a continuous surface-contact proof). The original hands still grip the unchanged original rim.

![Native touch-profile driver view, left and right full steering lock for all three variants](cockpit-full-lock-native.jpg)

Six additional actual native GLES 960×540 touch-profile frames at ±1.43 rad steering lock (both extremes for the three variants) linked all 17 programs without GL errors. The glove remains attached to the grip in the visible frame; the other glove naturally moves below the camera at extreme steering lock.

All eight production cockpit captures (two seats × four cars) at the same Fir Pass course station linked 17 GLES programs and completed without GL errors. Actual dashboard Canvas draw calls are replayed using equivalent native text/rect rasterization for these QA captures. The montage only resizes and labels the original captures, no altered scene pixels. Eight stage loaders and two complete entry/replay flows passed. A real local Chromium attempt could not start because the environment's Chromium wrapper has no executable installed; a physical phone/GPU FPS or on-device appearance measurement is not claimed.

To reproduce native images, run:

```sh
for car in works i20 gr a3; do
  for seat in driver behind; do
    RALLY_CAR=$car RALLY_WIDTH=1280 RALLY_HEIGHT=720 RALLY_SEAT=$seat \
      node tools/trace_stage.cjs 20 /tmp/cabin-$car-$seat dist/rally.js fir-pass
    python tools/replay_stage.py /tmp/cabin-$car-$seat
  done
done
```

The model pack audit can be rerun with `blender -b --factory-startup --python tools/car/audit_cabins_blender.py`. Build deterministic addenda with `python tools/car/build_cabin_variants.py`.

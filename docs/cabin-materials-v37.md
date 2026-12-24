# V37 — Tactile cockpit finishing

![Matched native render of the passenger-side carbon trim and controls](v37-qa/passenger-trim-comparison.jpg)

The reported GR Yaris screenshot showed large untextured dark panel faces. This release uses cabin-local metres to shade the same physical trim: an analytically filtered 2×2 carbon twill at approximately 3.7 mm tow scale, satin resin with directional detail, separate granular matte/powder-coat and trim finishes, and brushed metal hardware. Sparse short hairline scratches, longer contact marks and small rubbed areas are surface-locked with anti-aliased footprints and restrained contrast, not overlaid screen noise. Existing authorized fibre and grit texture maps are reused; no new geometry, textures or audio assets.

The original dash flock, gloves, helmet finish, windshield, controls/legends and wheel animations remain intact. Clean actual sourced parts are retained, and the incomplete model remains the detailed original adapted cabin. No claim of an exact manufacturer cockpit.

## Verification

- All changes to the JS runtime are restricted to the interior material fragment shader. No changes to camera, physics, suspension, steering, audio, replay, or external illumination.
- Same matched GR frame at 2041 × 1332, identical camera and geometry, unchanged exterior/cabin reflection capture bytes. Comparison crops actual native engine images without retouching.
- All four car cockpits compiled and rendered successfully in wet forest, snow and dry gravel, including a 480 × 852 portrait view. All five traces linked 17 shader programs and returned zero GL errors.
- The shader uses the same texture sampler set; no additional textures/draws. Physical mobile framerate remains unverified.

![Native game renders of four car cockpits](v37-qa/fleet-native.jpg)

```sh
node tools/test_cabin_material_v37.cjs
RALLY_CAR=gr RALLY_SEAT=driver RALLY_WIDTH=2041 RALLY_HEIGHT=1332 RALLY_INTERIOR_SETTINGS='{"driver":{"yaw":0.31,"pitch":-0.14,"distance":0.85,"offset":0.072}}' node tools/trace_stage.cjs 20 /tmp/cabin dist/rally.js fir-pass
python tools/replay_stage.py /tmp/cabin normal
```

# V78 · Weather in motion

This release replaces the patterned white dots on the car and the fixed screen-space precipitation angle. The goal is natural water transport and directional weather without regressing the approved car models, wiper, damage physics or frame pacing.

- **Body**: a surface-local thin-water height field projects the flow onto the actual body. Gravity, signed chassis velocities, inertia and orientation affect it; small beads coexist with tapering rivulets. The existing environment reflection feeds a bounded water dielectric lobe rather than adding white paint dots. No new material texture, geometry upload or draw pass. See [body evidence](body.md).
- **Windscreen**: the existing pane simulation carries signed speed, side speed, yaw, roll and steer. At rest and in reverse, water drains downward; at speed, airflow pulls runs upward/outward; turning produces lateral deflection. The atlas retains one draw, with fewer and longer water instances. The physical wiper, rear visibility, crack uniforms and dry behavior are preserved. Existing snow melt-water proxy is retained; airborne dust does not pretend to be water on the pane.
- **Airborne rain and snow**: camera-relative projected world trajectories, true depth occlusion, rain streaks, soft slow snowflakes, and sparse storm dust. One bounded instanced pass only while active, and no per-frame particle vertex uploads. Existing world weather and WRC stage conditions unchanged. See [air evidence](air.md).
- **Wheel projections**: separate broad and fine layers retained, with world-space transport toward the ambient wind and traction-sensitive emission.
- **Inherited regression**: the damage shader's metalness expression had prevented wet-stage and Open World damage variants from compiling. The optical injection now anchors to the declaration, preserving the actual wet damage and severe sidecar geometry rather than silently falling back.

## Reproducible work and native comparisons

```sh
bash tools/weather-v78/install-all.sh dist/rally-571cf4e9646fdaf6.js /tmp/rally-v78.js
node tools/weather-v78/cabin/test-runoff.cjs /tmp/rally-v78.js
node tools/weather-v78/cabin/test-wiper-preservation.cjs /tmp/rally-v78.js
node tools/weather-v78/air/test-transport.cjs /tmp/rally-v78.js
node tools/test_tyre_spray.cjs /tmp/rally-v78.js
node tools/test_spray_v34.cjs /tmp/rally-v78.js dist/rally-571cf4e9646fdaf6.js
node tools/full-damage/qa/full-physics.cjs /tmp/rally-v78.js dist dist/rally-44e7ef341fac09d4.js
```

Exact final runtime SHA-256: `b5e47b990411097a56538c724dac4d23acd047ffe74fbeeabcea41f0dd3ba35e`.

The integration passed 48 matched collision/handling cases and the existing deep versus film water, mirrored slip, material optics, deterministic reset, jump/landing and broad+fine tyre-spray gates. The exact physical wiper sweeping 180.31° retained 76.7081% stationary glass coverage (5,243 / 6,835 test drops), with 100 side sentinels untouched. Native comparisons below are in-engine GLES captures, not reference artworks. Individual component results are recorded with their own source hash and may use isolated controlled scenes. Actual physical PC/GPU FPS not established by native software testing.

![Matched bonnet rain flow](body-water-proof.jpg)
![Matched windscreen rain flow](windscreen-runoff-comparison.jpg)

## Independent combined runtime verification

The final combined runtime was exercised through actual stage and Open World game frame functions and native GLES command playback. Across 228 matched sampled frames, physical and camera state were identical to the previous release. Dry roof and driver captures were pixel-identical. Six WRC weather scenarios and a genuinely sampled Open World rain location passed without GL errors.

Real severe Sweet Lamb and Open World guardrail crashes now activate the severe geometry path in rain, while preserving their different DNF/recovery rules. The prior dark patch in the Sweden sample is an existing tree shadow, not black snow spray. No new dark plume was found.

[Matched weather captures](rain-compare.jpg) · [Water detail crops](water-details.jpg) · [Snow and dust](surfaces-compare.jpg) · [Snow shadow comparison](snow-compare.jpg).

Wet frame benchmark, native Mesa software GLES, 960×540 ABBA 240 measured frames per runtime:

| | V77 | V78 |
|---|---:|---:|
| Median frame time | 81.24 ms | 86.34 ms |
| P95 | 135.62 ms | 159.75 ms |
| P99 | 169.39 ms | 199.50 ms |
| Median draw calls | 283 | 284 |
| Median triangle delta | | +706 |
 
Median increased 6.3% in this software-only test; individual matched blocks varied substantially. The one weather draw adds 0.255% triangles; median dynamic upload delta 136 bytes. This is **not** physical PC GPU/browser FPS and does not certify performance parity or 60 FPS. Wet rendering on a real PC remains a verification gate. The current release retains adjustable graphics settings.

A separate dry moving ABBA test (120 measured frames/version at 1000×360) had P50/P95/P99 of 48.33/77.20/93.65 ms (V77) and 45.44/68.01/76.33 ms (V78). Both submit exactly 192 median draws, 235,252 triangles, and 168,456 uploaded bytes, with large block-to-block timing spread. No credible dry-path slowdown established. All eight timed native blocks completed with zero GL errors.

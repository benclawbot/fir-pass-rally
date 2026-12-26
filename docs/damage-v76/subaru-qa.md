# Damage prototype Subaru — native matched experiment

**No claim of physical PC GPU performance.** The cloud has no /dev/dri and its Chromium executable was absent. Replayed real WebGL2 renderer commands through native Mesa llvmpipe GLES 3.2 at fixed 960×540, 75% scale. The software timings include Python dispatch, validation and synchronous completion; they are not ordinary web FPS nor isolated GPU elapsed-time queries. The software measurements estimate incremental cost, with host scheduling variance. Same vehicle, track, weather, exact frame pose, camera, resolution and asset packs. No gameplay or production publication performed by this QA.

## Contact solver

An actual Panzerplatte concrete block was located from real stage collision geometry, and drove Subaru into it at 110 km/h initial perpendicular approach. One damage episode, front and total 0.665613, roof/wheels unaffected. All 31 recorded chassis/input/position/timing fields across 60 sampled ticks were **exactly equal** in V75 and Surface. Warmed samples: 9,600 real 120 Hz ticks per condition, including 160 impact ticks. The measured whole solver tick mean 0.0340 → 0.0440 ms; impact-tick mean 0.0450 → 0.0740 ms, p99 0.0709 → 0.2360, Surface max impact tick 0.4485 ms. This fixture's CPU damage overhead is small, not a proof across every vehicle/contact type.

## Fixed-path real full rendering (120 measured + 24 warm per case)

| Case | Mean ms | P50 | P95 | P99 | Native software completed frames/sec |
|---|---:|---:|---:|---:|---:|
| Original V75 |49.26|46.82|64.89|84.10|20.30|
| Integrated Off |52.79|50.28|74.23|95.79|18.94|
| Integrated Surface intact |53.76|50.76|70.18|88.81|18.60|
| Integrated Surface, actual damaged front |53.27|51.03|68.82|80.59|18.77|
| Original concrete collisions |40.09|37.12|50.30|63.47|24.94|
| Integrated Surface concrete collisions |42.49|34.92|54.94|65.09|23.53|

All six passed native GLES validation. All matched paths have exact camera and chassis values. Two fixed-view snapshots were pixel-identical when clean/off compared to original. Per-paint median draws/triangles/upload bytes in fixed-path tests were 117.5/230,338.5/154,272 in all four cases. Contact path matched 42/167,618/56,016. The collision test's measured impact subset only contains 2 frames per run, so timing there is insufficient for statistically robust tail comparison.

## Stronger same-native-context measurement

Eight blocks in OFF/ACTIVE/ACTIVE/OFF/ACTIVE/OFF/OFF/ACTIVE order, each with 24 warm and 48 measured frames. Total 192 Off and 192 Active. Damage derives from the exact same above real collision, not manually painted. Fixed frontal chassis orientation in both bands for visible damage, same camera path. Every measured frame pose matched. All 183,087 native GLES commands executed without a GL error.

| Case | Mean ms | P50 | P95 | P99 | Software completed frames/sec |
|---|---:|---:|---:|---:|---:|
| Off |53.196|51.80|70.78|84.65|18.798|
| Active |53.367|51.25|74.48|90.02|18.738|

Same context controls much of run-to-run software overhead. Average incremental software completion work measured **+0.171 ms (~0.32%)**, within this host's substantial noise; do not equate to a proven <1 ms hardware GPU budget. Both conditions 91 median draw submissions, 200,049.5 submitted triangles (including all actual recorded passes), 105,792 median buffer-upload bytes. Active uses two extra uniform calls; no additional geometry or passes. Off-vs-active p99 software showed +5.37 ms and one larger host outlier. Validate physical GPU before accepting a guaranteed 60 Hz or hardware impact threshold.

Native captures: subaru-contact-before-after.png is an actual pair, not an artist image; 19,533 output pixels differ when front body damage is active. Off and Surface clean screenshots agree bit-for-bit with the original. Visible change is at the bumper/bonnet/grille. Interior keep existing undamaged rig; no new game geometry created by QA.

## Reproduction

From recovered Sites checkout, run `python tools/damage/build_harness.py`; fixture + recorder derive from checked-out production trace. Baseline: `RALLY_WIDTH=960 RALLY_HEIGHT=540 RALLY_RENDER_SCALE=.75 DAMAGE_FRAMES=120 DAMAGE_WARM=24 RALLY_DAMAGE_BENCH=off DAMAGE_ORBIT=2.65 node tools/damage/trace_damage.cjs 980 /tmp/qa-v75 dist/rally.js panzerplatte`; change source to integrated candidate and mode to clean/active; actual collision path mode contact-off/contact. Same-context comparison: `RALLY_WIDTH=960 RALLY_HEIGHT=540 RALLY_RENDER_SCALE=.75 DAMAGE_FRAMES=48 DAMAGE_WARM=24 RALLY_DAMAGE_BENCH=active DAMAGE_ABBA=1 DAMAGE_CAR_YAW=3.14159265 DAMAGE_ORBIT=.36 node tools/damage/trace_damage.cjs 980 /tmp/qa-abba path/to/integrated.js panzerplatte`. Then `python tools/damage/replay_damage.py /tmp/qa-abba`. Reports contain per-frame values and are machine-readable.

Six-car smoke: `tools/damage/six_car_smoke.sh /absolute/path/candidate.js /absolute/evidence/dir`. This invokes actual six asset packs and collision solver; it does not alter any public game selection rules. Street cars also use the common stage renderer in this offline test harness. Test public Open World street-drive behavior separately on actual hardware.

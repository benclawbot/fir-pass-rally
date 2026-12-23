# V22: landscape and tree continuity

V21 superimposed a distant sky photograph on solid land between 71 and 101 m. Its scenery buffers, including the original Fir Pass forest, also used a hard distance / road-station window and swapped a moving tree between a single facing card and unrelated 3D meshes. The assets themselves were already loaded: downloading them sooner would not fix this.

V22 keeps the photo on the sky, renders immutable terrain pages based on their actual world-space bounds, and assigns an individual tree its permanent mesh or crossed, world-anchored atlas profile. The same tree never exchanges its silhouette based on the camera distance. Small ground cover and reflection passes have separate budgets; this change does not promise that every blade of grass is drawn to the horizon. Seven tour routes condition the old outer terrain grid once, before upload, and seat the displaced vegetation on it. Original Fir terrain, driving surfaces and simulation data remain unchanged.

![Matched V21 and V22 landscapes](landscape-before-after.jpg)
![All eight native V22 stages](landscape-eight-stages.jpg)
![An original Fir tree crossing the old distance threshold](fir-pass-tree-threshold.jpg)

## Results

- V21 versus `rally-c5ab64738457d6f6.js`: 10,650 frames, 11,982,330 repeated visible-root observations, eight courses, both chase and cockpit, three renderer capability profiles. Camera positions advance every nine course metres from start to finish.
- **Full-size tree geometry switches: 72,275 to zero.** On the original Fir Pass mobile capability profile alone: 7,954 to zero.
- **Late submissions to the interior of an already-visible view:** 98,040 to zero (including original Fir mobile: 11,044 to zero). This counts actual submitted tree IDs with trunk centres inside a deliberately conservative crop in both frames, and more than 35 m ahead. It is a geometric visibility check, not a promise that every submitted trunk is visible through an intervening tree or hill.
- All 494,172 authored quads are covered by aligned pages; every tested submitted range begins and ends on a four-vertex, six-index quad boundary. All 1,100,708 tested road/near-verge vertices preserve exact positions; all eight serialized course and collision tables are unchanged.
- Eight real 1000×360 GLES3 renders compiled/linked 17 programs each with no GL errors, covering rain, mountain dusk, snow and daylight. A same-location before/after exposed a serrated outer hillside at Monte Lerno that numeric submission checks missed; the fixed geometry and visually checked result are included above.
- The original Fir near-threshold inset uses the full game's underlying GPU pipeline with mobile hardware capability selection, replayed on Mesa's software GL. It shows the same 2 cm road-station change in each version at 832.54750 m and 832.56750 m, not a claim that all pixels should be invariant to car motion.

## Trade-off

Distant ridges and trees are now rendered instead of being replaced by the sky photograph. Course-weighted numbers should not be interpreted as measured FPS. At the original Fir stage, average per-frame **submitted main-pass tree vertices** went from 245,043 to 255,092 on the desktop policy and 97,029 to 145,102 on the mobile policy. The software fallback previously used almost nothing but single flat cards. The whole-frame native draw counts at matched viewpoints ranged from 1.168M to 1.151M submitted triangle primitives on Fir, 462k to 485k on Fafe, 453k to 621k on Monte Lerno and 356k to 475k on Sweet Lamb. Trees/terrain are not the only contributors. No physical handset battery or FPS measurement was made.

## Reproduce

From repo root, `node tools/test_landscape_continuity.cjs` checks the hashed production entry. For the exact baseline comparison:

```sh
git show d6c7ebea82c31267d72d35c49ae018192dd8b708:dist/rally.js > /tmp/rally-v21.js
node tools/test_landscape_continuity.cjs dist/rally-c5ab64738457d6f6.js /tmp/rally-v21.js
RALLY_SEAT=chase node tools/trace_stage.cjs 650 /tmp/monte-v22 dist/rally-c5ab64738457d6f6.js monte-lerno
python tools/replay_stage.py /tmp/monte-v22
RALLY_DEVICE=touch RALLY_GPU_PROFILE=hardware RALLY_SEAT=chase node tools/trace_stage.cjs 832.54750 /tmp/fir-tree dist/rally-c5ab64738457d6f6.js fir-pass
python tools/replay_stage.py /tmp/fir-tree
```

[Per-stage, per-profile measurements](landscape-measurements.json) report tree IDs, switch counters, submissions, fixed bounds and untouched road/verge geometry.

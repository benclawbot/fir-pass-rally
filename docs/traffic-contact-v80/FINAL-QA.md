# Rally World V80 independent collision release gate

**Exact source:** V79 baseline SHA256 9d8a6d5c0dc5ceebb945ec3ec04682cc5999be608c9793bfd094e4b6edc601c5; final V80 candidate 33ea156c3991f474d5c39f8f4445c26ef128f9050e1cbcf8e567ac6ef2bf3d1c. All final tests rerun after workspace reset against restored V79 Site source.

## Results
**106/106 gates passed.** 14 contact geometries × 3 damage modes, 8 actual integrated trajectories × 3 modes, 4 lane-recovery cases, 30/60/120 FPS input timing, real static colliders, WRC, and no-contact drive/traffic/weather/camera regression. Actual Open World road/traffic and scenery assets; no mocked collision response. Direct contacts deliberately use controlled initial overlaps; post-step no-overlap claims are for fully integrated player + NPC ticks, not partial direct solver substeps.

- Actual rear-end: player 105.24→75.18 km/h, NPC54.00→78.71; V79 sends player 105.24→−5.26 km/h, NPC54 unchanged. V80 player still 74.28 after150ms, 71.06 after1s and NPC77.28/74.27 respectively.
- Actual collision into parked NPC: player70.80→29.54, NPC0→34.05. Direct NPC hits stationary player0→31.6, NPC54→27.9. Actual side-moving: player71.71→70.74. Direct off-axis impulses rotate both bodies, no arbitrary speed clamp.
- Same-speed overlapping correction: both 64.8 km/h unchanged, NPC doesn't brake; separating pair likewise retains both actual velocities. No physical impact/damage event from geometry-only correction.
- Ordinary collision no reset; safe overtaking and equal-speed actual travel yield zero false contacts. All sampled integrated post-tick OBBs across 24 scenarios have zero overlap. The 346 km/h crossing was not allowed to tunnel: real collision with 96.07 m/s closure, actual Full energy-based wreck and repair exactly 3s later with identical world and traffic object identity. No forced reset in Off/Surface.
- Recovery: rear NPC returns to lane control in .208s; sideswipe in 2.108s, speed never below18m/s (not forced to stop). Both same-speed/separating correction-only NPCs resume at .208s with no lost velocity.
- All three real guardrail scenarios × 60 steps exactly equal V79; all three WRC modes × 360 steps exact. Twenty no-contact sampled actual frame fields (player, real NPC pose, camera, weather, body water acceleration) exact V79. 30/60/120 input-rate trajectory agreement within 4.6e-8 maximum relevant field delta.
- Independent pure solver stress 5,000 swept rectangles (491 intersection, 4,509 misses), zero false TOI/tunneling cases; 233 nonzero impulses, 258 zero closure, maximum linear momentum residual 3.3e-11 N·s, angular residual 9.4e-10, no energy gain or friction limit breach. Real impulse telemetry also conserves total horizontal momentum within numerical tolerance. Runtime angular velocity stabilization limits extreme spin, pure solver tested independently for conservation.

## Performance and actual rendered evidence
2,000 warmed CPU contact calls per condition; medians approx .021ms (empty or nearby/no impact) and .043ms (contact). Actual JS computation on server, **not hardware/browser FPS**; no physical-PC FPS claim. No renderer shader change; actual native EGL proof executes published traffic geometry and production frame/collision simulation, 960×540 software GLES. V79 linked25 programs/10,602 commands; V80 linked25/10,682, zero GL errors on both. Exact matching approach PNG zero differing pixels before impact. Postimpact frames show true different gameplay, not retouched simulation or fabricated visual. Rear-end-before-after.jpg compares actual paired chase frames with real simulation speeds.

## Artifacts
- comparison.json hard gate list and numerical summaries; baseline.json, final.json all raw fixtures; stress.json independent pure collision stress.
- traffic_qa.cjs, solver_stress.cjs, compare_qa.py reproducible harnesses.
- native_collision_fixture.js, trace_collision.cjs, visual-v79/visual-final-* actual production native traces and images. Large binary traces not required for source commit; retain the QA code and JSON summaries, screenshot board.

No blocker identified on exact 33ea source; physical user PC testing remains appropriate.

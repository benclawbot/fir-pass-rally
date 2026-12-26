# Rally World — V75 PC performance

This release prioritizes *frame-time consistency* over average FPS. The target remains 60 FPS at the best settings the user's PC can sustain. Hardware FPS on the user's actual PC has not been measured in this release.

## What was measured
Matched 3,000-frame Greenvale streaming replay, same real route, worker-enabled Node runtime, exact production geometry generator and mock-GL submission (no rasterization). Both snapshots finish with 322 resident tiles, zero pending, and 49,896,236 resident mesh bytes. These are CPU streaming times, not whole-game FPS.

| Metric | V74 | Worker/packed-upload candidate |
|---|---:|---:|
| P95 | 9.54 ms | 0.58 ms |
| P99 | 169.24 ms | 2.96 ms |
| Worst | 278.82 ms | 27.68 ms |
| Frames above 16.67 ms | 123 / 3000 | 3 / 3000 |
| Initial terrain preparation | 38.79 s | 21.90 s |

See [baseline](stream-v74.json), [candidate](stream-worker-candidate.json), [exact worker inputs](../../../tools/performance/test-worker-exact.cjs) and [replay](../../../tools/performance/bench-stream.cjs). The separate independent test discovered synchronous foliage work during drawing; this was then moved into the same background pipeline, including exact typed understory and verge records. The table above excludes it. On a matched 1,200-step 350 km/h-equivalent route with abrupt reversal (real CPU geometry + main foliage + contact, mock GL), combined p99 fell from 55.92 ms to 12.07 ms; frames over 16.67 ms fell from 29 to 7. Foliage p99 from 49.88 to 10.25 ms, zero mandatory synchronous builds, zero missing visible foliage or near terrain in 240 sampled checks. Cold prewarm adds 0.79 s to avoid first-frame hitch. [Before](independent/before-sprint.json) · [After](independent/after-sprint.json). Draw counts, 35,278 instances and 2,241,600 submitted bytes exactly matched across 16 representative render passes. [Parity](independent/after-draw-parity.json). This is CPU evidence, not physical GPU FPS.

- Packed geometry and facies, procedural placements, roads and props are computed in workers; staged atomic uploads preserve old resident content until replacements are complete. Obsolete worker results are discarded, and partially created GL handles are freed. The render thread uses a bounded cooperative fallback on non-Worker browsers.
- All twelve static lakes are baked from the original desktop geometry. In Chromium WebGL2, complete lake preparation improved from 4,032.2 to 208.5 ms (local HTTP, software GPU); all geometry positions and indices matched, with 17 sub-nanometric normal/attribute differences out of 6,990,720 values due to cross-V8 arithmetic. Lossless GPU buffer validation passed and no fallback triggered. Dynamic sky, water, paint reflections and weather remain dynamic. [Lake bake browser QA](../../performance/lake-browser-qa.json).
- WRC roof meshes use conservative, baked per-page original vertex extrema; 96 moving pose checks excluded only fully outside-frustum triangles. [Counts](roof-bounds-results.json). Matched actual Audi roof render: zero changed pixels at 512×288 ([proof](roof-matched-webgl.json)). Player-body draw reduction only, not whole-frame reduction. Optional WEBGL_multi_draw also reduced WRC moving roof submissions from 183 to 41 and driver submissions from 177 to 35, with the same logical draws and matched pixels. The normal submission loop remains the fallback.
- Avoid overlapping normal reflection captures with other optional stream work. The default FPS display now reports frame time, 1% low estimate, and P95. `?perf=1` also shows GPU/CPU timing where supported, P99, and streaming diagnostics.
- Desktop Auto starts at the prior output/scene budget; sustained headroom increases render/output resolution toward native, capped at 2880×1800. A single hitch does not trigger a reallocation. Full scene detail remains at the selected profile.

## Resident car switching
The Open World garage and GPS map change only the chosen vehicle, preserving the current world, route, position, clock/weather, traffic and event state. All six cars and corrupt-file recovery were exercised in actual WebGL. [Hot swap QA](hot-swap-qa.json) · [Street cockpit QA](street-cockpit-qa.json).

BMW M4 and LaFerrari now offer the shared functional rally-style cockpit with instrument, wheel, driver and four camera views. It is a gameplay fallback, not a reconstruction of the manufacturers' interiors. [BMW driver view](bmw-rally-cockpit.png) · [LaFerrari behind view](ferrari-rally-cockpit.png).

## Reuse the development skills
The independent skills in `skills/` preserve measured methods and explicit guardrails for future games. See the repository README for the index.

## Vehicle performance

The universal 200 km/h clamp was removed from both normal and skid physics. Six distinct models use calibrated torque/gearing/drag and realistic references or explicitly labeled estimates. [Reference evidence and test procedure](../../vehicle-speed-references.md).

[Independent pre-speed-change regression evidence](regression/SUMMARY.md) covers all eight stage drives, gearbox, braking, steering, jumps, controls, haptics, audio and replay. The new per-car speed tests replace the earlier universal-ceiling acceptance checks. [Integrated source unit checks](final-unit.log) · [Integrated stage entry, cockpit, traffic, lamp checks](final-stages.log). Ultra is intentionally more demanding: the separate 350-km/h equivalent native-V8 CPU-only slice had p95 19.36 ms/p99 37.82 ms and no late or missing cells; [Ultra trace](independent/ultra-sprint.json). Use desktop Auto for stability, not a guarantee that every profile runs at 60 FPS. The HUD counts actual presented frames, not RAF attempts when an unready decoration defers a frame.

## Final independent rendering and camera reversal gate

38 native Chromium WebGL2 render cases passed with zero GL, page, or console errors: 26 on the preceding identical-rendering candidate, 10 on the final presented-FPS source fingerprint, and 2 on the full PC worker branch (software GPU with renderer classification overridden for branch coverage only). All eight WRC stages, four open-world regions, supported views and weather were exercised. Matched final day/roof/rain captures were pixel identical; night differed by one channel value in just 16 of 147,456 pixels. Full PC worker branch: zero streaming fallbacks. See [26 cases](native-integrated-smoke.json), [final 10](native-final-smoke.json), [PC branch 2](native-pc-branch-final.json).

A harsher 1,200-step test abruptly reverses the actual camera heading rather than just travel direction. CPU subset P95 25.13→12.09 ms, P99 176.61→33.76 ms, steps exceeding 16.67 ms 119→30 (including cold start). No missing near terrain, missing visible foliage or held frames in the candidate. [Baseline](independent/before-turn-sprint.json) · [Candidate](independent/turn-sprint.json). The additional stress test still exhibits occasional CPU deadline misses, so neither it nor the software GPU tests certify 60 FPS on physical hardware.

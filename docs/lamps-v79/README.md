# V79 night vehicle optics — source fidelity and bounded GPU cost

**Installer:** `python install_lamps.py INPUT_JS OUTPUT_JS`. Apply to V78 bundle (input baseline SHA256 b5e47b990411097a56538c724dac4d23acd047ffe74fbeeabcea41f0dd3ba35e). Frozen standalone output SHA256 9d8a6d5c0dc5ceebb945ec3ec04682cc5999be608c9793bfd094e4b6edc601c5. No new asset packs, textures, external downloads, geometry, or shadow passes.

## Fix
Player body shader did not energize ordinary headlights; some older tags represented reverse or auxiliary lights. Exact original mesh and surface audit verifies both headlamp assemblies for all six active player models, including actual Subaru material-2 source atlas and bulb position, Hyundai/Audi/Yaris tag-18 internal optics + covers, BMW original light/light_blue (tag 10), Ferrari exact bright RGB239 material-1 emitter geometry. Uses actual spatial masks, not arbitrary emissive bumper dots. Subaru reflector grooves and central bulb, Ferrari existing reflector bounce, and source LED shapes remain recognizable. Source masks are intercepted before existing severe fracture layer, so damaged optics remain damaged and severe front zone reduces lamp output. Existing model shapes, liveries and wheel/trim unaffected.

Actual WRC night's gate equals 1, World follows weather's existing continuous lamp state (night, dusk, poor visibility). Day gate zero. Legacy rear lamp behaviour retained; i20/A3/GR running lights share original red guide mask on both actual source interior optics and transparent cover; center stop strip excluded while brake power remains independent and stronger. BMW and Ferrari NPC near/close/far all use authentic head emitter role 8 and/or actual source optics atlas alpha, with stronger night light. Ferrari's actual rear white reverse bulb role excluded from headlight boost.

Every rendered NPC has lit original lenses. Only the two closest NPCs within 65m contribute bounded dipping light to existing terrain shader (up to 52m forward, transverse/vertical cone cutoff, no shadow map). Main pass only; no new draw, geometry, buffer or texture updates. No world reload. Approximation of ground illumination, not per-NPC full shadowed light and not volumetric fog beams. Existing player actual road light retained.

## Reproduce source / native QA
From repository root: `python tools/lamps-v79/audit_lamps.py dist/assets > /tmp/source-lamp-audit.json`. Validates original asset hash prefix, material role geometry on both sides and source bounds for six player and all six current NPC LOD packs. Verified Subaru actual atlas central bulb chart crop shown in subaru-source-optics.png. Original assets remain unchanged.

From checkout:
```
RALLY_WIDTH=1000 RALLY_HEIGHT=562 RALLY_GPU_PROFILE=hardware RALLY_CAR=works RALLY_LAMP_TRACE=1 node tools/lamps-v79/trace_lamps.cjs 525 /tmp/optics-works dist/rally.js turini-entrevaux
python tools/full-damage/qa/replay_damage.py /tmp/optics-works
```
Offline recorder executes actual Sn.frame and Hs paint, production packed asset loader, authentic WRC stage; real native EGL GLES3 llvmpipe, not browser/hardware benchmark. Six-model all three night views (front/rear/rear braking) compiled 23 programs each, zero GL errors. Final player optical charts for Subaru and Ferrari (b70) rerun separately with zero GL errors; 9d8 NPC-only follow-up keeps existing day atlas radiance exact, with brightness gated by weather.x>0. Player source stays unchanged. Actual front/rear source model screenshots reviewed visually. Street cars in WRC are explicitly enabled only for native fixture; player Open World production uses same actual shader/material paths.

Night V78 Subaru vs final player path identical 1525 actual draw calls and 424688 dynamic-buffer bytes over matched 3-view sequence incl warmup; V79 adds 5 small lamp uniform writes (4622 -> 4627 GL commands). Day V78 vs first V79 identical 702 draw calls and 503088 dynamic-buffer bytes; 3 views decoded pixel identical and raw final PNG byte identical SHA256 9e9b498444e7532e8132b8568b7a473302e8d5c6537fc2870f02f06467b049e5. Subsequent final changes occur entirely inside the same lamp-on branch. Independent native World QA owns night traffic LODs/road illumination and timing.

No claim of 60 FPS on physical hardware: actual draw/state budget unchanged for player and NPC lamps; world ground adds bounded light arithmetic at night only. Software and hardware performance cannot be equated.

## Proof
- six-car-front-proof.jpg, six-car-rear-proof.jpg (actual frame crops, no generated artwork).
- subaru-before-after.jpg matched native V78/V79 front actual complete camera.
- optics-works-0000-front.jpg, optics-ferrari-0000-front.jpg: final optical refinements.
- final-i20-0001-rear.jpg vs final-i20-0002-braked-rear.jpg: original red tail lamp location and braking comparison.
- day-parity.json; source-lamp-audit.json; native and trace logs beside complete frames.

## Independent combined release gate

Exact final 9d8a6d5c tested using actual sampled Open World weather and integrity-checked BMW/Ferrari near/far/close asset packs. Fifteen matched matrix frames and sixty perf-trajectory frames preserved vehicle/traffic/LOD geometry and draw counts. The two closest actual cars at 15.3 and 34.1 m contribute correctly aligned dipped beams; the third nearby car is excluded from local ground-light selection; all cars keep their actual lamp optics and far-only road-cone uniforms reset correctly. Night power 1, dusk .140, rain .165, clear day 0. Two matched daylight screenshots were pixel-identical. Native 25 programs and 24,825 commands completed without GL errors. Actual wet Full stage wreck also retained severe geometry and linked 23 programs without GL errors.

![Matched road traffic headlights](npc-headlights-proof.jpg)

The night Open World software ABBA benchmark used 120 measured frames/version at 960×540. V78 P50/P95/P99 57.07/73.74/156.69 ms; V79 63.17/107.29/116.94 ms. Median was +10.7% in software, with substantial block variation and competing CPU work during late blocks. Both versions used median 130.5 draws, 375,875 triangles, 61,504 dynamic upload bytes; four extra uniform writes. No GL errors. This does **not** demonstrate physical-PC frame rate or zero cost. Actual hardware testing remains necessary; all lenses light, but only two nearby road illumination cones are evaluated to bound cost.

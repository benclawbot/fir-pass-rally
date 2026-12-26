# V78 exterior rain proof

Frozen source installer: install_body_water.py INPUT_JS OUTPUT_JS.
Basis V77 571cf4e9646fdaf6471529136e35843749ec14cbbdf2bde0859563667b51d7fb.
Candidate 590411b7e554a7d54c7312c2cbcbe7b29501c84358e2d3f0de6e58abc39e561d.

## Changes
- Removed V77 white additive filmBead in World optics. Removed duplicate static WRC bead height while keeping wet mud height and existing dirt/livery.
- Shared body-space 3D height field: narrow irregular channels, time-advected finite segments, sparse tiny coalescing beads, AA/resolution fading. Steer-to-velocity slip and physical suspension pitch drive effective inertia. Gravity transforms into actual chassis orientation. Rivulets project onto original curved surface, no screen-space tiles.
- Physical bounded dielectric water layer (IOR 1.333, F0 .0204) reuses already-sampled local scene probe; existing clearcoat BRDF, mud, and damage continue. No white additive dots, no new samplers/mesh/texture updates/draw passes. One float4 uniform per exterior bind; dry shader branch inactive.
- Existing V77 wet shader silent fallback fixed: damage fragments rewrote metalness RHS before World optics applied. Unique declaration prefix fixes both mild and severe shaders; previously native baseline logged damage/wreck preview disabled. Native candidate compiled four additional programs and prewarmed them.
- No literal volume simulation; local procedural shallow film approximation. Physical hardware GPU performance not measured.

## Actual production entry point proof
Reproduce in checkout:
```
RALLY_WIDTH=1000 RALLY_HEIGHT=562 RALLY_GPU_PROFILE=hardware RALLY_BODY_WATER_TRACE=1 WATER_VIEWS=roof,chase node tools/weather-v78/body/trace_body_water.cjs 525 /tmp/water-v78 dist/rally.js sweet-lamb
python tools/full-damage/qa/replay_damage.py /tmp/water-v78
```
Tracer calls original game.frame() plus Hs renderer + actual sidecar loader against authentic stage assets. Native EGL/llvmpipe camera snapshots. No UI/browser emulation or physical FPS claim. Baseline linked 18 programs/4491 commands; final linked 22/6324 no GL errors, difference includes corrected prewarm of wet damage programs. Camera snapshots inspected in both actual roof and chase. Command count is not elapsed GPU workload estimate. Wind input verified against rendered uniform, identical in both camera views:
- 0 m/s: (-.010,.085,-.996), downward gravity; flow speed .053.
- 32 m/s (~115 km/h): (-.005,-.886,-.463), rearward relative airflow; .170.
- 6 m/s strong braking: (-.008,.594,-.805), forwards inertia; .075.
- 19 m/s +5m/s lateral, yaw .27: (-.402,-.495,-.770), diagonal; .117.
All finite normalized values/rates. Existing weather wetness gates full effect and persists during rain stop via the environment's own wetness state. Dry stage exact pixel check delegated to independent integrated QA to avoid simultaneous software-GPU workload.

Images: body-water-proof.jpg is a labelled magnified crop contact sheet from actual raw stage frame captures. Individual complete source images remain alongside, including baseline-0000-parked-roof.jpg and water-v78-approved-candidate-0000-parked-roof.jpg. No generated visuals.

# Rally World — Vehicle damage system V2

**Status:** proposed implementation specification, adapted to the actual V75 codebase. No gameplay changes authorized or made by this review.

## Purpose and non-negotiable requirements

Add convincing collision damage to both WRC Stages and Open World while preserving the existing six vehicle silhouettes, liveries, handling, camera controls, suspension, sound, scenery and frame pacing.

- **Off** (optional accessibility/benchmark mode): existing collision physics and contact effects, no persistent damage.
- **Surface:** persistent cosmetic damage only. The underlying physics, power, tyres, controls and event scoring must be identical to the undamaged game for the same inputs. Cosmetic detached parts have no mass or collision response.
- **Full:** the same damage state drives gradual, controllable mechanical degradation, failures and wrecking. Preserve the existing collision response and collider geometry except for explicitly controlled full-mode tyre and wheel failures. Do not simulate soft bodies.
- Choose mode from Options; default to Surface for existing players. Lock the mode per timed event. Carry it in saved event/replay metadata; keep Full-mode records separate from existing undamaged/Surface records.
- PC first. Target stable 60 FPS when hardware allows. Damage budget: added main-thread **and GPU work** individually below 1 ms/frame average, below 4 ms on impact frames in a controlled matched benchmark. No regression to already approved undamaged visuals or frame pacing. Do not claim target-PC FPS from SwiftShader or a CPU-only test.
- Work in the current JavaScript/WebGL2 engine and Blender Python. No Unity, new whole-game physics engine, or source asset replacements. Do not overwrite original supplied assets.

## 1. V75 integration audit and constraints

The current game is a WebGL2/Web Audio static browser game. `Sn.tick` implements its shared 120 Hz chassis solver; normal and skid paths already use per-car drivetrains. Stage collision resolution uses swept chassis footprints and roadside geometry; Open World uses `RallyWorld.contact` with primitive footprint contacts, cached static objects and nearby traffic from `RallyWorldTraffic.active(world).contacts`. The latter currently supplies traffic speed/heading but calculates its impact response from player velocity alone; it also does not expose stable traffic IDs in the contact list. **Do not mistake the existing hit counter or crash intensity for contact energy.**

Existing assets are custom packed indexed binaries (e.g. `FIRCAR01`, `FIRCAV34`, gzip, material and wheel-role data), not a runtime glTF morph-target system. The high-detail BMW player mesh has over 330,000 triangles. Blender keys must be exported into the actual renderer, not merely saved in a .blend. Relevant starting points: `tools/car/import_subaru_22b.py`, `tools/car/bake.py`, `tools/car/build_cabin_variants.py`, `tools/car/test_speed_envelopes.cjs`, `tools/test_side_barriers.cjs`, `tools/test_roadside_v38.cjs`, `tools/test_traffic_turns_v74.cjs`, `docs/world/pc-performance/README.md`. Inspect the active source, not just archived implementations.

`RallyRunTape` already captures timestamped state in typed chunks; extend it with deterministic sparse damage events and checkpoints. Current Open World car swapping stages new GPU resources without reloading the world. Respect that transaction boundary. Current driver/behind views use imported or existing competition-cockpit assets; BMW M4 and LaFerrari use the shared rally cockpit fallback, not their authentic OEM dashboard. Retain this approved fallback; request approval before creating genuinely new interior models. Some source meshes may be merged or lack trustworthy detachable panels. Record availability by car, and degrade gracefully rather than inventing/replacing a car body.

Audit all six cars (Subaru 22B, Audi Pegasus A3 concept, GR Yaris Rally1, i20 WRC, BMW F82, restyled LaFerrari) and the two NPC types. Confirm current contact paths, coordinate spaces, wheel pivots, accessible car source assets, paint UVs, groups, transparent glass and lamp roles, culling bounds, mirror/roof views and pack sizes. Record actual per-car mass and source/estimate status. The fictional concept cars use clearly identified proxy/tuning values.

## 2. Damage state and physics contact API

Maintain one authoritative DamageState per vehicle instance with nine scalar physical zones: front, rear, left, right, roof and four wheels, plus separate overall structural damage and glass severity. Add optional derived component health for engine, steering, transmission, suspension and tyres; do not independently accumulate the same impact in these derived fields.

State includes immutable car profile, damage zones, total, crack/scratch event seed, detached bitmask, event sequence ID, failure status, and deterministic event time. Keep storage compact and pooled. NPCs get lightweight sparse state only when relevant. State identity is vehicle instance, not model type. Zero state must preserve original outputs, including normals, shadows, pose, speed and draw calls.

Instrument real contacts **before** the current collision solver alters position or velocity. Emit:

- body A/B stable IDs, material/contact type, simulation tick, world point and consistently oriented normal (outward from B toward A);
- pre-resolution linear velocities and angular velocity contribution at the contact point where available; car-local point and normal; contact zone, normal relative closing speed and impulse if available;
- static/moving/kinematic classification and whether contact physically transfers energy; wheel touchdown vertical relative speed from the actual airborne-to-supported transition.

Use metres, seconds, kilograms, m/s internally. Compute contact-point velocity as linear velocity + angular velocity cross lever arm. With n pointing out of B, closing speed v_n = max(0, -dot(v_A - v_B, n)). Relative velocity is essential: rear-ending a car moving nearly the same speed must cause far less damage than hitting a wall at the same speed.

**Car-to-car limitation:** current Open World traffic is route-following/kinematic and does not have the same rigid-body chassis solver. Phase 1 must expose stable IDs, heading-derived velocity and state ownership, and distinguish a damage estimate from actual impulse physics. For symmetric damage, both bodies receive the same event with mirrored normals and zone mapping. If traffic is to react mechanically, implement a bounded impact-response extension with deterministic brake/stagger/recovery for NPCs, not a new physics engine or fake claims about dynamic mass response. Preserve traffic routing after a non-wreck impact. No double application when both sides report the same contact.

## 3. Damage energy and accumulation

Use the original energy model as game tuning, not a crash-safety engineering model. Convert threshold speeds from km/h to m/s before squaring.

Static solid:
- effective mass mu = mass A
- receiving energy E_A = 0.5 * mu * v_n²

Two vehicles:
- mu = m_A*m_B/(m_A+m_B)
- E_pair = 0.5 * mu * v_n²
- each receives E_pair/2 (the explicit symmetric convention from original spec; no energy counted twice).

For each receiver:
- E_min = 0.5*m*v_min²
- E_wreck = 0.5*m*v_wreck²
- d = clamp(clamp((contactFactor*E_receiver - E_min)/(E_wreck-E_min),0,1)/toughness,0,1)
- Validate config: positive mass and toughness, v_wreck > v_min >=0.

Original starting class values:
| Class | Mass kg | v_min km/h | v_wreck km/h | Toughness |
|---|---:|---:|---:|---:|
| Hatch/rally | 1100 | 20 | 140 | 0.9 |
| Sports | 1350 | 20 | 150 | 1.0 |
| SUV/truck | 2200 | 25 | 160 | 1.3 |

These are defaults, not actual V75 car weights. Populate exact six car profiles using documented references where available; label estimates. Note that toughness >1 under the original formula prevents one impact from reaching d=1 even above v_wreck. Decide whether v_wreck means a guaranteed one-hit wreck: recommended use a separate hard-wreck threshold in Full, or rename it to saturation reference and test that explicitly. Keep the original formula for ordinary damage. Calibrate with actual stage driving before adjusting numbers.

- Static walls, rocks, trunks, solid buildings: factor 1. Flexible roadside guide posts/signs: much lower, using existing type-specific yielding response, maximum 0.1 for breakables. Distinguish solid walls and fences from truly yielding props; do not mark all fences breakable.
- Pool a bounded per-body-pair contact episode map. Coalesce same continuous contact/scrape, and merge contacts within 0.2 seconds using maximum severity. Apply only the **increment** over already committed peak severity; do not add the peak again. Reset only on observed separation and a valid re-contact (use separation hysteresis, not elapsed time alone). Damage can increase on a later much stronger impact in the same episode. Two distinct obstacles can produce two events in the same tick.
- Map by contact point in car coordinates and contact direction; use deterministic tie-breaking at corners. If distributing across adjacent zones, weights sum to 1, and overall d is applied once; never multiply total by number of hit zones. Contact height and wheel bounds determine wheel-specific hits. No roof damage merely from landing hard or camera orientation: only genuine roof contact. If the current chassis cannot make roof contacts, explicitly mark roof damage unsupported for now.
- Landings: only once per airborne → supported transition. v = normal relative touchdown speed (m/s); each actual loaded wheel receives a share of d = min(1, clamp((v-8)/10,0,1)/toughness). Overall increment is d once, not four times. Exclude ordinary bumps, small jumps and repeated suspension oscillations.
- Overall structural damage may reach 1 through cumulative collisions; surface mode never wrecks mechanically. Use seeded, simulation-tick-based outcomes independent of render cadence.
- Debug overlay: contact IDs/type, local zone, angle, relative closing velocity, energy, applied delta, episode ID, pre/post health, and current frame timing. Toggle off by default.

## 4. Blender preparation and runtime deformation

Prepare **one car only: Subaru 22B** first. Reuse its original geometry, scale, material slots and UVs; create separate mesh-group metadata for front/rear bumpers, hood/hatch, doors, glass, lamp lenses, wheel roles and collider where those physically exist. Source files remain untouched. Use Blender Python scripts to regenerate and validate packs, including vertex/index counts and original vertex hash. The undamaged mesh must match the published original shape exactly.

Do not require full morph deltas for every high-poly car and every zone. Strongly preferred implementation:
1. Export **coarse deformation cage / sparse vertex weights or compact quantized damage delta fields** under a versioned, checksummed sidecar to the existing packed format. Store immutable original positions, robust normals, material masks, per-wheel transform data and panel subset indices.
2. Zone damage weights drive smooth, believable bent panel variants, with local Gaussian/compact falloff dent stamps only for the most important close-range contacts. Use at most four local stamps per vehicle and deterministic merging into zones thereafter. Restrict to nearby body panels, not windows, tyres, grille openings or cockpit safety cage; weld duplicated seam vertices or share deformation weights to avoid cracks. Bound accumulated displacement by 0.25 m **and** per-car clearance; prevent mesh inversion, exposed holes, tyre intersections and near-camera obstruction.
3. Recompute affected normals from local adjacency in a worker or use the compatible deformation gradient in shader. Avoid rebuilding every triangle, uploading the full body on each contact, CPU readback, or per-frame vertex-array allocation. Prefer a vertex-shader sparse cage/zone deformation for the player and close vehicles, or a dirty-range mesh upload only on impact. Preallocate buffers and use capped upload budgets; staged update with atomic commit. Shared meshes are immutable, per-instance state controls deformation.
4. Far NPCs use a compact zone variant, no local dent computation. Budget by visibility and distance with hysteresis. Apply identical deformation to the relevant shadow, reflection, depth and primary passes; adjust visibility bounds conservatively including dents and detached components, and retain existing roof culling guarantees.
5. Surface-specific scratches, paint scuffs, exposed metal and mud interaction via small deterministic contact decals/material masks. Avoid giant fake white shards, floating decals or changing livery. Lamp cracks, broken lenses and glass at 0.4/0.5 respectively; matched emissive lamp suppression in broken state (Surface only changes cosmetic appearance, retains required night-driving light usability). A limited panel wobble begins at 0.6, optional panel detachment at 0.85 subject to genuine part isolation and clearance. Wheels may visibly deform or wobble in Surface mode, but must remain supporting/driven wheels.
6. Full-mode wheel loss at zone=1 is only enabled after stable three-wheel failure has been demonstrated; otherwise use a clearly signalled immobilized wheel/rim failure with reduced force, not a phantom supporting wheel. Detached panels/parts have cosmetic trajectories and a pooled lifetime. No debris collision in Surface, and Full-mode debris collisions are optional only after stable CPU/broad-phase/collision tests (20 total debris max, 10 s lifetime; near-player only). Put sparks, scrape sounds, smoke, tyre puncture sounds and debris under existing pooled effects, haptics and audio budget. Reuse and document existing original or licensed effects. Do not fetch copyrighted music.

An impact should feel immediate without a frame stall; show scuff/sparks immediately, then publish the prepared deformation normally within the next few frames. Do not stall racing to rebuild a mesh.

## 5. Full-mode handling effects

Interpolate continuously **from the threshold to 1**; use bounded multipliers on current forces, not new velocity clamps. Unmodified values below threshold.

| Zone | threshold | effect at severity 1 |
|---|---:|---|
| Front | .30 | engine available torque ×0.50; smoke begins .70, warning gauge increases |
| Rear | .30 | rear grip ×0.70 (preserve existing friction ellipse) |
| Side | .30 | steering response ×0.80, bounded yaw disturbance only from actual force |
| Wheel | .40 | directional pull up to 5° road-wheel equivalent; .70 puncture: gradual grip reduction/rolling resistance and controllability; 1 failures as above |
| Roof | .50 | cracked glass if genuine roof contact; cage and camera intact |
| Total | 1 | Full mode wreck, torque cut, finish marked DNF; no PB |

Per-wheel pull must depend on actual failed side and axle and road load. Combine multiple penalties conservatively with a minimum controllability floor, avoid exponential multiplication, NaN, stalling reverse or permanently locked steering. Steering wheel visual follows actual steering/pull without overriding user input. Braking, handbrake, traction, high-rev gearshift, suspension and surface differences remain unchanged when healthy. Full-mode smoke and warning lights respond to actual damage state, not random frame triggers. Wreck recovery in Open World: after three seconds, safe nearest driveable road pose, non-overlapping with NPCs, repaired; no whole-world reload, preserve weather, clock, traffic and waypoint. During timed event wreck gives DNF and retry/exit/replay; no silent reset. Cosmetic mode never changes physical result.

## 6. Camera, replay, lifecycle and UI

- Chase, roof, driver and behind-driver share identical state and exterior hood. Source cockpit cage, steering wheel/hand rig and camera bounds remain unchanged. Use common world/local transforms for damage through the windshield; no duplicate hood or mismatching deformed profile.
- Glass cracks grow from the impact side, preserve clear road region in every approved seat/camera position. Mirrors show damage only if those mirrors are actually implemented; do not reintroduce the removed interior mirror. Optional shake slider that defaults to user's existing feedback and can be disabled. Surface visuals must also maintain safe gameplay visibility.
- All mirrors actually present should crack/detach at appropriate thresholds with bounded visual treatment; Full mode lamp failures affect beam intensity, and warn driver; Surface mode keeps headlights functional.
- Record sparse, timestamped damage episodes, periodic compact checkpoints and seeded transient event descriptors on the existing WRC replay tape. On replay seek, reconstruct exact damage state without accumulating new impacts; backward scrubbing restores intact parts, same seed generates scuffs/debris. Do not mutate the live instance or event score. Add equivalent event metadata for future Open World replay if implemented; do not assume it already exists.
- Garage in live Open World: switching car resets damage for newly selected vehicle only if explicitly configured as a repair / new car; recommend maintain a compact per-car state for the current session on swap-back (offer Repair button in garage). Keep world, position, weather, traffic and event state. On failed model swap, retain old vehicle damage and identity atomically. Timed event restart always repaired, new car selection cannot bypass locked mode. Mode toggle outside events should not create a Full-mode leaderboard entry based on a partial Surface run.
- Optional simple damage graphic/display, Repair in garage, Full mode confirmation explanation, DNF handling, visibility and shake settings. No extra clutter when clean. Persist preferences separate from run-specific state; bound all storage.

## 7. Acceptance tests and performance gates

Math fixtures use sports profile (m=1350, v_min=20, v_wreck=150, toughness=1) unless specified.
| Test | Expected |
|---|---|
| 15 km/h perpendicular wall | 0 |
| 80 km/h perpendicular wall | (6400-400)/(22500-400) = 0.2715 |
| 150 km/h perpendicular wall | 1, Full DNF / Surface visual only |
| 10° angle measured from wall tangent at 150 km/h | v_n=26.05 km/h, d≈0.0126 (<0.02) |
| 80 + 80 km/h head-on, equal sports cars | relative 160, d≈0.2715 each |
| 80 km/h rear-end vs same-direction 75 km/h | 5 km/h relative closing, d=0 |
| Same-speed opposite impacts, SUV vs sports | SUV receives lower normalized d; check actual per-car config |
| Contact persists 2+ s / glancing scrape | single episode, maximum severity only |
| Stronger contact in same episode | apply delta; no duplicate full increment |
| Two simultaneous distinct obstacles | two independently valid episodes; no duplicate pair |
| Flexible sign, stone, hard wall behind | correct factor and actual existing physics response |
| Landing with 7/12/18 m/s vertical normal speed | zero / 0.4 / 1 before toughness; total counted once |
| Same inputs, Off vs Surface | exact healthy physics, timing, scoring and route parity (ignoring cosmetic state) |
| Mode locked, switch car/recover/restart | no exploits, exact world identity, correct repair rules |
| Reverse, airborne clearance, high-speed 350 km/h, lost 200 ms frame | bounded, no tunneling regressions, stable updates |
| Front side rear, debris, puncture, wheel failure | zone mapping, controlled degradation, correct failure direction |
| View switch mid-impact incl roof and interior | same damage state, no clipping |
| Replay seek forwards/backwards/restart and camera switch | same persistent state and deterministic restoration, no live mutation |
| Multiple same-model NPCs and a pile-up | distinct instance states; no shared mesh corruption; pool cap |
| Context loss or corrupt damage sidecar | safe original intact renderer/fallback, no blank frame |

Run actual solver regression at 30/60/120 Hz input cadence, same traces across modes/healthy cases, all eight WRC stages and distinct Open World surfaces. Do not claim physics from a mock when the real solver is callable. Capture baseline and matched output shots with fixed camera, weather, livery and resolution; record close-up/chase/roof/interior/headlights in day, rain and night. Verify scene shadow/reflection coherence and no visible seams. Measure damaged vs undamaged paired 30–60 s warmed runs with 0/1/5 near-damaged cars, worst-case impact/pile-up, auto resolution held constant for comparisons; record average, P95, P99, 1% low, max impact frame, CPU and GPU timing (disjoint-query validity), draw calls, visible triangles, upload bytes and memory. Inspect actual screenshots and motion. Physical integrated-graphics hardware gate pending until Windows PC accessible; report software results as such. The 60 FPS target is not proved by subsystem timings.

## 8. Build phases — approval gates

Phase 1: review current code and final plan, profile per-car and document supported contact, wheel/cage/roof capabilities; no implementation yet. Obtain Tom's approval.

Phase 2: pure damage math, component state and deterministic contact episode adapter; debug overlay; test synthetic and actual contacts without changing live driving. Compare new actual relative velocity including traffic. Show test evidence; approval.

Phase 3: Blender Subaru only. Packed sidecar importer, clean baseline, three damage severities, four views, preserved livery and silhouettes; compare frame cost. Show actual in-engine pictures and renders; approval.

Phase 4: complete Surface in both modes for Subaru, replay, switch, repair, audio/haptics, cracks and optimized GPU paths. A/B exact normal physics and performance. Approval.

Phase 5: Full for Subaru, tune gradually with actual rally runs, tyre failure, DNF/recovery, and night. Demonstrate camera and event constraints with tests. Approval.

Phase 6: remaining five cars in stages of two, then final; original shape, per-car materials, shared cockpit fallback, NPC variants; stress all scenes and modes. Mode setting and separate PB policy; final review, only then publish the public Site/GitHub update. No mid-phase live updates. Keep V75 available for comparison.

Deliver: internal source code, versioned asset sidecars, source manifest with license/origin, regeneration Blender Python, car config, actual-contact regression tests, replay/UX tests, benchmark evidence, visual comparison gallery, README with exact run commands and known limitations. Record what was not tested or supported.

**Feasibility verdict:** the core damage and cosmetic/Full distinction are realistic for the existing game. Collision telemetry, custom mesh export, replay consistency and frame pacing are the major integration work. Full soft-body crashes, authentic physical deformation and wrecked NPC rigid-body piles are not implied by this spec. Prioritise fast, believable, controllable results without regressing V75.

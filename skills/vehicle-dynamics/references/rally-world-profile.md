# Rally World sprint profile

These are **game calibrations**, not manufacturer specs or universal real-world targets. Read the playable script referenced by `dist/index.html` and the canonical `dist/rally.js` when porting; preview/demo gearing is deliberately different.

## What to reproduce

- **Transmission:** the active physics profile is `rallyDrive()`/`rallyDriveProfiles` in the playable JS, not the menu preview. Six *playable* cars have individual forward-speed envelopes; these are calibration references, not hard velocity-vector caps. Read [vehicle-by-vehicle real-world sources, test conditions and assumptions](../../../docs/vehicle-speed-references.md) before reusing a number.
  
  | Vehicle | Max reference (km/h) | Forward gears | Calibration and confidence |
  |---|---:|---:|---|
  | Subaru 22B (works) | 232 | 6 | Original 144 mph road test; **game's** six-speed works tune, not stock five-speed |
  | Audi A3 Pegasus 3 | 226 | 6 | MY25 road A3 35 TFSI as a proxy; movie car has no verified speed |
  | Toyota GR Yaris Rally1 | 201 | 5 | Toyota's theoretical Rally1 gearing |
  | Hyundai first-gen i20 WRC | 205 | 6 | Estimated competition setup; period works driver reported about 200 on a particular run |
  | BMW M4 F82 | 250 | 7 | Standard DCT and electronic limiter; 280 requires an undepicted option |
  | Restyled LaFerrari | 350 | 7 | Production Ferrari reference used for the restyled concept |

  Subaru and Audi deliberately share these exact road speeds in forward gears at 8,200 RPM: **40, 54, 70, 92, 125, 224**. These are **not** gear ratios or shift points. Rally shaft RPM is |m/s| × 3.6 × 8,200 / selected reference speed. For the street cars gear reference speeds are at 8,200/8,900 of the actual limiter (BMW 7,600, Ferrari 9,250). Under full throttle the upshift threshold scales from 8,500/8,900 of the limiter; hold time is 0.164 s. Preserve safe over-rev gating, audible downshift rev matching, and a stationary brake-plus-throttle limiter. BMW's governor removes positive wheel torque: never clip lateral momentum to a speed target in the tyre solver. Aero, tyres, gearing and grade determine other terminal speeds. Old tests demanding 200 in every vehicle describe a retired tune.

- **Fleet coefficients** (power / steering / adhesion / inertia, as defined in the production fleet table):

  | Internal ID | Power | Steering | Adhesion | Inertia |
  |---|---:|---:|---:|---:|
  | works (Impreza) | 1.024 | 1.000 | 1.000 | 1.000 |
  | a3 (Audi) | 1.024 | .945 | 1.012 | 1.095 |
  | gr (Yaris) | 1.075 | 1.020 | 1.032 | .980 |
  | i20 | .956 | 1.055 | 1.000 | .940 |
  | bmw (Open World) | 1.100 | .970 | 1.070 | 1.100 |
  | ferrari (Open World) | 1.260 | 1.020 | 1.090 | 1.020 |

  Equal gearing and forward power in the Impreza and Audi are intentional; do not copy their tyre or steering traits. As a historical pace anchor, the V35 flat run from 25 km/h reached sixth at 5.225 s (Impreza) vs 5.217 s (Audi), not from a standing start. See `docs/works-audi-gearing-v35.md`.
- **Direction and pedals:** brake alone in automatic, on the ground, at total chassis speed below 0.27 m/s, typically above 12% for 0.34 s, engages reverse. From a staged launch the longer brake-only hold is 1.35 s. Holding brake plus throttle can rev against the limiter without forward movement. Full lateral speed counts when deciding “stopped”; do not select reverse during a sideways slide. Manual mode does not automatically change direction.
- **Steering and brakes:** steering sensitivity and under/oversteer balance are independent notches −2…+2; 0 is the untouched baseline. `rallySkidStep` uses axle offsets 1.17/1.38 m and internal steps up to 1/600 s. Compare tyre forces to available axle capacity and compare the car's path direction to its yaw, not the wheel animation. Reference cases: `docs/v46-qa/cornering.md` and `docs/v53-qa/handbrake-exit.md`.
- **Suspension and jumps:** `suspension(car,dt)` uses centre and ±2 m road samples to estimate slope/curvature, and 9.81 m/s² world gravity. In the active model the landing rebound term is −208 × bump −16 × bumpV; travel is bounded to −0.045…+0.23 m. This is a damped body response, not a fully articulated four-wheel suspension. Match tyre ground contact first; change cockpit shake separately.

## Reproduce and compare

From repo root, run `node tools/car/test_speed_envelopes.cjs` for all six physical speed envelopes, gears, 7→5 car switching and absence of the old normal/skid speed snap. Then run `node tools/test_launch_recorded.cjs` for the brake-held limiter and pedal release matrix and `node tools/test_jump_landing.cjs` for ballistic flight, independent wheel control, one touchdown and rebound. Verify that each harness selected the intended candidate; some resolve the hash in the HTML while others read the canonical file directly. For differential regressions, the `test_works_audi_gearing_v35.cjs`, `test_brake_pedal_corner_v46.cjs` and `test_handbrake_exit_v53.cjs` harnesses under `tools/` require the specific historical baseline identified in their source. Use a verified archived artifact if available, otherwise report the missing control and record a new labelled baseline rather than passing the candidate as both sides.

Use a flat wide lane to isolate each solver, then repeat on actual stage geometry. Never suppress a collider to get a “passing” real-course result. Summarise absolute and relative deviations at matching time and distance, including counterexamples, then verify live input.

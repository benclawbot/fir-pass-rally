# Fir Pass Rally V30: collision and stability validation

## Corrected behavior

The collision solver now indexes the faces of solid rendered roadside geometry and uses a swept chassis footprint in world space. It does not create continuous invisible walls along open verges. Obstacles remain solid when approached at an angle, at speed or across a long frame; sufficiently high airborne trajectories can still clear them.

Everyday steering retains more rear lateral authority under lift-off and trail braking. High-speed steering corrections are progressive rather than instantly requesting the wide countersteer range reserved for an intentional lever-induced skid. The latter still fully locks the rear wheels and permits rotation. The four cars retain differentiated steering and grip.

The full geometry driver also completes all eight actual stage routes with both rendered collision geometry and terrain loaded, covering 15.94 km with no unintended contacts or recoveries at a cautious driving pace. This is separate from the 200 km/h impact and high-speed handling probes.

## Run the checks

From the repository root, against the hashed entry referenced by `dist/index.html`:

```sh
node tools/test_side_barriers.cjs
node tools/test_turn_signs.cjs
node tools/test_handling_v30.cjs
node tools/test_handbrake_drift.cjs
node tools/test_handbrake_rotation.cjs
node tools/test_stage_tour.cjs
node tools/test_full_geometry_drive.cjs
```

Before publishing, the three V30 regression scripts and handbrake drift support `RALLY_TEST_SOURCE=dist/rally.js`.

### Repeatable V29 vs V30 handling tests

The same production solver and repeatable inputs on all four cars, eight course profiles and separate polished ice produce these aggregate mean results. Numbers are angles in degrees, not human reviews or real-world car measurements.

| Metric | V29 | V30 |
|---|---:|---:|
| Peak sideslip in 85 km/h lift | 7.58 | 3.41 |
| Peak sideslip in 37% trail brake | 11.03 | 3.65 |
| Digital correction road-wheel lock | 28.19 | 8.82 |
| Deliberate 70 km/h handbrake drift angle | 27.60 | 26.38 |
| Countersteer residual sideslip | 12.12 | 0.28 |

At 80 km/h maximum yaw acceleration after a digital steering tap fell by about 19% (153.66 to 124.64 degrees/s²). Steady 80 km/h analog response is unchanged at 16.35°; full sustained cornering authority and historical crest driving are retained.

The 32 real-route bend checks (all four car presets on all eight courses) had zero contacts and a maximum 0.57 m deviation from the tested centreline. This is automated input, not a guarantee for arbitrary steering. Physical handset driving and subjective steering feel remain unverified.

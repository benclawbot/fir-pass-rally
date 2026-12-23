# V22: the rear-axle handbrake

**Try it:** Enter a bend already steering. Hold **Space**, **HB** on touch, or **B / Circle** to lock the rear wheels. On a standard controller, pull the **right stick down** to meter the lever instead. The left stick still steers and the triggers stay available for throttle and footbrake. Let go, countersteer and add throttle to catch the slide. Shorter pulls give a smaller angle. Centered steering on level ground does not inject a turn. Nonstandard USB wheel/lever layouts are not automatically mapped.

## What changed

V21 already supported a rear lock, but integrated a yaw-induced sideways speed without the matching change in forward speed. One flat-road, zero-throttle braking test gained **7.64 km/h** in translational speed. Sideslip also ran into a fixed `atan(.92)` limit near 43°, then the old handling blend erased lateral momentum on release.

V22 uses a simulated rotating rear axle and a combined longitudinal/lateral tyre-force budget. Hydraulic lever pressure and actual rear lock are distinct. Brake torque changes the rear wheel's rotational speed; the tail can step out while front tyres continue rolling and responding to steering. Braking loads the front axle, and each axle's available horizontal force depends on load and the stage surface. The force and yaw impulse are integrated before expressing the same velocity in the newly rotated chassis coordinates. The tyre simulation stays active while catching the slide, rather than snapping the trajectory back to the nose direction as soon as the button is released.

An already established drift can still spin if you enter too fast or keep the lever pulled. Rear lock by itself does not dictate a fixed yaw rate or turn the car in place. While airborne, the handbrake can stop the rear wheel spin but cannot change the car's ballistic trajectory. The chase view shows the actual simulated front steer angle and wheel spin; the speedometer measures ground speed, not just the component along the nose.

## Regression evidence

All figures are results **inside this game**, not measurements of a rally car. The release-entry test uses the archived V21 bundle and the new production entry, with the same courses and input sequences.

| Check | V21 | V22 |
|---|---:|---:|
| Extra speed above entry while sliding on a flat road, zero throttle (85 km/h approach, 0.8 s pull) | +7.64 km/h | +0.00 km/h |
| Peak sideslip in that long pull | 42.6° | 50.1° |
| Monte Lerno rock-cut hairpin, peak sideslip | 29.4° | 40.3° |
| Turini first switchback, peak sideslip | 32.0° | 39.5° |
| Panzerplatte slab junction, peak sideslip | −29.4° | −38.0° |
| Ouninpohja farm junction, peak sideslip | −27.5° | −36.9° |

The four hairpin approaches start at 55 km/h, 20 m before the landmark. Inputs are a 0.40 s approach brake, 0.15 s turn-in, 0.52 s handbrake hold, 0.25 s opposite lock with throttle, then ordinary steering along the exit. The world-coordinate path is checked independently of the car's yaw variable. All four exits recorded zero barrier contacts, peak center offsets below 2 m, and exit speeds of 42.2–42.6 km/h. Every run contained 57 consecutive 120 Hz frames with the rear hubs stationary and the front wheels rolling. These are scripted runs, not a human drive test.

Under identical gravel entry inputs, 0%, 20%, 40%, 70% and 100% lever travel produced 2.2°, 7.9°, 25.5°, 30.9° and 31.7° sideslip at the end of a 0.60 s pull. Lock isn't linear with lever travel: once braking torque exceeds the load/grip the tyre can support, it locks. A separate 100 km/h catch test uses continuing countersteer with throttle, not an instantaneous velocity reset: the car settled below 2° sideslip and 10°/s yaw rate in 1.13–1.35 s after release across five grip profiles.

### Run the checks

```sh
node tools/test_handbrake_rotation.cjs
node tools/test_handbrake_rotation.cjs --trace=monte-lerno-poses.json
node tools/test_handbrake_drift.cjs
node tools/test_stage_entry.cjs --gamepad
node tools/test_jump_landing.cjs
node tools/test_surface_feel.cjs
```

The optional trace contains the actual 540 game states and controller inputs, suitable for rendering a genuine chase-view example. At 1.067 s (approximately 1,501 m) the rear is locked; peak slip occurs at 1.492 s. The full-entry test exercises simulated keyboard, simultaneous steering + HB touch events, B/Circle, and partial right-stick pulls through the game's actual input handlers. Physical controller, USB handbrake and handset behavior were not tested on hardware.

### Design references

- [NVIDIA PhysX vehicle documentation](https://nvidia-omniverse.github.io/PhysX/physx/5.4.0/docs/Vehicles.html): wheel-specific brake inputs and combined horizontal tyre forces bounded by friction and normal load. The game uses its own lightweight model; it does not embed PhysX.
- [Fanatec's rally handbrake guide](https://www.fanatec.com/eu/en/explorer/games/gaming-tips/how-to-use-a-handbrake-in-rally-and-drift/): the approach, weight transfer, rear lock, release and throttle sequence used for the test maneuvers.


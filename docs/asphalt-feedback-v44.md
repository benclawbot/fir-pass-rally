# V44 · Quiet asphalt, distinct bumps

Paved sections now carry a faint rolling sensation on controllers rather than a continuous buzz. On phones, which cannot set motor amplitude, quiet pavement makes **no pulses**. The settings remain Full (new-install default), Low and Off. Low halves the two gamepad channels; Off stops commands. This is feedback, not a change to the road's physical height or traction.

- Short vertical changes in the actual road profile are sensed separately from ordinary gradients and broad changes of grade. They animate the cockpit and can wake the phone motor.
- Panzerplatte's concrete joints give separate front/rear axle taps at the same road positions as the rendered seams; those taps disappear on its blacktop links. Fafe blends between gravel and asphalt using its authored surface zones. Shoulders, snow and loose gravel retain their surface texture.
- Assisted threshold braking does not masquerade as a locked wheel. A real skid, suspension compression, a gear-change impulse, contact or landing still produces feedback independent of the smooth-road floor.

## Checks

`node tools/test_asphalt_feedback_v44.cjs` runs the content-addressed game entry's actual vehicle, rendered driver-camera matrices, stage geometry and feedback dispatch. It compares the rolling baseline with V43 in 13 short sectors across all 8 stages. Examples at a 72 km/h entry speed, sampled at 120 Hz for 0.5 seconds with straight steering:

| Sector | Mean weak / strong motor command, V43 → V44 (0–1) | V44 phone pulses |
|---|---|---:|
| Fir Pass, smooth wet tarmac (80 m) | .119 / .061 → .016 / .009 | 0 |
| Fir Pass, uneven wet tarmac (870 m) | .119 / .060 → .057 / .127; strong peaks at .291 | 3 |
| Fafe, tarmac link (770 m) | .187 / .081 → .016 / .013 | 0 |
| Fafe, back on gravel (880 m) | .222 / .091 → .213 / .119 | 4 |
| Panzerplatte, jointed concrete (100 m) | .151 / .070 → .056 / .049; strong peaks at .200 | 3 |

Supplemental tests cover Full/Low/Off persistence and cancellation, dual/legacy/phone actuators, genuine lock and landing, camera near-plane clearance in all four cabins, and stage selection through driving/pause/replay via simulated gamepad input. The measurements are **commands sent**, not accelerometer readings: physical motor strength, duration and perceived feel vary by device and browser and were not verified on a physical controller or handset.

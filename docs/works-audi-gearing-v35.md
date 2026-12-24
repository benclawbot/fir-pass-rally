# V35 Works/Impreza gearbox pace

The owner's preferred Audi A3 mechanical shift ratios and the Works ratios
were already exactly the same (40 / 54 / 70 / 92 / 125 / 192 km/h at
8,200 RPM, automatic shift threshold 8,500 shaft RPM, 164 ms shift).
The difference was forward engine delivery: Works power multiplier 1.000
versus the Audi's 1.024. V35 shares the exact Audi multiplier in the
forward drivetrain only. Works retains its separate tyre adhesion,
steering and inertia; reverse torque, braking, redline and gear logic,
engine recordings, sound control and the other three cars are unaltered.

## Measured using the public V34 reference

Production V34 comparator commit 64c03d9cacfdc0b113ae271324c5cfe356446312
and its immutable entry rally-4a7ec2305c17c4cc.js; actual flat simulation
at 120 Hz, rolling from 25 km/h:

| Shift | New Works time (s) | Audi time (s) | New Works speed (km/h) | Audi speed (km/h) |
| --- | ---: | ---: | ---: | ---: |
| 1→2 | 0.4333 | 0.4333 | 41.5090 | 41.5148 |
| 2→3 | 1.0000 | 1.0000 | 56.1117 | 56.1254 |
| 3→4 | 1.7333 | 1.7333 | 72.6411 | 72.6657 |
| 4→5 | 2.9083 | 2.9083 | 95.3889 | 95.4312 |
| 5→6 | 5.2250 | 5.2167 | 129.6243 | 129.5857 |

0.075 second difference remains at 200 km/h (Works 17.000 s, Audi
16.925 s; old Works 18.508 s). The first four shifts occur on the exact
same physics tick; the last differs by one 120 Hz tick. The remaining
small variation correctly reflects distinct tyre adhesion/rolling
resistance. The 58 original sample WAV bytes and V34 recorded player
were unchanged. No new sound or engine imitation was created.

On controlled flat straights using the eight real stage surface profiles
rather than actual-route laptimes, entering sixth improved by 0.15–0.37 s
for Works. Each of the other three cars was unchanged across every
measured scenario, and 200 km/h remains the ceiling. At 60 and 200 Hz
all four cars retained their exact gearing; small per-gear timing
variation is from numerical timestep.

Both the initial and independently restored regression runs passed the existing V34 20 high-rev upshift,
20 automatic downshift and 180 manual zero-throttle/braking downshift
checks, existing 58 source-bank decodes, 48 stationary launch and
automatic reverse checks. The older V33 braking comparison depends
on a removed old Swedish scenery pack: its historic comparison did
not run to completion. The V35 test uses current authoritative V34
physics and current stage data to avoid reconstructing absent assets.

The restored test passed **192** brake-only comparisons: all four cars, eight
stage surface profiles, three entry speeds (45, 90, 130 km/h), and 45/90%
brake with zero accelerator. All sampled speed, distance, gear, RPM, yaw,
lateral velocity, impact count, reverse and limiter traces were exactly
equal to V34. The existing auto-reverse matrix also passed at 30/60/120 Hz.
No physical Android or new native-browser audio test was claimed.

Run:
```
node tools/test_works_audi_gearing_v35.cjs
node tools/test_sprint_sample_revs_v34.cjs
node tools/audio/verify_recorded_sources.cjs
node tools/test_launch_recorded.cjs
node tools/test_auto_reverse_v34.cjs
```

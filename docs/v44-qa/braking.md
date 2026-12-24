# V44 — Threshold braking and retained steering

The previous default Brake assist intentionally allowed substantial excess front torque at a full input. A keyboard brake or fully depressed controller trigger therefore locked the front tires through most of a stop; the car could no longer steer around an obstacle even though the steering wheel still turned. V44 modulates front and rear service pressure against the moving contact-patch slip and combined longitudinal/lateral capacity. Bias is allocated to each axle's available capacity under current load transfer and steering demand, with a slightly stronger service-pressure curve. This improves braking without adding collision immunity, changing surface friction, or independently forcing the car's heading. Direct brake mode (assist off) and the rear hydraulic lever are retained for deliberate wheel lock.

## Measured game behavior

Actual production simulation, four cars, nine stage surface samples, flat wide-lane fixture for controlled stopping, 120 Hz. These are game-model measurements, not real rally telemetry.

| Metric | V43 | V44 |
|---|---:|---:|
| Mean 100-to-1 km/h stop, full pedal | 39.13 m | 36.41 m |
| Mean 100-to-1 km/h stop, 55% pedal | 46.91 m | 42.08 m |
| Mean heading change 0.75 s after full brake + 65% steer, entry 85 km/h | 2.46° | 9.87° |
| Full-brake cases with moving front-wheel lock | 36 of 36 | 0 of 36 |

Peak body sideslip while moving above 18 km/h during combined full brake/turn remains at most 5.06° in this comparison. All 72 direct-mode stop trajectories are sample-identical to V43. The front/rear friction budget, reverse, launch, braking lights, mirrored turns, frame rates, handling setup and sixteen real-route rear-lock hairpin scripts pass; handbrake scripts preserve rolling fronts and useful body rotation.

## Late-braking challenge, unchanged real stage geometry
Four actual bends (Monte Lerno, Turini/Entrevaux, Panzerplatte and Ouninpohja), four cars, 75/85/95 km/h approach, four brake initiation distances (18/24/30/36 m), same reactive driver policy and intact rendered collider index in each A/B trial:

| Metric across 192 paired trials | V43 | V44 |
|---|---:|---:|
| Total contacts | 181 | 94 |
| Clean exits | 66 | 107 |
| Clean exits staying under 4 m lateral deviation | 58 | 102 |
| Mean maximum lateral deviation | 3.28 m | 2.41 m |

Some deliberately too-late Panzerplatte entries still hit a barrier; seven cases recorded more contacts, where the V43 car often ran well off the road instead. No auto-driving correction, invisible barriers, or removed trees. The improvement is achieved by usable tire force, not steering automation.

An independent complete-stage driver also finished all eight real routes (15,940 m) with zero wall contacts and no recoveries. See [full-stage results](full-stage-results.json).

Run `RALLY_TEST_SOURCE=dist/rally.js node tools/test_braking_v44.cjs`. See [full results](braking-results.json) and [handling options results](handling-results.json).

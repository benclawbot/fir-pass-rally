# V46 — Pedal-controlled cornering

Increasing throttle in a turn used to leave the same drive-blind steady-state steering target: on the model's loose surfaces, a full-throttle 75 km/h turn could show nearly the same small body slip as a gentle pedal. V46 uses the existing per-axle longitudinal/lateral force solver during meaningful power-on turns, rather than adding an unexplained instantaneous yaw. A progressively more rear-biased torque distribution uses the rear contact patch's combined traction budget; rear spin transfers torque back toward the front. Countersteer and large body sideslip attenuate the bias. On firm surfaces the additional slip is moderate (power can still widen the line); on snow and loose roads the rear rotates more. Engine, gearbox, collision geometry and straight-line power are not retuned.

The service-brake assist now spends less of the front tyre's traction budget on longitudinal force while substantial steering is requested. Rear reserve still stabilizes the unloaded axle. This extra cornering priority fades at low speed and as sideslip increases; it does not apply to direct-brake mode or real handbrake lock. In a hard bend the price of better steering authority is a slightly longer stop than braking straight, as both forces share the contact patch.

## Power response
Four cars, eight genuine stage surface samples, 55/75/95 km/h entries into an identical 65%-steer, 0.8-second full-throttle turn after a light-throttle turn-in, 120 Hz. Wide flat test lanes isolate the tyre solver. Mean peak body sideslip in degrees:

| Surface | V45 | V46 |
|---|---:|---:|
| Wet tarmac | 0.71 | 3.32 |
| Forest gravel | 1.44 | 6.13 |
| Dry tarmac | 0.95 | 4.14 |
| Packed snow | 1.67 | 10.72 |
| Ice | 1.50 | 13.33 |

Full throttle produces a larger body-slip response than a 65% pedal in all 96 matched runs; all mirrored cases and 32 exact straight acceleration traces pass the tyre-force budget checks. The actual driver-controlled throttle release/countersteer scripts recover all 32 slips to within 1° residual body slip (well before the end of the 3.5-second test), including ice. See [power response and recovery](power-turn-results.json).

## Braking and steering
Matched 85/105/125 km/h tests with 80% steering, 0.8 seconds of service brake. Across four cars and eight surfaces, the mean heading change at 75% brake rose from 10.55° to 12.84°, and at full brake from 10.54° to 12.83°. Full-brake final speed averages 76.18 km/h versus 74.71 km/h previously: more usable lateral force, slightly less braking force while turning. Straight stopping performance remains independently unchanged; no artificial steering or extra friction is added.

Across 36 matched flat 100-to-1 km/h stops, the V45/V46 averages were exactly identical (36.408 m full pedal, 42.080 m at 55%). With simultaneous braking and steering at 85 km/h, mean heading change after 0.75 seconds rose from 9.873° to 11.954° and body slip stayed below 8.28° above 18 km/h. All 72 direct-pressure trajectories remain sample-identical, and sixteen rear-only handbrake hairpins still exit cleanly.

The separate 192 paired late-braking fixtures in four real bends with unchanged rendered collision shapes had 94 impacts in V45 and 83 in V46, 107 versus 114 clean exits, and mean maximum lateral deviation of 2.407 versus 2.267 m. Four intentionally difficult cases recorded more contacts than before: grip is finite and a late approach can still run wide. No walls, trees or barriers were removed.

[Late-braking and straight-stop results](braking-results.json). [Pedal and steering measurements](brake-pedal-corner-results.json) · [Actual full-stage driver](full-stage-results.json) · [Handling settings checks](handling-settings-results.json). These are simulated game dynamics, not measurements of a physical rally car.

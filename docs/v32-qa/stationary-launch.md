# Brake-first launch and redline fix

The V31 launch could remain stuck in automatic reverse when the player held LT or the service brake for over 0.34 s at rest before adding throttle. A second issue prematurely chose the recorded limiter clip above 3,400 RPM, hiding the actual rising acceleration samples.

V32 tracks auto-reverse provenance and a stationary launch hold. Both pedals while nearly stationary stage the engine in a forward gear, hold ground position and let it rev. Rolling reverse is braked before staging; intentional manual/explicit reverse is preserved. A brief throttle lift with the brake held stays stationary, rather than falling into reverse. The limiter starts only at the physics limiter threshold, and uses the correct sample-rate adjustment. No new audio was generated; the supplied V31 sample banks remain unchanged.

`node tools/test_launch_recorded.cjs` passed 48 scenarios (four cars × 12 each), including 0–1.5s brake-first, full and partial pedals, manual/automatic, repeated throttle blips, intentional reverse and launch. All 49 PCM assets and 1,872 sample-coverage checkpoints also pass `node tools/audio/verify_recorded_sources.cjs`.

## Actual managed Chromium graph

A QA-only page extracted the production driving and recorded audio classes and played the same local WAVs under a native AudioWorklet at 44.1 kHz. The full process passed on all four cars. A 0.53 s brake-first hold auto-engaged reverse; the subsequent dual-pedal input restored gear 1. At 55% throttle: 4,864 RPM, 0 speed, limiter off. At full throttle: 8,855 RPM, 0 speed, zero distance travelled, limiter active. Lifting throttle while braking returned to idle, car remained in first gear, then a further rev and brake release launched the car.

| Car | Full-rpm actual output RMS | Peak | Speed after 1s release |
|---|---:|---:|---:|
| Works / Impreza samples | .14852 | .39174 | 37.17 km/h |
| Audi | .15100 | .42954 | 38.09 km/h |
| Yaris | .17491 | .36440 | 40.02 km/h |
| i20 | .13727 | .41280 | 35.52 km/h |

All profiles decoded (12 / 12 / 13 / 12 tracks), real graph samples were non-silent at partial and full rev. Physical handset speaker, physical controller and in-car recordings were not independently verified.

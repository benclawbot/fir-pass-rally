# V34 sprint rev feel and real downshift rev matching

The V33 complaint was an audible early-cut/reduced rev sensation, not a
changed physical transmission. Production V30 (GitHub commit
`c2589aba2b0538e582ec69e8b8608884444d40d6`, retained immutable bundle
`rally-c3e60fd32b7d1410.js`) and V33 use the same V15-era
speed-at-8,200-RPM ratio table: 40 / 54 / 70 / 92 / 125 / 192.
V13's materially shorter 40 / 54 / 68 / 83 / 101 / 123 table is retained
for comparison but would cap the car near 131.42 km/h, reverting the
owner's requested 200 km/h improvement. V34 preserves the actual current
ratios, shift threshold, six-speed transmission, brake-first launch and
the 200 km/h cap. Only the recorded sample player changes.

The first audio issue was the additional sample-rate slew applied to an
already smoothed gauge: real shaft speed reaches about 8,500 RPM before
the automatic shift, but the doubly filtered playback lagged
towards 7,950–8,000 RPM in first gear. V34 follows the same instantaneous
physical shaft RPM equation under loaded/engaged/grounded driving; gauge
RPM is retained for free rev, shifts, launch, airborne and released
throttle. The smooth native playback-rate time constant is reduced
from 25 ms to 8 ms and inaudible running bands stay pitch-aligned so a
crossfade doesn't briefly introduce the wrong pitch. A modest source gain
crescendo (up to +20% at the highest loaded RPM) restores the rev-build
cue; the original PCM timbre, real gearbox sample trim, limiter, and
original turbo release events remain intact. No artificial pitch overshoot.

Second, the prior sample player cut all shift loads alike. This suppressed
the existing physical rev-match blip on a downshift when the driver had
fully lifted off the accelerator. During the real 164 ms descending-gear
shift only, V34 envelopes the supplied high-load engine recordings into
the combustion mix, following actual engine RPM and falling back into
coast material as the shift ends. Upshift load cuts and real turbo/boost
triggers remain tied to actual pedals and shift state; no new oscillator,
sound, demo recording or music is generated.

## Measured comparison, production physics at 120 Hz / 60 Hz audio commands

The A/B test evaluates the original Web Audio exponential rate-slew
schedule and the refined one against the same physical sprint and actual
decoded sample metadata. These pitch numbers are audible-equivalent
sample-rate estimates, not an acoustical measurement of a handset.

| Car | First upshift old → new equivalent RPM | Actual shaft RPM | V30 and V34 time to 200 km/h (25 km/h start) |
|---|---:|---:|---:|
| Works Sedan | 8,003 → 8,465 | 8,546 | 18.508 s |
| Audi A3 | 7,946 → 8,420 | 8,503 | 16.925 s |
| GR Yaris | 7,991 → 8,455 | 8,542 | 14.558 s |
| Hyundai i20 | 7,993 → 8,434 | 8,510 | 22.767 s |

All 20 upshifts maintained the previous physical gear sequence and shift
times, target pitch equal to or below real shaft RPM, and improved
equivalent pitch. All 20 automatic full-brake, fully released-pedal
downshifts used the physical rev-match, dial peaks 7,726–8,015 RPM,
and raised the source power layer's scheduled RMS from 0.140 to
0.257–0.261 (roughly +5.3 dB), rather than raising actual RPM.

The 180 manual checks exercise all four cars, five adjacent descending
gear pairs, real next-gear shaft targets of 7,600/8,000/8,400 RPM and
fully released acceleration with three brake pressures:

| Brake | Cases | Actual peak RPM | Original source power target RMS | Revised target RMS |
|---|---:|---|---|---|
| 0% | 60 | 7,716–8,546 | 0.140–0.1402 | 0.2476–0.2641 |
| 45% | 60 | 7,346–8,359 | 0.140 | 0.2463–0.2633 |
| 90% | 60 | 7,159–8,251 | 0.1376–0.1403 | 0.2431–0.2626 |

All manual cases retained the actual physical gear, zero accelerator,
and the actual RPM bound. The test verifies the authentic power source
mix peaks; the new figures are not post-compressor speaker loudness or
a subjective listening preference. All source bytes are unchanged.

## Validation
- `node tools/test_sprint_sample_revs_v34.cjs`: 20 upshifts, 20
  automatic and 180 manual downshifts; equivalent pitch/ramp checks,
  instantaneous gear ratios, top speed and V30 per-car sprint pace.
- `node tools/audio/verify_recorded_sources.cjs`: all 58 source-backed
  PCM decodes; 34 seam-safe loops and 1,872 operating checkpoints.
- `node tools/test_launch_recorded.cjs`: all 48 V32 stationary launches,
  actual brake-first reverse regression, full and partial limiter.
- The original gearing, worklet/native scheduling, stage audio and
  landing verification also passed.

A native Web Audio source-only fixture was prepared for both 44.1 and
48 kHz: run `python tools/audio/prepare_rev_browser_qa.py /empty/folder`,
open the supported static preview, press **Run native sprint checks**.
It executes actual vehicle physics and the revised audio player with the
existing PCM buffers. The managed browser could not complete navigation
and frame-tree retrieval in this V34 environment. Thus native V34 graph
execution and physical-speaker listening remain unverified. V33 had
passed eight native graphs earlier. No new Sound asset is claimed.

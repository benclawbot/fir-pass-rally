# V32 source-backed audio refinement

This update edits and mixes the original engine audio already supplied by the
owner. It does not generate new audio, fetch recordings, or replay complete
demo runs. The supplied WAVs are mono, and the native stereo mix is unchanged.

## Why this sounds different

In the preceding player, only the Works Sedan/Impreza had a separate coast
loop. The Audi A3, GR Yaris and Hyundai i20 mostly reused filtered high-load
audio on throttle lift. That erased part of each car's own character. Also,
the three supplied gearbox-whine clips are byte-identical, and the quiet
flutter clips are lower RMS than their companion blow-off clips despite
equally high peaks.

V32 verifies the four original demo WAV hashes before extracting nine clean
falling-pitch intervals. Short-time harmonic tracking, direct varispeed of
the source PCM and a circular overlap produce these estimated RPM anchors:

| Profile | New low-throttle anchors |
| --- | --- |
| Works Sedan (supplied Impreza set) | 2,900 / 3,383 / 4,056 |
| Audi A3 (supplied five-cylinder set) | 2,713 / 3,943 |
| GR Yaris (supplied Rally1 set) | 3,603 / 4,359 |
| Hyundai i20 (supplied WRC set) | 3,267 / 3,930 |

These are edited source excerpts, **not** newly recorded, calibrated
steady-state load-bank recordings. At each measured anchor, the separate
coast PCM now provides the entire sampled combustion layer off-throttle.
On throttle the original power bands take over. Lower coast extrapolation
blends back into the existing idle/power fallback, rather than pretending
the sources cover every RPM and throttle position.

The shared 1.4 kHz gearbox tone is 3.26 dB lower at the tested high-speed,
full-throttle point, making more room for the car-specific combustion
audio. No distinct gearbox has been invented. The existing uploaded hybrid
sample remains exclusive to the Yaris. The real supplied flutter varies
from +0.30 to +2.28 dB in the test, with measured event trims and an
individual peak cap of 0.82. Existing turbo/anti-lag recordings still
trigger only from actual boost lift/shift state. V32 brake-first launch,
physical redline, drivetrain, gear timing and limiter routing are unchanged.
All the original delivered WAV bytes, including launch/limit clips, are
unchanged. No ambient or surface sound was fabricated.

The source measurements, timestamps and SHA-256 ledger live in
`tools/audio/recorded-profiles.json`. Reproduce the additional edits with
`python tools/audio/refine_coast.py --source /folder/with/original/demo/wavs`
after the original importer, then refresh the existing sample-player block.
The four original files must hash-match the previously authorized source
ledger. All new edits are made from those exact source bytes.

## Verified

- 58 supplied/derived PCM assets; 34 loops; 12 previous power excerpts and
  nine new coast excerpts; all local decoded loop joins below full-scale
  amplitude 0.003.
- 1,872 steady parameter states, real acceleration through the gears, actual
  full/partial lift/shift/limiter events, and missing-file fallback pass.
- All 48 V32 stationary launch tests pass, including brake-before-throttle,
  automatic reverse provenance, physical limiter, and launch release.
- Eight native browser graphs at both 44.1 and 48 kHz passed (116 decodes).
  The dedicated managed-browser fixture measured the actual isolated sample
  mix, not a synthetic tone: at the nine new anchors per rate, coasting RMS
  0.168–0.207 and loaded RMS 0.319–0.339; all anchors used 100% separate
  recorded coast energy off throttle. Maximum sampled peak 0.733.
  Each profile produced the expected uploaded blow-off and anti-lag on lift.
- Rain/surface and jump/landing regressions passed. This is a native-browser
  graph test, not a physical Android loudspeaker test or an objective
  judgment that one recording sounds exactly like a particular real car.

Run the control-path checks:
```
node tools/audio/verify_recorded_sources.cjs
node tools/test_launch_recorded.cjs
node tools/verify_rally_audio.cjs
node tools/verify_stage_audio.cjs
node tools/test_jump_landing.cjs
```

For the isolated muted native graph:
`python tools/audio/prepare_coast_browser_qa.py /absolute/empty/qa-folder`.
Open the resulting supported preview and press **Run native graph checks**.

## Foley and ambience status / remaining Sound request

The existing sound worklet/native fallback remains intact, including road
noise, wet conditions, snow/ice damping, tyres, gravel, wind, shifts/gear
clacks, collision and touchdown. No independently usable uploaded Foley
recordings for those categories are present in the engine packs. Repurposing
engine pops as gravel, snow or landing would misrepresent the sources.
The Sound generation capability was not available for this update; no new
generated Foley assets have been added. A follow-up Sound-backed pack should
keep each category independent and replace its current fallback only after
successful decode and verification:

| Asset family | Requested source material | Existing simulation routing |
| --- | --- | --- |
| Ambient | Quiet, separate woodland/mountain, open windy valley, spectator/roadside outdoor beds; no speech or music | Stage environment; fades at transitions |
| Dry gravel | Continuous rolling gravel at low/med/high road speed; short isolated stone ticks on metal wheel arch; 6 direct spray variants | Surface roughness, tyre slip, weight/speed; no rolling noise airborne |
| Mud and wet tarmac | Damp tyre rotation and dissimilar puddle/spray splashes; no engine | Surface wetness, speed, slip |
| Winter | Separate compact snow rolling, loose snow crunch, short ice crackles; no engine | Snow/ice flag, wheel speed and lateral slip |
| Rain | Continuous quiet windshield/cabin rain bed, heavier wet spray separately; no repeated per-frame restarts | Rain/weather intensity, vehicle velocity |
| Jump/landing | Soft/medium/hard suspension compression, chassis rattle, separate tyre touchdown on gravel, tarmac, snow; 3 variants each | Airborne/touchdown event, landing impact, surface, existing landing serial for dedupe |
| Turbo | Separate stable spool at several actual loads, flutter and pressure release one-shots per distinct vehicle, separately from exhaust bangs | Existing throttle/boost/RPM and one-shot shift/lift states; use supplied events until replacements are actually available |
| Collisions | Distinct tyre barrier, body scrape, heavy body impact clips, no destructive real-world recording reference needed | Contact type, impact magnitude, one-shot collision serial |

Prefer short isolated 0.2–1 second transients with quiet boundaries and
longer phase-safe 4–10 second loopable textures. Normalize against measured
peak/RMS without clipping, trigger one-shots once per genuine event, use
soft ramps at surface transitions, and keep menu music unchanged. Validate
independent categories at 44.1/48 kHz with both native paths, stage
transitions, stationary ambience, high-speed spray, actual jump/landing
events and mute/unmute. Until such an asset pack is authorized and
available, the existing unrelated sound effects are not altered.

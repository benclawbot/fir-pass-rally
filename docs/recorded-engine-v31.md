# V31 vehicle-specific sample audio

Each vehicle loads only its own uploaded sounds. The generic Works Sedan
uses the Impreza set; the Audi A3, GR Yaris Rally1 and Hyundai i20 WRC retain
separate profiles. The supplied gearbox whine recording happens to be
byte-identical for the last three cars; engine, idle, lift and anti-lag
recordings remain distinct, and the GR Yaris adds its supplied hybrid whine.

The driver operates the same six-gear physical drivetrain. Pitch tracks
actual RPM; gain and low-pass filtering track actual throttle and shift
unloading. Launch and limiter use the car's supplied clip (or Yaris
3.05–4.30 s source-demo excerpt). Turbo release/anti-lag uses the supplied
short events only at real pedal lift or gear change. No periodic anti-lag
trigger runs at idle. The existing weather, road, collision, gear clack and
landing feedback continue beneath the sampled drivetrain.

## What the sources can and cannot provide

The forty supplied WAV files contain idle/whine/release/limiter material and
four edited-onboard demo runs, not independently recorded full RPM/load banks.
At the owner's request, three clean accelerating sections between shifts
were selected in each demo. The engine harmonics in those twelve sections
were measured, small pitch glides compensated by varispeed interpolation of
the existing PCM, then phase-matched circular overlaps applied. These are
sample-derived approximate bands, not newly recorded steady RPM references.
At lower RPM the same clips are pitched down. Where a separate coasting loop
was not supplied, the source-derived power clip is softened and low-passed.
Complete demos are not embedded as driving soundtracks and are not replayed
in the game. No new synthetic audio was generated for V31; the earlier audio
layer remains available for unavailable states or a failed sample load.

The exact source WAV names and SHA-256 values, estimated harmonic bands,
source-time ranges, pitch-compensation spans and new asset SHA-256 values
are in `tools/audio/recorded-profiles.json`. For the Yaris excerpt its
nominal launch RPM was inferred from the source's dominant harmonic.

## Checks and repeatability

- `node tools/audio/verify_recorded_sources.cjs` reads and decodes every one
  of the 49 delivered PCM clips. It verifies all 25 loop boundaries
  (maximum normalized wrap step 0.002991), twelve measured power excerpts,
  profile separation, 1,872 RPM/throttle states, all actual gears 1–6 on
  four simulated physical cars, correct sampled shift/lift/launch/limit
  event routing, and partial source failure fallback. Source-derived
  engine coverage was 100% across sampled accelerating power bands and
  actual 3,000+ RPM acceleration runs. Yaris ordinary range minimum was
  92% in the lower transition; the other three were 100%.
- `node tools/verify_sprint_contract.cjs`,
  `node tools/verify_rally_audio.cjs`,
  `node tools/verify_stage_audio.cjs` and
  `node tools/test_jump_landing.cjs` check the existing layer and native
  routing contracts; no new microphone path or communication-mode audio.
- `node tools/audio/test_recorded_engine.cjs` runs the actual Web Audio
  graphs in a local Chromium environment; set `CHROMIUM` to the executable.
  It tests worklet/native fallback at 44.1/48 kHz, engine seam playback,
  shift/lift/limiter, mute/resume and distinct car assets. This fixture was
  prepared but not executed successfully in the current environment:
  Chromium's executable was missing and the download proxy refused the
  Playwright browser binary.
- `node tools/audio/preview_recordings.cjs` provides a manual browser proof
  with the actual game physics and audio player without WebGL. Start it and
  open the printed loopback URL, then hold and release GAS. Browser use is
  only local: no recording, microphone, external audio service or analytics.

To re-import original user material:
`python tools/audio/import_recordings.py --source <folder>`, then
`python tools/audio/install_recorded_engine.py`, regenerate the canonical
runtime's content-addressed entry and update the runtime hash. The import
does not modify the user's source files.

### Integrated V31 browser QA

After combining the engine with the car-lighting patch, the managed Chrome
browser loaded the actual production sample playback classes from a QA-only
static fixture at 44.1 kHz. All four cars passed with the normal AudioWorklet
and with the native Web Audio fallback (eight graph runs). All 49 selected
clips decoded without error. At 3,000, 5,000, 7,000 and 8,300 RPM, the selected
sample engine coverage was 100% on both paths and the measured audio was
nonzero (approx. 0.158–0.197 RMS), with observed peak below 0.58 full scale.
All four cars emitted their selected turbo flutter and anti-lag on lift.
Mute suspended the actual context after its existing 210 ms release delay
and unmute resumed playback. This QA checked the browser graph independently
of WebGL; no physical Android speaker or GPU benchmark is claimed.

The complete integrated hashed entry, all eight stage flows, PWA, chase
camera, full-route driving, garage, handling, barrier, arrow, audio and jump
regression suites also passed.

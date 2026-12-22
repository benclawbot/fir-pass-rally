# Cockpit build and regression checks
The public page loads a content-addressed JS runtime and a single compressed cockpit pack, which contains the vertices, indices, and group counts together. Do not split the cockpit's network loading into independent files: a stale group-count file can assign body indices to the animated steering-wheel and unrelated mesh vertices to the skinned hands.

Edit the canonical `dist/rally.js` or the authoring assets `dist/assets/cabin.raw.gz`, `indices.raw.gz`, `cabin.json`. Then run:

```
python tools/install_atomic_cockpit.py
node tools/verify_cockpit_pack.cjs
python tools/verify_hood.py
OPENBLAS_NUM_THREADS=1 python tools/verify_steering.py
```

The build writes a content-hashed script and content-hashed compressed mesh bundle into dist and switches index.html to that runtime. The loader checks the full SHA-256 checksum when available and validates group ranges and skin tags before drawing. The old three asset names are retained as authoring inputs only (or for a legacy offline BUNDLE).

The regression test reproduces the previous count/geometry mismatch: 21,912 new body indices in the wheel draw range, although coherent data has zero. It also rejects corrupted headers, indices, counts, skin assignments and compressed payloads.

The steering check runs the real frame/IK functions for 127 poses, including both manual ±1.43 rad limits, both paddles, and attract-mode samples. It verifies fixed bone lengths, wheel attachment, bounded skinned edges and correct material groups. The previous coherent rig is preserved because its skinning did not exhibit the reported large distortions.

V6 graphics verification:
- `python tools/verify_shaders.py` links every production program through native EGL ES3.
- `python tools/verify_foliage_native.py` uses real shipped instances and shader pairs to compare near mesh cards and far impostors against V5.
- `node tools/trace_stage.cjs 20 /tmp/rally-stage-check` and `python tools/replay_stage.py /tmp/rally-stage-check` replay the actual scene's GLES draw stream, with the immutable foliage texture aliases selected. Native renderer tests do not establish physical GPU FPS.
- V6 changes: 10 mm additional nose drop while retaining the cowl seam; full six-direction live environment reflection plus an independently cached, nonrecursive static cabin layer; two exterior probe faces per steady frame, same desktop/touch resolutions; detail and variation in two immutable foliage atlases, unchanged mesh/instance counts.

V7 bugfix: `node tools/verify_rally_audio.cjs` reproduces the constant-idle rain click and collision/shift transients at 44.1 and 48 kHz and verifies the repaired waveform, including buffer-size invariance. `node tools/verify_audio_browser.cjs` is an optional local browser graph test; no physical Android-output guarantee. `RALLY_DEVICE=touch node tools/trace_reflections.cjs 20 /tmp/rally-reflect-check` and `python tools/replay_stage.py /tmp/rally-reflect-check` record and replay a moving/parked/recovery sequence, checking framebuffer/sampler consistency. Exterior probes publish coherent full captures instead of displaying half-updated faces.

V8 World Tour adds seven original, compressed routes based on real maps and photo references, not exact historical reproductions. Reference ledger: `tools/stages/REFERENCES.md`.
- `node tools/verify_stage_loader.cjs` verifies the actual startup loading and integrity path for every selection: one cockpit, one selected route (not seven downloaded at once).
- `node tools/test_stage_entry.cjs`: all eight hashed-entry flows preview, select, drive, pause, recover, finish, record per-stage best and replay.
- `node tools/test_stage_tour.cjs`: controlled normal driving inputs complete all eight courses with zero hits.
- `node tools/test_surface_feel.cjs`: same flat road and inputs across dry tarmac, Finnish gravel, rocky gravel, snow and ice; speed-dependent airborne simulation at four real-inspired crests checked at 60/120 Hz.
- `node tools/verify_stage_audio.cjs`: 44.1/48 kHz rolling surfaces and weather, smooth transitions, original Fir sound parity with the V7 hotfix.
- Stage rendering: `node tools/trace_stage.cjs 550 /tmp/rally-stage-check dist/rally.js fafe && python tools/replay_stage.py /tmp/rally-stage-check`. All eight stage views and real geometry were rendered by native EGL without GL errors; physical handset FPS not benchmarked.

V9 World Tour material repair:
- V8 used flat-colour angular mountain bands, solid-colour prop faces, and constant-colour terrain fog. Finite terrain edges were visibly different from the background.
- All seven custom stages now share a layered textured horizon shader with continuous directional sampling, regional slope and grain materials, three-axis stone and prop textures, and a distance blend onto that exact horizon for road, static scenery and foliage. The original Fir Pass shader is unchanged.
- Sweep all eight stages (forward every 150 m, angled views every 600 m, and finish), on the touch-render path:
  `RALLY_SWEEP=1 RALLY_DEVICE=touch RALLY_SWEEP_STEP=150 node tools/trace_stage.cjs 0 /tmp/rally-sweep dist/rally.js monte-lerno && python tools/replay_stage.py /tmp/rally-sweep`
- 151 visible native frames reviewed; all eight scenes linked ten programs and returned no GL errors. Fir Pass control frame was pixel-identical to V8. Full route, surface, entry, loader, audio and cockpit tests passed. No route geometry or physics changes, added network textures or draw calls; device-specific GPU performance remains unmeasured.

V10 architecture (engine samples rejected and superseded):
- All nine houses (two Finnish farmhouses, six Alpine houses, one Welsh building) use metre-scaled UVs and dedicated wood, masonry, slate/tile, glass, trim, door and foundation materials with real eaves, chimneys, sills, window dividers and trim. Three stage packs changed; their course, foliage, terrain and road geometry are byte-identical to V9.
- Actual native GLES captures target all nine locations; same-cam comparisons show the material changes in Finnish and Alpine houses. All eight route/entry/loader/surface tests passed.

V12 original engine baseline:
- Restored V9 engine worklet and native fallback byte-for-byte following listening comparison; all nine detailed houses are retained.

V13 sprint gearbox and original layered turbo cockpit:
- Approved sprint audition exactly matches the deployed primary worklet source SHA-256 9df3f399fde6bb56c59834950a0bc6559869f16f0fd2e31c922a8c2d765e7fbe. Separate motor/exhaust, straight-cut gearbox, turbo spool/flutter, overrun pops, cabin reflections, and impact ducking; no commercial recordings or ripped game audio. Native Web Audio fallback has independently synthesized matching layer types.
- Gear speed targets at 8200 RPM changed from [54,76,99,124,153,189] to [40,54,68,83,101,123] km/h. Auto upshift threshold 8500 RPM, firm-braking downshift target up to 8200 RPM, raw projected overrev rejection above 8900. Shift window remains 164 ms and torque interruption remains 120 ms. Shorter sixth reduces high-speed capability by design.
- Actual production driving code flat rolling bench at 60/120/200 Hz reaches sixth 3.73–3.78 s at 104.7–104.8 km/h from 25 km/h (original about 6.2 s at 143 km/h); checks all gears, rev-matched downshifts, manual rejection, lock duration, reverse, air guard and no hunting. Run: node tools/verify_sprint_gears.cjs.
- node tools/verify_sprint_continuity.cjs verifies 44.1/48/96 kHz, no idle clicks, no clipping, exact block parity, gentle shift/impact attacks and sample-identical isolated V9 surface/rain/impact bed. node tools/verify_stage_audio.cjs checks all stage beds and material transitions. node tools/verify_sprint_contract.cjs verifies production physics-to-audio parameter flow.
- Actual browser graph passed worklet and fallback at 44.1 kHz, across 1250/2800/5100/8600/8100/8700 RPM, no silent gaps, peak .426 and .310 respectively, suspend and resume verified. Physical Android unverified.
- All eight stage entry/finish/replay and automated route checks, five-surface and four-crest checks, loader, cockpit pack and original click suites pass. All nine upgraded houses and stage packs unchanged from saved V12.

V14 startup UX:
- Sound is logically enabled at initial load, with matching accessible icon and label; the first play click or gameplay key creates/resumes the audio context before requesting fullscreen. Explicit mute before play is respected, and mute/unmute never depends on context state.
- The first activated game start requests Fullscreen API for the document (with WebKit fallback). Manual F/fullscreen toggle still works; exit is respected on subsequent restarts. If unsupported or denied the game continues with its full-viewport layout. Unsupported gamepad polling does not consume automatic attempt.
- Eight full-entry instrumentation tests cover default sound, initial play activation, prior explicit mute, rejection without game interruption, manual fullscreen, exit and no reentry on restart. Real Chrome production audio startup fixture measured nonzero RMS on first click, muted to suspended/zero and resumed. Remote browser did not enter system fullscreen; Android fullscreen must be allowed by the user's browser. 

V15 menu soundtrack and 200 km/h sprint gearing:
- "Nightly Build Sprint" by Neon Husky, Contribution Run (CC BY 4.0), from the artist's own free downloadable MP3. Attribution visible in menu and assets/MENU-MUSIC-LICENSE.txt. Removed embedded artwork and metadata without re-encoding music. Main menu/preview/replay only; muted in live or paused race and on page hide. Browser autoplay attempted once; if denied, clear Enable music button or next menu interaction retries. Master sound toggles both sources. Chrome QA of exact production media/engine classes confirmed playback advanced, stopped on Drive, resumed on preview, and muted/resumed; engine only runs in driving mode.
- Six gear speed targets at 8200 RPM: [40,54,70,92,125,192] km/h. Lower ratios remain short; upper ratios extended. Progressive high-speed aerodynamic change above 100 km/h and a 200 km/h forward limit. At 60/120/200 Hz actual production flat-road benchmark reached 200.0 km/h in 18.49–18.54 s from a rolling 25 km/h start (V13 131.4 km/h). Sixth at 129.6–129.7 km/h, 5.36–5.42 s; first three braking downshifts target 8150–8200 RPM with unchanged 164 ms shift duration and overrev protection. Real roads, hills, poor grip and corners can limit speed.
- node tools/verify_200kmh_gearing.cjs checks current top speed, gearing, downshifts, reverse, shift lock, manual overrev rejection and no hunting. V13 historical sprint tests retain their original immutable runtime. node tools/verify_sprint_contract.cjs now follows the actual 200 km/h and braking trace; approved worklet remains byte-identical.
- V14 first-play fullscreen and sound defaults preserved. Native system fullscreen requires the browser to allow it.
- Actual flat projection with real stage surface profiles reached 200.0 km/h in Panzerplatte and Monte-Carlo tarmac, ~188 km/h Finnish gravel, ~160 km/h snow. Grip differences are retained rather than forcing identical terminal speeds.

V16 always-enabled menu soundtrack:
- Menu music no longer follows driving audio mute. The existing sound icon is labelled as driving sound; toggling it has no effect on the menu track. Music plays in the main preview/replay only, stops immediately on Drive Stage, and returns on re-entering the menu. Paused active race remains silent.
- When the browser denies initial autoplay (NotAllowedError), the main Drive Stage action becomes Enter rally; the first tap starts the selected soundtrack and requests fullscreen. The drive button returns on the first attempt; failed network playback cannot trap the player. No extra tap when autoplay is permitted.
- Eight production-entry regression tests verify the simulated browser autoplay refusal, first-tap recovery, independent driving mute, race/paused-race silence, and menu replay. Actual Chrome fixture simulated only the first autoplay refusal, then played the actual 202s MP3 natively on click; verified media time advances even with driving mute off, pauses immediately on Drive, resumes on return. Physical Android not available. V15 200 km/h and sprint worklet unchanged.


V19 rear-wheel handbrake drift:
- The former handbrake reduced yaw authority while applying a strong general deceleration. Rear-only braking now progressively locks the rear axle, reduces remaining rear lateral grip by up to 90% and preserves front tyre steering authority.
- A blended two-axle bicycle model calculates front/rear slip angles, friction-limited lateral forces, yaw moment, and lateral velocity during the skid. Releasing the brake restores rear grip progressively; countersteering remains effective. Normal non-handbrake physics are numerically unchanged.
- Run `node tools/test_handbrake_drift.cjs` for 27 surface/speed cases (40/70/100 km/h), left/right symmetry, centered braking, countersteer/release, step-rate consistency, four actual course corners, and recovery. The standard full-entry test verifies gamepad B/Circle is a handbrake during live driving, not a menu action.

V20 ballistic jumps, suspension and touchdown sound:
- Launch occurs when road curvature and speed make the required normal load negative. World-space vertical flight is integrated at 9.81 m/s², without a height cap or a road-following snap; airborne tyres generate no driving, braking or steering force. Horizontal momentum and body pitch carry through the jump, with limited aerodynamic drag. The live renderer follows the ballistic chassis, not the terrain slope.
- Continuous landing intersection estimates actual relative impact velocity. A damped spring compresses and rebounds, with camera shake and severity-scaled controller vibration. Landing is distinct from barrier contact and does not increase the collision tally.
- The landing serial reaches both the production AudioWorklet and native Web Audio fallback exactly once per significant touchdown. Tire/stone noise fades in flight, and a velocity-scaled bass thump, tire slap and metallic chassis resonance play on contact. Original V13 ground soundtrack remains sample-identical when no jump/landing is present; original V13 immutable worklet remains retained.
- Run `node tools/test_jump_landing.cjs` for analytic gravity, no in-air control force, impact velocity, damped rebound, single trigger, real worklet PCM at 44.1/48/96 kHz and native fallback envelope. `node tools/test_surface_feel.cjs` tests four shipped crests at 30 vs 100 km/h and two update rates. Browser audio fixture measured real primary/fallback outputs; physical Android output was not independently measured.

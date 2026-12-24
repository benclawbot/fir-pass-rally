# Actual-run cinematic replay

At the finish of a player run, Replay opens the recorded physics state. Choose Cinematic, Chase, Cockpit or Behind driver, with play/pause, restart, a scrub timeline and time skips. The replay tracks the actual car, gear, wheel angles, velocity, suspension, jump and landing events, handbrake, recoveries and race time. The finished player state and personal best remain unchanged. The old attract demonstration is labeled Stage preview, not a replay of the completed run.

The tape captures at the existing physics substep, stores approximately 3–4.5 MiB for a normal stage, and is bounded at 48 MiB (about 33m34s). Overlong or incomplete runs are not presented as complete replays; the current completed run is retained in memory until a new run or page reload. Seeks reset transient renderer history and audio event baselines so skipped collisions or landings do not replay as false noise.

### Cinematic coverage

![Actual cinematic angles from simulated runs](cinematic-replay.jpg)

[Native sequence with a fixed tripod approaching/passing the camera](cinematic-sequence.jpg).
The independent camera director uses the actual taped car positions and loaded terrain/scenery bounds to select grounded telephoto and pass-by tripods, moving front and side tracking, gimbal follow, oblique drone and occasional overhead shots. Each moving camera follows a planned continuous rail, with cuts only between identified shots and deterministic replay scrubbing. The official [WRC highlights reference](https://www.youtube.com/watch?v=A0_AfLeib5I) was verified by its metadata; footage was not used and this is a WRC broadcast-style interpretation, not a shot-for-shot reconstruction.

### Validation

- Eight actual completed stage drives, 15.94 km, 586 measured retained keyframes, 192 pose checks; real Fafe 2.64m jump/9.16m/s touchdown, handbrake and recovery. Test: `node tools/test_player_replay.cjs`.
- Final cinema camera regression: 32 stage/car combinations, three aspect ratios, 14,976 actual mesh projections, zero clips, minimum depth 1.011m, minimum terrain clearance .96m, zero tripod drift; maximum within-shot eye speed 24.40m/s. Every tested run had stationary roadside coverage, 1,325 of 4,992 time samples. 11 distinct shot labels/variants. Test: `node tools/test_replay_cameras.cjs`.
- Actual native renderer: 56 final captures across all eight stages, 17 programs/stage, zero GLES errors. The repository proof montage is rendered with the actual game engine, not generative concept art.
- Full hashed-entry keyboard/touch/controller tests passed for the live preview, driving, finish, view switching, pause, scrub, and return-to-result. Replay driver inputs cannot alter the finished stage or results; garage changes use a separate stage restart.
- Existing uploaded engine sample banks remain in playback; audio follows recorded RPM, gear and landing serial, without menu soundtrack. Physical controller/phone GPU/audio hardware unverified.

# Independent regression snapshot — Rally World (resident car swap; before new per-car top speeds)

- Candidate: 7ac87c386a546bf860bae9aaefffd6921c46c0b7926d45aac1ba088624c5af5d. Snapshot HTML points at a separately content-addressed copy of these exact bytes. Production V74 baseline: c29671174cffb493a203577db0f9474032ed4cb014b6d5d383bb8ff05357716a.
- Tests use the existing JS runtime/geometry/PCM assets and instrumented DOM/audio/GL where applicable. They do **not** measure native GPU FPS, real speakers/haptics, or physical hardware.
- Exact historical comparator JS and stage packs recovered from Sites checkout Git history into private QA copy only; SHA and commit provenance in archive-provenance.json and archive-pack-provenance.json. One supplied historical V73 filename has a divergent digest already present in the original checkout, explicitly recorded; not treated as an independently SHA-verified historical anchor.
- No gameplay source edits or publication by this QA worker. Later per-car speed tuning intentionally changes speed assertions; reproduce impacted tests against that final snapshot rather than claiming this is final speed evidence.

## Most important passing checks

- Direct integrated stage boot, one-action start, preview and same-stage restart across all 8 stages. One-action gamepad launch on 2 sample stages.
- Complete 15.94 km ordinary stage drives. Full actual loaded collision-mesh drive: all 8, zero contacts/recoveries. Complete replay capture/playback all 8. Turn signs 12/12. Hard barriers 4 chassis × 8 stages with frame cadence and lost-frame checks. Terrain-contact test sampled 12,880 points over 8 stages with zero mismatches reported.
- New direct V74/candidate physics parity harness: 6 cars × 6 real surface stations × 11 manoeuvres = 396 cases; 161,136 simulation frames; 6,123,168 exact state comparisons. Includes sprint, stationary redline, reversing safely with steering, brakes with/without assist, power turns, rear lever exit, manual downshift and jump. Per-axle traction-capacity and finite state checks.
- Historical-contract V46 pedal steering, braking and power-turn suite; V44 sensitivity/handling balance; V53 continuing-steer handbrake exit; auto-reverse; jump/landing; recorded launch; 200 km/h gearing before intentionally requested per-car speed change. 
- Replay cameras: 14,976 actual cam poses, zero clipping, no vertical overhead shots. Four cockpit meshes and varied aspect ratios, right-stick adjustments, menu reachability, vibration state/cancellation.
- Audio: 58 actual WAV decodes, 34 seamless loops, 1,872 sample coverage points + routing; native-worklet DSP logic sample rate tests; actual one-shot landing telemetry; 48 actual stationary launches; high-rev sample routing (20 upshifts, 200 downshifts) after template maintenance sync.
- Static brake lamp fixture updated only for new parameter name, sedanSpec: real rear lens mesh and analogue brake→chase output checks pass on 4 chassis.

## Legacy harness failures vs genuinely new issue

Reproduced on V74 control: stage-loader isolated slice missing lowTextureEntryV69; old integrated route/replay quick test requires synchronous fake audio resume; gamepad test expects previous menu focus order; early music fake DOM lacks getElementById; stage audio isolated slice lacks RallyWorld; aggressive crest script hits an Ouninpohja obstacle; old geometry count on Fafe no longer holds; old minimum >45° peak body slip is superseded by later handling decisions; the old pavement feedback test expects Panzerplatte slab joints which the user explicitly requested removed; V35 drivetrain fixture compares against historic braking and intentionally fails after later tuning. These are not candidate regressions. Current complete route and physics parity tests cover the core relevant contracts. Retain logs; do not silently label failed tests as passes.

New maintainability issue found: resident-car audio lifecycle change embedded in playable script but not source template; updated static lamp regex. Applying apply-source-maintenance.py updates the source class, hot-swap installer (recognises an already-upgraded template) and lamp fixture, not gameplay. Idempotence tested; an original-template rebuild and synced-template rebuild produced identical bytes. Both revised tests passed. Root was notified to integrate the patch.

See results.json, retry-results.json, baseline/logs/, logs/current-dynamics-parity.log, and individual logs as evidence.

## Suite totals

26 of 37 distinct checks passed, including two privately synchronized source/fixture tests; 11 historical harnesses did not pass. See above V74 control reproductions. No claims that all current game systems have passed native runtime testing.

# V46 – road feel, without the constant pavement buzz

On a smooth paved road there is now a small, regular tyre vibration. The packed-snow ruts feel stronger, the polished patches in Sweden stay quieter, and coarse gravel and forest roads still feel the strongest. Real surface irregularities, slab joints, wheel lock, gear changes, impacts and landings are separate cues. A bump can interrupt the wait between light pavement pulses. These feedback changes do not change road friction, steering or braking.

Controllers use both rumble channels. Phone vibration has no amplitude control, so the game varies pulse length and spacing rather than buzzing continuously. **Low** halves the controller strength and makes phone pulses weaker in duration and sparser. **Off** disables vibration; movement from the actual suspension and road remains visible. No surface rumble fires when parked or airborne; impacts are separate. Both interior and chase cameras use the same surface classification, with less visible movement in chase view.

## Measured in the playable code

The comparison uses 40 m of real stage geometry at the same 72 km/h, 60 samples per second over 2 s. The camera columns are mean absolute vertical movement attributable to road feedback, not total motion over the terrain. The phone figures are commanded vibration milliseconds per second (sampled API, not measured motor output).

| Sector | Controller weak, V45 → V46 (0–1) | Phone duty, V45 → V46 (ms/s) | V46 cockpit / chase movement (mm) |
|---|---:|---:|---:|
| Smooth Fir Pass tarmac | .016 → .039 | 0 → 38 | 0.54 / 0.23 |
| Vargåsen packed snow | .119 → .146 | 134 → 150 | 1.56 / 0.65 |
| Ouninpohja forest gravel | .212 → .212 | 199 → 182 | 2.25 / 0.91 |

Also sampled: Fafe's gravel/paved/gravel change, a rough Fir ridge, German concrete/slab joints versus a smooth tarmac link, Alpine ice, polished Swedish ice, Sardinian rocks and Welsh wet gravel. The comparison covers 14 sectors on all eight stages. A separate synthetic input/dispatch sweep confirmed smooth tarmac < packed snow < forest gravel at all 15 tested combinations of 7/15/35/72/108 km/h and 30/60/120 Hz. Run `node tools/test_surface_feedback_v46.cjs` from the repository root: it defaults to the entry named in the launch page, compares with the content-addressed V45 build, and exercises the real car, cameras, road data and vibration API calls. The older V44 suite retains its original silence requirement for V44/V45 and monitors the deliberate sparse paved pulses in V46. Actual vibration strength depends on the handset/controller, OS, browser and manufacturer calibration.

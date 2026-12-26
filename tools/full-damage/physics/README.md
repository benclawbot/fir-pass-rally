# V77 Full & severe damage: mechanical integration

The exact V76 JavaScript/WebGL2 game remains the base. This patch does not
replace assets, deform colliders, alter unrelated physics or change the existing
collision force solver. Its separate visual-renderer integration supplies
surface damage effects; this file covers only gameplay and state.

## Build and verification

```sh
python install.py /path/to/V76/dist/rally.js /path/to/candidate.js
node --check /path/to/candidate.js
node test_full.cjs /path/to/candidate.js /path/to/V76/dist /path/to/V76/dist/rally.js
node test_wheel.cjs /path/to/candidate.js /path/to/V76/dist
# also use the shipped V76 matrix:
node tools/damage/test.cjs /path/to/candidate.js dist dist/rally.js
```

Installer requires exact single anchors and refuses in-place overwrites.
Companion `full-methods.js` is required. Frozen physics-only source hash:
`5ab72f5f75a05b203a018be4eb0f1e58027ac97c70fb3ffe02faa320f2867484`.
The integrated render/UI build has a different hash, by design.

## Mode & state

- `getMode()` requested preference; `activeMode(car='player')` current locked mode.
- `setMode('off'|'surface'|'full',applyNow=false)`: choose next run. Immediate
  only when paused/free-roam caller chooses to apply now; this repairs current
  damage without world or chassis reset. Timed WRC and the optional Greenvale
  Sprint retain their current choice until reset.
- `eventTimed(T)` distinguishes WRC/Greenvale from free roam.
- Stable `state(car='player')` fields add `wrecked`, `wreckTime` (simulation
  seconds), `failure`, `criticalImpact`, `catastrophicZone` and
  `catastrophicSeverity`. `wrecked` is cumulative total reaching 1 even in
  Surface. A catastrophic zone only identifies a real single receiving energy
  at the hard profile reference, not total from a series of small impacts.
  Surface continues driving even at total 1 and does not change scoring.
- `state.health` derives engineTorque, frontGrip, rearGrip, steeringResponse,
  steeringPull (radians), rollingResistance (m/s²), punctureMask, rimMask,
  engineSmoke, immobilized and affected from the same authoritative zones.
  A display can inspect this theoretical state; `mechanical(car)` returns
  identity unless the current live car is in Full mode.
- At total 1 in Full, WRC/Greenvale marks `car.damageDNF` and `done`.
  The real Vl finish path never writes a DNF record. Full records use a .full
  suffix; ordinary Off/Surface records retain their existing keys. A successful
  Full Greenvale sprint uses its own .full key too. Started Full Greenvale
  blocks resident swaps to avoid a repair bypass; stage changes/restarts repair
  and lock the next preference.
- Free-roam Full wreck has no drive torque, no shift, and bounded drag and then
  repairs after 3 seconds, but only at a verified safe road pose. Search
  uses nearest road lane plus deterministic along-road alternatives, no
  traffic within 7 m, real scenery overlap check, road weight at least .85,
  not water/junction. If blocked, wait and retry every .35 simulated seconds;
  no teleport into an occupied space. World object, traffic controller,
  weather elapsed, clock/distance and road graph remain. Existing road recovery
  updates local sampled weather to the new actual pose; it does not restart
  the weather clock. Garage resident car swap already repairs by explicit
  car change and leaves world state intact.

## Force implementation

All healthy values are original. Multipliers are continuous after the spec
thresholds. Front .30→1 gives engine torque 1→.50 (both normal and skid demands);
rear .30→1 gives rear axle capacity 1→.70; side .30→1 gives steering response
1→.80. Wheel severity .40→1 gives a bounded steering bias toward the damaged
wheel side, front-weighted (max 5° equivalent across same-side wheels, less at
high speed). Puncture from .70 gradually reduces axle force capacity, adds
rolling resistance and keeps existing wheel support. Combined front/rear
capacity floors .60/.43 and steering response floor .80 ensure control; no
new velocity cap, no fictional three-wheel solver. Wheel 1 means rim-level
severity and structural wreck at total 1, not a falsely supported detached
wheel. Existing high-rev gear shift and reverse remain.

Two-vehicle damage still uses measured relative closing speed and the prior
reduced-mass half-energy convention; current NPCs remain route-following and
do not have a symmetric physical torque/response simulation.

### Actual wheel classification
A real low stage collision face must have vertical contact geometry
intersecting the tyre band (top between +.075 m and tyre diameter + .08 m,
bottom below hub height + .10 m), and the actual projected face segment must
overlap the wheel's contact ellipse based on model track, axle and radius.
Open World low static oriented boxes can qualify only if their actual model
bounds and placement height are available. Tall-wall normal alone does not
certify wheel contact; ambiguous witnesses retain body zone. Exactly one
zone receives each episode increment; low wheel evidence is diagnostic.
No manufactured roof or glass-level physical hit. Cabin glass/lamp visual
treatment is separately cosmetic; no claim that 2D solver certifies glass.
Landing remains one real airborne-to-supported event with four equal
supported-wheel shares.

## Replay

Run tapes retain the locked mode, DNF result and a sparse checkpoint only
when damage sequence or instance changes, capped at 4096 (invalidates replay,
not race result, if exhausted). Each checkpoint includes exact persistent
zones, seed, stamps, wear/failure and catastrophic status, immutable so
seeking cannot mutate live data. Binary search on simulation time finds the
most recent state; separate replay instance binding does not re-emit collision
events. On backward seek prior deformation state and stamps restore exactly.
Existing typed motion tape byte count preserved, separate estimated JS
damage checkpoint bytes exposed. Future dedicated transient debris trajectories
and replay physics/audio effects are not included by this state patch.

## Evidence (actual production solver, not fake chassis)

`test_full.log` JSON: 18 exact healthy baseline vs Off/Surface/Full traces
(six cars × three cadence rates), six force/steering/reverse/axle tests, twelve
real packed Panzerplatte hard impacts across four rally chassis × 30/60/120Hz,
exact severe Off vs Surface traces with cosmetic wreck, Full DNF + backward/
forward replay state and no record write; six actual Open World guardrail
wrecks repaired at 3.0 sim seconds at road lane weight ≥.85 without NPC
overlap or world/traffic/weather-clock reset. Full and Surface record keys tested
through the shipped finish function with DOM/storage adapters.

Position-controlled component tests inject a calibrated synthetic contact
severity, then drive the actual solver. At five seconds WOT from rest:
Subaru 116.4→95.2 km/h, Audi 117.1→95.7, Toyota 130.7→104.7, Hyundai
110.8→92.2, BMW 117.9→96.3, Ferrari 161.8→128.4, each for .65 front damage.
Reverse remained functional and rear .65 injury measured lower real skid
axle capacity. Both puncture directions correct.

`test_wheel.log`: genuine low stone face near Fafe station 261.715,
actual side-slide contact at 18 m/s produces FL .218434 damage, measured
low face top +.07689 m, actual projected normalised wheel footprint distance²
.23674. Off and Surface produce exactly equal physics, one contact event.
Four controlled genuinely separated repeat trials (reposition only between
trials) use the actual collision solver each time; 4×.218434 → FL/total
.873737, one punctured left-front tyre, steering pull −2.76°, rolling
resistance .869 m/s², **not wrecked**. This confirms a real collision route
to Full mechanical puncture rather than synthetic state alone.

`surface-regression-final.log`: V76's real 96-fixture four-rally-car matrix,
six real OW guarded collisions, math and landing regression. No new
collider response or unrequested drive change in Off/Surface/healthy Full.

Physical PC FPS, GPU and real-world crash-engineering accuracy are not
claimed by these Node VM and packed-geometry results. Independent browser
and renderer QA provide additional release evidence. The damage model is
game tuning; no hardware/physical crash simulation.

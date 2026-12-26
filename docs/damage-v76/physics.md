# Rally World — Surface damage state and contact telemetry (V75 base)

This is a **cosmetic-only** damage adapter for all six playable car assets.
No collision, drive force, tyre grip, speed, steering, event timing, score,
recovery pose, suspension, traffic routing or audio force is modified.
The live render integration is supplied separately. The original body packs
and main game source are not edited by this installer.

## Build / test

```
python tools/damage/install_damage_physics.py /path/to/dist/rally.js /path/to/damage-candidate.js
node --check /path/to/damage-candidate.js
node tools/damage/test.cjs /path/to/damage-candidate.js /path/to/dist /path/to/dist/rally.js
```

The installer checks every exact V75 anchor once, refuses an in-place install
and rejects an already-patched input. Keep its companion damage-core.js beside it.
The test loads the actual production game script into Node VM, loads all the
actual packed WRC stage meshes, and runs the production Sn.tick solver. Open
World tests boot the full WorldRender definitions, register real packed assets
through a no-op GPU interface and use a real guardrail collider and route-following
BMW. This is not a GPU or browser FPS benchmark; independent live rendering and
a physical integrated-graphics PC benchmark are needed.

## Mode and state

- `?damage=off` selects Off at boot; otherwise this prototype defaults to Surface.
- `getMode()` returns requested setting; `activeMode(car='player')` returns
  active session mode. `setMode('off'|'surface',applyNow=false)` chooses the next
  run. Pass true to apply immediately if a live Open World car exists, clearing
  only its damage state. Timed-event damage mode is locked until reset.
- Stable `state('player')` or `state(actualSnInstance)` returns current car
  identity/profile, nine direct normalized zones, structural total, glass
  severity, seed, sequence, detached bits, max four local stamps, bounded 512
  positive-delta event descriptors, and lastContact (including zero-damage
  impacts). No state copies per frame. New stage reset = repaired. Successful
  resident-model commit = repaired new instance; the original car, world pose,
  clock, weather, traffic, route and physics remain unchanged if a model swap
  fails before commit. A clean frozen state is handed to non-live instances
  including the existing replay. Replay-specific damage reconstruction, saving
  exact damage-mode metadata and damage repairs at a dedicated garage button
  remain follow-up items.
- Read-only diagnostic `profiles`, `severity(profile,v,factor,massB)`, and
  `closing(...)` can be unit-tested independently. State owns no physics forces.

## Car references

Mass is a game energy-normalization input, not an alteration of the solver
mass. Durability values use the proposed spec starting class values, not actual
crash test results. Body bounds for the four rally chassis are those already
measured from the source assets in RallyBarriers; road cars use nominal packed
asset extents. Existing collision geometry is unchanged. Roof, wheel-specific
horizontal impact, glass, and detached parts are not certified by present
horizontal collision model (only actual suspension landing distributes wheel
damage). Do not represent estimates as measured collision energy.

| Asset | kg | threshold / saturation km/h | toughness | provenance |
|---|---:|---:|---:|---|
| Subaru Impreza 22B STi | 1270 | 20 / 140 | .9 | [STI 1998 heritage](https://www.sti.jp/brand/heritage/1998/impreza-22b/) vehicle reference |
| Audi Pegasus 3 rally concept | 1400 | 20 / 140 | .9 | fictional [asset creator](https://sketchfab.com/3d-models/2025-audi-a3-sportback-pegasus-3-rally-car-c011c3de96d0439eafc27351db386dbb); [2025 A3 35TFSI hybrid running mass proxy](https://media.audi.com/is/content/audi/country/fr/assets/fr/gamme/tarifs/a3/2025/2703/Tarif-A3-Sportback-et-PHEV-Berline-allstreet-MY25-030325.pdf#page=47) |
| Toyota GR Yaris Rally1 | 1260 | 20 / 140 | .9 | [Toyota Gazoo Racing 2022](https://toyotagazooracing.com/jp/eventexhibition/tokyoautosalon2022/lineup/car003/) |
| Hyundai i20 WRC (first generation) | 1200 | 20 / 140 | .9 | regulatory-minimum proxy from [FIA Appendix J Art.255A](https://argent.fia.com/web/fia-public.nsf/4625FD585E360371C1257953004BABDB/%24FILE/255A%20%282012%29.pdf#page=15); not a weighed game mesh |
| BMW M4 F82 | 1537 | 20 / 150 | 1 | [BMW UK M4 M-DCT 2014, p.27](https://www.press.bmwgroup.com/united-kingdom/article/attachment/T0184062EN_GB/270493#page=27) |
| Restyled LaFerrari concept | 1500 | 20 / 150 | 1 | running-mass gameplay estimate for model asset, not manufacturer claim |

NPC BMW and Ferrari use the same reference masses. Their identifiers and
heading-derived velocities come from live route-following traffic; only
the player's persistent damage is implemented. Symmetric NPC energy calculation,
NPC damage visualization, and dynamic NPC impact response are not implemented.
The existing kinematic solver still reacts to player velocity, so telemetry
reports a relative-energy **estimate**, not physical transfer of the full
energy to each object.

## Contact adapter limitations

The static contact energy uses SI and reduced mass for two vehicles, with
the spec's half-energy convention. Actual stage contact normals and pre-impulse
velocities, including yaw × contact arm, are measured directly in the shipped
SAT resolution. Open World uses the existing capsule collision witness and
heading-derived NPC velocity. Reported contact height is approximate because
both horizontal solvers do not solve a 3D pressure point. `solverImpulseDeltaV`
is the original stage solver's unit-velocity correction, not an impulse in N·s;
the true impulse field remains null. Flexible post factor .08, climbable low
rock .15, anchored safety net .32, other rigid obstacle factor 1. Neither
stage nor Open World gets any new physical collider or depenetration force.

Episode pool bounded at 32 active/recent bodies (saturated pool drops new
episodes rather than repeatedly counting a scrape). Adjacent stage faces
sharing an edge and contiguous Open World guardrail sections are joined within
an active contact. More severe contact applies only the increment above prior
peak. Fresh contact requires explicit footprint departure beyond 0.25 m and
at least 0.2 seconds since last contact. Horizontal stage proxy contacts use a
conservative broad separation bound. True airborne-to-supported vertical
transition above 8 m/s creates one event, divided among the four supported
wheels because the present solver does not individually timestamp their
touchdown. Surface mode never wrecks mechanically. No independent 3D roof,
lamp, windscreen damage claim, no detach, no bent-wheel dynamics.

Mode/state is tested through the physics entry used by the game, not a fake
motion model. Actual player controls, GPU passes and frame pacing are tested
by the renderer/independent QA team separately. Stage cadence uses the original
integrator; the legacy Fir Pass run has a small pre-existing cadence dependence,
so compare baseline and candidate at the same cadence.

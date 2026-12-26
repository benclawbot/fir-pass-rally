# Regional trials — isolated next-release candidate, not in V75

The independent patch extends Open World without reloading any resident world.
It does not change stage physics, WRC, weather progression, traffic, exterior
assets, streaming workers, renderer, or the existing Greenvale Sprint.

## Playable slice

Eight events are defined by validated distances along actual authored edges,
not new roads or invented locations. Routes start and end away from junctions.
Directed checkpoints are approximately 46 m apart, at the authored road centre,
with tolerance appropriate for the road width. These are local personal bests,
not secure online leaderboards.

| Trial | Region | Road | Distance | Elevation |
|---|---|---|---:|---:|
| White Ridge Frost Run | White Ridge | Snow | 2.49 km | +40 m |
| Highland Hairpins | Highland Pass | Tarmac | 2.40 km | +42 m |
| Pinehaven Forest Sprint | Pinehaven | Gravel | 2.66 km | -2 m |
| Lake District Lakeside Sprint | Lake District | Tarmac | 1.715 km | -75 m |
| Copper Creek Ascent | Copper Creek | Gravel | 2.10 km | +176 m |
| Saffron Dunes Sprint | Saffron Dunes | Tarmac | 1.68 km | -49 m |
| Redstone Canyon Sprint | Redstone Canyon | Gravel | 3.09 km | -2 m |
| Sunset Mesa Ridge Run | Sunset Mesa | Tarmac | 2.65 km | +38 m |

Production geometry yielded these figures. These are original game routes,
not real-world motorsport stages. Copper Creek uses the time-trial timer
with a genuine climb exceeding 170 m.

## Player experience

- Start pins T (time trial) or ▲ (hill climb) on the existing map. Click a pin
  or select it from the picker. The selected route is highlighted and its
  distance, surface, elevation difference and per-car PB shown.
- Near a trial, a HUD notice identifies it. Opening navigation selects a nearby
  trial automatically, but never starts the timer or forces progression.
- Navigate to trial retains position, clock, weather, traffic, and the resident
  world. GPS guides to staging 32 m before the gate. Arriving from the WRC/main
  menu performs only the necessary first Open World launch, at the staging
  point and facing the correct direction.
- Cross the start gate forward to begin. HUD displays next gate, distance,
  current time and chosen car PB. GPS follows the exact authored event route
  instead of rerouting to a shortcut. No artificial traffic/physics assists.
- All checkpoints in order are mandatory. Fractional gate crossing within
  fixed 120 Hz physics steps provides timing independent of rendering FPS.
  Pause freezes timing. Ordinary driving mistakes cost time; recovering or
  changing car makes an attempt unranked, without resetting the world.
- Finish preserves free drive, shows the time/PB. Leave trial restores the
  prior GPS route. Retry means navigate back, not a reload. Another event
  cannot be armed during the older Greenvale Sprint, preventing two clocks.
- Gamepad Y cycles the picker, A activates the selected event; ordinary map
  controls remain available when the event picker isn't active.

## Performance

Immutable route/checkpoint geometry is cached once per world, lazily built on
opening the map or selecting an event. Inactive trials add one flag check to
physics. Proximity scans 8 points every 600 ms. Active trials perform one
O(1) gate test per physics tick, reusing scratch points. There are no per-frame
raycasts, world copies, new 3D draw calls, meshes, shaders, particles or fetches.
Pins use Canvas2D only when the map redraws; active HUD updates up to 8 times
per second. Local storage is limited to infrequent UI and timing events. No
change to road, traffic, suspension or rendering budget.

This first slice uses map pins, HUD, and real road checkpoints, not physical
3D gates at every route. Physical signs/arches should follow as an instanced
tile-overlay pass using existing Greenvale assets after performance validation;
do not duplicate world geometry or bake UI/event state into terrain workers.

## Validation and integration

- trial-core.js: immutable event data, edge paths, gate/timer/PB state.
- trial-ui.js: map selection, proximity notice, GPS and resident lifecycle.
- install-trials.py: guarded patch; fails without overwriting target if any
  expected anchor is missing or ambiguous.
- test-trials.cjs: production-bundle geography, 120 Hz synthetic drive for
  every event, gate direction/lateral checks, interpolated time, per-car PB,
  faster replacement, reverse/skip/teleport rejection, recovery/swaps.
- test-trial-ui.cjs: production UI module VM fixture; opt-in, proximity, pins,
  hot-swap delegation, GPS, recovery/cancel, initial-entry deep link, no extra
  current-world launch.
- trial-qa.json, ui-qa.txt: passed reports. No physical gameplay/browser FPS
  claims, no release, no edit to V75.

Apply only to a copy of the candidate bundle from this directory:

    python3 install-trials.py /path/to/candidate/dist/rally.js
    node --check /path/to/candidate/dist/rally.js
    node test-trials.cjs /path/to/candidate/dist/rally.js
    node test-trial-ui.cjs /path/to/candidate/dist/rally.js

Release gate: browser screenshot of map and driving HUD in two biomes;
drive at least one event with real controls (forward/reverse/skip/recovery),
check retry and leave controls, car selection and gamepad picker, inspect
crowded map labels, measure P95 frame time against PC-stability version.
Update content hash/service worker/repository only after complete review.

## Subsequent event types

1. Speed traps: fixed directed road gate, measure interpolated signed speed
   on crossing, save max speed per vehicle. No timer or restart.
2. Drift zones: contiguous curved road section. Score lateral slip while
   progressing inside its boundaries above minimum speed. Penalize impacts,
   reversal and stopping, cap excessive spin so donuts cannot win. Read
   existing slip, velocity, surface and contacts; never override handling.
3. Discoverable races: separate rules service, bounded local AI participants
   using existing driving and traffic systems. Begin after opt-in, score
   ordered checkpoints, finish rankings, respect CPU budget. Do not create
   always-active global AI physics.
4. Further hill climbs and time trials: verified graph sectors or contiguous
   multi-edge routes at genuine junctions; version PB keys when layouts
   change. Weather categories may get separate records later if desired.
5. Physical signage: reuse lightweight instanced marker/arch assets near start/
   finish points, streamed by world position and visibility. Add a strict
   marker budget. Avoid creating collision blockers unintentionally.

All modes remain optional, non-linear and independently cancellable.

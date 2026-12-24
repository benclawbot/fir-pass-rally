# V38: less snap oversteer when braking and turning

The prior skid model could switch to full drift balance with only a partial lever pull. Once the car had started to slide, its body angle could keep the drift setup active and add same-direction steering lock at speed. In a reproducible Works/gravel maneuver, a 0.28 s full lever pull with 15% foot brake ended at just 9.6° sideslip, then continued rotating to 49.85° with the steering released. V38 peaks at 18.51° and ends within 0.33° of straight under the same inputs.

## What changed

- Account for simultaneous steering demand and service braking. Preserve more rear lateral reserve when the player is trail-braking; instead of an abrupt spin, the front will run wide if it is asked for too much braking and turning at once.
- Give the hydraulic lever a progressive rise and proportion its balance change to pull depth. A full pull still really stops rear-wheel rotation; it never applies front-brake torque.
- Remove the slide-angle-induced increase in same-direction steering lock at speed. Allow extra steering travel for a genuine low-speed hairpin or intentional countersteer.
- On releasing the steering after a lever pull, the front wheels can self-align toward the front contact velocity. Explicit steering overrides this. There is no instantaneous heading or velocity reset. The previous countersteer brake assist still requires actual countersteer from the driver. Full, long pulls can still spin a car, especially on loose surfaces.
- The actual rack correction animates the steering wheel and gloves and is recorded in the replay tape. Race, preview and replay use the same geometry.

## Measurements

`node tools/test_braking_balance_v38.cjs` runs the real shipped simulation against the immutable V37 runtime. The following are arithmetic means of **peak absolute body sideslip across the maneuver and release** over four cars and nine real surface samples. Inputs start with 0.35 s of turn-in. Controlled flat road geometry isolates the tyres. These are game-simulation measurements, not real-car telemetry.

| Input | V37 | V38 |
|---|---:|---:|
| 65 km/h, 55% service brake, 65% steer | 6.77° | 3.00° |
| 75 km/h, 80% service brake, 85% steer | 8.25° | 3.58° |
| 85 km/h, 45% service brake, 65% steer | 4.41° | 2.79° |
| 50% handbrake, 0.45 s, 65 km/h | 34.49° | 13.74° |
| Full handbrake, 0.45 s, 65 km/h | 63.70° | 37.70° |
| Full lever tap, 0.28 s with 15% foot brake, 80 km/h | 47.69° | 17.28° |
| 55% foot brake + 80% lever, 0.55 s | 52.03° | 30.86° |
| Full lever and full steer, 0.65 s, 80 km/h | 109.58° | 64.71° |

- All 288 matched input/car/surface cases have less peak sideslip, and maintain genuine steering authority. 288 mirrored cases, 108 direct-brake cases with assist disabled, and 144 additional 30/60 Hz comparisons pass.
- All 144 complete straight stops, at 45% and 100% service brake and with assist on/off, match V37 on every sample of velocity, distance, gear, engine RPM and wheel rotation/slip. 72 full-lever cases check rolling fronts and actually stopped rear wheels.
- 16 unmodified, full-geometry hairpins (Monte Lerno, Turini, Panzerplatte and Ouninpohja across all four cars) complete with **zero contacts**, 26.3°–35.4° peak drift, and less than 3° residual sideslip at exit. 396 unwinding cockpit frames match the recorded rim transform.
- Earlier V22/V30 checks specified minimum drift angles to prove those versions had *increased* rotation. V33 grouped a minimum held angle and catch quality in one historical assertion. Those minimum-angle targets are not V38 goals; the V38 suite separately tests actual rear lock, useful rotation, catch and release. The older tests and archived runtimes remain intact.

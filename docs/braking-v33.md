# V33 braking and hydraulic handbrake

## Behavior

The player can choose **Pause → Brake assist: on/off**. On is the default and keeps threshold-pressure help suitable for touch, keyboard, or a controller; Off uses direct pedal torque and the stage's fixed brake-balance setup, with no threshold pressure clipping or brake-generated catch correction. The preference is saved on this device. This is a game option, not an assertion that a real Rally1 car has ABS.

V32 applied service braking proportional to road grip, limited both axle torques before they locked, and always animated the front wheels at their rolling contact speed. It also applied a linear rear lever torque that locked the rear axle at similar lever positions across road surfaces. V33 keeps road friction and brake hydraulics separate and represents the actual spinning state at **both axles**. Partial braking creates actual longitudinal tyre slip. Hard braking can stop the front wheels, consuming the lateral grip needed to steer. The rear lever has a smoothly graded force curve, acts only at the rear hubs, and disconnects their drive torque; a straight pull does not invent yaw. A steered pull rotates the body because front and rear contact forces differ. Full pressure can still cause a spin if held too long at speed.

- Front/rear contact vectors are constrained by each tyre group's combined longitudinal/lateral grip budget; slip reduces available grip after the peak. The axle wheel speeds animate the actual wheels and tyre spray. Grip, steering angle, rotational inertia and the lateral velocity at each contact patch all affect force.
- Weight transfer derives from actual acceleration and a simplified surface-specific CG moment arm (lower tarmac ride height than rough-road setup). Braking loads the front; release and throttle restore rear load. **Off** uses a fixed 65% front / 35% rear nominal brake hardware balance (67/33 on the Alpine/German stages); these are modeled setup values, not manufacturer specifications. **On** uses a load-sensitive, bounded threshold-pressure assist, but sustained near-full pedal can still lock the front.
- The lever completely bypasses any service-brake assistance; partial pull can remain below lock on firm surfaces yet lock on snow/ice. The former ordinary-correction high steering-lock boost is gated to a real handbrake slide; deliberate opposite lock remains available.
- Off disables the existing brake-generated catch correction after a high-speed handbrake slide. The player must modulate braking and countersteer; physics and steering mapping still remain intentionally simplified for a game.
- On the legacy Fir Pass (rain-soaked tarmac, no stage metadata), only the service-braking longitudinal friction ellipse narrows progressively, by up to 17%. This intentionally preserves the previously tuned lateral/acceleration/lever-only behavior while representing the wet road's longer stopping distance.
- Airborne brake inputs may slow wheel rotation but cannot apply tyre braking or lateral forces to the airborne chassis. Landing resumes contact forces. Stationary brake/throttle staging, redline sound, normal reverse, and gearing are unchanged. Existing controller rumble now responds to front slip as well as rear lock.

The simulation is a compact two-axle approximation, **not a vehicle homologation model or validated set of real-car tyre telemetry**. It does not model four separate hydraulic calipers, individual differential internals, detailed tyre construction, or changing tyre temperatures.

## Primary references

1. [FIA 2026 Appendix J, Article 262, Art. 803, pp. 70–71](https://www.fia.com/sites/default/files/262_2026_jt-mr.pdf#page=70): Rally1 technical brake regulations prohibit anti-lock braking; the following page permits a driver-adjustable front/rear brake-balance device. The regulation's general driving-aids section likewise prohibits ABS/ESP. V33 therefore distinguishes the optional **game** assist from direct brake torque.
2. [Team O'Neil Rally School — Rally Driving Techniques and Braking Explained](https://teamoneil.com/blog/rally-driving-explained-1/) (2020): the school's instructors distinguish low-speed hydraulic handbrake rotation, progressive trail braking, and overlapping throttle/left-foot braking.
3. [Team O'Neil — Weight Transfer](https://teamoneil.com/blog/weight-transfer/) (2021): braking loads the front and unloads the rear; release, countersteer and throttle restore rear grip.
4. [Team O'Neil — Hydraulic Handbrakes](https://teamoneil.com/blog/hydraulic-handbrakes-for-rally-rallycross-and-drift-cars/) (2020): a typical rally hydraulic lever independently actuates the rear circuit, so front braking must not be engaged by the lever itself.
5. [G. Callea, SAE 2004-01-3530, Race Car Tire Modeling](https://saemobilus.sae.org/papers/race-car-tire-modeling-a-simplified-approach-vehicle-dynamic-analysis-real-time-simulation-2004-01-3530): race tyre force modeling combines normal load and longitudinal and lateral contact-patch slip. See also [B. Raymond, SAE 2011-01-0094](https://saemobilus.sae.org/papers/tire-force-ellipse-friction-ellipse-tire-characteristics-2011-01-0094) for the limitations of a simple friction ellipse. V33 uses a bounded game approximation.
6. [Toyota Gazoo Racing — 2024 GR Yaris Rally1 details](https://toyotagazooracing.com/wrc/cars/2024/): tyre, brake and suspension setups differ between asphalt, gravel and snow; rough stages use greater ride height.
7. [Bosch Mobility — Antilock braking system](https://www.bosch-mobility.com/en/solutions/braking-systems/antilock-braking-system/): a true ABS repeatedly modulates hydraulic pressure based on measured wheel speed. V33's On mode is driver-help pressure limiting, **not** a full ABS controller.

## Repeatable measured results

Works Sedan, level test lane retaining the original stage's surface, 100 km/h to below 0.65 km/h, full service brake, 120 Hz physics. These are **game measurements**, not real-world figures.

| Surface | V32 distance | V33 assist on | V33 assist off | 55% handbrake rear lock after 0.7 s |
|---|---:|---:|---:|---:|
| Monte-Carlo asphalt | 28.49 m | 29.52 m | 28.99 m | 9.7% |
| Ouninpohja gravel | 33.15 m | 35.37 m | 35.01 m | 15.9% |
| Sweden snow | 42.81 m | 45.14 m | 44.78 m | 100% |
| Monte-Carlo ice | 57.41 m | 59.00 m | 59.13 m | 100% |
| Wet Fir Pass | 27.13 m | 33.76 m | 33.45 m | 9.0% |

Wet Fir now brakes farther than dry Turini in both modes (33.76 vs 29.52 m with assistance on, 33.45 vs 28.99 m off). Snow and ice with assistance Off show locked front **and** rear tyres under sustained full brake. With the brake released, wheel speeds recover toward rolling contact speed; under full low-grip lock the car turns much less than when the driver modulates pressure. Both modes preserve left-foot throttle overlap. Full handbrake alone shows zero brake torque at the front, while the front wheels keep rotating. On a real Monte Lerno 55 km/h hairpin script, Works Sedan peak sideslip changes from 37.24° to 34.86°, exit stays close to 42.5 km/h; maximum lateral offset moves from 1.57 m to 2.28 m, without a contact. All four actual chassis finish this probe cleanly.

## Validation

- `node tools/test_braking_v33.cjs`: all four vehicle presets × five surface stations, both assistance modes at 30/60/120 Hz, full/partial service brake, actual front/rear slip/lock and two-axle friction limits, graded rear-only lever, pressure/weight transfer, signed mirrored steering, low-grip lock steering loss, left-foot overlap, release/countersteer recovery, and a matched real hairpin.
- `node tools/test_full_geometry_drive.cjs`: eight full loaded routes, 15,940 m, zero wall contacts or recoveries. `RALLY_BRAKE_ASSIST=off node tools/test_full_geometry_drive.cjs` runs the same driver unassisted; that run also completes 15,940 m with zero contacts or recoveries.
- Existing V30 handling: 36 car/surface profiles, 32 real bends, normal turn-in, digital correction and drift catch. Existing V22 rotation, surface and crest, V20 jump/landing, V32 stationary launch (48 scenarios), and feedback (320 scenarios) tests pass.
- Full shipped entry with gamepad instrumentation verifies that the new menu action is reachable and toggles the driving input, stored value and pressed state. Physical controller/speaker and real-driver feedback remain unverified.

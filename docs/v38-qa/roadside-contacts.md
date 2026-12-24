# V38 · Flexible guide poles and finite roadside impacts

## Physical behavior

- Skinny delineators, snow/ford poles and flexible road markers use a low finite effective bending resistance (10–16 kg, a simulation parameter rather than a measured material mass). The continuous collision sweep gives a small opposing impulse and an eccentric yaw response. The car can continue past the pole rather than being pinned to an invisible wall.
- The original mesh bends down in the contact direction, stays down while occupied by the car, and dampens upright once the rear bumper has cleared. Heavier signs stay folded after impact, while a low stone is handled through finite contact and real wheel/underbody height support. Large walls, hinkelsteins, guardrails, fences, trees and buildings retain the solid-body solver; a hard wall immediately behind a yielding object is still solid.
- Pole animation is local to the run. The terrain vertex-buffer update changes only the original prop's tiny vertex range. Replay time uses the same recorded bend-and-release events; reversing through replay restores the upright mesh exactly. Restart and other cars have independent prop state.
- Vibration intensity follows the measured contact severity rather than playing the same heavy crash response for every object.

## Validation

`node tools/test_roadside_v38.cjs` exercises actual shipped stage geometry and the four cars:
- 40 packed-object contacts in eight stages; 28 pairs against an identical lane with the flexible pole removed. At 70 km/h entry the maximum extra speed loss due to a flexible pole was **0.808 km/h**. At the Fir Pass 437 m marker the former rigid solver stopped the car; V38 retained 66.4 km/h at contact (normal road speed losses included).
- Left/right bumper contacts gave opposite measured yaw rates (+0.040/−0.043 rad/s). Reverse, 20/30/60/120 Hz and airborne clearance passed.
- Stop on the pole for 1.5 s: no repeated impulse or premature rise. Once clear, it springs upright and can be hit again. Replays, restart, recovery and other cars preserve the correct run-specific state. 13 exact-range vertex-buffer writes were validated.
- `node tools/test_side_barriers.cjs`: all 32 stage/chassis hard contacts and 4,516 unobstructed centreline drives, actual concrete, reverse and scrape, high clearance and low blocked flight, including a lost 200 ms frame at 200 km/h.
- Native renderer trace: same actual game renderer, 17 linked programs, 7,766 real draw/state commands, no GL errors. Physical phone/controller motors and FPS are not claimed.

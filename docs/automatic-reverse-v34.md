# V34 automatic reverse

**Automatic gearbox:** release the accelerator and hold the service brake alone at a stop to select reverse. The steering input may be held in either direction. Once R engages, the brake trigger/pedal controls reverse power. The forward accelerator brakes reverse motion first and selects forward only when the chassis has almost stopped. The rear handbrake remains separate.

**Manual gearbox:** the service brake remains a brake. Shift from first to R or use the explicit reverse control; then apply throttle. No automatic direction changes are imposed in manual.

## Regression fixed

The V33 automatic-reverse gate required steering input below 10% and brake input above 22%, so a player holding steering or lightly pressing an analog brake trigger could remain in first gear indefinitely. Also, the previous stationary launch latch held the car indefinitely after a throttle release while the brake stayed on.

V34:
- Accepts brake-only requests above a deliberate 12% pedal threshold, including simultaneous steering.
- Requires continuous brake-only input for approximately 0.34 seconds with the **whole chassis speed below 0.27 m/s** and grounded, not just low forward speed. This prevents changing direction in a sideways slide or airborne.
- Preserves brake-first plus throttle staging, including recovery from rolling automatic reverse, and the existing engine limiter. Holding the brake while briefly lifting throttle still permits repeated throttle blips. If brake-only is held continuously for approximately 1.35 seconds after a launch, automatic reverse engages. Releasing/reapplying brake instead restores the ordinary 0.34-second direction request.
- Reverse-to-forward also requires the grounded chassis to slow safely. No vehicle ratios, traction, steering, audio or braking force coefficients were changed.

A small reverse pedal input on polished ice can engage R without immediately overcoming the game's existing rolling resistance; applying somewhat more pressure moves the vehicle. This is not a failed gear selection.

## Verification

`node tools/test_auto_reverse_v34.cjs` runs production physics for all four actual vehicle presets, two brake-assist settings, five authentic surface stations, and 30/60/120Hz frame cadence. Checks include stopped and moving reverse requests, mirrored steering, analog partial brake, deliberate brake taps and dead-zone, safe forward re-engagement, manual direction operation, stationary launch redline, short blip gap and sustained brake-only request, and airborne guards.

The prior V33 runtime is loaded unchanged to reproduce the three original failures in the same test. The full routed entry/gamepad fixture `node tools/test_stage_entry.cjs --gamepad` exercises reverse while steering via analog trigger, keyboard and touch, in both brake-assist modes. Existing `tools/test_launch.cjs` and `tools/test_launch_recorded.cjs` retain their stationary launcher checks; all 48 recorded-launch scenarios pass.

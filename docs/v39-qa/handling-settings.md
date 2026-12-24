# V39 · Driver handling adjustments

Pause the stage and use the two independent five-notch sliders. The default center positions recreate V38.

- **Steering sensitivity (Very low, Low, Normal, High, Very high)** changes analog response shape and how quickly the steering rack approaches its requested position. Digital keyboard steering still reaches the available lock; sensitivity changes its transient response. Low makes tiny corrections easier; High gives more immediate response.
- **Handling balance (More understeer, Understeer, Balanced, Oversteer, More oversteer)** changes cornering behavior and axle lateral capacity/stiffness while preserving straight-line brake and wheel lock behavior. Understeer means the car turns less and holds the rear more firmly; oversteer means it turns more readily with more rear movement.
- Both settings persist in the browser and can be changed independently. On a joypad, focus a slider, use left/right to change its value, and up/down to move to another control. **Reset handling** restores just these settings, leaving brake assist, gearbox and vibration as chosen.
- The stage preview retains its existing V38 autopilot tune. Live races use the selected values; replay records the physical poses of that actual drive.

## Measurements

The shipped entry was compared against V38 over four cars and nine real surface profiles, with the same test inputs at all five notches.

| Controlled probe | Notch −2 | −1 | Default | +1 | +2 |
|---|---:|---:|---:|---:|---:|
| 70 km/h half-stick turn, body heading (degrees) | 10.39 | 14.31 | 17.66 | 19.82 | 20.98 |
| 65 km/h 0.22 s digital steer, heading (degrees) | 1.72 | 2.00 | 2.29 | 2.58 | 2.84 |
| Ordinary cornering balance, body heading (degrees) | 10.64 | 11.59 | 12.72 | 14.08 | 15.77 |
| Hard braking and turning, peak sideslip (degrees) | 0.84 | 1.25 | 2.15 | 3.78 | 8.33 |

288 default trajectories exactly match V38, 1,080 straight-braking cases are unchanged, 216 response curves move monotonically across settings, 180 full-handbrake cases retain rear lock with rolling front wheels, and 144 mirrored trials pass. Tests use the actual game solver rather than a separate approximation.

Run `node tools/test_handling_options_v39.cjs` for the driving matrix and `node tools/test_stage_entry.cjs` / `node tools/test_stage_entry.cjs --gamepad` for the complete shipped page initialization, persistence, range edit, reset, navigation and actual control dispatch. The managed browser lacks suitable WebGL2/hardware; physical controller and handset feel are not asserted.

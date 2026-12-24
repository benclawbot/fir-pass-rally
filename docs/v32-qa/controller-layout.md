# V32 rally controller layout

The primary gear buttons follow the controller preset documented by [Electronic Arts' EA SPORTS WRC controller support guide](https://forums.ea.com/discussions/wrc-general-discussion-en/ea-sports%E2%84%A2-wrc-controllers-and-peripherals-support/8342926). Fir Pass uses equivalent Xbox and PlayStation positions under the Web Gamepad standard mapping; it also retains the older shoulder paddles as alternatives.

| Control | Xbox | PlayStation |
|---|---|---|
| Upshift | A or RB | Cross or R1 |
| Downshift | X or LB | Square or L1 |
| Handbrake | B | Circle |
| Accelerate | RT | R2 |
| Brake / automatic reverse at rest | LT | L2 |
| Cycle the camera view | Y | Triangle |
| Steering | Left stick or D-pad left/right | Left stick or D-pad left/right |
| Recover | D-pad down | D-pad down |
| Hide/display controls | D-pad up | D-pad up |
| Road feedback | Left stick click | L3 |
| Pause | Menu | Options |
| Restart | View | Share/Create |

Menu navigation retains A/Cross to select, B/Circle to return, and left stick or D-pad to move. Gearbox mode is selectable from the preview or paused stage. Manual reverse is entered by downshifting from first while stopped. The right stick axes and R3 no longer control the rear handbrake or reverse; they are reserved for camera adjustment. The handbrake still uses the face button's reported value (digital on typical modern pads). Keyboard and touch buttons remain unchanged.

## Verification

`node tools/test_stage_entry.cjs --gamepad` exercises the actual content-addressed release runtime, its real loader and vehicle solver under instrumented DOM/Gamepad/GL interfaces. It verifies full menu navigation and both manual shift directions, shoulder alias coalescing, held-button non-repeat, cancelling opposite shifts, conventional automatic/manual reverse, B/Circle pressure, no steering/braking/handbrake/reverse leakage from right-stick axes or R3, Y/Triangle view cycling, keyboard/touch, simultaneous throttle and brake on all three input paths, and pause-mode selector. Both Fir Pass and Fafe passed. Physical controller/driver testing is separate; the automated test does not claim physical-device compatibility beyond the standard browser mapping.

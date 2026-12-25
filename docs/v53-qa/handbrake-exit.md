# V53 handbrake exit correction

## Reproduced issue

The V52 recovery-mode exit condition required the front steering input to be nearly centered, even after the wheels had recovered rolling contact, body sideslip was small and the yaw rate matched the ordinary cornering estimate. A player continuing to steer through the corner could remain in the transient skid solver for 2–3 seconds after satisfying its physical settling check. This made the continued trajectory too straight compared with ordinary cornering. The separate active countersteer stability assist also has a deliberate decay, but experiments showed changing it risked excessive rotation on severe overspeed entries. Its calibration is deliberately unchanged.

## Fix

An actual lever-origin transient can leave the skid solver while the wheel remains turned if and only if the existing 0.24 s physical settling condition is satisfied, the front and rear wheels roll, no relevant brake/handbrake force remains, sideslip is <0.045 rad, yaw rate is within 0.245 rad/s of the ordinary target, body-side velocity is near its ordinary estimate, and there is no active power-turn or material residual catch intervention. No direct yaw/velocity edit, grip change or added force. The next regular cornering step approaches its target gradually. Genuine ongoing sliding, braking and power-induced slides retain the axle solver.

## Measured simulator results

- 201,600 exact field comparisons with V52, without the hydraulic lever, across four cars and four surface profiles. Lever pull itself also unchanged.
- 36 scripted continued-steer scenarios recovered to normal steering, aggregate settled-but-still-skidding frames from 14,783 to 3,245 (78.0% reduction across all scenarios, including intentionally retained power slides).
- In the 70 km/h Monte Lerno grip-profile test, path yaw rate 3.24s after release was 22.75°/s before versus 35.64°/s now (56.7% greater); speed 56.09 versus 59.06 km/h, so this improvement persists when normalised for speed. The smallest turning-rate ratio over the matched moderate renewed-steer cases was 1.326, and the smallest curvature ratio was 1.274.
- Four actual course hairpins cleared with zero collisions, identical peak handbrake slide angles, comparable or improved route-line offsets; 27 legacy surface/speed/laterality cases passed.
- The 36-case wider stress exercise included unrealistically fast, long handbrake pulls on narrow curves; total contacts remained 25 on both V52 and V53. The patch does not make overspeed entries physically safe.

![Measured direction-of-travel rate before and after](exit-steering.png)

[Full regression data](exit-regression.json). Game-model simulations, not physical road tests. No paint or lighting changes in V53.

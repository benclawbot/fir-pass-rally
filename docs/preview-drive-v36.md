# V36 — Physical stage previews

The old menu animation interpolated pre-authored `course.demo` position/speed/yaw, applied a separate steering estimate on most routes, and sampled independent recorded wheel/driver/head cues. The actual front road-wheel angle stayed null instead of following the physics solver. Fafe's previous sample sequence even continued past its finish. This explains the mismatch between navigation, wheel motion and camera sway.

The new preview uses the same production car tick and world collision index as an ordinary drive. A menu-only curvature-aware route follower reads the real centreline and surface grip, applies normal throttle/brake/steering inputs, and uses automatic gears. The reviewed legacy scenic station is the only retained datum from the old demo; the new rolling start is clamped before the finish. The 20-second preview loops at a deliberate cut and cannot enter the race finish UI. Actual driver, hand, wheel, vehicle and camera matrices use the same procedural animation as driving. When the player starts, all race state is reset. Menu music policy, normal driving, actual-run tapes, camera settings, and all prior V35 changes are retained.

## Verification

- 32 combinations of 4 cars and 8 physical stage packs, 2,390 real 120 Hz steps and 19.9 seconds per combination: 8,650.57 m travelled, zero hits/recoveries, maximum lateral departure 0.767 m and peak speed 73.11 km/h.
- At every tick the preview matches a separately stepped normal player simulation (position, yaw, actual road-wheel angle, steering wheel, gear, RPM, suspension, velocity, brakes and wheel spin); periodic driver, behind and chase camera/wheel matrices are identical.
- In the V35 baseline the road-wheel angle was still null in all 6,400 sampled preview poses, and the Fafe recording extended a total of 3,940 test ticks past the finish across four profiles.
- All preview loops and subsequent real-race resets verified; the menu preview never writes a race result.

```sh
node tools/test_preview_drive_v36.cjs
node tools/test_stage_entry.cjs --gamepad
node tools/test_stage_entry.cjs
RALLY_PREVIEW_TRACE=1 RALLY_CAR=works RALLY_SEAT=driver RALLY_WIDTH=1000 RALLY_HEIGHT=562 node tools/trace_stage.cjs 0 /tmp/preview dist/rally.js fir-pass
python tools/replay_stage.py /tmp/preview normal
```

See [all measured results](preview-drive-v36-qa.json).

Native actual renderer proof: four scene traces (32 sequential preview frames) across all four cars, varied surfaces and driver/behind/chase modes; all 17 GLSL programs linked and zero OpenGL errors.

![Actual menu preview motion sampled over time](v36-qa/physical-preview-native.jpg)

# V35 adjustable interior cameras

Driver and Behind driver now have independent camera tuning alongside the existing
Chase tuning. Camera adjustments change the cabin-local eye and look direction,
not the physical car, suspension, steering wheel, driver pose or recorded run.

## Controls

- Right stick: look left/right, tilt up/down.
- Click the right stick (R3): switch between angle and position adjustment.
  In position mode, move the stick vertically to adjust distance and horizontally
  to pan the eye.
- Hold R3 for at least 780 ms: restore the active view's original framing.
- Touch/mouse: open the compact camera-adjust panel with the camera tuning icon;
  adjust the four labelled sliders or reset, then close it. The replay controls
  have an equivalent Adjust camera button.
- Settings are independent and saved locally per view. Switching seats, or
  returning to the same view in a completed-run replay, retains its tuning.
  Cinematic replay uses its own authored shot framing.

## Bounded cabin motion

| View | Look left/right | Tilt down/up | Lateral eye travel | Fore/aft travel |
|---|---:|---:|---:|---:|
| Driver | ±17.8° | −8.0°/+8.6° | ±7.2 cm | ±7.5 cm |
| Behind driver | ±20.1° | −8.6°/+9.7° | ±9 cm | ±10 cm |

Pitch also adjusts eye height slightly (up to 2.9 cm); lens field of view and near
clip are unchanged. These intentionally small interior adjustments avoid driving the
camera through the cockpit as an unrestricted exterior orbit would.

## Reproduction

```sh
RALLY_TEST_SOURCE=dist/rally.js node tools/test_interior_camera_v35.cjs
RALLY_TEST_SOURCE=dist/rally.js node tools/test_stage_entry.cjs --gamepad
RALLY_INTERIOR_TRACE=1 RALLY_CAR=works RALLY_WIDTH=850 RALLY_HEIGHT=478 \
  node tools/trace_stage.cjs 220 /tmp/rally-interior dist/rally.js fir-pass
python tools/replay_stage.py /tmp/rally-interior
```

Repeat the native trace with each car key (`works`, `i20`, `gr`, `a3`)
and `RALLY_WIDTH=390 RALLY_HEIGHT=844 RALLY_DEVICE=touch` for phone framing.
The trace emits both interior views at neutral and opposing adjustment extremes.

Independent camera patch verification against the authoring baseline: 2,048
matrix/geometry combinations across the four actual cockpit meshes, two seats,
four screen ratios, four driving poses and sixteen adjustment corners. The closest
visible triangle was 110.48 mm from the eye (43 mm near clip). Neutral settings
matched V34's original camera/part matrices exactly. The expanded browser-entry
fixture passed real gamepad-input state, independent storage, short/long R3,
touch pedal concurrency, slider keyboard isolation, and paused replay tuning
without modifying the tape. Native Mesa GLES 3.2 replay executed eight traces
(48 actual-renderer views), linking all 17 programs per trace with no GL errors.

These tests exercise the authored mesh and render/input behavior, not physical
phone/controller hardware or frame-rate performance.

Integrated release verification repeated the mesh and expanded entry tests with the corrected steering assemblies, and rendered 24 further actual camera frames across the four cars (desktop and portrait), 17 programs and zero GL errors per trace.

![Integrated camera adjustment captures](v35-qa/camera-adjustment-native.jpg)

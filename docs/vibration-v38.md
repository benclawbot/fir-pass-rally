# V38 · Road feedback controls

Pause the stage and select **Vibration: Full / Low / Off**. The same setting cycles with keyboard J or a controller's left-stick click (L3) while driving. Settings use the existing `firPass.feel` preference, so earlier saved Off/Low choices are preserved. From V39, Full is the explicitly tested fallback for missing, invalid or unavailable storage; it is on by default. A deliberate Off choice is not silently undone each time the game opens. The menu is navigable by pointer, touch and controller.

The existing road texture, braking, wheel slip and landing signals drive compatible dual-motor controllers. Low scales both channels by exactly 50%. Legacy pulse actuators use one bounded intensity; phones that expose a vibration API use shorter pulses in Low mode because the API cannot set motor amplitude. No actuator calls are made on unsupported hardware. Off cancels the active command immediately. Pause, preview, finish, airborne and page visibility transitions cancel feedback, and replay is intentionally silent in the motors.

Validation:
- `node tools/test_vibration_v38.cjs`: exact Full/Low scaling, saved settings, Off cancellation, legacy actuator fallback, bounded touch pulses, and inactive-state cancellation.
- `node tools/test_road_feedback.cjs`: braking and surface-response checks (stationary automatic reverse is covered separately in the reverse suite).
- `node tools/test_stage_entry.cjs --gamepad`: shipped page entry, menu navigation, and all three setting values through controller input.
- `node tools/test_stage_entry.cjs`: pointer/touch handlers across stages, preference restoration.
- `node tools/test_pad_menu_geometry.cjs`: each pause option reachable in portrait, landscape and desktop navigation layouts.

The physical motors in a particular controller/phone depend on the device and browser. Tests observe dispatched haptic commands rather than claiming actual hardware verification. The managed browser does not expose WebGL2; the complete gameplay entry is tested with instrumented DOM/GL and native renderer tests.

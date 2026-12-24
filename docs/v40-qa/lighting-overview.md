# V40 · Photographic stage lighting

Reference target: the supplied rally photographs of sunny forest stages, open daylight, luminous winter landscapes and real night onboard footage. The pictures informed the light/material behavior; the game does not reproduce those photographs. The matched evidence below is rendered by the game itself, not AI concept art.

## Matched integrated views

- [Finland directional sunlight and car finish](finland-lighting.jpg)
- [Sweden winter daylight](sweden-lighting.jpg)
- [Monte Carlo headlights and dark cockpit](night-lighting.jpg)
- [Fir Pass wet forest cabin](fir-cockpit-lighting.jpg)
- [Matched moving gravel and snow projections](moving-particles.jpg)

## What changed

This is a real-time lighting approximation, not a path-traced or ray-traced global-illumination renderer. Stage-specific split-hemisphere irradiance, local sky/ground probe sampling, actual scene shadow visibility, foliage transmission, receiver-level highlight rolloff and a per-stage night beam distinguish the lighting conditions. The original scanned textures, geometry, physics, input, audio and camera presets are unchanged. The headlight pattern is geometry illuminating, analytically modeled and coupled to actual chassis orientation; individual lamp shadow maps have not been added.

Dust and powder now receive directional and scattered light from the same scene, with occlusion and material-dependent scattering without changing their physical simulation. [Spray implementation and optical measurements](../tyre-spray-v40.md). [Vehicle and cabin transport](vehicle-lighting.md). [Environment and headlight verification](environment-lighting.md).

The final camera output uses bounded, smoothly adapted exposure compensation from the authored route light field, a hue-preserving highlight shoulder and more restrained bloom. It retains the existing AA and motion treatment. Replays additionally get a modest depth- and coverage-gated focus effect around the actual car; live chase and cockpit never use depth-of-field blur. This is intentionally not an HDR display pipeline or a histogram metering system.

## Verification

The final moving-snow render exposed repeated self-shadow stripes on a steep snowbank. A texel- and slope-dependent receiver bias removes the visible bands while retaining car contact and terrain shadows. The fixed diagnostic area had 78% lower directional luminance ripple (3.57 to 0.78 RMS).

- Production native EGL draw streams for all eight stages, 17 programs each; compact and hardware-capability profiles, no GPU errors in the tested frames. The selected device is Mesa software GLES, not a physical Android phone.
- Actual stage-picker / preview / live driving / pause / new handling controls / vibration / finish / replay across eight stages, gamepad controls across Fir Pass and Fafe.
- Full V39 handling matrix, V38 brake/collision suites, 32 physical previews, 8 complete actual stage runs/replays, 14,976 cinematic camera evaluations, existing PWA and tyre-spray checks.
- Exposure unit test: equal adaptation at 30/60/120 Hz, bounded daylight/night compensation, paused and seek-reset behavior; native cinematic lens pass verified. No CPU framebuffer readback.
- The existing geometry, draw budgets and immutable V39 runtime remain available, but more shader arithmetic is needed to improve lighting. Measured physical FPS and full real-photo parity are not claimed.

Run `node tools/test_camera_optics_v40.cjs` for the camera exposure contract. See the individual feature reports for exact steps and isolated comparisons.

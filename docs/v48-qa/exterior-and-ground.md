# V48: exterior edge quality and ground materials

The user reported jagged car seams and sparse ground detail in the exterior chase camera. V47 used multisampled geometry only in the cockpit. V48 extends compatible HDR MSAA to the exterior while retaining the existing depth-dependent contact shadows and replay optics.

![Matched native 1080p renders](chase-comparison.jpg)

## Exterior
- Color-aware directional anti-aliasing includes the actual car/scene coverage channel. Dark-blue panel gaps and red lamp trim can have similar luminance even when their colors differ. The fallback now also uses axial neighbors in the car region, leaving lower-contrast terrain intact.
- Multisampled chase color and depth resolve use identical formats/sizes; test depth-blit compatibility before selecting the path. If the driver does not support it, the chase uses the color/coverage-aware resolve. Centroid interpolation avoids sampling material values outside a covered triangle.
- Projected reflection-ray filtering suppresses subpixel specular sparkle while preserving resolved clearcoat, environment reflections, brake lights and livery. Livery textures use more anisotropic filtering where supported.
- Keep the geometric AA mode when a supersample increment would otherwise exceed the supported memory budget. The automatic frame-time policy remains; the optional `graphics=sharp` URL setting starts with MSAA priority on compatible desktop GPUs and still adapts internal resolution.
- Reduced near-car chase motion blur at moderate speeds; retain a faster-speed shutter effect. No change to replay focus or physics.

## Ground
- Resolve individual aggregate and worn tyre beds separately from coarse surface color, with derivative-aware world-scale texture filtering. Road-specific relief, angular inclusions, shoulders and ruts vary across gravel, wet asphalt, dry concrete and packed snow.
- Wet film breaks over protruding stones but standing puddles remain smooth and reflective. Welsh water crossings, Swedish road-aligned grooves and the Fafe surface transitions remain intact.
- No new texture assets, texture lookups, material samplers or draw calls were added by the ground patch. The dry concrete microcontrast is restrained relative to loose gravel.
- [Ground-only audit](ground-audit.json): two matched wet Fir foreground patches show about 29% and 47% higher local contrast. Sampled puddle sky reflection differed by no more than one 8-bit brightness level. Actual rendering, not concept art.

## Validation
- [Actual final native-stage contact sheet](eight-stages.jpg) and [native GLES validation](native-results.txt): all eight stages render with 17 linked shader programs and no GL errors; mobile SDR chase fallback also passed.
- [Chase benchmark](chase-perf.json), matched 960×540 moving Works-car poses with no optional MSAA: V47 median 349.56 ms; final V48 345.31 ms in two-thread Mesa software GLES replay (within normal variability). These are CPU software-rendered GL replay timings including Python dispatch, not physical-device FPS. The high quality MSAA path is an optional cost gated by GPU support and frame times in Auto.
- Matched real 1920×1080 chase frames: V47 1920×1080 single-sample; V48 1931×1086 internally, 4-sample native color and depth resolve; retaining geometric AA instead of silently dropping it at 1080p. [Original full frame](v47-fir-chase.jpg) · [V48 full frame](v48-fir-chase.jpg).
- `node tools/test_render_quality_v48.cjs`, `node tools/test_ground_detail_v48.cjs`, V47 quality controller, full game stage entry and PWA checks. V47 physics byte-identical. No geometry/lighting presets or assets removed.
- Windows native browser/GPU and handset screen/FPS measurements remain unverified; the optional graphics path may not activate on every hardware/driver.

# V52 vehicle detail and weathering

Actual native Mesa GLES matched captures, not concept art. Vehicle source attribution remains Ddiaz Design, CC BY-NC-SA 4.0.

## Subaru

- Real source cabin pack unchanged, including RHD driver/steering rig and gauges. Supplemental 512 px periodic pebble normal/height/roughness chart covers 0.18 m, ~2.2 mm molded cells with mip-filtered shading, light handling rub and fine scratches. Source text/texture charts preserved.
- Registration fitted to measured recessed bumper, 0.50 × 0.117 m face, original fictional game text, physical mount. Mesh has 24 added vertices / 12 triangles; only 770 source light reflector vertices retagged. Existing four animated wheel mounts and cabin geometry unmodified.
- Genuine rear lens atlas, filtered 12×9 mm reflector cells and optical flutes; analogue brake emission remains spatially patterned. No texture replacement on other cars' lights.

![Dashboard grain](dash-comparison.jpg)

![Unbraked and braked lamps](rear-comparison.jpg)

## Tire-driven body contamination and reflections

- Independent visual front/rear/wake loads integrate actual tire wheel travel and slip; parked and airborne states do not acquire contamination. Burnout rear tires can deposit while stationary; replay samples retain visual state. Stage-surface weighting distinguishes loose gravel, dry dust, packed snow, wet tarmac, concrete and mud; the original axle locations determine plume fans, lower sills and rear wake. No physics feedback or extra draw calls. Weathered areas reduce clearcoat and increase roughness.
- Remove artificial HDR radiance amplification, bound broad clearcoat reflected energy against resolved pigment illumination, cap its grazing contribution, and retain separate localized direct-light glints with widened roughness. Reflections remain sampled from actual stage probes. In a matched Sardinia door sample (52×65 pixels), mean red-minus-blue cast fell from +71 to +14 RGB levels; direct sun, stage geometry, illumination and camera pose unchanged. Body paint remains blue rather than appearing chrome.

![Actual before and after reflection](clearcoat-comparison.jpg)

![Representative stage finishes](weathering.jpg)

- 38,400 paired production physics ticks across 32 car/stage pairs are identical to V51 on the original simulation fields, while bounded visual loads are recorded. See [weather regression](weather-regression.txt). Native GLES renders all eight stages and the three remaining car models. Physical phone GPU performance is unmeasured.

# V31 · Car lighting and reflections

[Matched native game renders, V30 vs V31](lighting-comparison.jpg). These are actual runtime frames with identical camera, stage, vehicle and pose; not concept art.

- The car shader now evaluates material-specific linear-light diffuse/specular response, GGX microfacet highlights, Smith masking and Schlick Fresnel. Painted bodywork uses a separate clearcoat, while rubber, dirty body panels, glass and trim have different roughness.
- Both body and glass receive real nearby stage reflections (road, vegetation, rocks and scenery), parallax-corrected from distance and filtered by roughness. The compact mobile profile reuses the existing environmental capture allocation and updates one 128px face per steady chase frame. Six faces are published atomically; interpolation is between complete captures, not half-updated cubemaps.
- The rendered underbody and wheel contact area darken the road, with a softer penumbra and stronger contact occlusion, fading as the car leaves the ground. Existing cast-shadow geometry remains in use.
- Original GLB-derived mesh detail and UV/livery assets preserved; one Toyota rear insert was corrected from a transparent to opaque material tag. No new source geometry was substituted. The blue Works Sedan remains the original in-house model, not a licensed Subaru mesh.
- Eight stage native EGL/GLES renders, four models and 17 changing-probe frames passed without GL errors. Compact-profile Ouninpohja chase trace: average draw calls 192.5 → 219; submitted vertices 800,296 → 846,643. These are render-workload measurements, not a physical handset frame-rate benchmark.
- V30 physics/cameras unchanged. Chase frame, full-route, handbrake, surface/crest, tyre spray, garage and launch regression passed. Actual handset performance and subjective photorealism require device testing.

Reproduce the moving probe test using the instructions in `tools/test_vehicle_reflections.cjs`.

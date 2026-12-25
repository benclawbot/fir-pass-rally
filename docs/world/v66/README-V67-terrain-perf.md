# V67 Open World terrain performance experiments

Private QA only. No deployed runtime edits. Actual recorded V66 Greenvale rendering stream (1280x720), 10 frames, 3 warmups, 19 native GLES programs and 42,070 commands. Benchmarks run with Mesa llvmpipe, LP_NUM_THREADS=2. These are completed software GLES times with Python dispatch, not Intel Iris Xe hardware FPS. Host load varies; small differences are not proof of speedup.

|Variant|Median ms|p90 ms|RGB visual difference vs baseline|
|---|---:|---:|---|
|Baseline|1336.98|1391.28|reference|
|Zero-contribution branch elimination|1312.78|1371.03|pixel-identical|
|2048² cached lattice hash|1418.44|1484.15|mean 0.00274 / 255; 108 pixels >1 LSB; 2 >5 LSB|
|2048×1152 static macro field bake|1395.06|1505.38|mean 0.01109 / 255; 2633 pixels >1 LSB; 36 >5 LSB|
|Flat land material diagnostic|1272.78|1359.87|deliberately changes terrain appearance; upper-bound only|

All link and execute error free. The conservative zero-work branch patch is the sole potentially release-worthy result; validated pixel identical at this view and node-checks on the merged runtime. It skips actual zero-weight cliff colour/packed relief fetches, and filtered noise octaves at exact full blend. Precomputed UV derivatives preserve legal gradients before divergent branches. It does not cut visible quality, affect roads/WRC, modify physical world geometry, or introduce GLSL array constructors.

To apply to an isolated runtime:
`python zero_land_work.py input.js output.js`
The same script accepts a native trace JSON. Actual screenshots, logs, and per-frame measured times provided. The optional variants are experimental only, and are NOT recommended for deployment:
- `bake_hash_v67.py` bakes the original GLSL integer hash lattice into 16-bit values in RG8, sampled with cubic-smoothed hardware bilinear interpolation. A 2048² RGBA texture adds ~16.8 MB base GPU memory and a 9.3 MB PNG. Retains original high-frequency fallback for out-of-domain lattice cells. `hash_land_trace.py` only patches the trace; no runtime binding was added.
- `bake_macro_v67.py` bakes original macro warp, broad and groups fields at 16m, across full authored world map. A 2048×1152 RGBA texture adds 9.4 MB base GPU memory; ~5.8 MB PNG. Original near fields retained below 0.20m pixel footprint, blended until 0.48m. `macro_land_trace.py` only patches the trace. Both caches retain roads, WRC, geometry, dynamic weather/light and near material detail, but increase measured whole-frame time. Reject.
- Flat diagnostic bypasses the entire tag2 material body, retaining geometry, all roads, shadows/weather and outer light response. No claim of quality parity. The measured 4.8% whole-frame reduction is a local estimate of upper-bound savings from replacing the entire land surface material shader. There may be differences on Iris Xe hardware, but current evidence does not justify immediate substantial virtual material architecture.

## Future virtual terrain material architecture, if proven by hardware profiling

Separate static albedo/roughness/cavity/seal and geometric normal from dynamic weather, wetness, snow, illumination, shadow and BRDF. Bake actual existing full material output into virtual pages, not a partially cached noise field. Keep underlying road ribbons, marks, edges and physics untouched; WRC stays unchanged. Avoid converting private test flat colour into a production approximation. Use screen-footprint-based smooth transition between exact close-range material and baked mid/far material, with mip/gutter filter validation, deterministic page IDs/world coordinates. Candidate mid-page resolution 64² on 256m tiles (4m physical samples) with an 8–16m far hierarchy. A 2km radius transient cache of ~192 mid tiles ×64²×2 RGBA layers ≈6.3MB uncompressed. Prewarm 1-second forward visibility, build pages asynchronously, use correct fallback shader until available. Actual per-region GPU timings must justify the extra page cache, two lookups, upload, complexity and far-range approximation. Preserve no-pop and weather behaviors. The key limit: terrain + road + props represented ~29% in the integrated native profiling, and full land shader removal recovered only ~5% at matched Greenvale. More substantial savings must prioritize foliage overdraw, full-scene visibility/submission, passes, and effective render resolution.

## Native test reproducibility

Run existing `tools/replay_stage.py` from candidate repo with installed assets, original V66 Greenvale trace and .bin. Native trace mutation retains unchanged draw commands, framebuffer sizes, matrices, buffers. Only Forest floor fragment shader and (prototype caches) one previously unused combined texture unit 31 with new texture. `zero_land_work.py` changes no texture units. The experimental native texture bakes are generated from exact original GLSL, not an AI image or painted texture. Native PNG comparisons attached; no physical Android/Intel hardware claim.

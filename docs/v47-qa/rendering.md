# V47: sharper rendering with a frame-time budget

The dashboard report was reproduced at Fir Pass station 375, Hyundai i20, driver view. V46's small, narrow metal vent highlight alternated between fully sampled and missed pixels, creating a bright dashed line. V46 also blurred every pixel with a four-tap diagonal kernel and reduced the canvas permanently to 78% resolution after its one-time startup-frame check.

![Native dashboard crop comparison](dashboard-comparison.jpg)

The comparison uses actual matched 1280 × 720 engine images. V47's internal dimensions are 1485 × 835 (1.16× each axis, about 34.6% more scene pixels), with 4-sample HDR cockpit geometry coverage and a directional edge resolve. The canvas is not upscaled after a one-time 78% drop. See [V46 full view](dashboard-v46.jpg) and [V47 full view](dashboard-v47.jpg).

## Quality policy
- The physical output canvas holds its device-pixel target independently of the internal scene. The desktop output cap rises from 2216×1410 to 2880×1800; mobile from 1440×980 to 1920×1200 (aspect is respected).
- Begin at native scene size. After sustained healthy frame times, attempt hardware-format-compatible 4× or 2× MSAA for cockpit geometry and progressively supersample to 1.16× desktop / 1.04× mobile. MSAA is optional and uses the original HDR color format; centroid interpolation avoids extrapolated fireflies along thin polygons. GPU hardware without compatible MSAA and mobile use the directional edge resolve. Replay/chase retain depth-based optical effects.
- Keep output size stable under load, first shed optional MSAA, then gradually reduce internal scene size to 84% desktop / 80% mobile as necessary. Recover slowly once frame intervals improve. Only controller tests, not a guarantee of 60 FPS on every computer.
- Perceptual-luma directional anti-aliasing targets high-contrast edges, preserves low-contrast detail, mip-filters the instrument-display texture and attenuates unresolved specular highlights. Linear-light shutter integration reduces redundant gamma conversions.
- Depth-test sky and windshield background only where opaque geometry did not already cover the pixel. Reuse exact plant bounds and projection factors; refresh retained lookahead on its original cadence. Dry stages no longer build a huge blank rain atlas. Wet atlas resolution stays at up to 2.15× output width subject to the authored maximum. No scenery geometry, reflection effect, surface material, texture asset, lighting preset or V46 physics is removed.

## Evidence

- [Performance optimization only (same size/quality)](performance-optimization.json): six CPU render-submission cases (no-op GL) median time down 63–87%; paired native Mesa GLES replay with equal resolution/quality improved throughput 9.0% wet Fir and 10.4% dry Fafe, with byte-identical output in six matched views. This isolates the overhead removal, not the combined higher-quality modes.
- [Integrated result](integrated-benchmark.json): moving i20 cockpit on wet Fir; 960×540 output, 20 consecutive real render poses, first six excluded, two-thread Mesa software GLES replay including Python dispatch. Median V46 508.98 ms; V47 default native scene 476.06 ms (6.5% lower frame time, 6.9% more throughput). At 1.16× internal scene, 564.82 ms (costs additional GPU work, which is why higher resolution and MSAA are only enabled with measured headroom). These are not physical-device FPS measurements.
- [Native rendering](native-render-results.txt): all eight stages, actual shaders and geometry, no GLES errors; separate mobile SDR fallback verified. The quality controller selects MSAA only if color and depth sample counts match and framebuffer is complete.
- All 10,650 continuity camera frames across eight stages and three device profiles: zero model swaps or late interior tree appearances. Old lookahead/physical geometry intact.
- Test: `node tools/test_render_quality_v47.cjs`; V46 physics span compared byte-for-byte. `tools/trace_stage.cjs` accepts RALLY_MSAA_PROFILE=4 (capability fixture/healthy frame intervals), RALLY_RENDER_SCALE=1.16 and RALLY_RENDER_BENCH=20; native replay uses actual EGL and reports errors and timings.
- Real Windows/Android GPU, display refresh, drivers, browser compositor and input are not available in the deterministic native GLES test. The software replay measures relative work, not real-time FPS.

# V49: natural daylight, not a white veil

The reported Ouninpohja preview showed excessive gray airlight over the farmhouse hillside and mid-distance tree line. The V48 HDR atmosphere used a broad, nonzero scattering lobe in almost every viewing direction and a quadratic fog term across near and far terrain. Dark tree foliage and shaded slopes consequently received undue light, even in sunny clear weather.

![Matched native captures at the farmhouse section](background-comparison.jpg)

The fix is in world-space lighting, not a final contrast/saturation filter:

- Weather-specific extinction and continuously increasing far-distance haze: summer Finland and Portugal stay clear, Sardinia retains its warm dust, rain retains richer moisture, Sweden keeps cool distance haze, and overcast Germany remains distinct. Long distance haze still converges toward the stage's aerial color.
- Sunward aerosol scattering has a narrower forward lobe and lower density. Six-sample canopy shadow visibility is retained on meaningful sunward paths, but not indiscriminately evaluated on unrelated pixels.
- Sky textures and the actual direct sun hotspot remain; reduce the broad sun aureole and sunny sky-to-haze blend. Key and ambient irradiance, authored material colors, solar shadow maps, geometry, lighting exposure, shader passes, and V48 physics are unchanged.
- Night headlamps and night atmospheric treatment remain exactly as before.

## Verification

[11 matched image/trace pairs](aerial-results.json) cover all eight stages, including 515, 525 and 550 m of the reported Ouninpohja section. All used the identical geometry binaries and non-shader render-state/draw command streams. At 515 m, the fixed upper forest crop's luminance standard deviation rose from 25.71 to 54.57 display codes, revealing shade instead of a pale veil. Sunlit road mean fell only 4.4%. Col de Turini's nighttime image is byte-identical in decoded RGB.

[Native renders](native-results.txt): all 17 GLES shader programs linked without GL errors across all stages; mobile SDR driver fallback passed. See the [actual stage sheet](stage-lighting.jpg), [V48 full frame](v48-ouninpohja.jpg) and [V49 full frame](v49-ouninpohja.jpg).

[Matched software GLES replay performance](render-benchmark.json) on Ouninpohja, 960×540, 20 consecutive frames (6 warm-up excluded), median 202.12 → 199.06 ms. No new draws or assets. This is not physical device FPS.

Tests: `node tools/test_aerial_lighting_v49.cjs` and `python tools/compare_aerial_lighting_v49.py /tmp/v49-light docs/v49-qa/aerial-results.json`. V48 car AA/ground contracts, native/PWA/stage entry remain intact.

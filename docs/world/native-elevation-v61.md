# V61 native terrain validation

The open-world chase view uses the released game renderer and vehicle model, not a separately drawn illustration. Captures were recorded from the game's WebGL-compatible command stream and replayed in Mesa EGL/GLES3 (llvmpipe), 960×540. This verifies shader compilation, actual render execution and scene composition; it is **not a physical mobile FPS benchmark**.

The drive surface and tile renderer use the same geographic road graph. Fine terrain evaluates the adaptive roadbed blend (wide shoulders on high relief) and coarse terrain morphs from the fine mesh without a screen-space geometry swap. The deterministic heightfield yields the following sample elevations on 100m grids spanning a 1.8×1.8km area around each road spawn:

| Location | World coordinates (m) | Elevation span (m above sea level) | Relief |
| --- | --- | --- | --- |
| White Ridge (snow) | 5309, −5708 | 735–1037 | 303m |
| Redstone Canyon (tarmac) | 7660, 3896 | 352–620 | 268m |
| Highland Pass (tarmac) | −625, −5650 | 794–989 | 195m |
| Saffron Dunes (sand) | −5221, 4710 | 371–515 | 143m |

The selected White Ridge area initially revealed a steep artificial trench caused by the road/terrain mismatch. Adaptive relief-dependent road blending widens the transition and reduces the near-road gradient substantially without flattening the regional mountain terrain. In Redstone Canyon, repeated distant desert models originally generated a 941 MiB native command-buffer stream. Deterministic full-detail near models, far footprint/height-preserving silhouettes, and bounded fine-decoration residency reduced the stream to 73 MiB in the otherwise matching pre-blend comparison (92.2% reduction). This counts the recorded buffer data, not measured VRAM.


## Final native captures

- [White Ridge, snow](native-white-ridge-v61.png): 17 GLES programs linked; 24,337 draw/state commands executed without GL errors; 43 MiB recorded data.
- [Redstone Canyon, desert](native-redstone-canyon-v61.png): 17 GLES programs linked; 38,566 draw/state commands executed without GL errors; 73 MiB recorded data.

These are genuine in-engine capture frames from the pre-traffic V61 source with final adaptive terrain blending, renderer and weather integrated. Landscape variety and density are still opportunities for future visual passes; the images should not be represented as photographic renders.

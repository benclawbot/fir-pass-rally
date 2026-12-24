# V34 world rendering

The update retains the V32 1.12-second predictive page coverage and exact road geometry.
It adds stable scene-space photo/mesh crowns, softer grazing-angle leaf silhouettes, sampled bark and leaf microdetail, broader terrain texture variation and distant landform contour.
The foliage CPU/GL input now binds card-instance attributes 5–8, so ground-cover batches no longer accidentally use preceding tree instances.
No proprietary vegetation asset was downloaded; these are the existing authorized game textures and meshes.

## Measured checks
- All eight stage native GLES captures rendered; 17 shader programs per stage and zero GL errors in the isolated renderer tests.
- 3,056 actual camera/profile/stage samples: 80,289,538 currently-visible terrain quad observations and zero missing, predicted coverage 98.84%.
- 10,650 camera frames: zero tree model swaps, zero late interior starts, all 494,172 checked terrain quads aligned, and all 1,100,708 road/near-verge vertices unchanged.
- Compact trees use 12,276 rather than 23,160 low-mesh vertices (53.0%); all original 22,964 full mesh triangles and shadow geometry were retained.
- Native compact trace: submitted indices/vertices increased 20.1%; dynamic upload remained about 1.08 MB/frame. Actual handset frame rate is not measured. Distant foliage is still an optimized approximation, not photogrammetry.

Re-run geometry and actual scene tests from the repository root with `node tools/test_landscape_v34.cjs`, `node tools/test_landscape_lookahead.cjs` and `node tools/test_landscape_continuity.cjs`.

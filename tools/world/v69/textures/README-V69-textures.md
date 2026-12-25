# Rally World V69 Low-only texture residency tier

Private implementation and QA against public V68 commit fed5855899207097bc506f69fa420bbb84db81c8. Nothing published. This reduces nominal image-backed GPU texture memory for mobile/Low while preserving full originals for all other graphics levels. It makes no claim of real Android FPS gain.

## Install

1. Copy complete `dist/assets/low-v69/` directory into candidate's corresponding asset directory. All 22 lossless WebP files are content-hash named; `texture-tier-manifest.json` records every source/output SHA-256, size, dimensions, filter policy, approximate mip residency and alpha-threshold coverage.
2. Run `python install_low_textures.py dist/assets/low-v69/texture-tier-manifest.json dist/rally.js dist/rally.js` once, after GraphicsSettings definition is available. It changes only the image-fetch resolver and optional standalone BUNDLE image decode. The existing asset key, image UV coordinates, rendering/geometry/lighting, compression and physical state are untouched.
3. Run node syntax check, loader test and full integrated game tests. Graphics setting switch is handled by the parent preset UI/reload. Do not treat merely changing a runtime setting after texture upload as switching already-resident assets.

The Low mapping selects source URL before fetch/decode if and only if `GraphicsSettings?.level?.()===0`. Medium, High and Ultra use originals. The Site fetches exactly one chosen image, not two; existing ImageBitmap closes after GPU upload. Standalone bundle can contain low hash-keyed resources explicitly. If legacy offline bundle only includes original, it decodes directly to reduced dimensions (no full-resolution GPU upload). No online 404 fallback that silently re-fetches originals. Preserve all source CC0/authorized credits; no new external materials.

## Fidelity

- Boughs 3072²→1536², forest 2560×3136→1280×1568; very small foliage cells retain matching silhouette coverage. Tufts 1280²→640², spectators 1152×640→576×320. Each authored tile is processed independently (no atlas bleed). Premultiplied-alpha filtering yields straight RGBA with transparent RGB edge dilation. Actual cutout thresholds calibrated per tile. Maximum coverage differences for boughs/forest .19/.07 percentage-point; fans/tufts .02/.03pp.
- Player 4096² livery→1024²; 2048² paints→1024²; existing i20 1024² left untouched. No UV changes or material mask changes. Alpha-aware paint filtering (not uniform alpha amplification) reduces main car livery storage.
- Material data atlases preserve per-channel semantics: RGB/normal XY, packed roughness and AO data channels filter independently without treating alpha as opacity. Lossless WebP encoder/decoder exact round-trip verified; no lossy normal map compression.
- RoadScan V66's whole original 3072×2560 atlas and original grit/asphalt remain full-size by design because road near the car is visually critical. WRC roadScan images remain unchanged. Dynamic HDR sky and integrity-checked NPC optics atlas stay identical. No geometry/lighting or shader changes to achieve this residency saving.

## Measured evidence

Actual V68 854×480 touch/roof Greenvale trace, 615×346 internal, HDR enabled, no MSAA. Replayed exact original GL draw/state stream with only image path substitutions. 19 linked GLES programs, 52,136 actual commands, zero GL errors both cases. Actual 19 image-backed textures (not framebuffer allocations or measured driver VRAM) RGBA8 + complete mip chains: 349,262,968→119,821,432 bytes; 333.083→114.271 MiB; 65.693% reduction. Full-frame mean absolute RGB difference 0.95/255. Central road crop retains max difference 1/255 and mean 0.000029/255. Actual same-camera images illustrate minor distant foliage and hood/mip differences rather than a road resolution cut. Some individual leaf silhouette pixels have substantial differences (cutout resampling is not pixel-identical). Native llvmpipe median 143.42→156.68ms, p90 168.33→159.86ms: no demonstrated speed gain in this software benchmark. Physical mobile test needed.

`test_low_loader.cjs` verified all 22 mapped source/output file hashes, 3 legacy aliases, 6 protected texture paths, one selected fetch per image, High/Ultra original URLs, and preferential Low embedded bundle plus resized fallback. `native-residency.json`, `native-visual-report.json`, logs and images document the exact footprint. `build_low_textures.py SOURCE_ASSET_DIR OUTPUT_ASSET_DIR` reproduces the new tier from existing assets, no in-place modification.

Native benchmark results are not Android GPU timings. Low-only setting reduces texture residency and should reduce memory pressure, but does not promise 30 FPS independently of other rendering optimizations.

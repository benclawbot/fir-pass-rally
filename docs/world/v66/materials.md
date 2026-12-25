# V66 verified ground material pack

This is a private development asset/source handoff, not a release. Atlas content is derived from (and compared pixel-for-pixel with) the existing V65 runtime. The three additional Poly Haven source materials use CC0; see the on-site asset pages and official license:

- https://polyhaven.com/a/leafy_grass
- https://polyhaven.com/a/forest_leaves_02
- https://polyhaven.com/a/sparse_grass
- https://polyhaven.com/license

`v66-terrain-scan-manifest.json` records official file metadata and verified file hashes for all fifteen 1K maps (diffuse, GL normal, roughness, AO and true 16-bit displacement per family). `download_scans.py` fetches the official API URLs and verifies file lengths and MD5s; `build_ground_atlas_v66.py` reproduces both gameplay atlases from those sources and the original V65 packs. New world slots 24–29 preserve the original 24 cells exactly. New WRC slots 12–14 preserve the original 12 cells exactly. Use the companion JSON ledgers; no additional runtime texture units.

## Integration

Copy the two new .webp and .json pairs under their corresponding `dist/assets` directories. Run `install_v66_surfaces.py --world-atlas-json dist/assets/openworld/world-surfaces-cc0-v66.json dist/rally.js tools/stages/materials.js --manifest dist/assets/scenery/manifest.json`. This installer expects the already merged V65 stage and Open World shader templates, and preserves the Android scalar road weight hotfix if present. The old standalone `tools/world/render.js` lacks the complete prior Poly Haven transform. Synchronize that module from the merged final runtime, extracting from its unique `/* Rally World renderer.` marker up to (not including) the unique `/* World-only procedural roadside ground cover.` marker, as specified by existing install_v63_render_source.py. Do not reinstall obsolete chained shader transforms over this synchronized source.

After V66 underlying geometry is integrated, `bake_geometry_facies_v66.cjs` samples actual world terrainHeight at a 64m spacing, including the new geomorphology. The precomputed `world-facies-geometry-final.json` is the verified 505x287 grid from the final geometry-only V3 candidate. Run `refresh_geometry_facies_v66.py --bake world-facies-geometry-final.json dist/rally.js` before extraction/synchronization of the module. Exact origin and data length checked; only existing visual-material-grid payload replaced. WRC physical arrays unchanged.

## Material design and cost

Measured albedo/AO and paired GL normals, roughness and normalized measured displacement for leafy grass, forest duff and sparse rooted soil, selected with existing stable slope/drainage/canopy soil masks, replace the two previous generic aerial rocky-world texture reads. Material certainty blends to the original macro substrate at boundaries; physical periods approximately 2–3m, derivative-averaged at distance. Existing cliff sample becomes slope-derived dominant orientation of real sedimentary scan on new actual relief (not a fake painted steepness field). Existing snow and sand retain their true scanned normals/roughness and more realistic micro scales. No new per-frame CPU geography processing, no road meshes or physics changed. No added GLSL array constructors.

WRC temperate stages add one packed near-ground detail read only offroad, smoothly faded 65–110m; the original climate/terrain masks and road palette remain authoritative. Dry/snow stages retain their existing measured scans. Current WRC additional packed slot combines true GL normal XY (RB), actual diffuse luminance times AO normalized (G), measured roughness (A). Source displacement is used for world visual microrelief only; it does not affect collision geometry.

World's new 3072x2560 RGBA atlas uses 6,291,456 additional base-level uncompressed GPU bytes (~8.4MB including full mip chain). WRC's 1536x2560 shared detail atlas uses 3,145,728 additional base-level bytes (~4.2MB including full mip chain). The world keeps its existing common architecture atlas rather than also loading the WRC extension. New on-disk WebP sizes 15,022,762 and 8,714,896 bytes. No extra texture unit.

## Verification

Three matched WRC native GLES captures (Ouninpohja, Monte Lerno, Vargåsen) at 640x360, roof camera, d=600, same HDR/4x MSAA capability profile, actual runtime draw stream replay. All link 17 native programs without GL errors. Ouninpohja changes 10,899 pixels, mean absolute RGB difference 0.038/255. Arid and snow retain V65 material selections (differ only <=1/255 in respectively 23 and 92 pixels from atlas dimension rounding). No geometry edits in the installer. Test logs and actual native screenshots bundled. This is Mesa llvmpipe validation, not a real Android/dedicated GPU FPS measurement, nor a claim of photographic equivalence. See updated QA result JSON/benchmarks for measurements.

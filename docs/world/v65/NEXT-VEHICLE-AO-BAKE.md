# Future vehicle realism pass: real baked ambient occlusion

Proposed for a separately reviewed later version; no assets changed during the V65 panel interpolation fix. All evidence below decoded the actual packed V64 vehicle mesh bytes, not source texture guesses.

FIRCAR01 header stores vertex/index counts and stride. Existing signed normalized short AO channel is byte offset 18 within each vertex. Actual car shader receives it through irradiance (normal.w) and maps to localAO = clamp(.13+.99*irradiance,.17,1). No new sampler or frame pass is necessary.

| Car | Vertices | Triangles | stride | distinct AO codes | 10th / median / 90th percentile | mesh SHA-256 |
|---|---:|---:|---:|---:|---|---|
| Subaru Impreza 22B STI | 65520 | 74546 | 32 | 2 | 0.870 / 0.870 / 0.870 | 94a04b6fb418597276723c8ba0081d6c9112d63fbef11eba6930b2c464e28e89 |
| Audi | 173225 | 225142 | 32 | 28296 | 0.001 / 0.197 / 0.755 | 158bed89f3da9e6de87a155ad91ec376d8b96a1e7c10dcce81c1a55cf1268754 |
| Toyota GR Yaris | 124543 | 146734 | 32 | 28096 | 0.007 / 0.343 / 0.809 | 9d1c7f9d772a9137ce49edcdeb8e36fe3fd4358a6a1fa2503af71d2e3bfb1326 |
| Hyundai i20 | 36672 | 37647 | 32 | 17023 | 0.024 / 0.478 / 0.885 | 2db412106d90cea80da7174664e644fd3a36da9ba035cc4e252934531e109a69 |
| BMW | 276814 | 334322 | 24 | 1 | 0.900 / 0.900 / 0.900 | 23788dfa97430135ab18818d51da697ad366e26a16fb3d75df1617b44464062e |
| Ferrari | 147280 | 181740 | 24 | 1 | 0.900 / 0.900 / 0.900 | 7126d79e83cbce755914463b349f29f4f89c65ad4e3ea174e35965f880196a3f |

Exact constant codes:
- Exact Subaru Impreza 22B STI codes: 28507/32767 (65496 vertices), 30801/32767 (24 vertices).
- Exact BMW codes: 29500/32767 (276814 vertices).
- Exact Ferrari codes: 29500/32767 (147280 vertices).

## Bounded offline bake plan (do not alter this release)

1. Start only with the three demonstrated flat-AO player packs (Subaru, BMW, Ferrari); the other three already have meaningful measured/baked values, so preserve them. Work from exact packed meshes and existing permitted assets. No new external textures, no car shape/livery edits.
2. Blender is available for an offline BVHTree ray visibility bake. Decode one model at a time, retaining actual 24/32-byte vertex layouts and index groups. Build BVH from opaque current triangulation; exclude genuine transmissive glass/lamp lenses as occluders. For existing textured/alpha-cut materials, check the original alpha map at hit UV when needed (same 0.48 threshold), so open grille holes do not fake occlusion. Use 2–4 mm initial ray offset and a deterministic cosine-weighted 24–32 direction hemisphere. Clip radius to 0.4–0.6 m; distance-weight hits to retain panel recess/vent/wing-contact depth without broad baked shadow. Keep body and articulated wheel groups appropriately separate; avoid baking position-dependent tyre-spoke shadows into the main chassis.
3. Preserve the open-panel lighting target; use a bounded remap anchored to each current base (.87/.90), e.g. base minus 0.28–0.32 times measured occlusion, clamped to .55–base. Retain original AO on real transmissive shells and plate labels. Prefer natural, restrained crevice darkening over globally darkening paint or forcing artificial black seams. Review roof/bonnet expanse and large smooth doors: median code change on these open surfaces must stay <= .025. Verify vents, wheel recesses, wing mounts and seams receive localized, physically supported extra grounding.
4. Pack only replacement signed-short AO bytes; assert every other vertex byte and every index, count, alignment, UV, normal, color, joint and texture digest is unchanged. Use deterministic gzip, new content-hashed filenames and updated matching manifest SHA; keep old immutable packs for rollback. No gameplay physics, camera, shading math, sampler count, draw count or runtime pass changes.
5. Compare actual native same-pose captures in direct light, forest shade, wet/night and close exterior views. Inspect at least three camera angles per altered model and moving turn. Reject broad darkening, new shadow seams, silhouette/paint/texture changes. Verify exact geometry/shader parity and unchanged draw work; confirm finite HDR, SDR support and 4×MSAA, plus controlled native timings (not physical device FPS). Deliver before/after original PNGs and report reviewer-selected target before integrating.

No AO bake, asset conversion, network download or release change was executed in V65. The current panel fix retains every mesh byte.

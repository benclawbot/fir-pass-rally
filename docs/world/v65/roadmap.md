# Rally World landscape roadmap
User reviewed the Greenvale 1 km² before/after and approved adapting successful methods to both Open World and all WRC stages. Do not assume one region's palette or density suits all others. The game must remain a locally playable web/mobile game; the full 60 FPS target is unverified on physical devices until measured. No protected/territorially restricted asset generators used.

## Phase A — approved production scope
- Offline data-driven geology, drainage, elevation and moisture masks, sampled by already-relightable PBR materials. Immutable terrain/road/contact geometry, current atlas, current stage lighting, distinct forest, pasture, alpine, snow and arid profiles. Ensure visible varied material islands rather than a uniform green carpet.
- Coherent permanent ecological canopy/understory colonies and settlements, deterministic LOD and streaming, existing road and collision exclusions. Landscape vegetation should read as different stands with natural edges, not identical uniform scatter. Maintain original WRC landmarks, track layout and safety barriers; stage-specific limits.
- Seven improved original temperate tree families plus suitable seasonal/dry variants, actual tree shader and stable group envelope. Build inexpensive nearby geometry, keep distant silhouettes consistent, no raw 8–17 million-triangle trees. Measure real draw calls, mesh memory and frame time.
- Coherent geology/fallen wood/ground contacts in suitable zones; preserve road and shore geometry.
- Region-specific original architecture catalogue from existing assets, not generic WRC models assigned to a new country. Region-specific roads/house clearance and unchanged existing plot locations.
- Correct genuine vehicle surface artifacts identified by native render review (no hiding seams with blur), and only evidence-supported lighting changes.

## Phase B — remaining highest-value quality improvements
1. **Foliage materials and background silhouettes.** Add optimized, source-approved photographic bark/needle and leaf atlases; close silhouette must agree with far representations. Evaluate against high-quality reference scenes in motion. Do not import raw scan meshes at full complexity.
2. **Terrain micro/mesoscale.** Real material layer transitions, small soil islands, depressions/wetness and surface relief; grass should not read as carpet. Improve erosion-driven rock exposures, river banks and lakeshore irregularities where supported by actual relief. Evaluate at roof and near-ground camera, wet/dry/snow/night.
3. **Architecture and distribution.** Author unique locally appropriate buildings and props, physically closed models, plausible rooflines and yards, grounded foundations, textured timber/plaster/stone; guard against excessive geometry duplication and repeated props. WRC stages keep landmark authenticity.
4. **Car and lighting optics.** Anti-aliasing, environmental reflection consistency, realistic windshield/paint materials and physical shadow contact. No global exposure lift, generic haze, colored reflections or oversaturation.
5. **Performance.** Profile the user's actual GPU using the opt-in diagnostics; fixed-quality comparisons and actual 16.67 ms budget. If insufficient, prioritize instance batching, texture compression/transcode, shader work that has no visible effect, depth overdraw and GPU upload scheduling; no undiscussed reductions in image resolution, scenery detail or lighting.

## Source principles
- Guerrilla Games: GPU-based procedural placement in Horizon Zero Dawn — https://www.guerrilla-games.com/read/gpu-based-procedural-placement-in-horizon-zero-dawn
- Ubisoft/SideFX: procedural world generation in Far Cry 5 — https://www.sidefx.com/learn/talks/procedural-world-generation-far-cry-5/
- Princeton Vision & Learning Lab: Infinigen — https://infinigen.org/
- World Labs Martel: https://arxiv.org/html/2612.35454v1 (layout/detail and persistent explicit geometry inspiration, no Martel inference)
- WorldClaw: https://arxiv.org/abs/2608.05248 (offline planning and render-based validation)
- CC0 sources: https://polyhaven.com/license and https://ambientcg.com/
- Avoid HY-World 2.0 output in globally accessible release: https://github.com/Tencent-Hunyuan/HY-World-2.0/blob/main/License.txt (territorial restrictions).

### Specific follow-up from actual V65 review
- Subaru's exterior has almost constant packed vertex AO (~0.87), and BMW/Ferrari have constant ~0.90, unlike Audi/Yaris/i20. Bake genuine offline per-vertex ambient occlusion into their existing channels to ground wing mount/vent/wheel-arch/recess detail at no added runtime shader passes. Preserve actual paint and geometry; compare before/after for approval.
- Improve coherent big cliff/canyon masses and their physical contacts rather than endlessly adding small rocks. Preserve the road elevation and use real terrain-aware transition geometry.
- Photographic near/far foliage atlases and vegetation ground contact shadows. Preserve the approved sun/ambient/exposure; avoid global haze or contrast tricks.
- Improve NPC yielding at junctions: the strict same-control audit reproduced the identical V64 and V65 traffic outcomes. Highland and Lake District fixtures stop after waiting in congestion; Glacier finishes after a minor traffic touch. This is a pre-existing traffic behavior issue, not caused by scenery, but should be addressed in the next gameplay pass.

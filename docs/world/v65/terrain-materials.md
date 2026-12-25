# Rally World V65 production terrain facies (private release candidate)

Clean V64 source a06b51be4d5605feb8efa2b445239b47bdb75b22. This package is only a visual-material change covering Open World and eight WRC stages. No previous private pilot installer is required. No road geometry/physical contact, stage elevation, car handling, lighting/weather settings, asset source packs, texture resolution or camera behavior changed.

## Install on clean V64 source

Keep each installer and its JSON bake together. Run in the game repo:

    python tools/world/install_world_facies.py tools/world/render.js dist/rally.js
    python tools/stages/install_wrc_facies.py tools/stages/materials.js dist/rally.js

The provided installer filenames can be kept under either tools directory as long as the input JSON files are colocated. Global WorldEcology may be integrated separately; world ground queries its stable canopy field if present and falls back to the original biome plus coherent local forest patches otherwise. It reconstructs the precise biome weights already carried by the original terrain vertex, avoiding redundant geography queries. Worker mesh output remains the original V64 compact geometry; only the main-thread land upload gets the new packed metadata.

## World
Visual-material macro field baked from the original seeded terrain at 64m resolution (505×287 nodes). Multiple downhill flow directions accumulate an upstream catchment; relative topographic position, curvature and actual original slope determine moisture potential, runoff, exposed rock and fine-soil deposition. This is a visual proxy from the game DEM, not simulated real water or measured terrain hydrology. Four normalized fields stored as 4-bit nibbles, bilinearly interpolated at the original land mesh vertices. Existing finer metre-scale texture signals, CC0 scan normals/AO, material roughness and sun/sky response remain. Physical vegetation site cover modulates forest floor. Open grassy areas retain straw/green islands and brown soil breaks; wet hollows retain clover/moss and real earthy runoff; rocky dry/snow regions keep their own mineral, dune, snow and ice palette. Original local variation is retained as a floor rather than painted into a uniform green layer. No extra texture sampler or texture fetch, no per-frame hydrology calculation. Terrain adjacent to actual road and junction ribbons retains the old material fade.

## Eight WRC stages
Separate 16m bakes from each stage's original actual land mesh, including its actual local-height distribution. Open drainage at the authored terrain boundary avoids invented hills outside the route corridor. At GPU upload only, make one original buffer copy and populate two previously unused C.g/b fields for tag2 land, preserving C.r (Fir's original variation), all coordinates/normals/UVs, every other tag, and the original CPU/physics array. Original stage pack files are untouched and retain their exact hashes. Stage-specific palette logic retains dry Sardinian soil, Portuguese rock/sand, alpine talus/snow, Swedish powder/crust/rock, Finnish vegetation, Welsh wet humus and German/forest soil. Existing WRC road shaders, textures and lane weights remain original. The final off-road-only roughness/near-relief adjustment is small and measured Poly Haven roughness remains dominant. No new sampler or fetch.

## Validation and performance
- All eight actual WRC stages, including frozen final roughness code, link 17 native GLES programs each without GL errors. Representative native Open World biomes link 19 programs.
- All eight original WRC GPU source buffers byte-identical after copying; 1,715,784 terrain vertices tested, only tag2 C.g/b channels changed in copied GPU streams. All other vertex values exact.
- World original land/road fields and actual contact-height probes unchanged across tested biomes. Road clipping and protection use original dimensions.
- Full 953-tile startup residency in isolated Node on the selected existing terrain: 109,449 compact vertex rows, added metadata generation 1.069s total (median ~0.575ms/tile, p95 2.487ms), base geometry generation 12.389s in the same test; extra GPU data 3.065 MB. Global ecology enabled. Stage copy setup takes ~60–138ms median; temporary buffer 7.2–17.3 MB depending on stage, only original GPU data size uploaded. These are isolated CPU setup costs, not measured browser load time or device FPS.
- Actual matched stage and biome camera captures retain V64 lighting and same poses. Several road-facing stage scenes show restrained off-road improvement, intentionally leaving road, car and approved optical response intact. The exposed ground and near scenery remain primarily procedural. No claim of 1:1 Far Cry realism or 60 FPS on physical hardware.
- Next material gap is genuine multi-scale photoscanned forest-floor/grass/rock colour, AO, normal, roughness at finer physical scale, plus diverse actual grass/rocks/leaf-litter microgeometry, naturally breaking up the silhouette. No new external assets used in this change; existing CC0 resource ledger continues to apply.

Final frozen stage 8-frame moving native Fir alternate paired replay medians: V64 1704/1306 ms, V65 1174/1162 ms on the same software GLES shared CPU, with large changing host contention. No reliable native slowdown was observed; these are not device FPS or proof of a causal speed gain. Actual dry exposed canyon camera at (11100,4750) confirms stage/world material response on existing slope with lake geometry excluded from the frame.

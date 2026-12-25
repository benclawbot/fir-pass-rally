# Rally World V65 release audit
**Base:** V64 (`61ff0ddbf5ec3ae4dc881bc7e11475cebfd0a5ecc137dcfb88c662793b98bd13`).
**Candidate:** `047d059ba131abe9f481d2caf676977a38ca1006f96f8fa1cd4defca81e719de`.

Approved Greenvale pilot principles have been extended appropriately to all eleven open-world regions and eight WRC stages. No Martel, WorldClaw, or Infinigen model inference used; this is original deterministic procedural work inspired by the papers and game production techniques. Original game asset sources remain documented, no new restricted third-party outputs.

## Geometry and physical behavior

- Open World exact V64 road graph, terrain heights, grip, lakes and worker-produced raw geometry are unchanged. [Eleven-region drive parity](world-drive-parity.json): **every logged simulation outcome and camera record identical** to the same-control V64 baseline, excluding runtime hash and test timestamp. Total 3,640.2m, nine endpoints reached, eight strict passes, zero off-road ticks, scenery contacts or recoveries. The two traffic-queue stalls (Highland and Lake District) and the Glacier minor NPC touch occur identically in V64 and V65; they are known follow-up traffic work, not new scenery regressions.
- Full WRC geometry test: all eight courses completed, 15.94 km of uninterrupted normal driving, zero wall hits, zero recoveries. 288,000 WRC physics state comparisons unchanged versus the original legacy reference.
- WRC Fafe and Monte Lerno: 125 + 560 recognized rock groups refined inside their existing bounds; original road, non-rock scenery, course data, collision metadata and tree/foliage rows retained. [Pack proof](../../../dist/assets/stage-tour/geology-v65-proof.json).
- Regional architecture: 171 original house plot positions unchanged, 156 model choices changed, 0 unsafe road/water footprint checks. Nordic, alpine, temperate, Mediterranean/dry and arid profiles use original building library; WRC authored regional buildings preserved.
- Ecological placement: biome-specific canopy and glades, exact deterministic world roots and safe clearances, 44 actual world cell checks. Tested frozen V65 isolated world population: 2,566 canopy roots vs 3,178 baseline, 104,853 vs 106,635 soft rows. This changes composition intentionally, not arbitrary graphics density reduction: forest clearings, alpine/snow treeline, more distinct open meadows. Forced far-to-visible entry upload SHA/instance commands are identical to normal full-near residency. All eight stages: 326,448 groundcover cards retained; 45,325 nonblocking soft roots relocated in validated authored terrain bands while 23,625 tree rows and 77,876 existing soft group roots retained.
- 17 regionally appropriate tree variants. Same original tree root slots, compact/full geometry envelope, actual distant cards/culling, collision geometry, shader and far detail schedules, new gradual seasonal frost. Source generator and exact original group/region checks included.
- Ground facies: global 64m physical moisture/exposure/deposition masks and WRC 16m stage-specific fields, retained original scan palette and actual roads. Exact terrain fields, contact values and WRC GPU-only ground metadata copy verified; original physical source packs unchanged for facies. Existing V64 raw geometry worker retained, material enrichment occurs at actual main upload. All 953 startup tiles tested with and without workers: exact same upload SHA and 2,546 uploads, 67.488 MB mesh bytes.
- Roof/camera visual artifacts: ordinary smooth interpolation for exterior world positions/normals instead of centroid, livery and all other interpolation unchanged. All six player car models native tested; screenshot evidence: [Subaru](Rally-World-panel-aliasing-fixed.jpg), [rally fleet](Rally-World-crosscar-panel-review.jpg). SDR and cockpit exact parity. An isolated fixed roof ROI's high-frequency false line residual fell 54%. No mesh, sample, or extra pass cost.

## Actual graphics and release-entry verification

All eight WRC stage native views use fixed real course stations, 960×540 HDR4×MSAA, through the actual shipped renderer and native GLES. All linked shaders, actual draw streams and real assets passed; [gallery](wrc-stage-gallery.jpg). Mobile/desktop PWA shell, hashed JS integrity, direct stage start for all eight stages, restart, one controller A press, Open World map entry, driving and menu navigation passed in production-entry instrumentation. These are not physical-device tests.

Open World native renderer: six additional fixed world poses and the moving Greenvale route were tested at matched resolution. The representative environmental images are in the [Open World gallery](open-world-gallery.jpg). No full-res physical dashboard/phone GPU benchmark is claimed. The public 60 FPS target remains; the user's physical machine is unavailable to this session. Diagnostic view remains opt-in and local.

## Measured costs and constraints

- World facies exact full 953-tile raw generation baseline vs extra metadata: 1.069 s one-time CPU work, 3.065 MB GPU vertex metadata; WRC upload copy stage medians 60–138ms, transient 7.2–17.3MB, no per-frame copying. [Benchmark](terrain-setup-benchmark.json).
- Optimized ecological placement: 952 resident cells 2.169 → 3.034s isolated initial feature setup (+0.865s), retained heap 23.04 → 22.13 MiB, fewer mathematically invisible far roots. Existing instancing/culling retained.
- Final worker on/off exact uploads, same candidate in both modes: 58.68s sequential vs 36.45s parallel in this shared-host test (1.61× faster), not a direct comparison to V64 because other work was running and host load varied. The final mesh buffers grew from the earlier V64 fixed-location point 63.216 MB to 67.488 MB due to added surface metadata and local geology. User-visible progress still reflects actual tile completion. [Worker proof](final-worker-prewarm.json).
- Physical PC and phone remain unmeasured. No assumption that a software renderer's frame time predicts hardware FPS.


- Final fixed-quality Greenvale moving native comparison, 1280×720 HDR4×MSAA, pinned two-core software GPU: **1297.13→1331.21 ms median** (2.63% additional frame time), p90 1357.93→1388.50ms. Native equivalent ≈0.77→0.75 FPS on software CPU only; **not a physical GPU FPS estimate**. Draw count on final frame 334→339; resident world mesh data 95.88→99.95 MB at that camera (new metadata and details). Real cloud browser could not instantiate WebGL2 despite page loading. [Paired raw measurements](paired-render-performance.json).

## Next priority

See [roadmap](roadmap.md). Highest-impact next work: genuine larger rock/cliff/erosion landforms, more photographic layered ground and vegetation LOD/materials, and offline physically baked vehicle AO (particularly Subaru and two street cars). The entire pipeline should keep exact road contact and first-person road visibility. Validate before wider deployment; don't cover deficiencies with haze, extra gloss, or artificial blur.

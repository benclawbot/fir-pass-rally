# V64 initial World geometry pre-generation

Open World boot previously generated the full original resident tile queue on the UI thread before the first frame. The progressive boot still finishes all tiles before showing the drive, but optionally starts a bounded Web Worker producer for exact terrain and road mesh generation. Workers are generated from the exact final embedded WorldGeography, WorldLake and WorldRender modules rather than older standalone modules (which may not have the installed lake/contact changes). The main thread retains GL uploads, all feature/object generation, vehicle physics and the original frame appearance.

Each worker initializes the same geographic seed, evaluates the existing makeTerrain and makeRoad functions, returns terrain and road Float64Array data, gridN and all seven per-vertex surface weights with transferable buffers. Main-thread makeMesh continues the original single Float32 conversion and same index generation. Outputs are consumed in original distance-sorted order, with at most 2×workerCount+1 tasks ahead. The browser uses two or three workers on capable desktop devices, or one on a reported 4GB+ mobile device with at least four logical cores; low-memory and unsupported browsers use cooperative synchronous fallback. Every worker checks a build SHA fingerprint before accepting tasks. Constructor errors, stale worker caches, task failures and timeouts fall back to the original generator. No frame, road, lake, feature or foliage content is skipped.

## Build
After final runtime installers (including progressive boot, lake render and performance patches), run:
python tools/world/install_geometry_workers_v64.py tools/world/render.js dist/rally.js --worker dist/world-geometry-worker-v64.js

The optional root prewarm producer calls WorldGeometryWorkersV64.start(req,{seed:world.seed,small}), awaits pool.get(ix,iz,detail), and passes optional generated read-only geometry to load. A failed pool reverts to progressive synchronous generation. The worker script must be included in public dist; offline/missing asset automatically falls back. Add it to the release-specific service worker shell if offline worker acceleration is desired.

## Measured cold-start CPU
Actual startup location near Pine Lake, (-11246,-2602), full 953 tile queue. Node worker_threads adapter executes the actual browser worker source and transfers the same buffers. Sequential generation 26.18 s, three workers 13.07 s including worker initialization, transfer and checksum (2.00×). 289 road tiles and 713,781 vertices; 953/953 exact double-precision mesh hashes; maximum seven queued tasks; 108.08MB total streaming transfer (not retained). Low-memory fallback and Worker constructor failure tests pass.

End-to-end production WorldRender.prewarm with actual loaded world asset pack and GL upload recorder: sequential 35.15 s, worker 17.89 s (1.965×, 49.1% lower CPU startup time). Both had 953 tiles, 271,272 quads, 2,546 identical upload calls, 63,216,388 GPU buffer bytes, exact upload SHA-256 044d7c6e0a748f4627ca60d2a484cf7ecfa7634fb69f5e9c1e484eb14e2aff86. Progress was monotone, and no tiles remained pending. This is a CPU generation+upload-preparation benchmark; it does not claim a measured physical phone load time or GPU FPS.

Reproduce:
node tools/world/test_geometry_workers_v64.cjs dist/world-geometry-worker-v64.js dist/rally.js
node tools/world/test_geometry_prewarm_v64.cjs .

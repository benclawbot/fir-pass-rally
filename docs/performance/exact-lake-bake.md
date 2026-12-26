# Exact static lake geometry (desktop Open World)

**What is baked:** the 20-float vertex attributes for the same 12 versioned, seed-61 lakes, including geometry-water depth, beach normals and shore skirts. The canonical ring order also lets the original Uint32 land and water triangle lists be reconstructed exactly. No decimation, rounding, texture conversion, fake reflection, static weather, change in terrain collision, or changes to WRC. Dynamic water normals, reflection capture, sun, rain, and weather still run live.

**What changed:** desktop used to create those immutable arrays by repeatedly sampling the full terrain during world loading or at first sight. Now it reads two content-addressed packs at a time. Fetch, inflate and SHA-256 verification are asynchronous, unpacking is sliced, GPU uploads are serialized, and each GPU mesh is kept for this world session. No lake mesh is CPU-built by the **desktop draw loop**. For missing, stale or corrupted assets the *same* source algorithm runs in small slices before driving. Identifiers, shoreline data, seed and generator signatures gate the baked path. The small profile keeps its previous behavior.

**Tradeoff:** 5,369,924 bytes (5.12 MiB) on a cold desktop load in exchange for avoiding repeated terrain queries; these packs are cacheable. No change to the 35,752,272 bytes of GPU geometry or the number of triangles/draw calls. This targets lake-entry stalls and launch CPU work. It does not show a steady-state FPS improvement, savings on every cache miss, or PC GPU performance.

## Reproduce and test
From the release repository (Node 22+ recommended):
```sh
node tools/performance/bake-lakes.cjs
python tools/performance/install_baked_lakes.py
node tools/performance/test-baked-lakes.cjs
python tools/performance/test-baked-lakes-browser.py .
```
The optional last check needs Playwright and a Chromium with WebGL2; it can take a separate asset output root and a local browser configuration file as arguments. Run the project's normal script hash/build and publish step *after* the installer. When lake/world/lattice logic changes, rerun the generator and all tests instead of blindly accepting the old manifest.

## Evidence
- [Headless source bake + exact-array comparison (Node)](lake-bake-benchmark.txt): 38.70 s to generate all 12 source meshes vs 88.44 ms to locally inflate and reconstruct those same buffers in isolation. Compression and network time are not in that decode number.
- [Loader regression (Node)](lake-prewarm-qa.txt): ran the release prewarm against both raw-gzip and transparently HTTP-decoded responses. Verified every vertex, land index and water index at upload, concurrent/idempotent prewarm, corrupted data and HTTP 404 fallback, plus unchanged mobile behavior.
- [Chromium / WebGL2 report](lake-browser-qa.json): scoped to a local loopback fixture and its reported renderer, not sustained game FPS. It reads back the attributes and both index streams from the GPU API, compares all 36 with the source and times the two preparation paths. Browser/network/GPU hardware vary.

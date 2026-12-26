# PC optimization tooling

The shipped `dist/rally.js` and its content-addressed twin are authoritative. Installers in this directory are deliberately anchored to the V74/V75 migration sequence; do not run them blindly on a later build. The exact V74 runtime is retained as `dist/rally-c29671174cffb493.js`.

For a migration audit, review the guarded scripts in deployment order: PC frame pacing → worker generation → worker queue → packed objects → resident car switching → stale-result revalidation → adaptive desktop → baked lakes → exact render optimizations → shared street cockpit → stage multi-draw → vehicle profiles and garage labels → understory worker. `install_final_pacing_polish.py` captures the repeated-missed-refresh/failed-upscale guards and diagnostics during this migration. `maintain_sources.py` synchronizes recorded audio and fixture source with the integrated runtime.

## Evidence and commands
- `node tools/performance/test_adaptive_desktop.cjs` — sustained headroom, isolated/regular hitches, low mobile overload.
- `node tools/car/test_speed_envelopes.cjs` — six calibrated powertrains; actual driving solver.
- `node tools/performance/test-worker-exact.cjs` — real source geometry-to-worker byte/feature parity.
- `node tools/performance/test-baked-lakes.cjs` — offline lake mesh integrity, fallback and exact data.
- `WORKERS=1 node tools/performance/bench-stream.cjs dist/rally.js` — 3,000 motion samples on seeded Greenvale (CPU mock-GL only).
- `python tools/performance/test-baked-lakes-browser.py`) — native WebGL proof requires Chromium/Playwright. 
- Browser tests take the dist directory and the chosen JS file as parameters. Historical tests can depend on archived version files and are not current speed/handling targets.

See [release evidence](../../docs/world/pc-performance/README.md). Always update the HTML script fingerprint whenever the authoritative runtime changes. 

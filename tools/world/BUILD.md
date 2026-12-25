# V63 integrated Open World graphics build

The immutable V62 runtime is retained. Reproduce the private consolidated candidate with the source files and deterministic installers, in order:

```sh
bash tools/world/build_v63.sh dist/rally.js
```

The build script installs geographical lake changes, merged world renderer, scan materials, lighting, actual planar lake rendering and world-specific vehicle optics. World-only changes are gated outside timed stages. Shared CC0 stage architecture/off-road materials and spectator variation are intentional; timed-stage scenery geometry, lighting, vehicle optics and physics remain otherwise unchanged. The downloaded source file URLs, published hashes and license are recorded in the manifests; only packed maps are shipped.

Native and production QA are documented in [the driving audit](../../docs/world/v63/drive-audit.md). Tests that take a before/after bundle should use a private intermediate control. For lighting parity, build a V62 control with only the shared stage masonry and spectator installers, then run node tools/world/test_lighting_v63.cjs dist/rally.js /tmp/rally-stage-material-control.js.

# Rebuilding V62

The immutable V61 runtime in the repository is the base for this open-world-only upgrade. The timed WRC stages remain unchanged.

```sh
cp dist/rally-3fcb1eda570115ee.js dist/rally.js
python tools/world/install_v62_geo.py dist/rally.js
python tools/world/upgrade_traffic_v62.py dist/rally.js
python tools/world/install_v62_render.py dist/rally.js
python tools/world/install_verge.py dist/rally.js
python tools/world/install_surface_blend_v62.py dist/rally.js
python tools/world/install_brand_v62.py dist/rally.js
hash=$(sha256sum dist/rally.js | cut -c1-16)
cp dist/rally.js "dist/rally-${hash}.js"
sed -i -E "s/rally-[a-f0-9]{16}\.js/rally-${hash}.js/" dist/index.html
node --check dist/rally.js
```

New tests: `node tools/world/test_rounded_roads_v62.cjs`, `node tools/world/test_render_v62.cjs`, `node tools/world/test_verge.cjs`, `node tools/world/test_roadside.cjs`, `node tools/world/test_roadside_contact_v62.cjs`, plus `node tools/world/test_surface_blend_v62.cjs`, `node tools/world/test_surface_physics_v62.cjs`, `node tools/world/test_props_v62.cjs` and the V61 drive/traffic/weather/entry checks below. Texture atlas source and digest manifest live alongside the game; see `tools/world/build_surface_atlas.py`.

# Rebuilding V61

Use the immutable V60 base bundle (the eight existing stages and car engine are retained). All files are relative to repository root.

```sh
cp dist/rally-5f8f4fa2b4e4e6c7.js dist/rally.js
git show 838445ce189b0cf88f6c6b7d8ac2e99a81277ee8:dist/index.html > dist/index.html
git show 838445ce189b0cf88f6c6b7d8ac2e99a81277ee8:dist/manifest.webmanifest > dist/manifest.webmanifest
python tools/world/install_world.py
python tools/world/install_render.py dist/rally.js
python tools/world/install_weather.py dist/rally.js
python tools/world/install_traffic.py dist/rally.js
python tools/world/install_ui.py
hash=$(sha256sum dist/rally.js | cut -c1-16)
cp dist/rally.js "dist/rally-${hash}.js"
sed -i -E "s/rally-[a-f0-9]{16}\\.js/rally-${hash}.js/" dist/index.html
node --check dist/rally.js
```

Tests: `node tools/world/test_drive.cjs`, `node tools/world/test_geography.cjs`, `node tools/world/test_render.cjs`, `node tools/world/test_weather.cjs`, `node tools/world/test_traffic.cjs`, `python tools/world/test_traffic_shaders.py`, `node tools/stages/world-assets/test_world_assets.cjs`, `node tools/test_stage_entry.cjs --world`, and `node tools/test_stage_entry.cjs --direct-stage`. Native EGL captures are actual game draw streams, not concept art. Physical phone and GPU frame rate need real hardware.

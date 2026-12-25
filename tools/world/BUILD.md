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

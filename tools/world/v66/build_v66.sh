#!/usr/bin/env bash
# Reproduce V66 from the immutable V65 Android-hotfix runtime and the released
# content-addressed assets. This never deploys or changes a Git ref.
set -euo pipefail
cd "$(dirname "$0")/../../.."
p=tools/world/v66
base=dist/rally-86491766160db68f.js
test "$(sha256sum "$base"|cut -d' ' -f1)" = 86491766160db68f994a49fe240c42675d8ec85572f8e92a1645b99d6499cc6a
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cp "$base" dist/rally.js
python "$p/geomorph/install_geomorph_v66.py" dist/rally.js
cp dist/assets/bark-c8bed663ed7c398c.webp "$tmp/bark.webp"
cp dist/assets/boughs-b541578563e352e7.webp "$tmp/boughs.webp"
cp dist/assets/forest-d76636a6ebdb21ad.webp "$tmp/forest.webp"
cp dist/assets/scenery/tufts-bb29308ff82cc119.webp "$tmp/tufts.webp"
python "$p/foliage/install.py" . --pack "$tmp"
python "$p/performance/install_alpha_perf.py" dist/rally.js
python "$p/performance/install_stream_perf.py" dist/rally.js
for path in dist/assets/subaru22b-ao-v66-*.bin.gz dist/assets/subaru22b-ao-v66-view-*.webp dist/assets/world-traffic/{bmw,ferrari}-ao-v66-*.bin.gz; do cp "$path" "$tmp/$(basename "$path")"; done
python "$p/vehicle-ao/install_vehicle_ao_v66.py" --runtime dist/rally.js --asset-dir dist/assets --packs-dir "$tmp" --manifest "$p/vehicle-ao/vehicle-ao-v66-manifest.json" --subaru-current tools/car/subaru22b-current.json
python "$p/materials/assemble_asset.py"
python "$p/materials/refresh_geometry_facies_v66.py" --bake "$p/materials/world-facies-geometry-final.json" dist/rally.js
python "$p/materials/install_v66_surfaces.py" --world-atlas-json dist/assets/openworld/world-surfaces-cc0-v66.json dist/rally.js --manifest dist/assets/scenery/manifest.json
python "$p/rebuild_geometry_worker.py" dist/rally.js
python "$p/performance/install_world_gl_schedule_v66.py" dist/rally.js
python "$p/install_fps_indicator.py" dist/rally.js
python "$p/install_world_range_diagnostic.py" dist/rally.js
python "$p/vehicle-perf/install_player_probe_endpoints.py" dist/rally.js
python "$p/visibility/install_horizon_visibility.py" dist/rally.js
python "$p/rebuild_geometry_worker.py" dist/rally.js
# Recover original NPC manifest refs before applying the immutable material/atlas pass.
python - "$p/npc-materials/repacked-materials-manifest.json" <<'PYRESET'
import json,sys
from pathlib import Path
m=json.load(open(sys.argv[1]))
for kind in ['bmw','ferrari']:
 p=Path('dist/assets/world-traffic')/(kind+'.json')
 j=json.loads(p.read_text())
 for lod in ['npc','npcFar']:
  j[lod]=m[kind+'/'+lod]['old']
 p.write_text(json.dumps(j,indent=2)+'\n')
PYRESET
for path in dist/assets/world-traffic/*-materials-*.bin.gz dist/assets/world-traffic/*-npc-atlas-*.bin.gz dist/assets/world-traffic/npc-optics-atlas-*.png; do test ! -f "$path" || cp "$path" "$tmp/$(basename "$path")"; done
python "$p/npc-materials/install_npc_preview.py" --root . --assets "$tmp"
python "$p/npc-atlas/install_uv_preview.py" --root . --assets "$tmp"
node --check dist/rally.js
sha256sum dist/rally.js

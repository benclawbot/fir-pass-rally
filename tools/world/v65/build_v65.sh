#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
base=dist/rally-61ff0ddbf5ec3ae4.js
f="${1:-dist/rally.js}"
cp "$base" "$f"
p=tools/world/v65
python "$p/install_regional_architecture.py" "$f"
python "$p/ecology/install_global_ecology.py" "$f"
python "$p/geology/install_geology_v65.py" "$f"
python "$p/trees/install_natural_trees.py" "$f"
python tools/stages/v65/install_rock_descriptors_v65.py --proof dist/assets/stage-tour/geology-v65-proof.json --manifest dist/assets/stage-tour/manifest.json "$f"
python "$p/terrain/install_world_facies.py" "$f"
python "$p/terrain/install_wrc_facies.py" "$f"
# More component installers follow.
python "$p/lighting/install_world_grass_normal.py" "$f"
python "$p/optics/install_panel_sampling_v65.py" "$f"
node --check "$f"

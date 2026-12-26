#!/bin/bash
# Rebuild from an immutable V77 input to an isolated V78 output.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
python "$here/body/install_body_water.py" "$1" "$2"
python "$here/air/install.py" "$2"
python "$here/cabin/install_windscreen_flow.py" "$2"
node --check "$2"
sha256sum "$2"

#!/bin/bash
set -euo pipefail
candidate="${1:?candidate bundle}"
out="${2:?evidence dir}"
here="$(cd "$(dirname "$0")" && pwd)"
# True catastrophic Surface contact, same common renderer across six source packs.
# Street-only selections registered in recorder for this offline QA, not public menu.
mkdir -p "$out"
export RALLY_WIDTH=960 RALLY_HEIGHT=540 RALLY_RENDER_SCALE=.75 DAMAGE_FRAMES=6 DAMAGE_WARM=12 RALLY_DAMAGE_BENCH=active DAMAGE_AB=1 DAMAGE_SMOKE=1 DAMAGE_HIT_KMH=170 DAMAGE_CAR_YAW=2.7 DAMAGE_ORBIT=.10 DAMAGE_CAM_DISTANCE=.78
for car in works i20 gr a3 bmw ferrari; do
 RALLY_CAR="$car" node "$here/trace_damage.cjs" 980 "$out/$car" "$candidate" panzerplatte >"$out/$car-trace.log" 2>&1 || { tail -15 "$out/$car-trace.log"; exit 1; }
done
for car in works i20 gr a3 bmw ferrari; do
 python "$here/replay_damage.py" "$out/$car" >"$out/$car-native.log" 2>&1 || { tail -15 "$out/$car-native.log"; exit 1; }
 echo "$car $(tail -1 "$out/$car-native.log")"
done
python "$here/wreck-summary.py" "$out"

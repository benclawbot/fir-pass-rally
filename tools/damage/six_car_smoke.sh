#!/bin/bash
set -euo pipefail
# from checkout; production candidate passed by absolute path.
candidate="${1:?candidate JS path}"
out="${2:?write evidence to this directory}"
here="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$out"
export RALLY_WIDTH=960 RALLY_HEIGHT=540 RALLY_RENDER_SCALE=.75 DAMAGE_FRAMES=${DAMAGE_FRAMES:-6} DAMAGE_WARM=6 RALLY_DAMAGE_BENCH=active DAMAGE_AB=1 DAMAGE_SMOKE=1 DAMAGE_CAR_YAW=3.14159265 DAMAGE_ORBIT=.36
for car in works i20 gr a3 bmw ferrari; do
  RALLY_CAR="$car" node "$here/trace_damage.cjs" 980 "$out/$car" "$candidate" panzerplatte >"$out/$car-trace.log" 2>&1
done
for car in works i20 gr a3 bmw ferrari; do
  python "$here/replay_damage.py" "$out/$car" >"$out/$car-native.log" 2>&1 || { tail -15 "$out/$car-native.log"; exit 1; }
  echo "$car $(tail -1 "$out/$car-native.log")"
done
python "$here/six_car_summary.py" "$out"

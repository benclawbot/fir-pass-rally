#!/usr/bin/env bash
# Full matched validation matrix. The immutable V39 release is the baseline.
# Run from the repo root; uses ~1.4 GB of temporary native trace buffers.
set -euo pipefail
OUT="${1:?pass an output directory}"
CANDIDATE="${2:-dist/rally.js}"
mkdir -p "$OUT"
run(){
 local v="$1" rt="$2" stage="$3" d="$4" car="$5" seat="$6" yaw="$7" fixture="$8" compact="$9"
 local w=960 h=540 device=fine label="$v-$fixture"
 if [[ "$compact" == yes ]]; then w=844; h=390; device=touch; label="compact-$v-$fixture"; fi
 local dest="$OUT/$label"
 RALLY_GPU_PROFILE=hardware RALLY_DEVICE="$device" RALLY_WIDTH="$w" RALLY_HEIGHT="$h" RALLY_CAR="$car" RALLY_SEAT="$seat" RALLY_YAW="$yaw" \
   node tools/trace_stage.cjs "$d" "$dest" "$rt" "$stage"
 LP_NUM_THREADS="${LP_NUM_THREADS:-2}" python tools/replay_stage.py "$dest" normal
}
for v in old final; do
 rt=dist/rally-4f36479338f6db62.js
 if [[ "$v" == final ]]; then rt="$CANDIDATE"; fi
 while read -r stage d car seat yaw name mobile; do
  run "$v" "$rt" "$stage" "$d" "$car" "$seat" "$yaw" "$name" "$mobile"
 done <<'MATRIX'
ouninpohja 525 works chase 0 ouninpohja-chase-0 no
ouninpohja 1320 works driver 0 forest-driver-0 no
vargasen 950 i20 chase 0 vargasen-chase-0 no
turini-entrevaux 266 a3 driver 0 turini-entrevaux-driver-0 no
turini-entrevaux 266 a3 chase .47 turini-entrevaux-chase-.47 no
fafe 1730 i20 chase 0 fafe-chase-0 no
fir-pass 250 a3 chase 0 fir-pass-chase-0 no
monte-lerno 1475 gr chase 0 monte-lerno-chase-0 no
panzerplatte 325 works chase 0 panzerplatte-chase-0 no
sweet-lamb 812 gr chase 0 sweet-lamb-chase-0 no
turini-entrevaux 600 gr driver 0 turini-entrevaux yes
vargasen 600 gr driver 0 vargasen yes
MATRIX
done
RALLY_GPU_PROFILE=hardware RALLY_WIDTH=960 RALLY_HEIGHT=540 RALLY_CAR=a3 RALLY_SEAT=chase RALLY_HEADLAMP_VERIFY=1 \
 node tools/trace_stage.cjs 600 "$OUT/lamps" "$CANDIDATE" turini-entrevaux
LP_NUM_THREADS="${LP_NUM_THREADS:-2}" python tools/replay_stage.py "$OUT/lamps" normal
python tools/test_environment_light_v40.py "$OUT" --output "$OUT/summary.json" "${@:3}"

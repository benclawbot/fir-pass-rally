"""Measure REAL captures produced by trace_stage.cjs + replay_stage.py.
No shader emulation and no substitute scene. Optional --isolate enforces the
V39/V40-environment-only workload contract; combined material/optics updates
may bind different uniforms and should omit this flag.
"""
from pathlib import Path
import argparse, hashlib, json
import numpy as np
from PIL import Image

pr = argparse.ArgumentParser()
pr.add_argument("directory", type=Path)
pr.add_argument("--isolate", action="store_true")
pr.add_argument("--output", type=Path)
opt = pr.parse_args()
p = opt.directory
weights = np.array([.2126, .7152, .0722])
def picture(q):
    return np.asarray(Image.open(q).convert("RGB"), float)
def checksum(q):
    with q.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()
def n(x):
    return round(float(x), 3)

rows = []
pairs = sorted([*p.glob("final-*.json"), *p.glob("compact-final-*.json")])
for test in pairs:
    other = test.with_name(test.name.replace("final-", "old-", 1))
    a, b = [json.loads(f.read_text()) for f in (other, test)]
    assert a["stage"] == b["stage"] and a["d"] == b["d"] and a["eye"] == b["eye"]
    assert (a["width"], a["height"]) == (b["width"], b["height"])
    traces = [m["commands"] for m in (a,b)]
    non_shader = lambda trace: [cmd for cmd in trace if cmd[0] != "shaderSource"]
    unchanged = non_shader(traces[0]) == non_shader(traces[1])
    buffers = [checksum(f.with_suffix(".bin")) for f in (other,test)]
    same_buffers = buffers[0] == buffers[1]
    if opt.isolate:
        assert unchanged and same_buffers, test
    old, new = [picture(f.with_name(f.stem + "-normal-scene.png")) for f in (other, test)]
    before, after = old @ weights, new @ weights
    assert before.shape == after.shape == (b["height"], b["width"])
    assert np.any(before != after) and after.std() > 8
    row = {
        "view": test.stem, "stage": b["stage"], "station_m": b["d"],
        "size": [b["width"], b["height"]],
        "programs_linked": sum(cmd[0] == "linkProgram" for cmd in traces[1]),
        "state_commands": len(traces[1]),
        "same_nonshader_draw_state": unchanged, "same_binary_buffers": same_buffers,
        "mean_luma_display_codes": [n(q.mean()) for q in (before,after)],
        "pixels_all_channels_above_247_pct": [n((q.min(axis=2) > 247).mean()*100) for q in (old,new)]
    }
    assert row["programs_linked"] == 17
    if test.stem == "final-turini-entrevaux-driver-0":
        # Fixed rectangles selected on the unmodified 960x540 baseline.
        roi = {"unlit_sky":[280,15,795,155], "lit_road":[631,240,835,314],
               "guardrail":[526,183,560,200]}
        values = {k:[n(q[y:Y,x:X].mean()) for q in (before,after)]
                  for k,(x,y,X,Y) in roi.items()}
        assert values["lit_road"][1] > 1.25*values["lit_road"][0]
        assert values["unlit_sky"][1] < .83*values["unlit_sky"][0]
        row["roi_xyxy"] = roi
        row["roi_before_after_display_codes"] = values
    if test.stem == "final-vargasen-chase-0":
        assert row["pixels_all_channels_above_247_pct"][1] < row["pixels_all_channels_above_247_pct"][0]
    rows.append(row)

assert len({v["stage"] for v in rows}) == 8
assert sum(v["view"].startswith("compact-") for v in rows) >= 2
sweep=[]
for suffix in ["0000-bodyLeft","0001-straight","0002-bodyRight","0003-cameraOnly"]:
    y = picture(p/("lamps-"+suffix+".jpg")) @ weights
    # Exclude car/probe/overlay. Only the roadside in a fixed camera's top
    # 165 pixels is evaluated, thresholded to remove ambient night fill.
    patch = np.maximum(y[:165,25:-25] - 38., 0.)
    xbar = (patch*np.arange(patch.shape[1])).sum()/patch.sum()+25.
    sweep.append({"view":suffix, "lit_roadside_centroid_x":n(xbar)})
assert sweep[0]["lit_roadside_centroid_x"]+50 < sweep[1]["lit_roadside_centroid_x"]
assert sweep[1]["lit_roadside_centroid_x"]+50 < sweep[2]["lit_roadside_centroid_x"]
result={"scope":"V39 versus the V40 environment patch, before combined final optics/car/particles.",
        "measurement":"Native GLES3 renderer on Mesa llvmpipe, not measured physical GPU FPS.",
        "runs":rows, "headlamp_sweep":sweep}
if opt.output: opt.output.write_text(json.dumps(result,indent=2)+"\n")
print(f"PASS: {len(rows)} matched native V39/V40 views, all eight stages, mapped snow/night, fixed-camera lamp sweep.")

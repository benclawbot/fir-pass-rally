# Vehicle and cockpit light transport (V40)

This page isolates the **vehicle-lighting component** from the rest of the V40 environment, spray and camera changes so it is possible to see its actual effect. Both columns in the images are native renders of the game at the same pose, not targets, concept art or edited photography.

![Four exterior views, V39 versus the V40 vehicle pass](vehicle-body-native.jpg)
![Four cockpit views, V39 versus the V40 vehicle pass](vehicle-cabin-native.jpg)

Previously cockpit illumination mainly used two fixed local directions and a grey material floor. Now a cockpit face receives direct light only when the real world-space stage sun is on its lit side, can pass through its windscreen or one of its side windows, and is not blocked by stage geometry. The dashboard and trim also receive skylight and coarsely filtered indirect light through the windows, interpolated from two complete local environment captures. Thus snow, open gravel and dark foliage provide different fill. Night keeps the display, shift LEDs and instruments readable while the dash and gloves lose the inappropriate daytime illumination. The visor still reflects actual scene and cabin pixels without lighting reflected light a second time. This is approximate real-time lighting, not path tracing or a new manufacturer interior.

The external car now samples the real sky/tree and road radiance separately for its diffuse fill, in addition to its existing parallax-corrected local reflections. White snow and dry dirt do not return the same energy to a lower door. Underbody and wheel arch light is tied to mesh occlusion and height. The sun highlight tightens on resolved clean clearcoat (and broadens on rough or under-resolved material); overcast sky and dirty paint stay softer. Glass highlights and painted edges use the real stage lighting, not preset blue/amber night rims. This work does not replace the livery, change the mesh or camera, or add draws, framebuffers or assets to the game. The cockpit uses the existing scene sun-depth sampler and filtered probes, and the body adds four filtered probe samples per shaded body pixel. Physical handset FPS has not been measured.

## Reproducible proof

- The isolated pass was checked on the actual V39 build, immutable SHA-256 `4f36479338f6db62aa4e245f758f3e82e2e563beb1a0e0e35f9eae1dc495c211`, and vehicle component commit `a5b168a`. Four cars × two cameras × two versions, 900×530, real gameplay draw stream through native GLES/Mesa, 17 shader programs each, no GL errors. All four compared pairs of stage conditions: Fafe, Vargåsen, Fir Pass and the Monte-Carlo-inspired stage.
- Poses, draw sequences and binary vertex/index/uniform payloads were identical for matched pairs. World reflection atlas bytes were identical too: this isolated pass alters the treatment of those world pixels on the body and cabin, not the underlying scene. The sky above the chase car and central windscreen view stayed unchanged. In the tested night cockpit the average RGB of materially changed pixels went from 19.7 to 6.7 of 255; the same backlit display glyph pixels stayed intact. These are measurements at a specific camera position, not stage-wide brightness targets.
- Existing car/cabin variant, steering wheel attachment and analogue brake light tests also passed.
- [Per-frame measurements](vehicle-lighting-metrics.json). Threshold for a materially changed pixel: its maximum absolute 8-bit RGB channel difference exceeds 3.

To reproduce the isolation comparisons, run in the indicated source checkouts (or pass a saved source script to `trace_stage.cjs`). Use `v39` or `v40` for the matching prefix and the immutable V39 bundle or component-only script respectively:

```sh
RALLY_CAR=gr RALLY_SEAT=driver RALLY_GPU_PROFILE=hardware RALLY_WIDTH=900 RALLY_HEIGHT=530 \
  node tools/trace_stage.cjs 540 /tmp/fir-v40car/v40-gr-driver dist/rally.js fafe
LP_NUM_THREADS=2 python tools/replay_stage.py /tmp/fir-v40car/v40-gr-driver normal
```

Repeat for `driver` and `chase` and the fixtures `gr fafe 540`, `works vargasen 380`, `i20 turini-entrevaux 540`, and `a3 fir-pass 432`. The source-template check alone is simply `python tools/test_vehicle_illumination_v40.py`. To compare all 16 isolated proof frames and traces:

```sh
python tools/test_vehicle_illumination_v40.py --frames /tmp/fir-v40car
```

# Stage graphics and works car

## Playing

Use **C**, the camera button, or **Y / Triangle** to switch between rear chase, driver and behind-driver views. New installations start in chase. Existing camera choices and the `?view=driver`, `?view=behind` and `?view=chase` links work across stage changes. Both cockpit cameras omit the hood, including in the helmet reflection.

The road and physics samples remain those of V20. See [reference frames and photos](REFERENCES.md) for the visual sources. The game renders in WebGL 2. The Blender scene provides the exterior mesh, the four wheel pivots and a separately keyframed demonstration. During play, the actual car velocity, slip, steering, suspension, ground contacts, rear lock and brake inputs drive the transforms, tyre marks, spray and lights.

## Landscape assets

The [Poly Haven CC0 library](https://polyhaven.com/license) provided these original HDR panoramas and scanned materials. Panoramas supply environmental light and distant scenery. They are artistic matches for each climate and do not claim to show the named roads.

| Stage | Sky | Road | Ground |
|---|---|---|---|
| Fir Pass | [Misty Pines](https://polyhaven.com/a/misty_pines) | [Worn Asphalt](https://polyhaven.com/a/worn_asphalt) | [Leaves Forest Ground](https://polyhaven.com/a/leaves_forest_ground) |
| Finland | [Rural Asphalt Road](https://polyhaven.com/a/rural_asphalt_road) | [Gravel Road](https://polyhaven.com/a/gravel_road) | [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock) |
| Portugal | [Clarens Midday](https://polyhaven.com/a/clarens_midday) | [Gravelly Sand](https://polyhaven.com/a/gravelly_sand) | Aerial Grass Rock |
| Sardinia | [Autumn Hill View](https://polyhaven.com/a/autumn_hill_view) | [Rocky Trail 02](https://polyhaven.com/a/rocky_trail_02) | [Dry Ground Rocks](https://polyhaven.com/a/dry_ground_rocks) |
| Monte Carlo | [Alps Field](https://polyhaven.com/a/alps_field) | Worn Asphalt | [Mossy Rock](https://polyhaven.com/a/mossy_rock) |
| Sweden | [Horn-Koppe Snow](https://polyhaven.com/a/horn-koppe_snow) | [Snow 04](https://polyhaven.com/a/snow_04) | [Snow 03](https://polyhaven.com/a/snow_03) |
| Germany | [Belfast Open Field](https://polyhaven.com/a/belfast_open_field) | [Gravel Concrete 02](https://polyhaven.com/a/gravel_concrete_02) | Aerial Grass Rock |
| Wales | [Kloofendal Overcast](https://polyhaven.com/a/kloofendal_overcast) | [Brown Mud Rocks 01](https://polyhaven.com/a/brown_mud_rocks_01) | Aerial Grass Rock |

[Rock Ground 02](https://polyhaven.com/a/rock_ground_02) and Mossy Rock supply shared roadside stone. The remaining two atlases are original AI-generated illustrations in photographic style, created with the built-in image generator in transparent-background mode. They represent generic people and vegetation. The following generation briefs summarize the prompts.

- `dist/assets/scenery/fans-add49c8d852fa6.webp` — sixteen full-body adult rally spectators in a regular eight-by-two contact sheet. Summer and winter clothing, phones, cameras, applause, marshals, boots, hats and candid poses. Isolated figures with no lettering or ground.
- `dist/assets/scenery/tufts-bd35abdda3d6f0.webp` — four-by-four atlas of sixteen isolated wild roadside plants. Lush grasses and ferns, moorland tussocks and heather, gorse, broom, sage, dry grass, thyme and stones.

The packed WebPs are reusable directly from the repository. To rebuild other maps, put the publisher files in a cache with names of the form `<id>_hdri_4k.hdr` (2k for Fir Pass and Monte Carlo), `<id>_Diffuse_1k.jpg`, `<id>_AO_1k.jpg` and `<id>_nor_gl_1k.jpg`. The road scans use all three image maps. Ground and stone require diffuse only. Run `node tools/stages/pack_scenery.cjs <cache>` with Sharp and FFmpeg. The loader fetches only the selected stage's sky, road and terrain set plus shared assets.

## V55 — true radiance environment maps

The existing CC0 sources in the landscape table also provide seven separate 1024×512 square-root-encoded scene-linear radiance PNGs (scale 6). The pack_radiance.py helper recreates those textures using 2k HDR files, no display tone mapping; see radiance-ledger.json for source and generated digests and the cosine-integrated upper-hemisphere coefficients. The renderer uses the HDR map only when capturing the real stage reflection probe and wet mirror, while preserving the authored visible skyline plus the stage sun direction. Night deliberately keeps the original night lighting rather than reusing daylight radiance. Only the selected stage's HDR texture is requested; no additional reflection render pass is introduced.

## Building and checking

Use Python 3.11 with Blender's [bpy](https://pypi.org/project/bpy/) 4.5 module for the car. Geometry export runs without the optional cache. The Cycles scene uses Autumn Hill View 4k, Rocky Trail 02 diffuse and OpenGL normal, and Aerial Grass Rock diffuse.

```sh
python tools/car/build_car.py --export
python tools/car/build_car.py --assets material-cache --size 2160 --samples 48 --blend Fir-Pass-Rally.blend --still Fir-Pass-Cycles.png
```

Use `--sequence <folder>` for the 120-frame shakedown. Use NumPy and SciPy for the optional geometry rebuild. Reassemble the runtime after changing the car, stage catalog, material manifests or JavaScript modules.

```sh
python tools/stages/generate.py
python tools/install_stage_tour.py
python tools/install_atomic_cockpit.py
node tools/test_stage_tour.cjs
node tools/verify_cockpit_pack.cjs
node tools/test_views_browser.cjs
node tools/capture_stages.cjs captures fafe:1713 monte-lerno:800
```

Browser tests need Playwright and Chrome. Set `RALLY_SEAT=chase` for exterior captures and `RALLY_PRIOR=15` to warm up the particle history. The browser test opens the hashed entry, checks the actual GPU error state, changes all three views on eight stages and exercises a touch-sized viewport. Its mobile run uses Chrome emulation.

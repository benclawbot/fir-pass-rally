# Rally World — roadside props (original geometry)

Nine game-ready roadside assets in the same interleaved 48-float quad format as RallyWorldAssets. Independent pack at `dist/assets/openworld/props/manifest.json`, with content-addressed gzip. Use `RallyWorldAssets.load('assets/openworld/props/manifest.json')` or merge by copying exact geometry streams into the main FIRASSET pack and rebuilding offsets. All models face +X, ground plane z=0; dimensions and bounds in manifest. The pack uses original geometry/colors and only existing engine material tags (timber/scanned stone, metal, glass, etc.); no additional third-party assets or logos. All prop labels are generic words designed as geometry; no sign promises actual destination.

| Key | Placement and collision |
|---|---|
| roadside_bus_shelter | Small paved village stop; solid at supports/back; open front. |
| roadside_direction_post | Verge by actual intersections; flexible post, soft impact. No direction arrows or route assertions. |
| roadside_dry_stone_wall | Rural boundary aligned along local Y; solid occupied portions only, rubble soft. |
| roadside_culvert_grate | Ditch outside roadway; grate flush/drivable; collision limited to raised headwall. |
| roadside_wooden_bench | Village forecourt; solid bench with soft low-speed contact. |
| roadside_mailbox | Near farm gates; flexible/soft impact. |
| village_produce_kiosk | Village forecourt; solid timber supports/stand, crates soft. |
| farm_timber_shed | Farmyard; solid exterior shell. |
| farm_produce_crates | Near kiosk or farm; light movable/soft impact. |

QA: `python tools/stages/world-props/build_props.py`, `node tools/stages/world-props/test_props.cjs`, `blender -b -t 4 -P tools/stages/world-props/render_sheet.py`, `python tools/stages/world-props/sheet.py`. Blender EEVEE renders the actual vertex data with extracted luminance/relief tiles from the existing CC0 architecture atlas, approximating the engine material lighting. This is a standalone production QA render, not an in-game capture or marketing concept art. Before rendering, run `python tools/stages/world-props/scan_tiles.py /path/to/architecture-detail-*.webp`. The atlas is already licensed in the parent repository. Reshaped natural stone uses runtime tag 21 (rock scan); structural masonry uses tag 23; warped/faded timber 22; aged metal 46. No extra scans are redistributed. The neutral sign reads LOCAL ROAD / RURAL AREA, never gives directions. NPZ created solely for QA; exclude it from public runtime. No placement or collision state changed by the builder.

# V55 — actual HDR lighting and material realism
## Matched native game captures
![Rain and overcast](wet-overcast.jpg)
![Sunny gravel](sunny-gravel.jpg)
![Snow and night](snow-night.jpg)

The user approved the HDR treatment after comparing it with a separate private 3840×3420 Cycles benchmark. The playable game retains the original body mesh, livery, dashboard, weather simulation, V53 handbrake recovery and driving controls. The offline Blender render is not represented as gameplay.

The original compressed JPEG sky removed much of the directional sky's radiant range: the wet-stage improvement restored actual bright and dark canopy structure. Seven stage-specific source HDRIs are packed with linear averaging and bounded radiance (1024×512, lossless RGB PNG, squared × 6); the HDR reflection/mirror passes sample these maps using their original panorama orientation. The stage's visible art and its direct sun remain the authored look. Night is unchanged at the exact test pose, byte-identical PNG. A small cosine-integrated directional skylight modulates the existing terrain/foliage hemisphere fill. Sun highlight shoulder protects the Subaru from isolated clipped glare without replacing the selected Indigo tone.

Rain branches introduce fine normal relief and roughness from tyre-deposited mud and millimetre-scale rain droplets, softer overcast glints, transmissive front glazing, Fresnel reflection at water IOR 1.33 and a darker shallow muddy substrate. Water/mud spray retains the two existing broad/fine emission layers; water droplets have less artificial white intensity. No new scene render pass or new collision geometry. No claim of physical-device FPS or perfect photographic parity.

Native 1200×675 HDR GLES: all 8 final stages linked 17 programs, zero GL errors. Five extra native images (three alternate cars, two cockpit views) verified. Mobile-size SDR wet Audi and actual moving Welsh spray traces had no GL errors in the wet-material candidate; final entry tested all 8 verified packs. Refreshed stage previews and gallery shots derive from the final native rendering. V53 handbrake and V52 weathering/geometry regression suites passed with final shader source. Source assets: [Poly Haven CC0 sources](../../tools/stages/SCENERY.md) and [asset digests](../../tools/stages/radiance-ledger.json). The scene packer reproduced all 7 texture names exactly. Remaining limitations: terrain microgeometry and true photogrammetric trees; image quality remains stylized relative to the offline photo target. 

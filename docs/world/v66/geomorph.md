# V66 shared terrain geomorphology

Install on the authoritative geography source and runtime (then regenerate worker
using final modules):
    python tools/world/install_geomorph_v66.py tools/world/geography.js dist/rally.js

No new triangles, no extra geometry draw calls, no new assets. Geometry uses
the existing exact physical terrain lattice and coarse/far morph buffers.
Road alignment, elevation, lane, junction, route topology, lake contours, lake
levels and authored WRC stage terrain remain unchanged. New relief is zero
within a 34m distance from a road centerline; continuous smooth fade to 128m.
It is zero in water and through the nearshore bank, fading only beyond
max(120m,bank width+40m). Distance uses fixed centerline threshold independent
of individual road width, preventing a mask jump at neighboring centerline ties.

A localized sandstone field forms asymmetrical mesa/butte masses with three
unequal height beds of different resistance inside deterministic 1.45km cells.
Smaller slot and tributary channels incise these escarpments. Each mesa's
finite support lies entirely inside its cell, eliminating boundary seams.
The original broad structural field is retained at 32% strength, so mesas
remain localized rather than lifting the entire road corridor into a trench.
Saffron wind-built dunes are smooth periodic asymmetric windward/lee profiles;
highlands have coherent ridges and gully incisions, forests gentle drainage.
New relief is applied after original road cut-and-fill, because doing it before
increases the old adaptive road carve radius and paradoxically flattens hills.
The first visual iteration was rejected for that reason. The second created
a too-broad canyon rise from one road crest and was improved into local mesas.

V65 topographic imagery remains unchanged until the material/DEM refresh, which
must use world.terrainHeight not rawHeight for new actual geometry. The
unchanged worker interface must regenerate from final source because height
samples change. Old worker extraction must account for final V65/V66 facies
exports; do not use stale worker. Physics contacts use the same lattice.

Native proof is actual Node-recorded production draw stream replayed under
native Mesa OpenGL ES 3.2. The isolated geometry-only result does not claim
photorealistic materials: new terrain shape is separate from the concurrent
V66 material/lighting/vegetation improvements. Physical phone/PC FPS unverified.

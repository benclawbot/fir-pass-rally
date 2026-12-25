# World rendering V62

## Visual reference

The four gameplay references supplied by the user show a strong environmental hierarchy: close foliage and weathered road shoulders, physically varied surface grain, overlapping clusters of trees, exposed geological slopes and densely vegetated far hills, nearby village frontages and rounded paved intersections. The official Horizon Japan reveal describes the source game’s dense, vertical map and varied rural/urban landscapes; its development announcement describes photogrammetry of trees and geology and scans of roads and buildings ([official visual reference](https://forza.net/news/forza-horizon-6-coming-may-2026)). No Forza assets or screenshots are embedded into Rally World.

V62 moves the browser renderer closer to this hierarchy, but does not claim parity with a native AAA engine.

## Implementation

- A deterministic 2048×2048 atlas of 16 pre-existing Rally World material scans binds to the existing roadScan sampler in open-world mode only; authored WRC stage textures and shaders are preserved.
- Atlas gutters and explicit derivatives blend to measured tile averages as scan texels become unresolved, reducing distant texture shimmer.
- Asphalt, gravel, sand, mud, packed snow and ice have distinct packed-scan relief, worn wheel lines, microaggregate contrast, deposits and road-edge materials. Road paint uses actual metres, not screen pixels.
- Terrain vertices carry smoothly interpolated biome weights. Grass, leaf litter, scree, exposed stone, sandstone and snow layers respond to slope and altitude. Stable world-space macro variation retains visual interest when centimetre-scale material textures average out.
- Fine shoulder outer vertices meet the exact physical terrain lattice (+.014m). Far geometry morphs from the same geographic heights; collision and visual road surfaces remain coordinated.
- Forests use denser deterministic tree placement and along-road tree groups. Region features cache once per tile; an integer lattice cache avoids repeated geographic evaluations. A prefetch ring is wider than the visible tree range.
- Rounded intersection aprons use geography's exact physics radius. Width-aware lane markings stop as roads enter the junction, with no overlap painted in the apron.
- Settlement layouts now include roadside houses oriented to the nearest road, while respecting clearance and lake masks.

## Deterministic verification

The material/geometry test verifies 16 source scan SHA-256 digests; 299 multi-arm junctions with 40 exact-radius fan facets each; 4,324 shoulder vertices matching ground height; 71 road-facing buildings with ≥10.4m edge clearance; deterministic cached forestry and normalized biome weights.

Native GLES trace runs record the actual game's renderer, capture terrain and surface materials, then replay through Mesa EGL/llvmpipe. They are not measurements of physical Android or desktop FPS.

## Native review (pre-photographed-verge stage)

Real chase camera captures were recorded at exact road-centered points (game.d=0, lat=0, yaw=0 and geometry sample().onRoad=true). All three traces linked 19 GLES programs and executed without GL errors.

| View | Recorded commands | Command-buffer data |
| --- | ---: | ---: |
| [Forest road](native-forest-road.png) | 26,953 | 49 MiB |
| [T junction](native-t-junction.png) | 28,945 | 60 MiB |
| X junction, first visual pass | 30,005 | 60 MiB |

The first X-junction image revealed a small terrain intrusion into the widened arm: the nearest-junction carve could mask a lower overlapping roadbed. This was corrected by taking the union of all local approach carves, then analytically checking 134,125 positions along the central 80% of the approach ribbons at the 299 multi-arm junctions. No measured ground point is above its pavement; the closest is 0.328m below. The final X image is recorded separately after that fix.

The first desert texture study ([canyon material](native-canyon-material.png)) is deliberately an **off-road material study**, not a principal gameplay shot; its initial coordinate was derived before V62’s new road smoothing. It shows scan-level ground texture and improved shadowing. Landscape quality is a continuing target and the current browser world is not a photographic render.

The [corrected X-junction capture](native-x-junction-fixed.png) was rendered from the same road-centered pose, with 30,005 commands, 19 linked programs and zero GL errors; the visible terrain triangle is gone and the lane edge remains unbroken.

## Continuous material joins

A subsequent user request called for smooth transitions between road surfaces. All seven road material weights now travel per vertex from geography into the actual road shader, rather than selecting one texture tag per edge. A fan uses exactly the same normalized node weights as vehicle grip. For mixed longitudinal stretches, geometric segments are subdivided only where the weights vary, with intervals no longer than 2.8m; 6,093 transition intervals showed a maximum material-weight interpolation error of 0.0176 against the continuous physics function. Paint fades as asphalt weight decreases and shoulder textures blend the same material layers. Existing terrain/house/vegetation geometry retains its original vertex stride; only road mesh buffers carry the extra 7 floats per vertex.

The automated geometry test now verifies 8,760 mixed-material fan facets match physical node material weights exactly, alongside all 299 junctions, 134,125 no-intrusion approach positions, 4,956 flush shoulder vertices, and 71 settlement frontage houses.

### Final native transition captures

- [Gravel-to-paved approach](native-gravel-to-paved.png), exact road-centered gravel branch approaching a mixed paved T-junction: visible gravel-to-gray progressive material change, 30,401 commands, 68 MiB recorded data, 19 programs linked, no GLES errors.
- [Centered canyon road](native-canyon-road-centered.png), true road pose with curved markings and flushed shoulders: 41,006 commands, 96 MiB recorded data, 19 programs linked, no GLES errors.

Both captures use the final renderer with seven interpolated physical material weights. The surrounding roadside photographed vegetation pass belongs to the subsequent combined integration; these images isolate terrain, road material, junction geometry and lighting.

## Integrated V62 final source

The integrated forest and village frames use the same final public runtime `rally-7bf11500113edec0.js`, the combined 30-model original asset kit, near/far BMW and Ferrari NPC model packs, all of the road/terrain changes, actual driveways and photographed roadside vegetation. Test-only NPC positions are seeded on real lane geometry for visual QA. Native GLES3 execution linked 19 programs with no GL errors (29,269 forest and 30,521 village commands; 100/131 MiB recorded buffers). These numbers are command-stream buffer data, not device VRAM or FPS.

- [Forest traffic](native-final-traffic-forest.png)
- [Village traffic](native-final-traffic-village.png)
- [Wheel-straddle contact continuity](native-yaris-shoulder-continuity.png)
- [Refined original prop model sheet](roadside-props-refined-final.jpg) — standalone Blender preview, not in-game.

The three lower-detail generic vehicle models no longer load or spawn in V62. The retained two model families have seven paint variants each. Commercial-grade foliage density, distant geology and lighting remain future refinements; no AAA parity claim.

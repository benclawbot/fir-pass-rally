# V63 visual and driving audit (working notes)

Goal: use actual timed-stage quality as the benchmark for the open world. The live V62 is retained until the integrated candidate passes. Native stills are actual GLES draw streams, not concept art. Geometry/pose sweeps are **not** continuous driving. A software GPU cannot substantiate mobile/device FPS.

## Findings and corrective passes

| Finding from V62 or an experimental capture | Work / acceptance |
|---|---|
| Lake surfaces look like stair-stepped rectangular cells | Replace cell water with analytic organic shore, independently tessellated water, bank contact and exact planar scene reflection. Inspect close and wide views in calm/rain. |
| Terrain is a low-frequency solid color, distant hills lack relief cues | Use original scanned normal/AO, slope/altitude/biome materials and multiscale mixes; add targeted CC0 rock, sand, snow sources where visibly useful. |
| Sky looks like a flat gradient; harsh lighting and dark shadow edges | Calibrate with existing approved WRC skies, preserve solar/weather dynamics, physical contact penumbra and altitude haze; add genuine sky-only HDR captures at twilight/night. |
| Repeating tree/brush shapes, abruptly changing density | Permanent habitat-plotted understory, real instancing of existing WRC foliage and complementary near/far tree coverage. Replace oversized flat shrub silhouettes with individual fern fronds. |
| NPC paint ignores surrounding environment; camera blur shouldn't smear the center | Shared environment probe, world-only clearcoat response, shutter evaluated from real camera movement. Keep dashboard and car crisp, no blur when parked/camera cut. |
| Empty shoreline and overly sharp dry/wet border | Iterate substrate continuity, varied wet mineral patches, and natural clusters of reeds/rocks, with road/water exclusion. |
| User target: check entire game | Run all eight complete stages; inspect all open-world road edges and drive continuous representative routes across eleven regions. Record any limitations honestly. |

## First completed driving pass

All eight timed WRC-inspired stages driven uninterrupted through the production player inputs, with loaded collision geometry: 15,940 m, no unintended contacts, zero recoveries. Subsequent candidate changes are world-only but rerun the same check after final integration.


## Network survey (first integrated candidate)

All 562 edges (428.186 km) sampled at 5,885 real road-camera poses, maximum spacing 84.98 m. Inspected 1,767 road tiles and 153,892 surface quads, no geometry gaps, lake intrusion or off-road centre. Mesh/physical road centre error at most 0.020 m. This is systematic geometry/camera coverage, not a claim of 428 km continuously driven. The continuous regional driving passes are reported separately.

Reviewed the initial eight-stage native sheet and found repeating Fafe spectator cards; investigating a zero-draw-overhead deterministic wardrobe variation. The Audi's pre-existing roof shadow striping was diagnosed using matched shadow-off and reflection-off controls and corrected in Open World. A native-only unbound lake-array artifact caused large holes in the forest capture; the recorder now uploads actual array uniforms and the shader defensively rejects invalid lake dimensions.

## Additional visual findings corrected before release

- Shared CC0 masonry and terrain material pass; final matched masonry crop retained original local texture grain, while stone/plaster samples added measured contrast, relief and roughness. Stage roadway and vehicle optics stayed unchanged. All 22 existing atlas tiles decode exactly; 10 new packed material tiles were added using existing samplers.
- Summer and snowy crowds: native paired Fafe and Vargåsen frames verify deterministic jacket, silhouette and viewing-angle variation, with identical actual geometry buffer and draw counts. They are still photo-profile cards, not fully animated people.
- Three native lake captures in separate biomes (Glacier Tarn, Saffron Oasis and Longwater), with actual planar reflection and 19 linked GLES programs in each. All twelve lakes received independent 96-pose reflection selection and cache tests. Convex-hull visibility pruning preserves support and avoids needless out-of-view captures; tested 96 rapid away/return turns.
- Timed WRC targeted final review: Fafe, Sweet Lamb, Vargåsen and Ouninpohja actual native HDR snapshots all passed 17 programs/no GL errors. WRC optical shader variants (256) remain byte-identical. Production steering/throttle completed all eight course geometries (15,940 m, no contacts or recoveries).

## Limitations

Native captures replay actual game shaders and draws using a software GLES driver. Mobile-style paths were exercised, not a physical Android device. Two full-stage driving passes and the road-pose survey do not substitute for 428 km of continuous road driving. Cloud Chromium executable was unavailable and its official headless-shell download was blocked; native program and instrumented production-entry tests provide distinct evidence. Commercial game's distant terrain, fully animated crowd and foliage asset fidelity remain an aspirational benchmark rather than 1:1 parity.

### Continuous regional driving
All eleven independent regional drives reached their endpoints through real steering, braking and throttle commands and retained production traffic and weather. 4,033.7 m driven, 423.2 s simulated, 853 camera checks, zero off-road ticks and zero recoveries. Three consecutive low-speed traffic contact events occurred during one Copper Creek encounter; the driver recovered naturally and finished. These are separate regional runs from one starting spawn each, not one uninterrupted cross-country journey. See [raw results](continuous-regional-drive-results.json).

- All eleven regional sampled views were captured and inspected on native GLES. The comparison sheet [regional audit before the last fixes](region-audit-before-final-fixes.jpg) records the defects we found instead of hiding them. At Pinehaven a winter road bordered green hillside; the final patch reads actual road surface blend, elevation and biome, adds patchy snow beyond the shoulder, and leaves geometry and physics unchanged. [Winter material/mesh test](winter-banks-qa.json).
- Native forest traffic inspection also caught isolated non-finite HDR colors from interpolated zero-length NPC normals. The guarded unit-vector normalization yielded finite HDR color in two exact pre/post-asphalt captures. [Paired scene crops](Rally-World-NPC-HDR-guard.jpg); default SDR changed only the degenerate NPC highlights, not surrounding scene.
- The source build uses five actual sky captures, a restrained SDR highlight shoulder and contact-aware world car/landscape shadows; the approved WRC illumination was left alone. Lighting-only parity compared the release with a V62 control carrying only the intentional new stage materials and crowd changes (96 shader variants byte-identical and 2,703 weather states unchanged).

- A final 11-region sheet exposed a further important defect: Open World road/verge mesh receivers had no projected car shadow although terrain did. The final receiver fix now covers all nine road/verge material tags, verified on the exact Juniper and Saffron native draw streams with no altered command counts or new sampler. [Matched A/B view](all-world-road-shadow-before-after.jpg).

- Final junction review found two different defects. At Copper Creek a shoulder ribbon competed with a different crossing road, so only covered shoulders at true multi-arm junctions lose visual depth priority. At Juniper a two-link node connected unequal-width terminal ribbons without coverage between their actual cross-sections. The conservative small terminal bridge preserves the original ribbons, graph and contact physics. Both exact native driving views were rendered again with actual roads replacing grass intrusions; [same-pose evidence](road-seams-before-after.jpg). The final integrated bundle SHA-256 is 9085042139620664137bb5a5152f7fae56cd191c2d3ac38da26480c0ba01473a.

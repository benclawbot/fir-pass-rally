# V62 shoulder and wheel-contact continuity

## User-reported regression

The previous build rendered the road as a raised ribbon above the depressed terrain mesh; the collision height immediately changed from the road plane to the much lower terrain lattice as soon as a wheel left the asphalt. A parked car straddling the painted edge could therefore bank sharply, as if dropping off a curb.

## Fix

A single continuous contact function is now shared by the game’s wheel queries, road and shoulder mesh generation. The first 3.6m outside a road or junction apron smoothly blends road grade into the exact terrain lattice using a cubic smoothstep with zero derivative at both ends. Six narrow shoulder strips model this profile; their visible surfaces remain 1–4cm above the physical surface. Biome-weighted shoulder coloration blends into the surrounding ground rather than a thick orange ribbon.

Mixed-angle junctions additionally need a continuous grade field: simply selecting the nearest incident arm can cause a discontinuity along its angular bisector. A fitted grade plane is continuous throughout the apron, and approaches blend smoothly back to their original road grade over 13m, with soft branch weighting in overlaps. Rounded apron shoulder rings use the same drive surface and do not overwrite the actual approach roads.

## Deterministic QA

| Check | Result |
| --- | --- |
| Road-side profiles | 1,110 |
| 12.5cm road cross-section samples | 49,950 |
| Worst 10mm edge-crossing step, before | 1.169m |
| Worst 10mm edge-crossing step, after | 0.0000068m |
| Max inner slope mismatch | 0.00270 |
| Wheel-straddle difference, p95 | 0.081m |
| Wheel-straddle difference, worst | 0.139m (previous 1.100m) |
| Apron perimeter profiles | 5,970 |
| Quarter-metre apron samples | 137,310 |
| Worst 10mm apron crossing, after | 0.00119m (previous 0.665m) |
| Shoulder mesh vertices tracking physical surface to within 1–4cm | 60,996 |
| Approach samples showing no above-pavement terrain | 134,125 |

A real runtime test boots the game bundle through the renderer declaration, uses its Yaris model and ticks its actual vehicle solver at 109 lateral positions spaced 5cm apart. The maximum wheel-to-wheel height difference is 0.151m across this complete traverse, and the largest single crossfall change is 0.00426 radians. The selected Pinehaven parked fixture (road edge +15cm) has only 0.063m wheel-height difference and 2.13 degrees of crossfall. This proves continuous contact, not an intentionally forced level car on genuine slopes.

The tests are deterministic browser-engine/runtime contracts, not physical Android hardware measurements.

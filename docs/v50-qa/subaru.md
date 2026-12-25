# V50 · Subaru Impreza WRX STI

Source: user-supplied Blend Swap model by lubomircenovsky (https://www.blendswap.com/blends/view/47523), CC BY-SA 3.0 Unported. Converted geometry, atlas and derived render previews retain the source license. See [full supplied notice](../../dist/assets/subaru-BLENDSWAP_LICENSE.txt) and [credits](../../dist/assets/car-credits.txt).

- Thirty visible authored objects were converted in Blender 4.3.2; backup and reference objects excluded. Selective simplification reduced the initial 311,200 triangles to 234,719 (131,336 vertices), preserving bodywork and real texture detail. The wheelbase, track and wheel radius bind to the original animated pivots (1.275 m half-wheelbase, 0.785 m half-track, 0.339 m radius).
- Source interior is a sparse, untextured shell not adequate for the established cockpit. Driver and behind-driver renders were pixel-identical to V49 at matching poses before the separate terrain interpolation fix; the existing textured cockpit geometry and controls remain unchanged. Current engine profile and handling key remain unchanged.
- Actual rear lights respond to brake input; 1,298 lens vertices per side. Rims, tires, lamps and original badges visible in native garage and road captures. All eight stages rendered via native Mesa GLES.
- Sharp-mode terrain seams were present on prior V49 and caused by centroid interpolation on shared ground triangles. Preserve regular smooth interpolation on road and terrain, retain centroid on foliage and forest edge.
- Same-resolution software benchmark (960×540 Mesa, 16 moving poses): V49 median 184.296 ms vs new geometry 197.572 ms; 7.2% slower in this software test. Adaptive rendering remains active; physical GPU FPS not measured.

![Actual new garage rendering](subaru-garage.jpg)

![Source interior assessment](cockpit-comparison.jpg)

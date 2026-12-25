# V63 lake rendering

## Correctness and visual goal

The public V62 screenshot showed square-grid water edges and evenly repeated horizontal bands, with no reflection of the surrounding trees or land. V63 separates water from the terrain lattice and uses geography's twelve smooth deterministic shoreline polygons. A water mesh has exact boundary coordinates, multiple optical-depth rings, and an interior fan. A high-resolution land skirt replaces the close bank and uses the same terrain shader outside the wet beach. Its wetness and material are encoded from the actual shore width/type (sand, gravel, rock, reeds). Original terrain is analytically clipped across the first 42m inland, preventing coarse triangles from protruding into the otherwise smooth bank.

## Reflection and water physics

The nearest significant visible lake receives a real lower-resolution planar scene reflection about its actual water elevation. The mirrored view-projection is formed by reflecting world-space Z about the lake level. Real terrain, rocks, houses, foliage, and dynamic sky are rendered into the existing reflection framebuffer (mirrorTex); below-water fragments are clipped. Water is never rendered into its own reflection, and the active reflection sampler is redirected to a different complete texture while that framebuffer is attached. Car probes and secondary lakes use the real current dynamic sky direction rather than sampling a different lake's plane. WRC stage reflection paths remain untouched.

Water shading uses angle-dependent Schlick Fresnel, shallow scanned sand/stone substrate, Beer-Lambert absorption and a restrained sun glint. It does not claim separate ray-traced refraction. Five independently oriented, domain-warped wave frequency bands respond to weather; derivative-based fading suppresses unresolved capillary waves and broad ripples at grazing distance. Near shore caustics/foam are subtle and derivative-filtered.

Reflection memory is bounded by using the existing framebuffer and capped reflection dimensions (640px mobile, 1024px desktop); the capture is refreshed only after camera/time/heading movement. On mobile, the normal interval is no more frequent than needed, not a second full-resolution render every frame. Physical mobile FPS requires hardware verification.

## Native QA

All twelve lake geometry meshes were verified:
- 332,892 total vertices across the map, 615,828 triangles, 34,021,296 immutable bytes if all were loaded.
- Water area error ≤2.6e-8 relative; boundary float32 error ≤0.54mm.
- Horizontal reflection matrix algebra exact.
- First SDR and HDR isolated mesh/reflection smoke: 19 GLES shaders, zero GL errors.

The following screenshots are actual in-engine Mesa GLES replay frames from an Audi chase camera, not generated design art:
- [V62 exact same world pose](native-pine-v62-before.png), 29,764 commands, 113 MiB recorded data. The old geometry causes the car to tilt on the bank.
- [V63 first real-reflection pass](native-pine-v63-first.png), 30,646 commands, 116 MiB recorded data. The far forest and hill are now reflected, not simulated with a painted sky texture.
- [Dedicated real mirrored scene framebuffer](native-pine-v63-reflection-target.png) from that same capture, showing the actual reflected landscape/sky.

The first comparison predates the final nonperiodic wave-spectrum refinement and integrated shoreline prop/lighting improvements. Native command data measures captured buffer transfers, not VRAM or device FPS.

Final lake module close/elevated sweep, using integrated geography and shore dressing:
- [Blue sky, near shore](native-pine-v63-close-calm.png): continuous shore contour, shallow optical-depth gradient and visible lakebed.
- [Rain, same pose](native-pine-v63-close-rain.png): wet bank, fine rain ripples and changed lighting.
- Both actual frames used 19 linked native GLES programs, 31,191 recorded commands, 121 MiB recorded data and no GL errors; two real reflection refreshes, active Pine Lake, 67,895 visible lake triangles, 3,750,820 mesh bytes.

Final wide water test at the original Pine Lake comparison position, showing long-range reflected forest and hill with stochastic ripple breakup:
- [Calm](native-pine-v63-wide-final-calm.png)
- [Rain](native-pine-v63-wide-final-rain.png)
- 19 linked native GLES programs, 32,962 recorded commands, 119 MiB recorded data, no GL errors; 960×540 output. Final wide test uses a Subaru car body; do not treat car appearance as a matched comparison. These native captures predate the independent final land/lighting/optics passes.

# Rally World V78: precipitation and tyre transport

The V77 airborne rain model was a fixed screen-space UV lattice with constant slant: the physics/camera could not affect its direction. V78 replaces only that overlay, not the weather lighting, authored stages, snow cover, atmospheric storm cloud, wiper/rain-on-glass, headlamp optics or V77 damage effects.

- Real world-space, periodically tiled local volumes, gravity-driven terminal fall, and horizontal airflow. The field is not locked to the screen.
- Seam-free wind offsets; rain trajectory projected from the relative world/camera velocity, with restrained angular shutter contribution from the prior presented view. At a hard camera cut, use the actual chassis velocity and avoid artificial camera-angle smears.
- Flakes differ from droplets: slower fall, drift, soft varying size. Sparse dust motes augment the existing sandstorm atmosphere.
- Render once in the normal scenery buffer with depth testing, so terrain and opaque cars occlude the effect. Windscreen and cockpit compose afterward. No new probes, reflected copies, textures, GPU buffer uploads or per-particle JS allocations. Dry frames submit zero additional draws.
- One instanced draw, at most 1,152 quads / 2,304 triangles on desktop; 512 quads / 1,024 triangles on the small path. Counts scale by weather intensity. Removed the previous expensive entire-screen procedural rain/snow evaluation.
- Retain the V35 old broad + fine tyre plume pools, one draw, V35 caps and shader/materials. Detect power, acceleration, tyre slip and contact; transfer part of the chassis velocity to tyre emissions and integrate analytical drag toward the actual ambient wind. The coarser grains retain momentum and the broad plume advects more strongly than dense fragments.
- Authored WRC rain remains Fir Pass and Sweet Lamb; the existing clear winter stages remain clear. Open World uses its continuously sampled rain/snow/sandstorm. No change in traction, collision or weather physics.

## Reproducible checks
- `python install.py path/to/V77/rally.js` (apply once to a release candidate after V77 Full damage integration; not a deploy script).
- `node test.cjs path/to/archived-V77/rally.js` validates actual uniform/draw submission and creates native shader fixtures; an existing old-shader fixture may be reused.
- `python test-native.py` requires native EGL, GLES3, NumPy, SciPy, Pillow; creates an actual native shader comparison sheet. This is an isolated camera/airflow fixture, not gameplay art or a hardware FPS claim.
- `node test-transport.cjs path/to/V78/rally.js` exercises actual production tyre transport in the preserved dual-layer shader path.
- The repository's `tools/test_tyre_spray.cjs` and `tools/test_spray_v35.cjs` also pass, including the latter's comparison with archived V34. Fine particles remain substantially denser/smaller than V34, broad and fine layers coexist and the old 320/640-instance limits remain intact.

## Results
The isolated native GLES3 comparison (llvmpipe) has zero shader/GL errors. The measured median streak axis changed from 17.1° off-vertical in the stationary old overlay to 0° at rest in V78. At simulated ~130 km/h and directional change, median streak angle is ~45°, with projection-dependent radial direction. Snow has no elongated clusters. These numbers quantify the controlled screenshot fixture, not sustained gameplay performance or physical wind calibration.

Wind transport regression at +12 m/s moves the broad gravel plume centroid +1.83 m across the vehicle trail, and -12 m/s moves it -1.82 m. The 90° heading rotates both broad/fine centroids accordingly. Powered accelerating tyres emit more fine particles than the controlled coasting case. The test preserves all caps and zero fabricated dry/idle/airborne tyre emission. 

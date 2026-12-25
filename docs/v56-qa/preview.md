# V56 visual checks
- Nine original editable Blender regional templates, ten existing stage locations rebuilt; 19,350 authored quads in library, no inverted or degenerate primary triangles. Four staged content-addressed packs retain all original route and physics metadata, foliage instances, paved geometry and unrelated props. Source materials use the six CC0 Poly Haven scans listed in `tools/stages/architecture/house-surfaces-ledger.json`.
- Better species-specific tree silhouettes and fixed preloading, optimized for mobile.
- Behind-driver camera reframed against owner-provided competition-car reference. Added physical carbon switch panel, fuses, toggles, roof intercom, camera bracket, and secondary gauge hardware; stock wheel rig and source model fit unchanged. Small auxiliary gauges are illustrative, existing main instrument remains live.
- Roof-mounted exterior camera, independent from handling and available in gameplay/replay. Chassis-relative pose, actual model geometry, 1152 pose checks. Peripheral blur blends only at lateral screen edges and never on car coverage.
- Native Mesa GLES renderer compiled and linked 17 programs across eight stages; desktop and 844×390 SDR mobile-capability paths validated in software. Physical-device FPS and phone gameplay still unverified.
- 648 mount/driver/paddle pose checks passed; camera clipping/extreme adjustment tests passed across four actual cabin meshes.

![Finland architecture, native renderer](finland-house.jpg)
![Behind driver, native renderer](behind-driver.jpg)
![Roof camera, native renderer](roof-camera.jpg)
![Mobile-capability roof camera, native renderer](mobile-roof.jpg)

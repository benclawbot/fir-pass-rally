# Rally World V63 — lake and landscape visual audit

The owner reported an artificial-looking lake and uniform terrain. The actual V62 game-rendered baseline in [Pine Lake](native-v62-pine-before.png) reproduces the blocky shoreline, horizontal stripes, flat olive ground and limited optical depth. The earlier Forza Horizon reference is a target for visual quality, not copied source art or a claim of fidelity parity.

## Priorities and repeated review
- Shape: continuous organic lake boundaries and wet/dry bank transitions, without raster-stair edges, terrain protrusions into water, or roads intersecting lakes.
- Water: scene-based reflections, viewing-angle Fresnel response, physically scaled multi-frequency ripples, visible depth variation and shallow banks; reflections/sky should agree with actual time and weather. Avoid periodic stripe artifacts and neon blue uniform fill.
- Terrain: real multi-material patterns at near, middle and distant scales. Grass, earth, stones and vegetation growth; sand, stratified rock, scree and gravel; snow, packed/eroded areas and ice. Preserve natural coherent patches rather than random per-pixel splatter/checkerboard.
- Shore dressing and forestry: stable irregular clusters, varied regional banks and no floating props, road conflicts or distracting repeated assets. Natural tree canopy and understory; avoid ornamental park look.
- Lighting: use the approved WRC rendering/scan assets, realistic directional shadows and indirect environment light, preserve weather/day-night; avoid an indiscriminate saturation filter or uniform mist.
- Regression/efficiency: preserve the 12 lakes, 562 road sections, 8 WRC stages, traffic and driving controls. Verify loader, shader linkage, actual gameplay render and contact analytics. Render comparable camera poses and label any isolated fixture accurately; no physical device FPS claim without hardware.

Primary water rendering references (engineering principles only):
- [Effective Water Simulation from Physical Models, GPU Gems](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models)
- [Generic Refraction Simulation, GPU Gems 2](https://developer.nvidia.com/gpugems/gpugems2/part-ii-shading-lighting-and-shadows/chapter-19-generic-refraction-simulation)

The reference screenshots are not app assets or reproduced in public gameplay; all actual game images are native engine captures.

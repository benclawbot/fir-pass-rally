# Turn-board direction

![Before and after: the left bend on Panzerplatte now has a left-pointing board](turn-signs.jpg)

**Reproduction:** cockpit view, Panzerplatte, player at 970 m approaching the board at 998 m. V29 pointed right on this left bend. The sign texture's middle tip was drawn to the wrong side of its U coordinate. Ten of twelve front faces pointed the wrong way in V29. Two manually mirrored boards (Ouninpohja and Monte Lerno) had accidentally canceled the shader error, so a global texture flip would have broken them.

The stage loader now orients each directional plate using the actual incoming and outgoing road centerlines and the plate's own world-space edge, once before GPU upload. This applies to the existing, unmodified stage files. The authoring script uses the same route convention for future exports. The revised paint points toward increasing U and is only visible from the front. Safety tape, finish flags and numbered jump markers aren't turn signs.

**Verification:** run `node tools/test_turn_signs.cjs` against the shipped content-addressed entry (or set `RALLY_TEST_SOURCE=dist/rally.js` before packaging). The test scans all eight assets, samples the production stripe's tips/wings, projects them with the real cockpit camera and compares their horizontal direction with independently sampled road tangents. Ouninpohja 1/1, Fafe 1/1, Monte Lerno 1/1, Panzerplatte 9/9 (both directions). The four other stages contain no turn boards. Only horizontal UVs on directional quads may differ from archived mesh data.

The two pictured frames were rendered via the released game's draw stream in a native Mesa GLES3 pbuffer. No scene pixels were retouched. The zoom is an identical unscaled crop from each native 1800 × 1125 frame. A second native cockpit capture at 600 m also shows right-pointing paint on the right bend at 624 m. This is renderer verification, not a physical-phone or browser FPS measurement.

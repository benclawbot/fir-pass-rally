# Rally World — desert asset kit

Original, deterministic metre-scale geometry: asymmetric adobe courtyard with shade porch, tiered pueblo with exterior stair, riad with real voussoir arches, roadside fuel stop, gabled canyon homestead and pergola villa. Includes two sizes of ribbed branching saguaro, agave, scrub and two sandstone forms. Original North European and Mediterranean templates remain byte-identical to the existing NPZ; no third-party assets added.

Run `python tools/stages/world-assets/build_desert_kit.py` from checkout. The content-addressed gzip pack uses the existing 48-float/quad scene layout and the renderer's regional material tags. Run `node tools/stages/world-assets/test_world_assets.cjs` for structural verification. The front of each desert building generally faces +X. Ground plane is z=0. Buildings have slightly sunken plinths, external wall wear, geometric trim, roofs, shading structures and varied silhouettes.

Runtime `RallyWorldAssets.load()` validates gzip, SHA-256 (secure browser contexts), manifest and array lengths; it returns the model dictionary. `transform()` handles nonuniform scaling, heading, translation, normal inverse transpose and RGB-only tint. No route or collision state is modified.

# V76 — Surface damage hardware test

This is an initial six-car cosmetic test release, not the complete V2 scope. Default Surface; Off disables damage. No mechanical damage or altered handling. Select damage in the main menu or pause menu. In Open World changing mode repairs only the selected car's damage state, without replacing the world. In a timed stage, the current selection applies on the next run. Restart and successful model change clear damage. The prototype uses the original author mesh and continuous, bounded deformation to preserve the original car silhouette when clean. The shader has model-specific calibrated geometry bounds and displacement gain; its damage variants are warmed during loading and successful car swaps, not compiled on first collision. Cosmetic impact data is not recorded by the existing replay; and the existing cockpit is unchanged, including the shared street-car cockpit. The visible refinement adds localized chipped paint, abrasion and cosmetic lens fractures without changing the functional lights. No wheel loss, mechanical damage, windshield cracks or panel detachment yet. A BODY percentage appears only when damage has accumulated.

The original spec remains the planned later scope: [V2](spec-v2.md). See [contact and six-car solver audit](physics.md), [Subaru native QA report](subaru-qa.md), [machine-readable paired timings](abba-native.json), and the actual 110 km/h concrete contact matched before/after image below.

![Actual Subaru final high-impact cosmetic damage comparison](subaru-final-before-after.png)

![Final all-six cosmetic damage visual proof](all-six-final-before-after.png)

[First-pass contact image](subaru-contact-before-after.png) and [initial six-model gallery](all-six-contact-before-after.png) are development evidence, not the final material tuning.

**Benchmark caveat:** the Subaru prototype was measured by production renderer command replay on Mesa llvmpipe (software native GLES); no physical PC GPU is attached. In the same-context ABBA 192+192 warmed measured frames, mean completion cost rose by 0.171 ms (0.32%), though P99 was 5.37 ms higher and host timing is variable. No extra draw calls, submitted triangles or mesh-upload bytes; two extra uniform calls. The final, more visible material variant measured 44.620 → 45.732 ms average (+1.112 ms, ~2.49%; native software only), 22.41 → 21.87 software frames/sec, p95 59.45 → 61.47 ms, p99 66.31 → 72.71 ms. Both shared 92 median draws, 199,691.5 submitted triangles and 105,792 upload bytes; four extra uniforms. [Final material ABBA data](final-abba-native.json). The full PC FPS and first-impact frame pacing remain hardware-test gates, not established performance promises.

[Final six-car native validation](six-models-final.json) confirms exact clean V75 pixels, matched poses, real 170 km/h max-damage cases, shader prewarm once per model and zero native GL errors. [All-six cage validation](all-cage-validation.json) reports zero flipped/collapsed triangles and unchanged wheel roles across tested zone combinations.

**Install/test:** Use the V75 hashed source `dist/rally-13c60bd62fadd21a.js` for reproduction. Installer scripts in `tools/damage/` apply separately to copies rather than rewriting that reference. Test using `node tools/damage/test.cjs` and `node tools/damage/test_damage_ui.cjs dist/rally.js`.

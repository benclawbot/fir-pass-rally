# BMW source fidelity and close-view correction, final private pack

The selected source model is exactly the user-supplied original BMW M4 F82 asset, SHA-256 39f73ddb23b720c0391cd61b3542a64083c2f27f784c5377ee32b8ffab184859. CuRvEmAsTeR original author, BlendSwap #81957, CC BY 3.0 and explicit fan-art non-commercial restriction. Nothing published.

## Root cause of apparently changed shape
True close 1600×1050 native HDR fixture, original 58mm studio camera transformed into real BMW coordinates; authored white tint. Initial V66 genuinely showed torn dark triangular regions and tyres partly below road.
* Exact original authored render-level painted body 278,096 triangles, current full player 69,524 painted, near traffic 9,980 painted, far 1,559 painted.
* Blender BVH, area-weighted original 40,000 samples and 20,000 reverse samples: current NPC near surface distance median .174mm, p95 .617mm, p99 .877mm, max1.752mm; player p95 .296mm. Far p95 5.416mm.
* Near original source smooth angular normal discrepancy p95 30.988°, and 45.92% of painted area exceeds 10°. Source-normal transfer improves surface reflections without changing position, UV, indices, joints or AO.
* Ray-cast dark triangular door-region pixels from actual native image to exact packed mesh, followed by original-source BVH UV lookup. Native near UV agrees original to within 0.0007 normalized atlas UV (~0.7px). Source shape and stripe UV were not grossly distorted; large-world coordinate projection precision caused torn fragments, terrain ground support made wheels visually sink.
* Shared Ferrari agent's local-relative MVP and actual visible-road support eliminate black wedge, restore continuous source stripe and complete wheel profile without new triangles/draws.

## Final pack
* Selected BMW: authentic source white, UV and Motorsport stripes, real logo, source dark alloy, source-specific roof and lamp materials. 334,322 triangles preserved, 281,536 vertices vs 276,814 (1.7% source UV seam splits), exact original positions/normals/AO/joints retained.
* Near and far: dark alloy and source smooth normals (5,980 near vertices, 993 far changed). Original exact triangle and vertex counts; positions, topology, UV, joints and AO unchanged. Source-normal-only proof restores 6 bytes per modified vertex to reproduce prior material-corrected pack byte-for-byte.
* Rejected cabin projection and partial roof material remap fully reverted. Regular shared source optical atlas remains exactly unchanged and no additional atlas samples, draws or shader textures are introduced. Selected player retains true transparent geometry over source interior. Traffic glass remains opaque at close; true close-only transparency using source geometry is a better next step. Source hood reflections and lighting remain less exact than offline source; source tail strips brighter than in-game.
* No body geometry changes. A premium or re-budgeted source-normal/UV-preserving close mesh could improve residual curvature shading, but is not required to solve gross shape defect isolated to projection/contact.

## Install order / reproducibility
Apply Ferrari agent's shared install_ferrari_source_finish.py and install_npc_local_projection.py. Then run python install_bmw_final.py TARGET_CHECKOUT with final-pack/ unpacked adjacent. BMW installer succeeds on Ferrari agent's combined rally-ferrari-source-local.js, JS syntax check passes. Do NOT also run standalone test install_shared_contact_precision_final.py after Ferrari patch; it is an isolated diagnostic transplant only. BMW-specific player UV/material paths and NPC alloy tag14 do not change Ferrari atlas/material semantics. Root owns combined native and mobile QA.

Final native close trial: actual 1600×1050 GL draw, same original atlas, white source livery. Both before and final linked 19 programs, 32,512 commands, 94 MiB buffers, zero GL errors. Final screenshot inspected: black triangular door artifact gone, continuous stripe, full wheels and front bumper restored, previous roof triangle gone. No assertion that reflections/glass/trim have full source quality.

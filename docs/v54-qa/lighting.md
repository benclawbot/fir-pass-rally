# V54: approved Indigo lighting option 09
The user selected option 09 from 10 in-engine lighting proposals. Indigo pigment is masked to blue texels of the Subaru 22B's body atlas; no mesh, original decals, cabin, wheels, or tyre-soil simulation changed. Stage-specific real probes and roughness retain the weather; the Monte Lerno sun and sky parameters exactly match the selected render. The other stage climates are unchanged. The clearer reflections use the existing local probe (no resolution increase or additional render pass), with a bounded fine-versus-broad luminance detail term.
 
Native GLES comparisons: 22 matched proposal/baseline captures at 1200×675; 17 linked programs in each. Final eight-stage screenshot validation: 8/8 linked without GL errors; Subaru studio 3 linked programs and source mesh/atlas digests matched. The gallery screenshots are actual renderer outputs. Software GPU QA only, not physical-device FPS.
 
The V53 matched handbrake exit and physics stay intact.

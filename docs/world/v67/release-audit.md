# V67 — Source-faithful cars and Open World picker

The user approved the 84,208-triangle Ferrari close model after comparing the native renders.

- Fixed all traffic vehicles' ground contact and camera-local projection precision; removed black torn panel seams at large world coordinates.
- Source-derived Ferrari red, dark wheels, source geometry, protected 47,806-triangle ordinary near mesh. The 84,208-triangle close mesh is used for at most one eligible desktop traffic vehicle, with a same-frame triangle and vertex budget. In the measured two-Ferrari fixture: 95,612 to 91,695 triangles, 58,012 to 51,953 vertices. Mobile keeps the corrected lighter model. Actual improvement on physical hardware is not claimed.
- BMW source livery and rim materials preserved, source normals restored, no body vertex position or triangle count change for the traffic meshes. Opaque NPC glazing and fine reflections still differ from original source.
- Corrected rim/rotor rendering for the four rally cars; no geometry or physics changes. The Subaru source gold alloy remains. Re-rendered garage cards against actual mesh hashes.
- Open World map selector offers all six driveable cars, persists selection, lets players spawn with the selected car by mouse, touch or controller. Existing WRC four-car selection unchanged.
- Tested all eight WRC entry-to-replay flows, six-car selector, both full street player meshes, the garage and PWA, 12,000 deterministic budget cases, direct production draw selection and native 19-program moving camera (33,057 draw/state commands, zero GL errors). Five sampled moving camera frames show protected→balanced→protected without obvious silhouette discontinuities. This is not a physical GPU FPS test.

See the actual native comparisons and the logs in `qa/v67/`. Source licenses and restrictions remain in `dist/assets/world-traffic/CREDITS.md`; the BMW is non-commercial fan art and the Ferrari adaptation remains CC BY-SA 3.0.

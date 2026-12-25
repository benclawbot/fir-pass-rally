# V68 — Original source BMW geometry

User-approved BMW model rebuilt from the supplied original BMW M4 F82 Blender archive. Native visual comparison establishes that the rendering differences in V67 were not just lighting: the earlier traffic mesh lost source grille, headlamp, and glazing geometry.

- Selected BMW: 334,322 exact original source-converted triangles, with restored authored normals, UVs, cabin and genuine transparent glass; no body or wheel simplification. Full source render-level diagnostic has 1,335,246 triangles and is not shipped.
- Desktop source-quality NPC: 241,730 triangles, preserves original body, trim, grille, lights, interior and rims. Only tyre tread LOD is reduced. Compared with full author render-level mesh under identical game lighting, mean car RGB difference is 1.64/255; 98.51% of car pixels differ by at most 15/255.
- Budget: at most one high-detail BMW or Ferrari focus; strict combined maximum 585,420 traffic triangles / 348,072 vertices, with a measured frame-time headroom guard. BMW high detail is eligible at small screen size before reaching close range, held through approach, released at distance; baseline remains on small/mobile or slow devices.
- In the native moving-camera fixture the BMW source model entered at 69.22m (12.8% projected width), held at 9.48m, then returned to far LOD at 92.56m. The maximum measured traffic load was 249,217 triangles / 166,946 vertices. Native 19-program replay, 36,552 commands, zero GL errors. 20,000 policy test frames pass.
- Desktop and mobile World picker/garage and genuine full BMW/Ferrari player meshes passed. The mobile BMW source-close asset is not fetched (full selected BMW remains available). Existing WRC gameplay and assets preserved.

The actual original source shape is now represented, not an invented redesign. Studio and outdoor lighting differ. Physical-device FPS has not been measured.

Source license: BMW non-commercial fan art with Creative Commons Attribution 3.0 terms, creator CuRvEmAsTeR. Derived assets use the same constraints in `dist/assets/world-traffic/CREDITS.md`.

# Solid roadside geometry

The production loader builds a 10 m world-space spatial grid from the same earth
quads and grove instances it renders. It covers the original Fir Pass fences,
World Tour corrugated rails, stone walls, hinkelsteins, both German concrete
block shapes, anchored spectator netting, timber bridge rails and fences,
wrapped bales, buildings and tree trunks. Stage packs and WebGL geometry do not
need a second hand-drawn map. Decorative tape, flags and people are not walls;
the Vargåsen snowbanks remain terrain with their actual elevation.

Each physics step sweeps a bevelled, model-sized chassis between its *previous*
and proposed poses, using the real side-face geometry clipped to the vehicle’s
height. Small angular steps conservatively bound moving bumper corners. A hit
removes inward velocity, reduces speed according to impact angle, and keeps
tangential motion for a scrape. The rail ends where the mesh ends. A car can
reverse away, drive on an unprotected verge or clear a low barrier while airborne.

Run `node tools/test_side_barriers.cjs` against the active shipped entry. During
release preparation, `RALLY_TEST_SOURCE=dist/rally.js node tools/test_side_barriers.cjs`
tests the unhashed canonical source. After changing
`tools/stages/barrier_contacts.js`, run `python tools/install_barrier_contacts.py`
before hashing that source for release. This installer never edits older
content-addressed files.

Regression cases include the Panzerplatte block at 972.85 m (V29 vs current),
four chassis on eight stages, a lost 200 ms frame at 200 km/h on Fir Pass,
angled scrapes, sustained pressure, reverse, soft fence contact, genuine
openings, two airborne clearances, a low airborne impact, tapered rocks, and
4,516 sampled clear-lane drives. These are deterministic gameplay simulations,
not on-device latency measurements or a destruction/deformation solver.

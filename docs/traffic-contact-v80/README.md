# V80 · Moving traffic contact

The previous Open World path treated traffic contacts as static obstacles: it removed the player's entire velocity component normal to the NPC, while the NPC never received a reaction. This caused abrupt stops/reversals regardless of relative speed.

V80 uses a finite-mass, planar rigid-body contact solver on the actual vehicle footprints: swept oriented-box contact with time of impact, relative velocity at the witness point, equal and opposite normal/tangential impulses, restitution, friction, and an angular response from the offset contact point. A transient NPC motion state carries actual postimpact momentum, with traction-dependent settling and safe lane return. Separating or matched-speed overlaps produce a positional correction without an impact event or artificial braking. Static scenery and WRC collision behavior is unchanged.

True high-energy Full damage still enters the existing wreck/repair mechanism. This is a planar rigid-body approximation, not a complete six-degree-of-freedom soft-body collision engine or an NPC deformation system.

## Actual test results

| Matched gameplay case | V79 | V80 |
|---|---:|---:|
| Rear-end player from 105 km/h | −5.3 km/h | 75.2 km/h |
| Rear-end car struck (initial 54 km/h) | 54.0 km/h | 78.7 km/h |
| Parked-car impact, player from 70.8 km/h | abrupt stop/reversal | 29.5 km/h |
| Parked car struck | static | 34.0 km/h |
| Gentle sideswipe, player from 71.7 km/h | static wall response | 70.7 km/h |

106/106 independent release checks and 5,000 collision stress tests passed. Actual integrated cases register no residual post-tick overlap; safe overtaking and matched-speed motion do not create false impacts. Three WRC modes and real static guardrail checks are unchanged. Native production renderer replayed actual collision poses with zero GL errors. See [full QA](FINAL-QA.md), not a hardware FPS estimate.

![Actual rear-end gameplay](rear-end-before-after.jpg)

## Reproduce

```sh
python tools/traffic-contact-v80/install.py dist/rally-9d8a6d5c0dc5ceeb.js /tmp/rally-v80.js
node tools/traffic-contact-v80/test.cjs /tmp/rally-v80.js dist
node tools/traffic-contact-v80/qa/solver_stress.cjs /tmp/rally-v80.js
node tools/traffic-contact-v80/qa/traffic_qa.cjs dist/rally-9d8a6d5c0dc5ceeb.js dist > /tmp/traffic-v79.json
node tools/traffic-contact-v80/qa/traffic_qa.cjs /tmp/rally-v80.js dist > /tmp/traffic-v80.json
python tools/traffic-contact-v80/qa/compare_qa.py /tmp/traffic-v79.json /tmp/traffic-v80.json
```

Exact V80 runtime SHA256: `33ea156c3991f474d5c39f8f4445c26ef128f9050e1cbcf8e567ac6ef2bf3d1c`.

References: [Box2D contact/TOI](https://box2d.org/documentation/md_collision.html), [Catto sequential impulses](https://box2d.org/files/ErinCatto_SequentialImpulses_GDC2006.pdf), [Box2D Solver2D](https://box2d.org/posts/2024/02/solver2d/), [Bullet solver](https://github.com/bulletphysics/bullet3/blob/master/src/BulletDynamics/ConstraintSolver/btSequentialImpulseConstraintSolver.cpp). Original implementation adapted to the existing game.

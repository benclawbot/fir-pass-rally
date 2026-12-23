# V23: rear-tyre projection and drift direction

## Reference direction
The official [EA SPORTS WRC first-look gameplay](https://www.youtube.com/watch?v=fCVMJXONSpU) identifies raw chase-camera gameplay on wet Estonia (2:24), winter Japan (4:04), dry Japan (4:33) and wet Japan (6:00). Its [official patch notes](https://www.ea.com/security/news/patch-1-4) distinguish wet-asphalt water spray, wet-dirt kick-up, gravel and snow effects. Visual references inspected: [dry gravel plume](https://www.thepixelempire.net/ea-sports-wrc-ps5-review.html), [sideways dust from a drift](https://www.thefourthfocus.com/post/ea-sports-wrc-photo-mode-hands-on), [snow/slush](https://jv.jeuxonline.info/actualite/63647/test-ea-sports-wrc-attention-derapage-maj-30102024-test-pass-extension-saison-2024), [wet rally promotional frame](https://www.purexbox.com/games/xbox-series-x/ea_sports_wrc). The images were visually examined for direction, profile, material and density; the video timeline and official publisher descriptions supplied the gameplay context. No game footage, textures, third-party sound, or assets were copied.

## Design
Each rear contact acts separately using the wheel’s simulated rolling speed, the chassis’ longitudinal and lateral speeds, yaw rate and lock status. The rear contact’s local lateral speed (not a camera angle) is combined with an outward spread and rolling-speed-dependent throw. It is transformed by the car's actual world heading. This makes the plume turn outward with the rear of the car, including when the locked tyre stops spinning but continues scrubbing over the road. Faster rotation, more slip and larger side-slip angles increase projection. The existing rear-wheel position and suspension transform determine origin. Off-road and surface transitions change material.

- Dry gravel: warm, expanding textured dust and dark, irregular ballistic chips.
- Packed snow: pale powder and flecks; harder ice throws less powder.
- Wet asphalt: fine mist and elongated water droplets, independent of background rain.
- Wet gravel: darker muddy particles and splashes.
- Sweet Lamb water crossing: greater spray and four contact emitters.
- Dry tarmac/concrete: no fake dust while rolling; only restrained scrub haze on slips or real off-road dust.

Particles are distance-spaced and remain in world coordinates after emission. No new particles when parked/airborne, even if wheels turn; previous dust dissipates naturally. Reset releases the particle history. The instanced rendering uses one bounded draw with a cap of 220 particles on compact/mobile profiles and 440 desktop, no additional network assets.

## QA
Run `node tools/test_tyre_spray.cjs` against the actual hashed game entry. Checks actual instanced data per material, mirror direction and slip energy, no surface projection at rest/airborne, dry-tarmac exclusion, cap and reset. Native proof executes the live GLES shader and draw stream on CPU/Mesa. Hardware performance and physical handset visuals remain unverified.

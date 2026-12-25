# V69 — Graphics presets and mobile Open World performance

Physical Android screenshots supplied by the user measured 3.4–3.7 FPS / 269–298 ms in Greenvale BMW roof view. V68's adaptive resolution controller rejected samples over 250ms and thus could not react to those sustained stalls.

## Changes
- Separate graphics selector in the main/pause menu: Auto, Low, Medium, High, Ultra. Auto defaults to lean Low on phones in Open World and High on desktop and WRC; target 30 FPS mobile /60 desktop; severe measured frames now reduce internal resolution. Explicit preset saves persist; changing graphics reloads at nearest road in Open World, or restarts a timed stage after an explicit apply action. FPS HUD reports actual internal resolution and effective preset.
- Low: 960×540 output ceiling, lower effect cost, texture tier and distant vegetation/shoulder geometry; Auto can adapt internal resolution down to 45% of the display target. Medium reduces resolution but retains full scenery and textures; High/Ultra retain original texture/geometry detail. Low is an intentional visual tradeoff; there is no claim of equivalent image detail.
- Camera-frustum-only culling of selected player geometry in World roof view. Actual BMW 334,322→112,896 main triangles in matched test; all eight moving native frames pixel-identical. All six cars 108 visibility certificates. Chase and cockpit unchanged. Shadows/reflections use original complete car.
- Low geometry keeps near road/terrain and full horizon; batches coarse terrain submissions, reduces distant shoulder ribbons and thins distant vegetation while retaining near plants. Exact main draw reduction from 357 to174 in independent fixture; 16,323 road contacts, 10,882 shoulders and 4,608 bank samples had zero height changes. Standalone geometry timing was variable.
- Low optical shader/capture savings with actual HDR sky and contact shadows retained. Original selected-car shadow resolution retained after rejecting hood speckles. Independent same-resolution matched V68→Low 155.03→128.38ms median software replay, 19 native programs, zero GL errors.
- Low-only 22 content-addressed, lossless downsampled image assets. Nominal decoded/mipped image residency in actual roof trace 333.083→114.271MiB (65.69% less); driver allocations are not measured. Original roadScan, grit/asphalt, sky, and verified NPC atlas unchanged. One Low request per mapped path, no duplicate full-size image load. Texture-only timing was not an independently verified FPS gain.

## Combined validation
Matched BMW roof, same Greenvale route/weather and 854×480 display. Software GLES Mesa/native replay (not physical phone), 8 moving frames, 3 warmup excluded. V68 internal 615×346: two-run median values 109.71 and 88.58ms. V69 Auto/Low with actual controller fed the reported 298.4ms: internal 384×216; two-run medians 43.21 and 43.50ms. Average medians 99.14→43.36ms (56.27% lower), about 10.1→23.1 equivalent software FPS; not a promise of Android FPS. Same-resolution V69 geometry+optics without the final texture tier recorded 103.85ms in a single host-variable run. All 19 programs linked and zero GL errors in actual combined traces.
- Eight WRC stages entry→run→replay and both full street-car entries passed.
- Settings persistence, selection, cancel, graphics reload preserves current World car/position; Auto detects mobile; PWA and garage passed.
- High geometry worker CPU proof preserves every uploaded buffer, serial vs parallel.
- Physical Android retest is still required; 30 FPS remains a target, not verified on the user's phone.

See the native visual comparison and exact replay logs alongside this report.

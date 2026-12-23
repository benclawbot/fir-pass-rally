# Fir Pass Rally

![Fir Pass Rally — Monte Lerno in chase view](docs/hero.jpg)

**[Play the public game](https://fir-pass-rally.benclawbot.chatgpt.site/)** · V23 · Desktop and mobile

Race eight short stages in a browser, from Welsh mud to Swedish snow. The red rally sedan steers, slides and settles on its suspension in response to your inputs. Watch the rear tyres kick up gravel or spray, then switch to either hood-free cockpit view.

**[Chase at Monte Lerno](https://fir-pass-rally.benclawbot.chatgpt.site/?stage=monte-lerno&view=chase)** · [Driver](https://fir-pass-rally.benclawbot.chatgpt.site/?view=driver) · [Behind the driver](https://fir-pass-rally.benclawbot.chatgpt.site/?view=behind)

Press **C**, tap the camera button or press **Y / Triangle** to change views. Chase is the default for new players. The game remembers your choice.

### V23 · Stable scenery, true handbrake rotation and tyre spray

Landscape geometry and the forest retain their shape throughout the approach, including the original Fir Pass. Distant solid terrain no longer turns into a sky photograph, and trees keep the same world-space model instead of swapping profiles near the camera.

Rear-wheel lock now follows brake torque, load transfer and surface grip, leaving the front wheels steerable. The car carries its actual momentum through the slide and recovers progressively. Hold Space, HB on touch, or B/Circle; pull down the right stick for proportional pressure.

![Actual native-renderer V22 Monte Lerno test sequence](docs/v22-qa/handbrake-sequence.jpg)

![V23 actual native render: gravel, snow, wet asphalt and ford tyre effects](docs/v23-qa/tyre-spray.jpg)

[Surface spray design and tests](docs/v23-qa/tyre-spray.md).

[Handbrake tests and physics notes](docs/handbrake-v22.md) · [Landscape before/after](docs/v22-qa/landscape-before-after.jpg) · [All eight stages](docs/v22-qa/landscape-eight-stages.jpg) · [Continuity measurements](docs/v22-qa/landscape-measurements.json). The sequence is from recorded game inputs, not a human drive or a concept image.

| Driver | Behind the driver |
|---|---|
| ![Driver in the rain](docs/driver.jpg) | ![Looking past the driver on Fir Pass](docs/behind.jpg) |

## World Tour — all eight stages

The gallery shows the V21 game running in Chrome. The header captures a staged slide in the same WebGL renderer. The maps use the playable road geometry and elevation. Seven courses interpret real rally locations, including a combined Turini and Entrevaux route. Fictional Fir Pass draws on Japanese forest roads. See the [footage and photographs](tools/stages/REFERENCES.md) behind the scenery.

| Stage | Surface | Length |
|---|---|---:|
| [Fir Pass](#fir-pass) | Wet tarmac | 1.85 km |
| [Ouninpohja](#ouninpohja) | Fast gravel | 2.16 km |
| [Fafe](#fafe) | Gravel / tarmac link | 1.88 km |
| [Monte Lerno](#monte-lerno) | Rocky gravel | 2.05 km |
| [Col de Turini / Entrevaux](#turini-entrevaux) | Tarmac / patchy ice | 1.96 km |
| [Vargåsen](#vargasen) | Packed snow / ice | 2.24 km |
| [Panzerplatte](#panzerplatte) | Concrete / tarmac | 2.00 km |
| [Sweet Lamb](#sweet-lamb) | Wet gravel | 1.80 km |

<a id="fir-pass"></a>
### SS 01 · Fir Pass
**Original forest stage · Wet tarmac · 1.85 km · Rain**

Narrow curves in a dark, rain-soaked forest.

[Drive this stage](https://fir-pass-rally.benclawbot.chatgpt.site/)

![Fir Pass gameplay screenshot](docs/stages/fir-pass-screenshot.jpg)

![Fir Pass playable route map and elevation profile](docs/stages/fir-pass-map.png)

<a id="ouninpohja"></a>
### SS 02 · Ouninpohja
**Rally Finland · Fast gravel · 2.16 km · Summer daylight**

Thread a chain of blind crests in the Finnish forest, pass a yellow farmhouse and brake for the farm junction.

[Drive this stage](https://fir-pass-rally.benclawbot.chatgpt.site/?stage=ouninpohja)

![Ouninpohja gameplay screenshot](docs/stages/ouninpohja-screenshot.jpg)

![Ouninpohja playable route map and elevation profile](docs/stages/ouninpohja-map.png)

Map landmarks: 1. First flying crest (170 m) · 2. Yellow house crest (565 m) · 3. Farm junction (1207 m).

<a id="fafe"></a>
### SS 03 · Fafe
**Rally de Portugal · Gravel / tarmac link · 1.88 km · Sunny and dry**

Drop from open scrubland onto the dark tarmac link at Confurco, then crest into the crowd-lined Fafe finish.

[Drive this stage](https://fir-pass-rally.benclawbot.chatgpt.site/?stage=fafe)

![Fafe gameplay screenshot](docs/stages/fafe-screenshot.jpg)

![Fafe playable route map and elevation profile](docs/stages/fafe-map.png)

Map landmarks: 1. Confurco tarmac link (786 m) · 2. Pedra Sentada finish jump (1763 m).

<a id="monte-lerno"></a>
### SS 04 · Monte Lerno
**Rally d’Italia Sardegna · Rocky gravel · 2.05 km · Dry and dusty**

Pick a line through jagged granite and low Mediterranean scrub. Micky’s Jump hides its landing beyond the brow.

[Drive this stage](https://fir-pass-rally.benclawbot.chatgpt.site/?stage=monte-lerno)

![Monte Lerno gameplay screenshot](docs/stages/monte-lerno-screenshot.jpg)

![Monte Lerno playable route map and elevation profile](docs/stages/monte-lerno-map.png)

Map landmarks: 1. Micky’s Jump (825 m) · 2. Rock-cut hairpin (1508 m).

<a id="turini-entrevaux"></a>
### SS 05 · Col de Turini / Entrevaux
**Rallye Monte-Carlo · Tarmac / patchy ice · 1.96 km · Alpine night**

Climb stacked switchbacks in the headlights. Long shaded strips of ice cut the grip between clear asphalt stretches.

[Drive this stage](https://fir-pass-rally.benclawbot.chatgpt.site/?stage=turini-entrevaux)

![Col de Turini / Entrevaux gameplay screenshot](docs/stages/turini-entrevaux-screenshot.jpg)

![Col de Turini / Entrevaux playable route map and elevation profile](docs/stages/turini-entrevaux-map.png)

Map landmarks: 1. First switchback (284 m) · 2. Shaded ice (735 m) · 3. Summit approach (1555 m).

<a id="vargasen"></a>
### SS 06 · Vargåsen
**Rally Sweden · Packed snow / ice · 2.24 km · Winter daylight**

Follow the dark studded ruts between ploughed banks and snow-dusted spruce. Colin’s Crest rises over an open glade.

[Drive this stage](https://fir-pass-rally.benclawbot.chatgpt.site/?stage=vargasen)

![Vargåsen gameplay screenshot](docs/stages/vargasen-screenshot.jpg)

![Vargåsen playable route map and elevation profile](docs/stages/vargasen-map.png)

Map landmarks: 1. Winter sweep (360 m) · 2. Colin’s Crest (985 m) · 3. Last rise (1815 m).

<a id="panzerplatte"></a>
### SS 07 · Panzerplatte
**Rallye Deutschland · Concrete / tarmac · 2.00 km · Overcast**

Brake from a slab-road straight for square junctions. Rough hinkelsteins mark the edges and blacktop links change the grip.

[Drive this stage](https://fir-pass-rally.benclawbot.chatgpt.site/?stage=panzerplatte)

![Panzerplatte gameplay screenshot](docs/stages/panzerplatte-screenshot.jpg)

![Panzerplatte playable route map and elevation profile](docs/stages/panzerplatte-map.png)

Map landmarks: 1. Slab junction (360 m) · 2. Concrete right (817 m) · 3. Stone-lined cut (1380 m).

<a id="sweet-lamb"></a>
### SS 08 · Sweet Lamb
**Rally GB · Wet gravel · 1.80 km · Rain and low cloud**

Dive into the open bowl, cross a shallow splash and climb back through a wet, heather-lined Welsh hillside.

[Drive this stage](https://fir-pass-rally.benclawbot.chatgpt.site/?stage=sweet-lamb)

![Sweet Lamb gameplay screenshot](docs/stages/sweet-lamb-screenshot.jpg)

![Sweet Lamb playable route map and elevation profile](docs/stages/sweet-lamb-map.png)

Map landmarks: 1. Bowl jump (620 m) · 2. Water splash (840 m) · 3. Moorland climb (1254 m).

## Controls

| Action | Keyboard | Gamepad |
|---|---|---|
| Steer | A/D or arrows | Left stick |
| Accelerate / brake | W/S | RT/LT |
| Shift down / up | Q/E | LB/RB |
| Rear handbrake | Hold Space | B/Circle or pull right stick down (analogue) |
| Change camera | C | Y/Triangle |
| Auto/manual | G | X/Square |
| Pause | Escape | Menu |
| Navigate menus | Touch/mouse | Left stick or D-pad |
| Select / back | Touch/mouse | A/Cross / B/Circle |

Menu music starts automatically where allowed, otherwise on the first permitted tap or key press. Driving sound remains independent. Browsers may restrict autoplay and fullscreen.

## Run locally

Requires a current browser with WebGL 2 and Web Audio. No npm build or server-side application is required. Serve the static game over HTTP; do not open index.html via file://.

```sh
python3 -m http.server 8080 --directory dist
```

Open http://localhost:8080/. The readable runtime is `dist/rally.js`. The page loads its identical, content-hashed copy `rally-9c002157be071306.js`.

## How it works

```mermaid
flowchart LR
    Blender[Blender car and wheel rig] --> Mesh[Packed model]
    Mesh --> Renderer[WebGL 2]
    Packs[Stage geometry and scanned materials] --> Renderer
    Controls[Keyboard, touch or gamepad] --> Physics[Vehicle physics]
    Physics --> Motion[Steering, suspension, camera and tyre effects]
    Motion --> Renderer
    Physics --> Sound[Web Audio]
```

The browser animates the Blender model from live vehicle physics. The Blender script also builds a separate keyframed scene for Cycles. See [scenery, car and rebuild instructions](tools/stages/SCENERY.md) for the source assets and workflow.

## Development & verification

V23 builds on V21 (Sites source `bcf443bce6f021c989e08443725cdb530f2c78f4`). It retains the eight stage routes, ballistic jumps, damped landings and impact audio while correcting terrain continuity and rear-axle skid dynamics. The original V21 gallery is retained for comparison. V23 adds surface-specific rear-tyre dust, stones, snow powder and wet spray driven by local wheel velocity and yaw, transferred into world space.

```sh
node tools/test_stage_entry.cjs
node tools/test_stage_entry.cjs --gamepad
node tools/test_stage_entry.cjs --early-music
node tools/test_pad_menu_geometry.cjs
node tools/test_stage_tour.cjs
node tools/test_handbrake_drift.cjs
node tools/test_handbrake_rotation.cjs
node tools/test_landscape_continuity.cjs
node tools/test_tyre_spray.cjs
node tools/test_jump_landing.cjs
node tools/verify_200kmh_gearing.cjs
```

With Playwright and Chrome installed, run `node tools/test_views_browser.cjs` for desktop and touch viewport checks. Supply a deployed URL as the first argument to check a hosted copy. Set `RALLY_SCREENSHOTS` to a directory to capture the gallery. The stage maps were generated with `tools/export_stage_gallery.py`. See [technical documentation](tools/README.md) for additional tools.

## Credits

[Poly Haven](https://polyhaven.com/license) supplied CC0 sky panoramas and scanned terrain materials. See the [per-stage asset list](tools/stages/SCENERY.md).

Menu music: **Nightly Build Sprint** by Neon Husky, produced by Kristian Arvidsson with Mureka, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Track and license](https://neonhusky.dev/tracks/nightly-build-sprint/) · [Asset attribution](dist/assets/MENU-MUSIC-LICENSE.txt). Game code and assets are published here by their owner; no blanket third-party license is implied.

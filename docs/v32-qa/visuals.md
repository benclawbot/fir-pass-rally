# V32 visual QA

The owner supplied an Audi shot showing purple tint on the wing, rear lamps and diffuser. At Fir Pass station 250 m, V31's reflection capture incorrectly treated terrain vertex metadata as RGB. The main shader drew its actual textured earth; the offscreen probe rendered unrelated magenta. V32 uses the actual terrain material in both views. Same-position native EGL comparison eliminated the reproduced purple pixels from both the probe and scene without desaturating the environment or livery.

## Chase adjustment
![Actual adjustable chase positions, including brake-on lamps](adjustable-chase.jpg)

The raised default camera's mean projected width is 77.39% of V31 (15.7% larger than the first V32 proposal); mean projected height 95.42%, revealing more of the roof and road. 8,192 default projections and 66,560 extreme adjustment projections cover four car meshes, eight stages, normal/turn/slide/jump poses and four screen ratios, with zero clipped vehicle bounds. Minimum homogeneous near-plane clearance was 1.84 m in adjustment QA. Driver and behind-driver views, physics and vehicle geometry do not change.

Right stick moves the orbit/elevation; click R3 toggles position mode (distance and pan), hold R3 to reset. Bounds, deadzone and road corridor keep the view readable. Settings survive on the same browser. The full entry via instrumented Gamepad API exercises clicks, mode changes, reset and persistence, no road input leakage, pause and menu navigation.

## Brake lights
![Native brake-lamp comparison](brake-lights.jpg)

Four vehicle-specific masks preserve original glass, LEDs, plastic and actual rear geometry; braking is proportional to service brake/handbrake pressure, not a permanently glowing overlay. Unbraked pairs remained pixel-identical in isolated V31 vs lamp-only comparisons. Both sets of actual rear lamps visibly responded at 35% and 100%. The Audi changed from 6 to 2,932 red-brightened pixels, Hyundai from zero to 3,083, Works from 4,564 to 4,877 and GR from 1,207 to 1,247. See brake-lights-qa.json for the isolated native fixture evidence.

Native GLES executes production shaders/draw streams on Mesa, not an image generator. Physical controller, Android GPU FPS/speaker, and physical device compatibility remain unverified.

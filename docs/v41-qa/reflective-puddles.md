# V41 — Rain puddles
Fir Pass and Sweet Lamb now have stable, irregular, shallow water patches with dark wet shoulders, smooth reflected scenery and small animated drop rings. The mask is in route space, not in camera or screen space. Placement reduces on steep ground; the Sweet Lamb ford is preserved. Water uses the existing world mirror render, not a painted sky image.

![Four matched camera positions, V40 on the left and V41 on the right](puddles-before-after.jpg)

Actual native GLES game renders, same station, car and camera per pair. Fir Pass at 250 m (driver) and 432 m (chase); Sweet Lamb at 525 m (chase) and 831 m (driver). All eight frames linked 17 programs without GL errors in Mesa software GLES. Image montage only downscales and labels captures. This is not a physical-phone performance test.

The automated V41 test verifies the two rainy materials use stable masks and world reflection, the ford remains unchanged, the other six road shader outputs are unchanged, and every byte outside the road material module matches V40. The update is visual only; tyre grip, spray physics and sound are not changed.

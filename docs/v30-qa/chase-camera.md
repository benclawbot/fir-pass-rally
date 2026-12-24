# Closer chase camera

The third-person camera follows at a shorter trailing distance, with a height and aim adjustment that preserves the entire car and the road ahead. The optical field of view is unchanged. Driver and behind-driver views remain unchanged.

![Before, actual renderer](chase-before.png)

![After, actual renderer](chase-after.png)

The frames show the same car and scene using the actual production renderer and native GLES. The projection regression checks 8,192 poses across the four cars and eight stages at four aspect ratios, including air, drift and bends. Normal projected car width averages 1.56× the prior chase view and height 1.39×. No tested projected vehicle bounds cross the screen or near plane. This is not a physical handset frame-rate test.

Run `node tools/test_chase_closeup.cjs` against the shipped hashed entry.

# V42 — Glossy clearcoat

![Matched native gameplay crop: V41 left, V42 right](paint-comparison.jpg)

The previous paint material combined its reflection and clearcoat using a single relatively broad reflection sample. V42 separates the clearcoat's narrower reflection footprint from the base. The existing parallax-corrected blended world probes are shared; bright areas of the compressed environment capture drive the coat without an invented color. Saturated dark paint no longer gets confused with matte neutral-black carbon. Dirt still roughens the surface. Glass, tyres, lens emission and cabin shaders are unchanged.

All four cars were tested in five matching frame pairs: rainy Fir Pass (Works and i20), sunny Fafe (GR), snowy Vargåsen (Audi) and nighttime Turini (i20). Native GLES linked 17 programs per frame without errors. Actual render crops have the same pose and are not retouched; all five pairs have identical world probe images and draw lists, and changed pixels are confined to the car. See [measurements](native-results.json). Android physical GPU performance is not measured here.

Tests: vehicle-only source isolation, the prior illumination contract, brake lamps, garage entry, all eight stage flows and PWA.

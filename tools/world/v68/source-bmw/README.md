# Reproduce V68 source-fidelity installer
The checked-in runtime and immutable asset binaries are already built. To reproduce the integration on the preceding V67 checkout, copy these two exact binaries from this release's `dist/assets/world-traffic/` into the adjacent `pack/` directory of this recipe:
* bmw-author-close-8861ce4fda33.bin.gz
* bmw-author-player-487b9c0fb95a.bin.gz

Run `python install_guarded.py /path/to/v67-checkout` and regenerate the immutable JS filename and index reference from its SHA-256. The installer verifies asset hashes. The source-extraction scripts document original author geometry/loop-normal/UV preprocessing; original Blender archive is user-provided, not included. See original creator attribution and use restrictions in traffic credits. The separate full diagnostic asset is intentionally not released.

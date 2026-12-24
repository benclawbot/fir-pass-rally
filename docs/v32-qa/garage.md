# V32 garage: the actual current race fleet

![The updated native studio captures, current race meshes](garage-fleet.jpg)

The garage previously did fetch the runtime's current fleet file, but skipped mesh integrity validation and rendered every triangle opaque with a generic one-light shader. The cards retained the earlier flat, opaque previews. The new turntable validates the same SHA-256 compressed model and original livery atlas before GPU upload. The card image has its own content hash and is shown only when its model hash matches the runtime race descriptor.

| Current model | Vertices | Opaque triangles | Transparent triangles |
|---|---:|---:|---:|
| Original Works Sedan (generic competition sedan) | 81,857 | 93,170 | 1,640 |
| Hyundai i20 WRC | 36,672 | 34,665 | 2,982 |
| Toyota GR Yaris Rally1 | 124,543 | 142,750 | 3,984 |
| Audi A3 Sportback, Pegasus 3 rally concept | 173,225 | 218,554 | 6,588 |

See [asset ledger](garage-asset-ledger.json) for the exact race mesh, livery and new thumbnail SHA-256 hashes. No model or paint atlas was reconstructed, recoloured or substituted. The Works is the project's own original sedan, not a licensed or exact Subaru representation. The original model credits and licences remain in the garage.

The real car vertex material tags drive paint/clearcoat, carbon, interior, rubber, metal, glass and lens shading. Fitted perspective framing, neutral reflected studio panels, a hue-preserving highlight shoulder and lifted neutral fill preserve bright liveries and detail in dark tyres. The opaque body casts the actual 512px depth shadow; the contact layer uses the fleet's wheel track and wheelbase. Transparent glass is sorted by projected depth, composited after the solid body and does not write depth. The background is a neutral authored radial studio.

## Verification

The proof uses actual GL draw commands from the production turntable. Each current car passed both front and rear three-quarter captures on Mesa EGL/GLES3 with all three programs linked and no GL errors; no opaque car silhouette clipped the frame. After the final tone pass, zero opaque pixels in all eight test captures hard-clipped a color channel (threshold 253/255); the Audi front view's 90th and 97th max-channel percentiles remain 243/245. The contact sheet is those native front captures cropped/resized and composited onto the authored garage background.

```sh
python tools/install_atomic_cockpit.py
node tools/test_garage_entry.cjs
node tools/test_stage_entry.cjs --gamepad
for id in works i20 gr a3; do
  node tools/trace_garage.cjs "$id" "/tmp/garage-$id" .83 1440 608
  python tools/replay_garage.py "/tmp/garage-$id"
  node tools/trace_garage.cjs "$id" "/tmp/garage-$id-rear" 3.67 900 380
  python tools/replay_garage.py "/tmp/garage-$id-rear"
done
```

The full-entry test uses instrumented DOM/Gamepad interfaces and the native draw test executes real GLES. Pointer/keyboard/right-stick inspection and selected-car navigation remain intact. A physical phone or controller FPS/appearance measurement is not claimed.

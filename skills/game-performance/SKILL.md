---
name: game-performance
description: Profile and optimize real-time games, especially WebGL/WebGPU and procedural 3D worlds, for stable frame pacing while preserving visual fidelity. Use for low FPS, stutters, streaming stalls, rendering costs, and performance acceptance tests; not for generic web page speed.
---

# Real-time game performance

## Start with evidence
- Inspect the shipping build, renderer, assets, and hardware target. Preserve approved visuals, original mesh shapes, existing controls, map and simulation.
- Profile a reproducible moving route, not just a stationary scene. Include dense scenery, turns, weather, traffic, new asset boundaries, camera swaps, and transitions. Match device, viewport, internal render resolution, graphics preset and replay inputs across A/B. Warm shaders and record startup separately.
- 60 Hz = 16.67 ms per frame; budget about 12–14 ms GPU and 2–4 ms main-thread work on the target machine, allowing compositor headroom. Capture median, p95/p99 frame time, 1% low FPS, frames over 25/33/50 ms, longest hitch, GPU/CPU/physics cost, draw calls, tris, uploads, and resident bytes. Do not confuse an FPS average with smoothness. Local software render or fake-GL timing is not physical hardware evidence.
- Diagnose the dominant problem: GPU fill/overdraw vs geometry vs CPU submission vs synchronous streaming/GC vs shader compilation. Test one major variable at a time. Revert ineffective or visible-regression changes.

## Optimization vocabulary and application
| Technique | Apply when | Guardrail |
|---|---|---|
| Frustum culling | Whole objects or clusters outside each camera/pass | Conservative bounds including motion, shadows and reflection cameras; never remove assets visible to another pass. |
| Occlusion culling | Hills/buildings hide entire clusters | Conservative horizon or hierarchical depth; fail open if uncertain; avoid synchronous GPU readbacks. |
| Draw-call batching | Many identical materials/nearby static objects | Merge spatially bounded groups, retain per-cluster culling, vertex attributes and UVs. |
| GPU instancing | Repeated foliage, roadside props, particles | Shared mesh/material with stable variation; use tight bounds and reusable buffers. |
| LOD/HLOD | Far meshes, shadows or distant particles | Screen-space error and hysteresis, silhouette consistency, gradual transitions. No low-detail near-car replacement. |
| Billboard impostors | Distant trees, cliffs or skyline | Multi-angle or depth-aware, alpha-tested and correctly mipmapped, match lighting and original silhouette. |
| Baked lighting | Static indirect lighting, AO, local emissive fixtures | Retain dynamic sun/weather and near contact shadows; no baked daylight into a night scene. |
| Object pooling | Sparks, spray, AI, runtime mesh/buffer objects | Reuse storage, no per-frame heap churn; cap work and avoid allocation spikes. |
| Mesh quantization | Disk, transfer and GPU bandwidth | Quantize in local coordinates with measured projected error; keep index bounds, normals, original car shape. |
| Texture compression & mipmaps | VRAM, bandwidth, aliases | Prefer GPU-compressed formats with capability fallback, adequate near-camera normal/roughness precision, anisotropic filtering. |
| Tree shaking / lazy assets | Unused code, startup and dependency cost | Keep real runtime features and deterministic builds; startup/bytes improvements are not FPS claims. |
| Procedural generation | Large repeated worlds | Seeded stable world; write worker-side geometry, prefetch along motion, cache deterministic results. |
| Audio synthesis & reuse | Many bespoke audio assets | Preserve audible quality and original/authorized music workflow. Asset-size reduction is not a graphics optimization. |

## Stutter-specific pass
- Inspect the worst frames. Avoid rebuilding terrain, vegetation, lake meshes, sky horizons, reflection probes, UI and shadow maps at once. Stream ahead by car velocity and route with slack; move pure computation to workers. Prioritize near-visible assets, keep old LOD alive until replacement is complete, spread uploads/deletes over a measured per-frame budget, prewarm shader variants and predictable asset jobs during loading.
- Keep reflections on complete published atlases, one face per frame, and schedule noncritical shadow/planar-probe updates on separate frames; do not recapture a full cube just because an overloaded frame advanced the car.
- Prefer a stable render scale with sustained-pressure hysteresis and cooldown; do not resize attachments on every isolated hitch. Offer explicit quality choices and report actual internal resolution. Never reduce visible quality silently to claim better performance.
- Preserve simulation time and use fixed steps/interpolation where appropriate. Bound physics catch-up; don't make car speed, grip or race clock depend on render FPS.
- Cache HUD geometry, avoid layout thrash, and only update data at appropriate cadence. Reuse typed arrays and object pools.
- Re-run the real game, review matched moving screenshots and worst-frame traces, quantify gains, and report untested hardware. Test at least a prolonged route crossing multiple streaming boundaries, weather transitions and fast driving. Treat regressions and unstable p99 as release blockers.
- For public releases, maintain existing deployment/repo and asset licensing; save reproducible tests and measurements. Do not publish speculative claims.

## Reference provenance
User-shared racing optimization reel by ali.builds.things: https://www.instagram.com/reel/Dha2gwVzMCY/. Its reported 16→60 FPS and 147→1.4 MB are creator-specific Chrome/M4 Pro measurements, not universal outcomes. The transferable vocabulary is the method checklist above; judge every change against the actual project's renderer and hardware.

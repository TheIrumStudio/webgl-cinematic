---
name: webgl-cinematic
description: Render a WebGL or Three.js canvas to a fixed-step, silent H.264 MP4 using a local browser and FFmpeg. Build timed camera cuts, capture proof stills or verify an exported scene. WebGL 시네마틱 영상, 프레임별 렌더링, 카메라 동선, MP4 내보내기.
---

# WebGL Cinematic

Use the requested duration, framing, camera beats, output size and frame rate. If a live demo is enough, keep its normal render loop. For MP4, work in a separate capture entry so the interactive scene keeps its input and animation behavior.

1. Inspect how the scene advances time, loads assets, updates render targets and calls its final compositing pass. Obtain an editable source module for the scene. Only run trusted scene code. Read [the adapter guide](references/adapter.md) before wiring a new scene.
2. Export a self-contained browser module with a named `createScene(canvas)` returning a draw function. Set deterministic seeds, wait for assets, disable the real-time loop and use `time = frame / fps`. Step history-dependent simulations once per frame. Apply camera cuts before updating reflections and post-processing. [Meridian](assets/scene.mjs) shows a three-shot orbit using [poseAt](assets/timeline.mjs).
3. Run Node.js 20+ with FFmpeg and ffprobe on PATH. Resolve the script from this skill folder. From the user's output workspace run `node <skill>/scripts/render.mjs --scene ./bundle.mjs --width 1280 --height 720 --fps 30 --seconds 8`. Omit the scene flag only to render the included example. Open the printed loopback URL once in a WebGL 2 browser. Keep it open through the encoder's final success message. If capture stops, inspect the page and terminal, fix the cause, then start a fresh take.
4. Check first, middle and final stills and play across every cut. Verify frame count, dimensions, duration and stream count using the guide. Deliver the MP4, relevant source changes and verification scope. Report silent output, missing overlays or effects, and untested platforms explicitly.

[Noncommercial license](LICENSE). Commercial use requires a separate paid written agreement. Retain attribution and license notices on redistribution.

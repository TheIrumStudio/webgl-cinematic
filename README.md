# WebGL Cinematic

[**Download the 8-second test render · 480×270, 5 fps**](https://github.com/TheIrumStudio/webgl-cinematic/raw/refs/heads/main/docs/Meridian.mp4) · [ZIP](https://github.com/TheIrumStudio/webgl-cinematic/archive/refs/heads/main.zip)

Turn a WebGL scene into a silent MP4 with frame-by-frame timing. The demo, **Meridian**, follows a solar eclipse across a rippling sea in three camera shots.

[한국어](README.ko.md) · [Camera and scene guide](skills/webgl-cinematic/references/adapter.md) · [Noncommercial license](LICENSE)

![A golden eclipse reflected in the sea, rendered with WebGL](docs/preview.jpg)

## Render your first shot

Use Node.js 20+, a WebGL 2 browser and FFmpeg with libx264 and ffprobe on PATH. The demo has zero npm dependencies.

```sh
git clone https://github.com/TheIrumStudio/webgl-cinematic.git
cd webgl-cinematic
npm start
```

Open the printed localhost link once within five minutes. Keep the tab open until the terminal prints the saved path. Each run writes a new folder under `out/` with `film.mp4` and JPEG proofs of the first, middle and last frames. The default is 1280 × 720 at 30 fps for eight seconds (240 frames).

```sh
# Review a small take before a full HD render
npm start -- --width 640 --height 360 --fps 12 --seconds 8
npm start -- --width 1920 --height 1080 --fps 60 --seconds 8
```

## Bring a scene

Provide a trusted, self-contained ES module that exports `createScene(canvas)`. Return a draw callback that uses the supplied frame time. See the [Three.js adapter](skills/webgl-cinematic/references/adapter.md) and [Meridian source](skills/webgl-cinematic/assets/scene.mjs).

```sh
npm start -- --scene ./bundle.mjs --seconds 12 --fps 24 --out ./out
```

The server binds to 127.0.0.1 and exposes only the capture page, selected module and timeline helper. Embed your assets in the bundle. The render clock advances after each frame reaches the encoder. Export can take longer than playback. Only canvas pixels are exported. JPEG and H.264 encoding are lossy.

Use even dimensions from 16 to 4096 and integer fps from 1 to 120. Duration times fps must yield 1–100,000 whole frames. Actual limits depend on your GPU and FFmpeg build. Run `npm test` to check timing, local frame acceptance and a short FFmpeg encode. This test uses synthetic input. Open the browser demo separately to exercise WebGL.

## Use with Codex

Copy [skills/webgl-cinematic](skills/webgl-cinematic/) into your project's `.agents/skills/`, including its subfolders and license.

> $webgl-cinematic Render my Three.js scene in three shots, with cuts at 3 and 5 seconds. Export eight seconds at 1080p and 30 fps, then verify the 240-frame MP4.

## License

© 2026 The Irum Studio Co., Ltd. Free for [noncommercial use](LICENSE). Commercial use requires a [separate paid written agreement](COMMERCIAL.md) in advance. [Contact the studio](mailto:support@theirumstudio.com).

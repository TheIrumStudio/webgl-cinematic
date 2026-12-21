# WebGL Cinematic

[Work with AI](#work-with-ai) · [Skills and plugins](https://github.com/TheIrumStudio/creative-plugins) · [Gallery and prompts](https://theirumstudio.github.io/creative-plugins/) · [MCP Registry](https://registry.modelcontextprotocol.io/?q=irum-creative-mcp)

[**Download the 8-second film · 1280×720, 30 fps**](https://github.com/TheIrumStudio/webgl-cinematic/raw/refs/heads/main/docs/Meridian.mp4) · [ZIP](https://github.com/TheIrumStudio/webgl-cinematic/archive/refs/heads/main.zip)

Turn a WebGL scene into a silent MP4 with frame-by-frame timing. The demo, **Meridian**, follows a solar eclipse across a rippling sea in three camera shots.

[한국어](README.ko.md) · [Camera and scene guide](skills/webgl-cinematic/references/adapter.md) · [Noncommercial license](LICENSE)

<img src="docs/preview.gif" alt="A golden eclipse reflected in a rippling sea, rendered with WebGL in three camera shots" width="100%">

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

## Work with AI

Choose **one** setup for your assistant. Run commands in a terminal, reopen your agent, then paste a task below. The examples use local tools and need no paid model API in the scripts.

**Local tools**  Node.js 20+, WebGL 2, FFmpeg with libx264 and ffprobe. Custom scenes need a bundled createScene module.

### Install a plugin or skill

**Claude Code**

```sh
claude plugin marketplace add TheIrumStudio/creative-plugins
claude plugin install webgl-cinematic@theirumstudio
```

**Codex CLI**

```sh
codex plugin marketplace add TheIrumStudio/creative-plugins
codex plugin add webgl-cinematic@theirumstudio
```

Register the [studio marketplace](https://github.com/TheIrumStudio/creative-plugins) once per client. For the following clients, run the matching block only.

```sh
# Google Antigravity
agy plugin install https://github.com/TheIrumStudio/webgl-cinematic

# Gemini CLI
gemini extensions install https://github.com/TheIrumStudio/webgl-cinematic --ref=v1.1.0

# GitHub Copilot CLI
copilot plugin marketplace add TheIrumStudio/creative-plugins
copilot plugin install webgl-cinematic@theirumstudio

# Cursor / Agent Skills
npx skills add TheIrumStudio/webgl-cinematic --skill webgl-cinematic -a cursor
```

To choose a different agent or skill, run `npx skills add TheIrumStudio/webgl-cinematic`. Alternatively, copy a complete skill folder from [skills/](skills/) to the project’s `.agents/skills/` or `.claude/skills/` directory. Keep its license and assets.

### Give the agent a task

In Claude Code, use the slash command for the installed plugin. For Codex, use the dollar-prefixed skill name. In Gemini, Antigravity, Copilot or Cursor, ask for the skill by name and paste the task.

**[webgl-cinematic](skills/webgl-cinematic/SKILL.md)** · Claude Code `/webgl-cinematic:webgl-cinematic` · Codex `$webgl-cinematic`

> Render the included Meridian at 1280×720, 30 fps for 8 seconds. Verify 240 frames with ffprobe and deliver the silent MP4 and three stills.

**With your own input**

> Adapt my local Three.js scene to createScene(canvas). Test a one-second clip at 24 fps before rendering the full sequence.

For a chat assistant without local execution, attach the relevant SKILL.md or share its link and ask for a plan, file changes and commands. Ask it to label untested steps. A link alone cannot run your local tools.

[Browse all five skills and the optional read-only MCP guide](https://github.com/TheIrumStudio/creative-plugins). [Free for noncommercial use](LICENSE). [Paid written agreement required before commercial use](COMMERCIAL.md).

## License

© 2026 The Irum Studio Co., Ltd. Free for [noncommercial use](LICENSE). Commercial use requires a [separate paid written agreement](COMMERCIAL.md) in advance. [Contact the studio](mailto:support@theirumstudio.com).

Commercial license inquiries and optional use registration: [theirumstudio.com/license](https://theirumstudio.com/license/en/)

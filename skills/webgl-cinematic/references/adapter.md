# Scene adapter

The capture page creates one fixed-size canvas. Its only module routes are your supplied scene and the bundled `./timeline.mjs`. It never serves your project directory. Bundle other imports and embed data before capture. The page blocks external fetches and remote scripts. Use a trusted, self-contained ESM module.

## Minimal Three.js entry

Save the following as `entry.js` inside a project with Three.js and esbuild installed. Build with `npx --no-install esbuild entry.js --bundle --format=esm --outfile=bundle.mjs`. The example creates geometry in memory. When embedding GLB data, use an appropriate binary loader and parse the bytes before returning the draw callback. Include any required third-party notices with distributed builds.

```js
import * as THREE from 'three'

export async function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas, antialias: true, preserveDrawingBuffer: true
  })
  renderer.setPixelRatio(1)
  renderer.setSize(canvas.width, canvas.height, false)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(48, canvas.width / canvas.height, .1, 100)
  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(.8, .22, 160, 24),
                              new THREE.MeshNormalMaterial())
  scene.add(knot)
  return ({ time, frame, frames, fps, duration }) => {
    const angle = time / duration * Math.PI * 2
    camera.position.set(Math.sin(angle)*4, 1, Math.cos(angle)*4)
    camera.lookAt(0, 0, 0)
    renderer.render(scene, camera)
  }
}
```

## Clock and camera

- Each draw may be asynchronous. Resolve only once the requested frame is on the canvas. Frames run from zero through `frames - 1`. The final sample of an 8 s, 30 fps take is at 239/30 seconds. Use `frame / (frames - 1)` for endpoint-inclusive interpolation when frames > 1.
- For physics, render the initial state at frame zero, then advance by 1/fps per frame. Reset motion blur or other temporal buffers on hard cuts. Set camera aspect, projection matrices, post-processing sizes and any reflection targets explicitly.
- Import `poseAt` from `./timeline.mjs` in the final module. With esbuild, mark that path external or copy the helper next to the entry before bundling. Pass ordered rows of `[cutSecond, fromVector, toVector]`, the timeline end, and time. Begin at zero and place the end after the last cut. Camera angles should be unwrapped. The demo repeats every eight seconds.
- The encoder receives JPEG frames over loopback, then writes a silent H.264 video in yuv420p. HTML overlays, system audio and the cursor are excluded. Transparency is lost. Composite a background first. GPU and codec differences can affect pixels.

## Verify a take

Replace the path with the exact filename printed after export.

```sh
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -of compact out/take-EXAMPLE/film.mp4
```

Expect one H.264 stream and exactly fps × seconds frames. Check detail around bright edges and the seams between cuts. If performance is slow, test a smaller resolution first. A five-minute idle timeout ends the server. Closing the tab early can leave an incomplete take. Stop with Ctrl+C and rerun for a new folder.

# photodolly

One photo goes in, a video with a real camera move comes out. Everything runs in the browser: no server, account, key or build step. A phone photo becomes a four-second MP4 or looping GIF for Reels, Shorts or a product page.

How it works: a depth model (Depth Anything V2 Small, 27 MB) says how far each point is. The photo becomes a relief. The part hidden behind the subject is painted by a small inpainting model (MI-GAN, 28 MB). WebGL2 moves the camera, WebCodecs writes the MP4.

## Files

- `index.html`, `page.css`, `page.js`: the page
- `words.js`: page texts, English is the fallback
- `models.js`: downloads, caches and runs the two models
- `relief.js`: pure functions on arrays, no DOM, tested with node
- `scene.js`: WebGL2 drawing
- `moves.js`: camera moves, pure functions of time
- `export.js`: MP4
- `gif.js`: four-second GIF, 480 pixels on the long side, same palette for the whole loop.
- `vendor/mp4-muxer.mjs`: 5.2.2, do not edit
- `test/*.test.js`: `node --test`

## Contract

### models.js
- `ready(progress)` loads both models. `progress(done, total)` in bytes, over both files. Files come from the Hugging Face addresses in `MODELS` and are kept in the Cache API under `photodolly-1`, so the second visit downloads nothing. A failed download rejects with `Error("download")` and can be retried.
- `depth(canvas)` resolves to `{ values: Float32Array, width, height }`, near is 1, far is 0. Input is resized so that the short side is 518 and both sides are multiples of 14, mean 0.485 0.456 0.406, deviation 0.229 0.224 0.225. A flat result (highest equals lowest) gives all zeros, never NaN.
- `paint(canvas, mask)` resolves to a new canvas with the masked part painted. `mask` is `{ values: Uint8Array, width, height }`, 1 means paint. The model input is `image` uint8 [1,3,h,w] and `mask` uint8 [1,1,h,w] where 255 is known and 0 is to paint. An empty mask returns the same picture without running the model.
- Depth runs on WebGPU when `navigator.gpu` gives an adapter and falls back to wasm when that fails for any reason. Inpainting runs on wasm.
- onnxruntime-web comes from `https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/`, imported on first use, not at page load.

### relief.js
- `sharpen(depth)`: snaps soft depth borders to the near or the far side, returns new depth.
- `lowest(values, width, height, radius)`: smallest value in a square window, O(n) for any radius.
- `split(depth)`: returns `{ hole, back }`. `hole` is the mask of points that stand in front of something far (the background is unknown there), grown by about 1 percent of the width. `back` is the depth of the background with the hole filled smoothly from its far border.
- All of them take and return `{ values, width, height }` and never change the input. They work for a 1 pixel wide or high picture and for a flat picture (nothing to paint).

### moves.js
- `MOVES`: ordered object of id to `{ seconds, at(t) }`, t from 0 to 1. `at` returns `{ x, y, z, fov }`. Ids: `push`, `pull`, `orbit`, `rise`, `vertigo`, `crash`.
- `at` is continuous (no jump bigger than 0.12 in any value between t and t+0.01), finite for every t, and the same for the same t.
- `strength` from 0.4 to 1.6 is passed as `at(t, strength)` and scales the move. The picture always fills the frame: no black border at any t, strength and move, for frames 9:16, 1:1, 4:5 and 16:9. `scene.js` may zoom in a little to keep this.

### scene.js
- `scene(canvas, { photo, depth, backPhoto, backDepth })` returns `{ draw(camera), free() }`. Drawing is a pure function of the camera. `free` releases the textures and buffers.

### export.js
- `encode({ canvas, draw, seconds, fps, progress, signal })` resolves to an MP4 Blob. `draw(t)` gets t from 0 to 1, the same t as `at`. H.264 first, VP9 when there is no H.264 encoder. Rejects with `Error("encoder")` when there is none, `Error("stopped")` when `signal` is aborted.

### gif.js
- `encodeGif({ canvas, draw, progress, signal })` resolves to an image/gif Blob. The caller sets the long side to 480 pixels. It samples 26 positions and reuses the 24 inner frames in reverse. Each frame lasts 80 ms. Progress counts the 26 positions. Aborting rejects with `Error("stopped")`.

## Page

- One screen. Big line "Turn one photo into a camera move". A drop area that is also a file button, paste from the clipboard works too, and three sample photos below it.
- After a photo: the moving preview loops at once in the chosen shape, then the row of moves, a strength slider, the shapes 9:16, 1:1, 4:5, 16:9, and Download MP4 or Download GIF. Changing any of them is instant: the models run once per photo.
- First run shows one honest progress line: "Getting the models, 12 of 55 MB. Only the first time." Then "Reading depth", "Painting what is behind".
- The photo never leaves the device, and the page says so in one short sentence near the drop area.
- Photos are turned the right way (EXIF), at most 1600 on the long side for the work. PNG with transparency gets a white ground. A file that is not a picture says so in plain words and changes nothing.
- `prefers-reduced-motion`: the preview waits for a click.
- Keyboard works everywhere, buttons have visible focus, the status line is `role="status"`.

## Rules

- Plain ES modules, modern JavaScript, double quotes, two spaces, semicolons. Short names that say what they hold. Comment only what the code can't say.
- No dependencies besides `vendor/` and onnxruntime-web.
- Interface English is plain and short. No exclamation marks, no em dashes, no words like magic, stunning, AI-powered.

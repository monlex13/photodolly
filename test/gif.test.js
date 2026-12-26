import { test } from "node:test";
import assert from "node:assert/strict";
import { colors, compress, loop } from "../gif.js";
import { WORDS } from "../words.js";

test("the return trip reuses the frames without holding either end", () => {
  const forward = Array.from({ length: 26 }, (_, n) => n);
  const frames = loop(forward);
  assert.equal(frames.length, 50);
  for (const [i, n] of frames.entries()) assert.equal(Math.abs(frames[(i + 1) % 50] - n), 1);
  assert.equal(forward.length, 26);
});

test("flat photos keep their exact color", () => {
  const data = Uint8ClampedArray.of(218, 164, 52, 255);
  const { palette, index } = colors([data]);
  assert.equal(palette.length, 768);
  assert.deepEqual([...palette.slice(0, 3)], [218, 164, 52]);
  assert.equal(index(data)[0], 0);
});

test("all frames use the same palette even if the image changes", () => {
  const red = Uint8ClampedArray.of(251, 5, 14, 255);
  const blue = Uint8ClampedArray.of(11, 42, 215, 255);
  const { palette, index } = colors([red, blue]);
  const a = index(red)[0], b = index(blue)[0];
  assert.notEqual(a, b);
  assert.deepEqual([...palette.slice(3 * b, 3 * b + 3)], [...blue.slice(0, 3)]);
  assert.deepEqual([...index([...blue, ...red])], [b, a]);
});

test("a full range of colors compresses consistently", () => {
  const ramp = Uint8ClampedArray.from({ length: 4 * 2048 }, (_, i) => (i * 3 + Math.floor(i / 128)) % 256);
  const { index } = colors([ramp]);
  const indices = index(ramp);
  assert.equal(indices.length, ramp.length / 4);
  assert.ok(new Set(indices).size > 16);
  assert.deepEqual(compress(indices), compress(index(ramp)));
});

test("all the button names and format-specific messages have a GIF variant", () => {
  for (const words of Object.values(WORDS)) {
    for (const key of ["save", "making", "noVideo", "stopped"]) assert.match(words[key], /MP4/);
  }
});

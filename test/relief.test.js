import test from "node:test";
import assert from "node:assert/strict";
import { lowest, sharpen, split } from "../relief.js";

function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function slow(values, width, height, radius) {
  const result = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let low = Infinity;
      for (let j = Math.max(0, y - radius); j <= Math.min(height - 1, y + radius); j++) {
        for (let i = Math.max(0, x - radius); i <= Math.min(width - 1, x + radius); i++) {
          low = Math.min(low, values[j * width + i]);
        }
      }
      result[y * width + x] = low;
    }
  }
  return result;
}

function picture(width, height, at) {
  const values = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) values[y * width + x] = at(x, y);
  }
  return { values, width, height };
}

const near = (a, b) => Math.abs(a - b) < 1e-5;

test("lowest matches the direct version", () => {
  const next = random(7);
  for (const [width, height] of [[1, 1], [1, 9], [9, 1], [13, 7], [31, 17]]) {
    const { values } = picture(width, height, () => next());
    const before = values.slice();
    for (const radius of [0, 1, 3, 7, 50]) {
      assert.deepEqual(lowest(values, width, height, radius), slow(values, width, height, radius));
    }
    assert.deepEqual(values, before);
  }
});

test("sharpen snaps a soft step to its two sides", () => {
  const ramp = { 18: 0.7, 19: 0.5, 20: 0.3 };
  const depth = picture(40, 12, (x) => ramp[x] ?? (x < 18 ? 0.9 : 0.1));
  const before = depth.values.slice();
  const result = sharpen(depth);
  assert.equal(result.width, 40);
  assert.equal(result.height, 12);
  for (const value of result.values) assert.ok(near(value, 0.9) || near(value, 0.1), `${value}`);
  assert.ok(near(result.values[5], 0.9));
  assert.ok(near(result.values[35], 0.1));
  assert.deepEqual(depth.values, before);
});

test("split finds the hole and fills it from the far side", () => {
  const depth = picture(40, 12, (x) => (x < 20 ? 0.9 : 0.1));
  const before = depth.values.slice();
  const { hole, back } = split(depth);
  for (let y = 0; y < 12; y++) {
    const row = y * 40;
    assert.equal(hole.values[row + 18], 1);
    assert.equal(hole.values[row + 5], 0);
    assert.equal(hole.values[row + 30], 0);
    assert.ok(near(back.values[row + 18], 0.1));
    assert.ok(near(back.values[row + 5], 0.9));
    assert.ok(near(back.values[row + 30], 0.1));
  }
  for (let i = 0; i < back.values.length; i++) assert.ok(back.values[i] <= depth.values[i]);
  assert.deepEqual(depth.values, before);
});

test("flat pictures have nothing to paint", () => {
  for (const [width, height] of [[1, 1], [1, 20], [20, 1], [33, 21]]) {
    const depth = picture(width, height, () => 0.5);
    const before = depth.values.slice();
    assert.deepEqual(sharpen(depth).values, before);
    const { hole, back } = split(depth);
    assert.ok(hole.values.every((value) => value === 0));
    assert.deepEqual(back.values, before);
    assert.deepEqual(depth.values, before);
  }
});

test("one pixel wide and high pictures with a step stay finite", () => {
  for (const [width, height] of [[1, 30], [30, 1], [2, 2]]) {
    const depth = picture(width, height, (x, y) => (x + y < (width + height) / 2 - 1 ? 1 : 0));
    const before = depth.values.slice();
    const sharp = sharpen(depth);
    const { hole, back } = split(sharp);
    assert.equal(hole.values.length, width * height);
    assert.ok(back.values.every(Number.isFinite));
    assert.deepEqual(depth.values, before);
  }
});

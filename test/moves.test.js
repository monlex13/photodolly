import test from "node:test";
import assert from "node:assert/strict";
import { MOVES, NEAR, FAR, FOCUS, HALF, PATH, frameUp } from "../moves.js";

const KEYS = ["x", "y", "z", "fov"];
const STRENGTHS = [0.4, 0.7, 1, 1.3, 1.6];
const FRAMES = [9 / 16, 1, 4 / 5, 16 / 9];
const PHOTOS = [9 / 16, 3 / 4, 1, 4 / 3, 16 / 9];

test("the moves are there, in order", () => {
  assert.deepEqual(Object.keys(MOVES), ["push", "pull", "orbit", "rise", "vertigo", "crash"]);
  for (const move of Object.values(MOVES)) assert.equal(move.seconds, 4);
});

test("cameras are finite and repeatable", () => {
  for (const move of Object.values(MOVES)) {
    for (const strength of STRENGTHS) {
      for (let i = -100; i <= 200; i++) {
        const camera = move.at(i / 100, strength);
        assert.deepEqual(Object.keys(camera), KEYS);
        for (const key of KEYS) assert.ok(Number.isFinite(camera[key]));
        assert.deepEqual(move.at(i / 100, strength), camera);
      }
    }
  }
});

test("no jumps", () => {
  for (const [id, move] of Object.entries(MOVES)) {
    for (const strength of STRENGTHS) {
      for (let i = 0; i <= 9900; i++) {
        const a = move.at(i / 10000, strength), b = move.at(i / 10000 + 0.01, strength);
        for (const key of KEYS) assert.ok(Math.abs(b[key] - a[key]) <= 0.12, `${id} ${key} at ${i / 10000}`);
      }
    }
  }
});

test("strength scales every move", () => {
  for (const [id, move] of Object.entries(MOVES)) {
    const size = (strength) => {
      let most = 0;
      for (let i = 0; i <= 100; i++) {
        const { x, y, z } = move.at(i / 100, strength);
        most = Math.max(most, Math.abs(x) + Math.abs(y) + Math.abs(z));
      }
      return most;
    };
    assert.ok(size(0.4) < size(1) && size(1) < size(1.6), id);
  }
});

test("pull is push backwards", () => {
  for (let i = 0; i <= 100; i++) {
    const a = MOVES.pull.at(i / 100, 1.3), b = MOVES.push.at(1 - i / 100, 1.3);
    for (const key of KEYS) assert.ok(Math.abs(a[key] - b[key]) < 1e-12);
  }
});

test("vertigo keeps the subject at its size", () => {
  for (const strength of STRENGTHS) {
    const start = MOVES.vertigo.at(0, strength);
    for (let i = 0; i <= 100; i++) {
      const { z, fov } = MOVES.vertigo.at(i / 100, strength);
      assert.ok(Math.abs(fov * (FOCUS - z) - start.fov * (FOCUS - start.z)) < 1e-12);
    }
  }
});

test("a camera carries its move", () => {
  const camera = MOVES.orbit.at(0.3, 1.2);
  const again = camera[PATH](0.3);
  for (const key of KEYS) assert.equal(again[key], camera[key]);
});

// Projects the border of the picture and checks that it stays outside the frame.
function assertFull(move, strength, photo, frame, name) {
  const path = move.at(0, strength)[PATH];
  const { zoom, sway } = frameUp(Array.from({ length: 241 }, (_, i) => path(i / 240)), photo, frame);
  const cover = frame < photo ? 1 : photo / frame;
  for (let i = 0; i <= 500; i++) {
    const { x, y, z, fov } = path(i / 500);
    for (const depth of [NEAR, 1.7, FOCUS, 3.5, FAR]) {
      const distance = depth - z;
      const scale = zoom / (HALF * fov * cover * distance);
      for (const side of [-1, 1]) {
        const across = (side * photo * depth * HALF - x * sway * (1 - distance / FOCUS)) * (scale / frame);
        const up = (side * depth * HALF - y * sway * (1 - distance / FOCUS)) * scale;
        assert.ok(across * side >= 1, `${name}: side border at t ${i / 500}`);
        assert.ok(up * side >= 1, `${name}: top or bottom border at t ${i / 500}`);
      }
    }
  }
  return { zoom, sway };
}

test("the picture always fills the frame", () => {
  for (const [id, move] of Object.entries(MOVES)) {
    for (const strength of STRENGTHS) {
      for (const frame of FRAMES) {
        for (const photo of PHOTOS) {
          const { zoom, sway } = assertFull(move, strength, photo, frame, `${id} ${strength} ${photo} in ${frame}`);
          assert.ok(zoom < 1.5, `${id}: zoom ${zoom}`);
          assert.equal(sway, 1);
        }
      }
    }
  }
});

test("very narrow and very wide photos fill the frame too", () => {
  for (const [id, move] of Object.entries(MOVES)) {
    for (const frame of FRAMES) {
      for (const photo of [0.05, 0.2, 5, 20]) assertFull(move, 1.6, photo, frame, `${id} ${photo} in ${frame}`);
    }
  }
});

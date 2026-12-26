// The picture stands between NEAR and FAR. At fov 1 it just fills the height of its own shape.
export const NEAR = 1.35, FAR = 6, FOCUS = 2.2;
export const HALF = Math.tan((20 * Math.PI) / 180);

// Every camera carries its whole move under this key, as a function of t.
export const PATH = Symbol("path");

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const lerp = (a, b, t) => a + (b - a) * t;

function move(shape) {
  const paths = new Map();
  return {
    seconds: 4,
    at(t, strength = 1) {
      let path = paths.get(strength);
      if (!path) {
        path = (u) => shape(u > 0 ? Math.min(u, 1) : 0, strength);
        paths.set(strength, path);
      }
      const camera = path(t);
      camera[PATH] = path;
      return camera;
    },
  };
}

const push = (t, s) => ({ x: 0, y: 0, z: lerp(0, 0.34, ease(t)) * s, fov: 0.97 });

export const MOVES = {
  push: move(push),
  pull: move((t, s) => push(1 - t, s)),
  orbit: move((t, s) => ({
    x: lerp(-0.09, 0.09, ease(t)) * s,
    y: lerp(0.02, -0.02, ease(t)) * s,
    z: 0.1 * s,
    fov: 0.93,
  })),
  rise: move((t, s) => ({
    x: 0,
    y: lerp(-0.085, 0.07, ease(t)) * s,
    z: lerp(0.08, 0.2, ease(t)) * s,
    fov: 0.93,
  })),
  // The lens widens as the camera comes closer, so what stands at FOCUS keeps its size.
  vertigo: move((t, s) => {
    const z = lerp(0, 0.42, ease(t)) * s;
    return { x: 0, y: 0, z, fov: (0.97 * FOCUS) / (FOCUS - z) };
  }),
  // Still for half the time, then a fast rush in.
  crash: move((t, s) => ({ x: 0, y: 0, z: 0.55 * (Math.max(0, t - 0.5) * 2) ** 0.55 * s, fov: 0.97 })),
};

// What it takes to keep the frame full for all these cameras. aspect is of the photo,
// frame is of the video, both width over height. zoom magnifies the picture, sway scales
// x and y down, which only very narrow photos need.
// Each edge is worst at the near or the far plane, so only those two are checked.
export function frameUp(cameras, aspect, frame) {
  const cover = frame < aspect ? 1 : aspect / frame;
  const planes = [NEAR, FAR];
  let sway = 1, zoom = 1;
  for (const { x, y, z } of cameras) {
    for (const depth of planes) {
      const slack = Math.abs(1 - (depth - z) / FOCUS);
      sway = Math.min(sway, (aspect * depth * HALF) / (2 * Math.abs(x) * slack), (depth * HALF) / (2 * Math.abs(y) * slack));
    }
  }
  for (const { x, y, z, fov } of cameras) {
    for (const depth of planes) {
      const distance = depth - z, slack = Math.abs(1 - distance / FOCUS);
      const scale = 1 / (HALF * fov * cover * distance);
      const across = (aspect * depth * HALF - Math.abs(x) * sway * slack) * (scale / frame);
      const up = (depth * HALF - Math.abs(y) * sway * slack) * scale;
      zoom = Math.max(zoom, 1 / across, 1 / up);
    }
  }
  // a hair more, for the moments between the samples
  return { zoom: zoom * 1.002, sway };
}

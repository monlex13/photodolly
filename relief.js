const SNAP_RADIUS = 3, SNAP_PASSES = 2, SNAP_SPAN = 0.16, SNAP_SIDE = 0.42;
const STEP = 0.14; // how much nearer than its surroundings a point must be to hide something
const REACH = 0.11, GROW = 0.01; // parts of the width

// Sliding minimum over one row or column. queue holds positions with rising values.
function line(source, target, from, step, count, radius, queue) {
  let head = 0, end = 0, next = 0;
  for (let i = 0; i < count; i++) {
    const last = Math.min(count - 1, i + radius);
    while (next <= last) {
      const value = source[from + next * step];
      while (end > head && source[from + queue[end - 1] * step] >= value) end--;
      queue[end++] = next++;
    }
    if (queue[head] < i - radius) head++;
    target[from + i * step] = source[from + queue[head] * step];
  }
}

export function lowest(values, width, height, radius) {
  const rows = new Float32Array(width * height), result = new Float32Array(width * height);
  const queue = new Int32Array(Math.max(width, height));
  for (let y = 0; y < height; y++) line(values, rows, y * width, 1, width, radius, queue);
  for (let x = 0; x < width; x++) line(rows, result, x, width, height, radius, queue);
  return result;
}

export function sharpen({ values, width, height }) {
  let current = Float32Array.from(values);
  for (let pass = 0; pass < SNAP_PASSES; pass++) {
    const low = lowest(current, width, height, SNAP_RADIUS);
    const negated = current.map((value) => -value);
    const high = lowest(negated, width, height, SNAP_RADIUS);
    const next = new Float32Array(current.length);
    for (let i = 0; i < next.length; i++) {
      const span = -high[i] - low[i];
      if (span > SNAP_SPAN) next[i] = current[i] - low[i] > span * SNAP_SIDE ? -high[i] : low[i];
      else next[i] = current[i];
    }
    current = next;
  }
  return { values: current, width, height };
}

// Fills the points of weight 0 from the points of weight 1 through a pyramid of halves.
function fill(values, weights, width, height) {
  let sum = new Float32Array(values.length), weight = Float32Array.from(weights);
  for (let i = 0; i < sum.length; i++) sum[i] = values[i] * weight[i];
  const levels = [{ sum, weight, width, height }];
  let w = width, h = height;
  while (w > 1 || h > 1) {
    const nw = (w + 1) >> 1, nh = (h + 1) >> 1;
    const nextSum = new Float32Array(nw * nh), nextWeight = new Float32Array(nw * nh);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const to = (y >> 1) * nw + (x >> 1), from = y * w + x;
        nextSum[to] += sum[from];
        nextWeight[to] += weight[from];
      }
    }
    for (let i = 0; i < nextSum.length; i++) {
      if (nextWeight[i] > 1) {
        nextSum[i] /= nextWeight[i];
        nextWeight[i] = 1;
      }
    }
    sum = nextSum;
    weight = nextWeight;
    w = nw;
    h = nh;
    levels.push({ sum, weight, width: w, height: h });
  }
  for (let l = levels.length - 2; l >= 0; l--) {
    const fine = levels[l], coarse = levels[l + 1];
    for (let y = 0; y < fine.height; y++) {
      const fy = Math.max(0, Math.min(coarse.height - 1, (y + 0.5) / 2 - 0.5));
      const y0 = fy | 0, y1 = Math.min(coarse.height - 1, y0 + 1), v = fy - y0;
      for (let x = 0; x < fine.width; x++) {
        const i = y * fine.width + x;
        if (fine.weight[i] >= 1) continue;
        const fx = Math.max(0, Math.min(coarse.width - 1, (x + 0.5) / 2 - 0.5));
        const x0 = fx | 0, x1 = Math.min(coarse.width - 1, x0 + 1), u = fx - x0;
        const top = coarse.sum[y0 * coarse.width + x0] * (1 - u) + coarse.sum[y0 * coarse.width + x1] * u;
        const bottom = coarse.sum[y1 * coarse.width + x0] * (1 - u) + coarse.sum[y1 * coarse.width + x1] * u;
        fine.sum[i] = top * (1 - v) + bottom * v;
      }
    }
  }
  return levels[0].sum;
}

export function split({ values, width, height }) {
  const size = width * height;
  const reach = Math.max(1, Math.round(width * REACH)), grow = Math.max(1, Math.round(width * GROW));
  const far = lowest(values, width, height, reach);
  const core = new Float32Array(size), peak = new Float32Array(size).fill(Infinity);
  for (let i = 0; i < size; i++) {
    if (values[i] - far[i] >= STEP) {
      core[i] = -1;
      peak[i] = -values[i];
    }
  }
  const grown = lowest(core, width, height, grow);
  // minus the nearest standing value around each point
  const around = lowest(peak, width, height, grow + 2);
  const hole = new Uint8Array(size), border = new Uint8Array(size);
  let found = false;
  for (let i = 0; i < size; i++) {
    if (grown[i] < 0) hole[i] = 1;
    else if (-around[i] - values[i] >= STEP / 2) {
      border[i] = 1;
      found = true;
    }
  }
  // Tiny pictures can be all hole. The farthest point never stands, so there is always a source.
  if (!found) for (let i = 0; i < size; i++) border[i] = core[i] < 0 ? 0 : 1;
  const filled = fill(values, border, width, height);
  const back = Float32Array.from(values);
  for (let i = 0; i < size; i++) {
    if (hole[i]) back[i] = Math.min(filled[i], values[i]);
  }
  return { hole: { values: hole, width, height }, back: { values: back, width, height } };
}

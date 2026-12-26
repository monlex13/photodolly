// Fit a single palette to the whole move. Changing it between frames would
// make the colors of stationary areas flicker. Each bin uses 5 bits per channel.
const bin = (r, g, b) => ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
const channel = (key, shift) => (key >> shift) & 31;
const bins = 32768;

function group(keys, histogram) {
  let score = -1, axis = 0, count = 0;
  for (const key of keys) count += histogram[key];
  for (const shift of [10, 5, 0]) {
    let lo = 31, hi = 0;
    for (const key of keys) {
      const n = channel(key, shift);
      lo = Math.min(lo, n);
      hi = Math.max(hi, n);
    }
    const value = (hi - lo) ** 2 * count;
    if (value > score) { score = value; axis = shift; }
  }
  return { keys, count, score, axis };
}

export function colors(samples) {
  const histogram = new Uint32Array(bins);
  const sums = new Uint32Array(bins * 3);
  for (const data of samples) {
    for (let i = 0; i < data.length; i += 4) {
      const key = bin(data[i], data[i + 1], data[i + 2]);
      histogram[key]++;
      for (let c = 0; c < 3; c++) sums[3 * key + c] += data[i + c];
    }
  }
  const keys = [];
  for (let k = 0; k < bins; k++) if (histogram[k]) keys.push(k);
  const boxes = [group(keys, histogram)];
  while (boxes.length < 256) {
    const box = boxes.reduce((best, b) => b.score > best.score ? b : best);
    if (!box.score) break;
    const { keys, axis, count } = box;
    keys.sort((a, b) => channel(a, axis) - channel(b, axis));
    let cut = 0, weight = 0;
    while (weight < count / 2 && cut < keys.length - 1) weight += histogram[keys[cut++]];
    boxes.splice(boxes.indexOf(box), 1, group(keys.slice(0, cut), histogram), group(keys.slice(cut), histogram));
  }
  const palette = new Uint8Array(768);
  boxes.forEach(({ keys, count }, index) => {
    for (let c = 0; c < 3; c++) {
      let sum = 0;
      for (const key of keys) sum += sums[key * 3 + c];
      palette[3 * index + c] = Math.round(sum / count);
    }
  });

  // Cache the nearest color for each bin as the frames pass through.
  const matches = new Int16Array(bins).fill(-1);
  function lookup(key) {
    if (matches[key] >= 0) return matches[key];
    const r = channel(key, 10) * 8 + 4, g = channel(key, 5) * 8 + 4, b = channel(key, 0) * 8 + 4;
    let best = Infinity, chosen = 0;
    for (let i = 0; i < boxes.length; i++) {
      const d = 2 * (r - palette[i * 3]) ** 2 + 3 * (g - palette[i * 3 + 1]) ** 2 + (b - palette[i * 3 + 2]) ** 2;
      if (d < best) { best = d; chosen = i; }
    }
    matches[key] = chosen;
    return chosen;
  }
  function index(data) {
    const pixels = new Uint8Array(data.length / 4);
    for (let i = 0; i < data.length; i += 4) pixels[i / 4] = lookup(bin(data[i], data[i + 1], data[i + 2]));
    return pixels;
  }
  return { palette, index };
}

// GIF LZW stores the low bits first. The reader adds each dictionary entry
// one code later than the writer, including just before the end marker.
export function compress(pixels) {
  const table = new Map(), bytes = [];
  let size = 9, next = 258, bits = 0, count = 0;
  function emit(code) {
    bits |= code << count;
    count += size;
    while (count >= 8) {
      bytes.push(bits & 255);
      bits >>>= 8;
      count -= 8;
    }
    if (next === 1 << size && size < 12) size++;
  }
  emit(256);
  let prefix = pixels[0];
  for (let i = 1; i < pixels.length; i++) {
    const key = prefix * 256 + pixels[i];
    const found = table.get(key);
    if (found !== undefined) {
      prefix = found;
      continue;
    }
    emit(prefix);
    if (next < 4096) table.set(key, next++);
    else {
      emit(256);
      table.clear();
      size = 9;
      next = 258;
    }
    prefix = pixels[i];
  }
  emit(prefix);
  emit(257);
  if (count) bytes.push(bits);
  return new Uint8Array(bytes);
}

const pair = (n) => [n & 255, n >> 8];

// Reuse each compressed frame on the way back. The two endpoints occur
// only once, so the loop has no jump and no extra pause at either turn.
export function loop(frames) {
  return [...frames, ...frames.slice(1, -1).reverse()];
}

function frame(width, height, pixels) {
  const data = compress(pixels);
  const blocks = [new Uint8Array([
    33, 249, 4, 4, 8, 0, 0, 0,
    44, 0, 0, 0, 0, ...pair(width), ...pair(height), 0, 8,
  ])];
  for (let pos = 0; pos < data.length; pos += 255) {
    const block = data.subarray(pos, pos + 255);
    blocks.push(new Uint8Array([block.length]), block);
  }
  blocks.push(new Uint8Array([0]));
  return new Blob(blocks);
}

export async function encodeGif({ canvas, draw, progress, signal }) {
  const { width, height } = canvas;
  const copy = document.createElement("canvas");
  copy.width = width;
  copy.height = height;
  const ctx = copy.getContext("2d", { alpha: false, willReadFrequently: true });
  const check = () => { if (signal?.aborted) throw new Error("stopped"); };
  const last = 25;
  function read(i) {
    check();
    draw(i / last);
    ctx.drawImage(canvas, 0, 0);
    return ctx.getImageData(0, 0, width, height).data;
  }
  const samples = new Map();
  for (const i of [0, 12, last]) {
    samples.set(i, read(i));
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  check();
  const { palette, index } = colors(samples.values());
  const frames = [];
  for (let i = 0; i <= last; i++) {
    check();
    const data = samples.get(i) ?? read(i);
    frames.push(frame(width, height, index(data)));
    progress(i + 1, last + 1);
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  check();
  return new Blob([
    "GIF89a", new Uint8Array([...pair(width), ...pair(height), 247, 0, 0]), palette,
    new Uint8Array([33, 255, 11]), "NETSCAPE2.0", new Uint8Array([3, 1, 0, 0, 0]),
    ...loop(frames), new Uint8Array([59]),
  ], { type: "image/gif" });
}

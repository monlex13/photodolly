const ORT = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/";
const CACHE = "photodolly-1";

// bytes is only a guess for the progress line until the server tells the real size.
const DEPTH = "https://huggingface.co/onnx-community/depth-anything-v2-small/resolve/main/onnx/";
export const MODELS = {
  // The small one needs 16 bit floats on the graphics card, the other runs anywhere.
  gpu: { url: `${DEPTH}model_q4f16.onnx`, bytes: 19e6 },
  cpu: { url: `${DEPTH}model_quantized.onnx`, bytes: 27e6 },
  paint: { url: "https://huggingface.co/andraniksargsyan/migan/resolve/main/migan_pipeline_v2.onnx", bytes: 28e6 },
};

const MEAN = [0.485, 0.456, 0.406], DEVIATION = [0.229, 0.224, 0.225];

let ort, loading, choice, attempt = 0, tail = Promise.resolve();
const listeners = new Set();

// Lets the page draw between heavy steps. The timer covers hidden tabs, where frames stop.
const frame = () => new Promise((resolve) => {
  const timer = setTimeout(resolve, 100);
  globalThis.requestAnimationFrame?.(() => setTimeout(() => {
    clearTimeout(timer);
    resolve();
  }));
});

// A session can't run twice at once.
function inTurn(job) {
  const result = tail.then(job);
  tail = result.catch(() => {});
  return result;
}

const openCache = async () => {
  try {
    return await globalThis.caches?.open(CACHE);
  } catch {
    return undefined;
  }
};

async function download({ url, bytes }, report) {
  const cache = await openCache();
  const hit = await cache?.match(url).catch(() => undefined);
  if (hit) {
    const data = new Uint8Array(await hit.arrayBuffer());
    report(data.length, data.length);
    return data;
  }
  const response = await fetch(url);
  if (!response.ok) throw new Error("download");
  const length = Number(response.headers.get("content-length")) || 0;
  const reader = response.body.getReader(), parts = [];
  let done = 0;
  for (;;) {
    const part = await reader.read();
    if (part.done) break;
    parts.push(part.value);
    done += part.value.length;
    report(done, Math.max(done, length || bytes));
  }
  if (done < length) throw new Error("download");
  const data = new Uint8Array(done);
  let at = 0;
  for (const part of parts) {
    data.set(part, at);
    at += part.length;
  }
  report(done, done);
  await cache?.put(url, new Response(data)).catch(() => {});
  return data;
}

async function runtime() {
  if (ort) return;
  // A failed import is remembered by the browser, so a retry needs a new address.
  const retry = attempt ? `?retry=${attempt}` : "";
  const module = await import(`${ORT}ort.webgpu.bundle.min.mjs${retry}`);
  module.env.wasm.wasmPaths = ORT;
  ort = module;
}

// The two files this device needs: a depth model and the painter.
export function needed() {
  choice ??= (async () => {
    const adapter = await navigator.gpu?.requestAdapter().catch(() => null);
    return [adapter?.features.has("shader-f16") ? MODELS.gpu : MODELS.cpu, MODELS.paint];
  })();
  return choice;
}

const create = (bytes, provider) => ort.InferenceSession.create(bytes, { executionProviders: [provider] });

const depthOnCpu = async () => ({ gpu: false, session: await create(await download(MODELS.cpu, () => {}), "wasm") });

async function createDepth(file, bytes) {
  if (file === MODELS.gpu) {
    try {
      return { gpu: true, session: await create(bytes, "webgpu") };
    } catch {
      return depthOnCpu();
    }
  }
  return { gpu: false, session: await create(bytes, "wasm") };
}

async function load() {
  const wanted = await needed();
  const state = wanted.map(({ bytes }) => ({ done: 0, total: bytes }));
  const files = wanted.map((file, i) => download(file, (done, total) => {
    state[i] = { done, total };
    const sum = (key) => state.reduce((all, each) => all + each[key], 0);
    for (const listener of listeners) listener(sum("done"), sum("total"));
  }));
  // Wait for all of them, so that a retry never runs beside a download that is still going.
  const results = await Promise.allSettled([...files, runtime()]);
  if (results.some((each) => each.status === "rejected")) throw new Error("download");
  const [depthBytes, paintBytes] = results.map((each) => each.value);
  try {
    await frame();
    const depthModel = await createDepth(wanted[0], depthBytes);
    await frame();
    return { depth: depthModel, paint: await create(paintBytes, "wasm") };
  } catch {
    // A broken file must not stay in the cache.
    const cache = await openCache();
    for (const { url } of wanted) await cache?.delete(url).catch(() => {});
    throw new Error("download");
  }
}

export async function ready(progress) {
  if (progress) listeners.add(progress);
  loading ??= load().catch((error) => {
    loading = undefined;
    attempt++;
    throw error;
  });
  try {
    return await loading;
  } finally {
    listeners.delete(progress);
  }
}

async function runDepth(session, input) {
  const output = await session.run({ [session.inputNames[0]]: input });
  const tensor = output[session.outputNames[0]];
  const data = await tensor.getData();
  let low = Infinity, high = -Infinity;
  for (let i = 0; i < data.length; i++) {
    if (!Number.isFinite(data[i])) throw new Error("depth");
    if (data[i] < low) low = data[i];
    if (data[i] > high) high = data[i];
  }
  const [height, width] = tensor.dims.slice(-2);
  const values = new Float32Array(width * height);
  if (high > low) for (let i = 0; i < values.length; i++) values[i] = (data[i] - low) / (high - low);
  return { values, width, height };
}

export async function depth(canvas) {
  const models = await ready();
  return inTurn(async () => {
    const k = 518 / Math.min(canvas.width, canvas.height);
    const width = Math.max(14, Math.round((canvas.width * k) / 14) * 14);
    const height = Math.max(14, Math.round((canvas.height * k) / 14) * 14);
    const context = new OffscreenCanvas(width, height).getContext("2d", { willReadFrequently: true });
    context.imageSmoothingQuality = "high";
    context.drawImage(canvas, 0, 0, width, height);
    const pixels = context.getImageData(0, 0, width, height).data;
    const size = width * height, data = new Float32Array(3 * size);
    for (let c = 0; c < 3; c++) {
      for (let i = 0; i < size; i++) data[c * size + i] = (pixels[i * 4 + c] / 255 - MEAN[c]) / DEVIATION[c];
    }
    const input = new ort.Tensor("float32", data, [1, 3, height, width]);
    await frame();
    const model = models.depth;
    try {
      return await runDepth(model.session, input);
    } catch (error) {
      if (!model.gpu) throw error;
      models.depth = await depthOnCpu();
      await frame();
      return runDepth(models.depth.session, input);
    }
  });
}

export async function paint(canvas, mask) {
  const { width, height } = canvas;
  const result = new OffscreenCanvas(width, height);
  const context = result.getContext("2d", { willReadFrequently: true });
  context.drawImage(canvas, 0, 0);
  if (!mask.values.some((value) => value)) return result;
  const models = await ready();
  return inTurn(async () => {
    const small = new OffscreenCanvas(mask.width, mask.height);
    const smallContext = small.getContext("2d");
    const alpha = smallContext.createImageData(mask.width, mask.height);
    for (let i = 0; i < mask.values.length; i++) alpha.data[i * 4 + 3] = mask.values[i] ? 255 : 0;
    smallContext.putImageData(alpha, 0, 0);
    const large = new OffscreenCanvas(width, height).getContext("2d", { willReadFrequently: true });
    large.drawImage(small, 0, 0, width, height);
    const covered = large.getImageData(0, 0, width, height).data;

    const picture = context.getImageData(0, 0, width, height);
    const size = width * height, image = new Uint8Array(3 * size), known = new Uint8Array(size);
    for (let c = 0; c < 3; c++) {
      for (let i = 0; i < size; i++) image[c * size + i] = picture.data[i * 4 + c];
    }
    for (let i = 0; i < size; i++) known[i] = covered[i * 4 + 3] > 40 ? 0 : 255;
    await frame();

    const session = models.paint;
    const output = await session.run({
      [session.inputNames[0]]: new ort.Tensor("uint8", image, [1, 3, height, width]),
      [session.inputNames[1]]: new ort.Tensor("uint8", known, [1, 1, height, width]),
    });
    const painted = await output[session.outputNames[0]].getData();
    await frame();
    for (let c = 0; c < 3; c++) {
      for (let i = 0; i < size; i++) picture.data[i * 4 + c] = painted[c * size + i];
    }
    context.putImageData(picture, 0, 0);
    return result;
  });
}

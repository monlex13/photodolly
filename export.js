import { Muxer, ArrayBufferTarget } from "./vendor/mp4-muxer.mjs";

// H.264 plays everywhere. VP9 is for browsers that can't encode it.
const CODECS = [["avc", "avc1.640033"], ["avc", "avc1.4d0033"], ["avc", "avc1.42e033"], ["vp9", "vp09.00.51.08"]];
const BITRATE = 12e6;

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function pick(width, height, fps) {
  if (!("VideoEncoder" in globalThis)) return null;
  for (const [kind, codec] of CODECS) {
    const config = { codec, width, height, framerate: fps, bitrate: BITRATE, ...(kind === "avc" && { avc: { format: "avc" } }) };
    if ((await VideoEncoder.isConfigSupported(config).catch(() => ({}))).supported) return { kind, config };
  }
  return null;
}

// draw(t) paints the frame at t, from 0 to 1, onto the canvas.
export async function encode({ canvas, draw, seconds, fps = 30, progress, signal }) {
  const check = () => {
    if (signal?.aborted) throw new Error("stopped");
  };
  check();
  // H.264 takes even sizes only.
  const width = canvas.width - (canvas.width % 2), height = canvas.height - (canvas.height % 2);
  const chosen = await pick(width, height, fps);
  check();
  if (!chosen) throw new Error("encoder");
  const muxer = new Muxer({
    target: new ArrayBufferTarget(),
    video: { codec: chosen.kind, width, height, frameRate: fps },
    fastStart: "in-memory",
  });
  let failure, encoder;
  const healthy = () => {
    check();
    if (failure) throw failure;
  };

  try {
    encoder = new VideoEncoder({
      output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
      error: (error) => { failure = error; },
    });
    encoder.configure(chosen.config);
    const frames = Math.max(1, Math.round(seconds * fps));
    for (let i = 0; i < frames; i++) {
      healthy();
      draw(frames > 1 ? i / (frames - 1) : 0);
      const frame = new VideoFrame(canvas, { timestamp: Math.round((i * 1e6) / fps), duration: Math.round(1e6 / fps) });
      try {
        encoder.encode(frame, { keyFrame: i % (fps * 2) === 0 });
      } finally {
        frame.close();
      }
      while (encoder.encodeQueueSize > 6) {
        await pause(2);
        healthy();
      }
      if (i % 5 === 0) {
        progress?.(i / frames);
        await pause(0);
      }
    }
    await encoder.flush();
    healthy();
    muxer.finalize();
    progress?.(1);
    return new Blob([muxer.target.buffer], { type: "video/mp4" });
  } catch (error) {
    if (signal?.aborted) throw new Error("stopped");
    throw new Error("encoder", { cause: failure || error });
  } finally {
    if (encoder && encoder.state !== "closed") encoder.close();
  }
}

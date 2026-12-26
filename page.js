import { needed, ready, depth, paint } from "./models.js";
import { sharpen, split } from "./relief.js";
import { scene } from "./scene.js";
import { MOVES } from "./moves.js";
import { encode } from "./export.js";
import { encodeGif } from "./gif.js";
import { NAMES, WORDS, choose } from "./words.js";

const SHAPES = { "9:16": [1080, 1920], "1:1": [1080, 1080], "4:5": [1080, 1350], "16:9": [1920, 1080] };
const LONG = 1600, PREVIEW = 1280, FPS = 30;
// How the camera travels. The upright stroke or the dot is the subject.
const PATHS = {
  push: "M57 6V26M8 16H47M40 10l7 6-7 6",
  pull: "M57 6V26M47 16H8M15 10l-7 6 7 6",
  orbit: "M8 10Q32 40 56 10M49 12l7-2 .5 7.5M35 8a3 3 0 1 1-6 0a3 3 0 1 1 6 0",
  rise: "M54 6V28M10 28C24 28 30 22 30 5M24 11l6-6 6 6",
  vertigo: "M58 9V23M58 9L24 3M58 23L24 29M45 16H8M15 11l-7 5 7 5",
  crash: "M58 6V26M6 16H50M40 7l10 9-10 9M10 9H28M18 23H34",
};

const $ = (id) => document.getElementById(id);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

let word, message = null, warning = null;
let picks = 0, shown = 0, job = 0;
let photo = null, name = "photo", parts = null, live = null;
let moveId = Object.keys(MOVES)[0], shape = "9:16", shapeChosen = false, strength = 1;
let playing = false, dirty = false, at = 0, began = 0;
let saving = null, format = "mp4", percent = 0, loaded = false;

const fillIn = ([key, values = {}]) => {
  const text = ["making", "noVideo", "stopped"].includes(key) ? word[key].replaceAll("MP4", format.toUpperCase()) : word[key];
  return text.replace(/\{(\w+)\}/g, (all, each) => values[each] ?? all);
};

function say(key, values) {
  message = key ? [key, values] : null;
  const text = message ? fillIn(message) : "";
  if ($("status").textContent !== text) $("status").textContent = text;
}

function warn(key) {
  warning = key ? [key] : null;
  $("note").textContent = warning ? fillIn(warning) : "";
}

function speak(tag) {
  word = { ...WORDS.en, ...WORDS[tag] };
  document.documentElement.lang = tag;
  document.documentElement.dir = ["ar", "fa"].includes(tag.split("-")[0]) ? "rtl" : "ltr";
  document.title = `photodolly: ${word.title}`;
  document.querySelector("meta[name=description]").content = word.description;
  $("language").value = tag;
  for (const part of document.querySelectorAll("[data-word]")) part.textContent = word[part.dataset.word];
  for (const part of document.querySelectorAll("[data-label]")) part.setAttribute("aria-label", word[part.dataset.label]);
  for (const part of document.querySelectorAll("[data-alt]")) part.alt = word[part.dataset.alt];
  if (message) say(...message);
  if (warning) warn(...warning);
  showSave();
  showPlay();
}

function showSave() {
  for (const [id, type] of [["save", "mp4"], ["gif", "gif"]]) {
    const active = saving && format === type;
    $(id).textContent = active ? fillIn(["stop", { n: percent }]) : word.save.replace("MP4", type.toUpperCase());
    $(id).disabled = !active && (!live || Boolean(saving));
  }
}

function showPlay() {
  $("preview").disabled = !live;
  $("preview").setAttribute("aria-label", playing ? word.pause : word.playPreview);
  $("play").hidden = !live || playing;
}

function showChoices() {
  for (const button of $("moves").children) button.setAttribute("aria-pressed", button.dataset.move === moveId);
  for (const button of $("shapes").children) button.setAttribute("aria-pressed", button.dataset.shape === shape);
}

function makeMoves() {
  const svg = (tag) => document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const id of Object.keys(MOVES)) {
    const button = document.createElement("button"), picture = svg("svg"), path = svg("path"), label = document.createElement("span");
    button.type = "button";
    button.className = "move";
    button.dataset.move = id;
    picture.setAttribute("viewBox", "0 0 64 32");
    picture.setAttribute("aria-hidden", "true");
    path.setAttribute("d", PATHS[id] ?? "M8 16H56");
    label.dataset.word = `move_${id}`;
    picture.append(path);
    button.append(picture, label);
    button.onclick = () => {
      moveId = id;
      began = performance.now();
      if (playing) at = 0;
      dirty = true;
      showChoices();
    };
    $("moves").append(button);
  }
}

function drop3d() {
  live?.free();
  live = null;
}

// Builds the preview for the chosen shape from what the models made.
function build() {
  drop3d();
  const [width, height] = SHAPES[shape], k = Math.min(1, PREVIEW / Math.max(width, height));
  const view = $("view");
  view.width = Math.round(width * k);
  view.height = Math.round(height * k);
  try {
    live = scene(view, parts);
    live.draw(MOVES[moveId].at(at, strength));
  } catch (error) {
    console.error(error);
    drop3d();
    playing = false;
    view.hidden = true;
    $("still").hidden = false;
    say("noWebgl");
  }
  if (live) {
    view.hidden = false;
    $("still").hidden = true;
  }
  showSave();
  showPlay();
}

function tick(now) {
  if (live && (playing || dirty)) {
    const move = MOVES[moveId];
    if (playing) at = (Math.max(0, now - began) / 1000 % move.seconds) / move.seconds;
    live.draw(move.at(at, strength));
    dirty = false;
  }
  requestAnimationFrame(tick);
}

async function cached(files) {
  try {
    const cache = await caches.open("photodolly-1");
    const hits = await Promise.all(files.map((file) => cache.match(file.url)));
    return hits.every(Boolean);
  } catch {
    return false;
  }
}

const megabytes = (bytes) => Math.round(bytes / 1e6);

// Runs the models once for the current photo. A newer photo makes every later step stop.
async function develop() {
  const mine = job, source = photo;
  $("retry").hidden = true;
  try {
    if (!loaded) {
      const files = await needed(), stored = await cached(files);
      if (mine !== job) return;
      const guess = files.reduce((sum, file) => sum + file.bytes, 0);
      if (stored) say("opening");
      else say("getting", { done: 0, total: megabytes(guess) });
      await ready((done, total) => {
        if (mine !== job) return;
        if (done >= total) say("opening");
        else if (!stored) say("getting", { done: megabytes(done), total: megabytes(total) });
      });
      loaded = true;
      if (mine !== job) return;
    }
    say("reading");
    const raw = await depth(source);
    if (mine !== job) return;
    const near = sharpen(raw);
    const { hole, back } = split(near);
    say("painting");
    const backPhoto = await paint(source, hole);
    if (mine !== job) return;
    parts = { photo: source, depth: near, backPhoto, backDepth: back };
    playing = !reduced.matches;
    at = 0;
    began = performance.now();
    say(playing ? null : "still");
    build();
  } catch (error) {
    if (mine !== job) return;
    console.error(error);
    say(error.message === "download" ? "noModels" : "noPhoto");
    $("retry").hidden = false;
  }
}

function closest(width, height) {
  const distance = ([w, h]) => Math.abs(Math.log((width / height) / (w / h)));
  return Object.keys(SHAPES).reduce((best, each) => (distance(SHAPES[each]) < distance(SHAPES[best]) ? each : best));
}

async function take(read, title, failure) {
  const pick = ++picks;
  let bitmap;
  try {
    const blob = await read();
    failure = "notPicture";
    bitmap = await createImageBitmap(blob, { imageOrientation: "from-image" });
  } catch {
    if (pick > shown) warn(failure === "notPicture" ? "notPicture" : "noSample");
    return;
  }
  if (pick < shown) return bitmap.close();
  shown = pick;

  const k = Math.min(1, LONG / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * k));
  canvas.height = Math.max(1, Math.round(bitmap.height * k));
  const context = canvas.getContext("2d");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  job++;
  saving?.abort();
  saving = null;
  drop3d();
  photo = canvas;
  name = title;
  parts = null;
  playing = false;
  warn(null);

  const still = $("still");
  still.width = canvas.width;
  still.height = canvas.height;
  still.getContext("2d").drawImage(canvas, 0, 0);
  still.hidden = false;
  $("view").hidden = true;
  if (!shapeChosen) shape = closest(canvas.width, canvas.height);
  const first = $("editor").hidden;
  $("start").hidden = true;
  $("editor").hidden = false;
  $("another").hidden = false;
  $("demo").pause();
  document.body.classList.add("editing");
  showChoices();
  showSave();
  showPlay();
  scrollTo(0, 0);
  if (first) $("moves").querySelector("[aria-pressed=true]").focus({ preventScroll: true });
  develop();
}

function takeFile(file) {
  if (!file) return;
  const title = file.name.replace(/\.[^.]*$/, "").replace(/[\\/:*?"<>|]+/g, "-").trim().slice(0, 60);
  take(async () => file, title || "photo", "notPicture");
}

async function save(type) {
  if (saving) return saving.abort();
  if (!live) return;
  format = type;
  const mine = job, controller = new AbortController();
  const move = MOVES[moveId], amount = strength, file = `${name}-${moveId}.${type}`;
  const canvas = document.createElement("canvas");
  const [width, height] = SHAPES[shape];
  const scale = type === "gif" ? 480 / Math.max(width, height) : 1;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  saving = controller;
  percent = 0;
  showSave();
  say("making");
  let film;
  try {
    film = scene(canvas, parts);
    const write = type === "gif" ? encodeGif : encode;
    const blob = await write({
      canvas,
      draw: (t) => film.draw(move.at(t, amount)),
      seconds: move.seconds,
      fps: FPS,
      progress: (done, total = 1) => {
        if (saving !== controller) return;
        percent = Math.round((done / total) * 100);
        showSave();
      },
      signal: controller.signal,
    });
    if (mine !== job || controller.signal.aborted) return;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = file;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    say("saved", { name: file });
  } catch (error) {
    if (mine !== job) return;
    if (error.message === "stopped") say("stopped");
    else {
      console.error(error);
      say(error.message === "encoder" ? "noEncoder" : "noVideo");
    }
  } finally {
    film?.free();
    // Browsers allow only a few WebGL contexts, so this one is given back now.
    canvas.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
    if (saving === controller) {
      saving = null;
      showSave();
    }
  }
}

makeMoves();
$("language").append(...Object.entries(NAMES).map(([tag, label]) => new Option(label, tag)));
$("language").hidden = Object.keys(NAMES).length < 2;
$("language").onchange = (event) => speak(event.target.value);
speak(choose(navigator.languages));
showChoices();

$("drop").onclick = $("another").onclick = () => $("file").click();
$("file").onchange = (event) => {
  takeFile(event.target.files[0]);
  event.target.value = "";
};

for (const button of $("samples").children) {
  button.onclick = () => {
    const sample = button.dataset.sample;
    take(async () => {
      const response = await fetch(`docs/samples/${sample}.jpg`);
      if (!response.ok) throw new Error("sample");
      return response.blob();
    }, sample, "noSample");
  };
}

const hasFiles = (event) => event.dataTransfer?.types.includes("Files");
addEventListener("dragover", (event) => {
  if (!hasFiles(event)) return;
  event.preventDefault();
  document.body.classList.add("over");
});
addEventListener("dragleave", (event) => {
  if (!event.relatedTarget) document.body.classList.remove("over");
});
addEventListener("drop", (event) => {
  document.body.classList.remove("over");
  if (!hasFiles(event)) return;
  event.preventDefault();
  takeFile(event.dataTransfer.files[0]);
});
addEventListener("paste", (event) => {
  const file = event.clipboardData?.files[0];
  if (!file) return;
  event.preventDefault();
  takeFile(file);
});

$("preview").onclick = () => {
  if (!live) return;
  playing = !playing;
  if (playing) began = performance.now() - at * MOVES[moveId].seconds * 1000;
  if (message?.[0] === "still") say(null);
  showPlay();
};

for (const button of $("shapes").children) {
  button.onclick = () => {
    shape = button.dataset.shape;
    shapeChosen = true;
    showChoices();
    if (parts) build();
  };
}

$("strength").oninput = (event) => {
  strength = Number(event.target.value);
  const text = `${Math.round(strength * 100)}%`;
  $("amount").textContent = text;
  event.target.setAttribute("aria-valuetext", text);
  dirty = true;
};

$("retry").onclick = () => {
  $("moves").querySelector("[aria-pressed=true]").focus();
  develop();
};
$("save").onclick = () => save("mp4");
$("gif").onclick = () => save("gif");

$("view").addEventListener("webglcontextlost", (event) => {
  event.preventDefault();
  drop3d();
  showSave();
  showPlay();
});
$("view").addEventListener("webglcontextrestored", () => {
  if (parts) build();
});

if (reduced.matches) $("demo").controls = true;
else $("demo").play().catch(() => {});

requestAnimationFrame(tick);

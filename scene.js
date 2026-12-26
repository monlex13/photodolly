import { NEAR, FAR, HALF, FOCUS, PATH, frameUp } from "./moves.js";

const MESH = 700; // most vertices on the long side
const CUT = 0.13; // a depth jump this big is a torn edge
const SAMPLES = 240;
const CLIP_NEAR = 0.05, CLIP_FAR = 60;

// One vertex per depth pixel. jump compares opposite neighbours, diagonals too,
// so every corner of a stretched triangle knows about the edge it spans.
const VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec2 p;
uniform highp sampler2D d;
uniform mat4 m;
uniform vec2 size, cell;
uniform float asp;
out vec2 uv;
out float jump;
float near(vec2 q) {
  return texture(d, (clamp(q, 0.0, 1.0) * (size - 1.0) + 0.5) / size).r;
}
float across(vec2 step) {
  return abs(near(p + step) - near(p - step));
}
void main() {
  uv = p;
  jump = max(
    max(across(vec2(cell.x, 0.0)), across(vec2(0.0, cell.y))),
    max(across(cell), across(vec2(cell.x, -cell.y))));
  float z = 1.0 / mix(1.0 / float(${FAR}), 1.0 / float(${NEAR}), near(p));
  vec2 q = (p - 0.5) * vec2(2.0, -2.0);
  gl_Position = m * vec4(q.x * asp * z * float(${HALF}), q.y * z * float(${HALF}), -z, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv;
in float jump;
uniform sampler2D t;
uniform float cut;
out vec4 o;
void main() {
  float k = 1.0;
  if (cut > 0.0) {
    k = 1.0 - smoothstep(cut * 0.45, cut, jump);
    if (k < 0.02) discard;
  }
  o = vec4(texture(t, uv).rgb, k);
}`;

function build(gl) {
  const program = gl.createProgram();
  const shaders = [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].map(([kind, source]) => {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    return shader;
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = [program, ...shaders].map((each) => (each === program ? gl.getProgramInfoLog(each) : gl.getShaderInfoLog(each)));
    throw new Error(`webgl: ${log.join(" ")}`);
  }
  for (const shader of shaders) gl.deleteShader(shader);
  return program;
}

function grid(width, height) {
  const k = Math.min(1, MESH / Math.max(width, height));
  const columns = Math.max(2, Math.round(width * k)), rows = Math.max(2, Math.round(height * k));
  const points = new Float32Array(columns * rows * 2);
  for (let y = 0, i = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      points[i++] = x / (columns - 1);
      points[i++] = y / (rows - 1);
    }
  }
  const indices = new Uint32Array((columns - 1) * (rows - 1) * 6);
  for (let y = 0, i = 0; y < rows - 1; y++) {
    for (let x = 0; x < columns - 1; x++) {
      const a = y * columns + x, b = a + columns;
      indices[i++] = a;
      indices[i++] = a + 1;
      indices[i++] = b;
      indices[i++] = a + 1;
      indices[i++] = b + 1;
      indices[i++] = b;
    }
  }
  return { columns, rows, points, indices };
}

function texture(gl, filter) {
  const result = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, result);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter === gl.NEAREST ? gl.NEAREST : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return result;
}

function layer(gl, photo, depth) {
  const color = texture(gl, gl.LINEAR_MIPMAP_LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
  gl.generateMipmap(gl.TEXTURE_2D);
  const relief = texture(gl, gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, depth.width, depth.height, 0, gl.RED, gl.FLOAT, depth.values);

  const mesh = grid(depth.width, depth.height);
  const array = gl.createVertexArray();
  gl.bindVertexArray(array);
  const points = gl.createBuffer(), indices = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, points);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.points, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
  gl.bindVertexArray(null);

  return {
    color,
    relief,
    array,
    buffers: [points, indices],
    count: mesh.indices.length,
    size: [depth.width, depth.height],
    cell: [1 / (mesh.columns - 1), 1 / (mesh.rows - 1)],
  };
}

export function scene(canvas, { photo, depth, backPhoto, backDepth }) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: true, preserveDrawingBuffer: true });
  if (!gl) throw new Error("webgl");
  const program = build(gl);
  const uniform = (name) => gl.getUniformLocation(program, name);
  const at = Object.fromEntries(["t", "d", "m", "size", "cell", "asp", "cut"].map((name) => [name, uniform(name)]));
  const layers = [layer(gl, backPhoto, backDepth), layer(gl, photo, depth)];
  const aspect = photo.width / photo.height;
  const framings = new WeakMap();

  // One zoom for a whole move and frame shape, so that it never wobbles.
  function framing(camera, frame) {
    const path = camera[PATH];
    if (!path) return frameUp([camera], aspect, frame);
    let known = framings.get(path);
    if (!known) framings.set(path, known = new Map());
    let result = known.get(frame);
    if (!result) {
      const cameras = Array.from({ length: SAMPLES + 1 }, (_, i) => path(i / SAMPLES));
      known.set(frame, result = frameUp(cameras, aspect, frame));
    }
    return result;
  }

  function matrix(camera, frame) {
    const { zoom, sway } = framing(camera, frame);
    const x = camera.x * sway, y = camera.y * sway, { z, fov } = camera;
    const cover = frame < aspect ? 1 : aspect / frame;
    const scaleY = zoom / (HALF * fov * cover), scaleX = scaleY / frame;
    const a = (CLIP_FAR + CLIP_NEAR) / (CLIP_NEAR - CLIP_FAR);
    const b = (2 * CLIP_FAR * CLIP_NEAR) / (CLIP_NEAR - CLIP_FAR);
    // The camera shifts and the projection leans back, so the focus distance stays put.
    const lean = 1 + z / FOCUS;
    return [
      scaleX, 0, 0, 0,
      0, scaleY, 0, 0,
      (-scaleX * x) / FOCUS, (-scaleY * y) / FOCUS, a, -1,
      -scaleX * x * lean, -scaleY * y * lean, a * z + b, -z,
    ];
  }

  return {
    draw(camera) {
      const width = gl.drawingBufferWidth, height = gl.drawingBufferHeight;
      gl.viewport(0, 0, width, height);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL); // the front wins where both layers are equally far
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(program);
      gl.uniform1i(at.t, 0);
      gl.uniform1i(at.d, 1);
      gl.uniform1f(at.asp, aspect);
      gl.uniformMatrix4fv(at.m, false, matrix(camera, width / height));
      layers.forEach((each, i) => {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, each.color);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, each.relief);
        gl.uniform2fv(at.size, each.size);
        gl.uniform2fv(at.cell, each.cell);
        gl.uniform1f(at.cut, i ? CUT : 0);
        gl.bindVertexArray(each.array);
        gl.drawElements(gl.TRIANGLES, each.count, gl.UNSIGNED_INT, 0);
      });
      gl.bindVertexArray(null);
    },
    free() {
      for (const each of layers) {
        gl.deleteTexture(each.color);
        gl.deleteTexture(each.relief);
        gl.deleteVertexArray(each.array);
        for (const buffer of each.buffers) gl.deleteBuffer(buffer);
      }
      gl.deleteProgram(program);
    },
  };
}

/* Pelinal opening: a scroll-driven camera over an illustrated map, in plain WebGL 2.
   Edit STOPS, SPRITES and ROUTE to change the journey. Map units: x 0-3200, y 0-1800, z up. */
'use strict';
const MAP = { w: 3200, h: 1800 };

/* One entry per verse. Camera: x, y = point looked at; dist; pitch 0 = from above; yaw in degrees. */
const STOPS = [
  { x: 700, y: 900, dist: 1050, pitch: 6, yaw: 0, ink: 520, at: [520, 900] },
  { x: 925, y: 1085, dist: 730, pitch: 55, yaw: -9, ink: 560 },
  { x: 1265, y: 830, dist: 860, pitch: 56, yaw: 9, ink: 560 },
  { x: 1600, y: 1120, dist: 740, pitch: 55, yaw: -8, ink: 560 },
  { x: 1975, y: 740, dist: 930, pitch: 56, yaw: 8, ink: 640 },
  { x: 2625, y: 420, dist: 990, pitch: 53, yaw: -7, ink: 700 },
  { x: 2560, y: 1065, dist: 820, pitch: 52, yaw: 0, ink: 700 },
  { x: 1660, y: 930, dist: 2950, pitch: 30, yaw: 0, ink: 3600, whole: true },
];

/* s = map units per image pixel. t = stop at which it pops up. k = delay. */
const SPRITES = [
  { img: 'wave-2', x: 0, y: -34, s: 0.5, t: 1, ship: true, wave: 14 },
  { img: 'ship', x: 0, y: 0, s: 0.42, t: 1, ship: true, vis: 0.93, rock: 1 },
  { img: 'wave-3', x: -16, y: 14, s: 0.52, t: 1, ship: true, wave: -20, k: 0.05 },
  { img: 'wave-1', x: 20, y: 52, s: 0.6, t: 1, ship: true, wave: 26, k: 0.1 },
  { img: 'gulls', x: 1010, y: 1010, z: 190, s: 0.34, t: 1, k: 0.2, float: 1 },

  { img: 'wave-1', x: 1235, y: 715, s: 0.72, t: 2, wave: -12 },
  { img: 'serpent-tail', x: 1065, y: 742, s: 0.44, t: 2, vis: 0.9, rise: 0.16, k: 0.16, bob: 2 },
  { img: 'serpent-hump', x: 1170, y: 752, s: 0.5, t: 2, vis: 0.86, rise: 0.12, k: 0.1, bob: 1 },
  { img: 'serpent-hump', x: 1285, y: 757, s: 0.42, t: 2, vis: 0.8, rise: 0.12, k: 0.06, bob: 3 },
  { img: 'serpent-head', x: 1390, y: 762, s: 0.58, t: 2, vis: 0.95, rise: 0.08, bob: 4 },
  { img: 'wave-3', x: 1270, y: 782, s: 0.8, t: 2, wave: 22, k: 0.04 },
  { img: 'wave-2', x: 1230, y: 828, s: 0.84, t: 2, wave: -28, k: 0.08 },

  { img: 'oaks', x: 1500, y: 1135, s: 0.36, t: 3, k: 0.1 },
  { img: 'ruins', x: 1625, y: 1165, s: 0.52, t: 3 },
  { img: 'oaks', x: 1765, y: 1210, s: 0.34, t: 3, k: 0.14 },

  { img: 'city-back', x: 1995, y: 730, s: 0.5, t: 4 },
  { img: 'city-mid', x: 1995, y: 762, s: 0.52, t: 4, k: 0.07 },
  { img: 'city-front', x: 1995, y: 800, s: 0.54, t: 4, k: 0.14 },
  { img: 'oaks', x: 2235, y: 745, s: 0.36, t: 4, k: 0.2 },

  { img: 'peak-2', x: 2455, y: 385, s: 0.62, t: 5, k: 0.02 },
  { img: 'peak-1', x: 2800, y: 375, s: 0.68, t: 5, k: 0.05 },
  { img: 'peak-3', x: 2610, y: 340, s: 0.8, t: 5 },
  { img: 'castle', x: 2630, y: 440, s: 0.56, t: 5, k: 0.12 },
  { img: 'peak-3', x: 2380, y: 450, s: 0.46, t: 5, k: 0.16 },
  { img: 'pines', x: 2500, y: 485, s: 0.42, t: 5, k: 0.2 },
  { img: 'pines', x: 2780, y: 478, s: 0.44, t: 5, k: 0.22 },

  { img: 'rays', x: 2560, y: 1120, s: 0.95, t: 6, k: 0.2, flat: true, spin: 0.02 },
  { img: 'emblem', x: 2560, y: 1135, s: 0.5, t: 6, hover: 1 },
  { img: 'oaks', x: 2395, y: 1165, s: 0.36, t: 6, k: 0.1 },
  { img: 'pines', x: 2735, y: 1150, s: 0.38, t: 6, k: 0.14 },
];

/* Clouds sit between the camera and the map and part as the journey starts. */
const CLOUDS = [
  { img: 'cloud-1', x: 290, y: 655, z: 330, s: 0.8, go: -700 },
  { img: 'cloud-2', x: 1130, y: 1150, z: 330, s: 0.9, go: 800 },
  { img: 'cloud-2', x: 330, y: 1215, z: 300, s: 0.7, go: -600, wide: true },
  { img: 'cloud-1', x: 2160, y: 330, z: 250, s: 0.55, go: 0 },
  { img: 'cloud-2', x: 2890, y: 270, z: 300, s: 0.5, go: 0 },
  { img: 'cloud-2', x: 1120, y: 560, z: 230, s: 0.5, go: 0 },
];

/* [x, y, stop]: the ship follows it until DOCK, then the line goes on by land. */
const ROUTE = [
  [700, 1010, 0], [800, 1110, 0.5], [915, 1140, 1], [985, 1085, 1.4], [1030, 1000, 1.75], [1075, 985, 2.1], [1230, 1015, 2.6],
  [1350, 1010, 3], [1530, 990, 3.35], [1735, 880, 3.7], [1890, 835, 4], [2090, 850, 4.3], [2230, 800, 4.5], [2390, 690, 4.7],
  [2520, 590, 4.85], [2630, 500, 5], [2700, 620, 5.3], [2690, 800, 5.55], [2610, 960, 5.8], [2560, 1140, 6],
];
const DOCK = 3.7;

const INK = [0.227, 0.137, 0.075], RED = [0.604, 0.216, 0.184];
const TILES = [];
for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) TILES.push({ img: `ink-${r}${c}`, x: c * 800, y: r * 900 });

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const rad = (d) => (d * Math.PI) / 180;
const backOut = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

function catmull(points, t) {
  let i = 0;
  while (i < points.length - 2 && points[i + 1][2] < t) i++;
  const b = points[i], c = points[i + 1], a = points[i - 1] ?? b, d = points[i + 2] ?? c;
  const u = clamp((t - b[2]) / (c[2] - b[2]));
  return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3));
}

const CAMERA_GLSL = `
uniform vec3 uEye, uRight, uUp, uFwd; uniform vec4 uLens;   // focal/aspect, focal, shift x, shift y
vec4 project(vec3 p){ vec3 d = p - uEye; float z = dot(d, uFwd);
  return vec4(dot(d, uRight) * uLens.x + uLens.z * z, dot(d, uUp) * uLens.y + uLens.w * z, z * 1.001 - 20.0, z); }`;
const REVEAL_GLSL = `
uniform sampler2D uPaper; uniform vec4 uStops[${STOPS.length}];
float reveal(vec2 p){ float n = texture(uPaper, p / 900.0).r * .7 + texture(uPaper, p / 260.0).r * .3, v = 0.0;
  for (int i = 0; i < ${STOPS.length}; i++) { float r = uStops[i].z; if (r > 1.0) v = max(v, smoothstep(r, r - 170.0, length((p - uStops[i].xy) * vec2(1.0, 1.2)) + (n - .5) * 420.0)); }
  return v; }`;
const FLAT_VS = `#version 300 es
in vec2 q; uniform vec4 uRect; out vec2 vP; out vec2 vUv;${CAMERA_GLSL}
void main(){ vUv = q; vP = uRect.xy + uRect.zw * q; gl_Position = project(vec3(vP, 0.0)); }`;

const SHADERS = {
  ground: [FLAT_VS, `#version 300 es
precision highp float; in vec2 vP; out vec4 o; uniform sampler2D uLand; uniform float uTime;${REVEAL_GLSL}
void main(){
  float g = texture(uPaper, vP / 640.0).r, b = texture(uPaper, vP / 2300.0 + .31).r;
  vec2 e2 = min(vP, vec2(${MAP.w}.0, ${MAP.h}.0) - vP);
  float edge = min(e2.x, e2.y) + (g - .5) * 46.0 + 34.0;                       // torn sheet edge
  if (edge < 0.0) discard;
  vec3 col = mix(vec3(.925, .835, .640), vec3(.800, .655, .425), clamp(.22 + (b - .5) * 1.5 + (g - .5) * .95, 0.0, 1.0));
  float d = (texture(uLand, vP / vec2(${MAP.w}.0, ${MAP.h}.0)).r - .5) * 232.0;   // distance to the shore
  float rv = reveal(vP), w = d + (g - .5) * 16.0;
  float sea = smoothstep(2.0, -5.0, w);
  float rings = .5 + .5 * sin(w * .115 + uTime * .5 + b * 7.0);
  float depth = smoothstep(-4.0, -105.0, w);
  vec3 wash = mix(vec3(.520, .690, .740), vec3(.350, .535, .620), depth * .8 + (b - .5) * .7);
  wash = mix(wash, wash * 1.09, rings * (1.0 - depth) * .8);
  col = mix(col, col * wash * 1.36, sea * (.80 - .20 * (g - .5)) * rv);
  col *= 1.0 - .20 * rv * smoothstep(-13.0, -3.0, w) * sea;                     // pigment pooled at the shore
  col = mix(col, col * vec3(.90, .95, .74), (1.0 - sea) * rv * smoothstep(.46, .64, b) * .75);
  float burn = smoothstep(120.0, 0.0, edge); col *= mix(vec3(1.0), vec3(.50, .33, .20), burn * burn);
  o = vec4(col, 1.0);
}`],
  ink: [FLAT_VS, `#version 300 es
precision highp float; in vec2 vP, vUv; out vec4 o; uniform sampler2D uTex;${REVEAL_GLSL}
void main(){ float a = (1.0 - texture(uTex, vUv).r) * reveal(vP) * .92; o = vec4(vec3(${INK}) * a, a); }`],
  sprite: [`#version 300 es
in vec2 q; uniform vec3 uO, uA, uB; out vec2 vUv;${CAMERA_GLSL}
void main(){ vUv = q; gl_Position = project(uO + uA * q.x + uB * q.y); }`, `#version 300 es
precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uTex;
uniform vec4 uLook;   // light, alpha, shadow, visible share
uniform vec2 uWave;   // scroll, is wave
void main(){
  vec2 uv = vec2(vUv.x, (1.0 - vUv.y) * uLook.w); float edge = 1.0;
  if (uWave.y > .5) { uv.y -= pow(abs(vUv.x * 2.0 - 1.0), 5.0) * 1.05; if (uv.y < 0.0) discard; uv.x += uWave.x; edge = smoothstep(.0, .05, vUv.x) * smoothstep(1.0, .95, vUv.x); }
  vec4 c = uLook.z > .5 ? texture(uTex, uv, 3.2) : texture(uTex, uv, -.4);
  o = uLook.z > .5 ? vec4(vec3(.10, .055, .02) * c.a, c.a) * uLook.y : vec4(c.rgb * uLook.x, c.a) * uLook.y * edge;
}`],
  route: [`#version 300 es
in vec4 r; out vec2 vS;${CAMERA_GLSL}
void main(){ vS = r.zw; gl_Position = project(vec3(r.xy, 0.0)); }`, `#version 300 es
precision highp float; in vec2 vS; out vec4 o; uniform float uT;
void main(){ float a = step(vS.y, uT) * smoothstep(.02, .06, fract(vS.x / 26.0)) * smoothstep(.64, .60, fract(vS.x / 26.0)) * .9; o = vec4(vec3(${RED}) * a, a); }`],
  veil: [`#version 300 es
in vec2 q; out vec2 vQ; void main(){ vQ = q; gl_Position = vec4(q * 2.0 - 1.0, 0.0, 1.0); }`, `#version 300 es
precision highp float; in vec2 vQ; out vec4 o; uniform vec2 uVeil;
void main(){ vec2 d = vQ - vec2(.5, .56); float v = smoothstep(.30, .92, length(d * vec2(1.0, 1.1))) * .62;
  float foot = smoothstep(.46, .06, vQ.y) * .86 * uVeil.x, head = smoothstep(.84, 1.0, vQ.y) * .5;
  float a = 1.0 - (1.0 - v) * (1.0 - foot) * (1.0 - head); o = vec4(vec3(.085, .045, .022) * a, a); }`],
};

class Opening {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = (this.gl = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' }));
    if (!gl) throw new Error('WebGL 2 unavailable');
    this.programs = Object.fromEntries(Object.entries(SHADERS).map(([name, src]) => [name, this.compile(...src)]));
    this.textures = {}; this.time = 0;
    this.quad = this.buffer(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]));
    this.buildRoute();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  compile(vs, fs) {
    const gl = this.gl, program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, vs.includes('in vec4 r') ? 'r' : 'q'); gl.linkProgram(program);
    const u = {};
    for (let i = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const { name } = gl.getActiveUniform(program, i); u[name.replace('[0]', '')] = gl.getUniformLocation(program, name); }
    return { program, u };
  }
  buffer(data) { const gl = this.gl, b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; }
  buildRoute() {
    const n = 420, last = ROUTE.at(-1)[2], points = Array.from({ length: n }, (_, i) => { const t = (i / (n - 1)) * last; return [...catmull(ROUTE, t), t]; });
    const out = []; let length = 0;
    points.forEach((p, i) => {
      const a = points[Math.max(0, i - 1)], b = points[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (-(b[1] - a[1]) / l) * 2.3, ny = ((b[0] - a[0]) / l) * 2.3;
      if (i) length += Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]);
      out.push(p[0] + nx, p[1] + ny, length, p[2], p[0] - nx, p[1] - ny, length, p[2]);
    });
    this.route = this.buffer(new Float32Array(out)); this.routeCount = n * 2;
  }
  async load(base, onProgress) {
    const gl = this.gl, aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    const names = [...new Set(['paper', 'land', ...TILES.map((t) => t.img), ...SPRITES.map((s) => s.img), ...CLOUDS.map((c) => c.img)])];
    let done = 0;
    await Promise.all(names.map(async (name) => {
      const response = await fetch(`${base}${name}.webp`);
      if (!response.ok) throw new Error(`Missing image: ${name}`);
      const url = URL.createObjectURL(await response.blob()), image = new Image();
      image.src = url; await image.decode();
      const gray = name === 'paper' || name === 'land' || name.startsWith('ink'), texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !gray);
      gl.texImage2D(gl.TEXTURE_2D, 0, gray ? gl.R8 : gl.RGBA8, gray ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const repeat = name === 'paper' || name.startsWith('wave');
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, name === 'paper' ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      if (aniso && gray) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      this.textures[name] = { texture, w: image.naturalWidth / 2, h: image.naturalHeight / 2 };
      URL.revokeObjectURL(url); onProgress?.(++done / names.length);
    }));
  }
  resize() {
    const ratio = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1.75 : 2), w = Math.round(this.canvas.clientWidth * ratio), h = Math.round(this.canvas.clientHeight * ratio);
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    this.aspect = w / Math.max(1, h);
  }
  look(t) {
    const i = Math.min(STOPS.length - 2, Math.floor(t)), u = smooth(clamp(t - i)), a = STOPS[i], b = STOPS[i + 1], focal = 1 / Math.tan(rad(20));
    const narrow = clamp(1.25 / this.aspect, 1, 1.7), far = (s) => (s.whole ? Math.min(4300, (3350 * focal) / 2 / this.aspect) : s === STOPS[0] ? s.dist * clamp(1.3 / this.aspect, 1, 1.5) : s.dist * narrow);
    const wide = this.aspect > 1, tx = (s) => (s === STOPS[0] && !wide ? 520 : s.whole && !wide ? 2180 : s.x);
    const hop = Math.sin(Math.PI * u) * (i === STOPS.length - 2 ? 0 : 0.2);                           // lift between two stops
    const dist = mix(far(a), far(b), u) * (1 + hop), pitch = rad(mix(a.pitch, b.pitch, u) - hop * 60), yaw = rad(mix(a.yaw, b.yaw, u));
    const x = mix(tx(a), tx(b), u), y = mix(a.y, b.y, u), [sp, cp, sy, cy] = [Math.sin(pitch), Math.cos(pitch), Math.sin(yaw), Math.cos(yaw)];
    this.cam = { eye: [x + dist * sp * sy, y + dist * sp * cy, dist * cp], right: [cy, -sy, 0], up: [-cp * sy, -cp * cy, sp], fwd: [-sp * sy, -sp * cy, -cp], lens: [focal / this.aspect, focal, 0, mix(0.04, 0.07, clamp(t)) + 0.06 * clamp(t - 6)], yaw };
  }
  use(name) {
    const gl = this.gl, { program, u } = this.programs[name], c = this.cam;
    gl.useProgram(program); gl.bindBuffer(gl.ARRAY_BUFFER, name === 'route' ? this.route : this.quad);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, name === 'route' ? 4 : 2, gl.FLOAT, false, 0, 0);
    if (u.uEye) { gl.uniform3fv(u.uEye, c.eye); gl.uniform3fv(u.uRight, c.right); gl.uniform3fv(u.uUp, c.up); gl.uniform3fv(u.uFwd, c.fwd); gl.uniform4fv(u.uLens, c.lens); }
    if (u.uPaper) { this.bind(u.uPaper, 'paper', 1); gl.uniform4fv(u.uStops, this.stops); }
    return u;
  }
  bind(location, name, unit) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, this.textures[name].texture); gl.uniform1i(location, unit); }
  /* o = bottom-left corner, a = width vector, b = height vector */
  plane(u, name, o, a, b, light, alpha, shadow, vis, scroll) {
    const gl = this.gl; this.bind(u.uTex, name, 0);
    gl.uniform3fv(u.uO, o); gl.uniform3fv(u.uA, a); gl.uniform3fv(u.uB, b); gl.uniform4f(u.uLook, light, alpha, shadow, vis); gl.uniform2f(u.uWave, scroll ?? 0, scroll === undefined ? 0 : 1);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  render(t, seconds) {
    const gl = this.gl; this.resize(); this.look(t);
    this.stops = new Float32Array(STOPS.flatMap((s, i) => { const u = i ? smooth(clamp((t - i + 0.75) / 0.8)) : 1; return [...(s.at ?? [s.x, s.y]), s.ink * u, 0]; }));
    gl.viewport(0, 0, this.canvas.width, this.canvas.height); gl.clearColor(0.085, 0.045, 0.022, 1); gl.clear(gl.COLOR_BUFFER_BIT);

    let u = this.use('ground'); this.bind(u.uLand, 'land', 0); gl.uniform1f(u.uTime, seconds); gl.uniform4f(u.uRect, -60, -60, MAP.w + 120, MAP.h + 120); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    u = this.use('ink'); for (const tile of TILES) { this.bind(u.uTex, tile.img, 0); gl.uniform4f(u.uRect, tile.x, tile.y, 800, 900); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    u = this.use('route'); gl.uniform1f(u.uT, t < 0.15 ? -1 : t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, this.routeCount);

    const ship = catmull(ROUTE, clamp(t < 1 ? 0.55 + t * 0.45 : t, 0, DOCK)), { yaw, eye, fwd, right, up } = this.cam, items = [];
    for (const s of SPRITES) {
      const grow = clamp((t - s.t + 0.6 - (s.k ?? 0)) / 0.36); if (grow <= 0) continue;
      const image = this.textures[s.img], x = s.x + (s.ship ? ship[0] : 0), y = s.y + (s.ship ? ship[1] : 0), w = image.w * s.s, turn = yaw * 0.75, rise = backOut(grow);
      let vis = s.vis ?? 1; if (s.bob) vis = vis * smooth(clamp((t - s.t + 0.6 - (s.k ?? 0)) / 0.5)) - 0.045 * (1 + Math.sin(seconds * 1.1 + s.bob * 1.7)); if (vis <= 0.02) continue;
      const face = 34 * clamp(t - 6);   // lean back towards a camera that looks from above
      const lean = rad(s.bob ? 80 - face : s.wave ? 62 * rise - face * 0.5 : 80 * rise - face), h = image.h * s.s * vis;
      const axis = [Math.cos(turn), -Math.sin(turn), 0], north = [-Math.sin(turn), -Math.cos(turn), 0];
      if (s.flat) { items.push({ s, flat: true, x, y, r: w / 2, spin: seconds * s.spin, grow }); continue; }
      const tilt = s.rock ? Math.sin(seconds * 0.9) * 0.035 : 0, sway = s.wave ? Math.sin(seconds * 0.8 + s.wave) * 5 : 0, lift = (s.z ?? 0) + (s.hover ? 14 + Math.sin(seconds * 1.2) * 5 : 0) + (s.rock ? Math.sin(seconds * 1.3) * 3 : 0);
      const b = [north[0] * Math.cos(lean) * h + axis[0] * tilt * h, north[1] * Math.cos(lean) * h + axis[1] * tilt * h, Math.sin(lean) * h], a = [axis[0] * w, axis[1] * w, -tilt * w];
      const o = [x - a[0] / 2 + axis[0] * sway, y - a[1] / 2 + axis[1] * sway, lift - a[2] / 2];
      items.push({ s, o, a, b, vis, lift, w, h, lean, alpha: clamp(grow * 4), depth: (x - eye[0]) * fwd[0] + (y - eye[1]) * fwd[1], scroll: s.wave ? seconds * 0.012 * Math.sign(s.wave) + (s.ship ? t * 0.8 : 0) : undefined });
    }
    u = this.use('sprite');
    for (const i of items) if (i.flat) { const r = i.r * smooth(i.grow), c = Math.cos(i.spin) * r, n = Math.sin(i.spin) * r; this.plane(u, i.s.img, [i.x - c + n, i.y + n + c, 0.1], [2 * c, -2 * n, 0], [-2 * n, -2 * c, 0], 1, 0.55 * i.grow, 0, 1); }
    for (const i of items) if (!i.flat && !i.s.wave && !i.s.float) { const l = Math.sin(i.lean) * i.h; this.plane(u, i.s.img, [i.o[0] + i.lift * 0.4, i.o[1] - i.lift * 0.25 - 1, 0.2], [i.a[0], i.a[1], 0], [l * 0.42, -l * 0.34, 0], 1, 0.36 * i.alpha, 1, i.vis); }
    items.filter((i) => !i.flat).sort((p, q) => q.depth - p.depth).forEach((i) => this.plane(u, i.s.img, i.o, i.a, i.b, 0.72 + 0.28 * Math.sin(Math.min(i.lean, 1.5)), i.alpha, 0, i.vis, i.scroll));
    for (const c of CLOUDS) {
      if (c.wide && this.aspect < 1) continue;
      const image = this.textures[c.img], part = smooth(clamp(t * 1.25)), alpha = c.go ? 1 - clamp((part - 0.55) * 3) : clamp(t - 0.8) * 0.95; if (alpha <= 0) continue;
      const w = image.w * c.s, h = image.h * c.s, x = c.x + c.go * part + Math.sin(seconds * 0.12 + c.x) * 26, o = [0, 1, 2].map((k) => [x, c.y, c.z][k] - (right[k] * w) / 2 - (up[k] * h) / 2);
      this.plane(u, c.img, [o[0] + c.z * 0.35, c.y - c.z * 0.15, 0.3], [w * right[0], w * right[1], 0], [0, -h * 0.7, 0], 1, 0.2 * alpha, 1, 1);
      this.plane(u, c.img, o, right.map((v) => v * w), up.map((v) => v * h), 1, alpha, 0, 1);
    }
    u = this.use('veil'); gl.uniform2f(u.uVeil, clamp(t * 1.6 - 0.2), 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}

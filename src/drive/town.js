import * as THREE from 'three';
import { bake, lin, load, MODELS, PEOPLE, shapes } from '../journey/world.js';
import { at, clear, S0, S1 } from './route.js';

/*
 * The town along the road. 2026 is ahead of `front`, 2036 is behind it, and the same buildings stand in both.
 * Flat things (road, lanes, paths) are strips in one mesh. Everything else is an instance of a shared shape.
 */
export const LANE = { bus: 5.8, car: 2.3 };
export const ROAD = '#39414a', NEW = '#eadfc8', GRASS = '#7fa35c', BUS = '#0b55c4', BIKE = '#11875f', YEL = '#f5b518', RED = '#d92332', WHITE = '#f4f5f5';
const CARS = ['#d92332', '#eef0f1', '#8b98a3', '#0b55c4', '#2f3a44', '#eef0f1', '#c9ccd0'], WALLS = ['#f0e6d2', '#f7d9b0', '#d8e3ea', '#e6efd6', '#f3cfc0', '#fff4d6'];
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = (a) => a[Math.floor(rnd() * a.length)], clamp = (v) => Math.max(0, Math.min(1, v));

/** Stops: s along the road, who gets on, and how many get off. */
export const STOPS = [
  { s: 72, name: 'Taman', on: 5, off: 0 }, { s: 262, name: 'Shop lots', on: 4, off: 2 }, { s: 468, name: 'Park and school', on: 5, off: 3 },
  { s: 690, name: 'The mall', on: 5, off: 4 }, { s: 880, name: 'Flats and masjid', on: 5, off: 3 }, { s: 1300, name: 'LRT to KL', on: 0, off: 99 },
];
export const END = 1300, ZEBRAS = [350, 540, 800, 1090];

/* ── strips ── */
const strips = { pos: [], col: [], s: [], yr: [] };
/** a strip of road from s0 to s1 between two lats. year: 0 both, 26 or 36 */
function strip(s0, s1, a, b, y, c, year = 0) {
  c = lin(c); const n = Math.max(1, Math.ceil((s1 - s0) / 4)), p = {}, q = {};
  const put = (o, s) => { strips.pos.push(o.x, y, o.z); strips.col.push(c.r, c.g, c.b); strips.s.push(s); strips.yr.push(year); };
  for (let i = 0; i < n; i++) {
    const u = s0 + (s1 - s0) * i / n, v = s0 + (s1 - s0) * (i + 1) / n; const A = { ...at(u, a, p) }, B = { ...at(u, b, p) }, C = { ...at(v, a, q) }, D = { ...at(v, b, q) };
    const lo = a < b; for (const [o, s] of lo ? [[A, u], [C, v], [B, u], [B, u], [C, v], [D, v]] : [[A, u], [B, u], [C, v], [B, u], [D, v], [C, v]]) put(o, s);
  }
}
const dashes = (s0, s1, lat, step, len, w, y, c, year) => { for (let s = s0; s < s1; s += step) strip(s, s + len, lat - w / 2, lat + w / 2, y, c, year); };
function stripMesh(front) {
  const g = new THREE.BufferGeometry(), n = strips.pos.length / 3, up = new Float32Array(n * 3); for (let i = 1; i < up.length; i += 3) up[i] = 1;
  g.setAttribute('position', new THREE.Float32BufferAttribute(strips.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(up, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(strips.col, 3));
  g.setAttribute('along', new THREE.Float32BufferAttribute(strips.s, 1)); g.setAttribute('era', new THREE.Float32BufferAttribute(strips.yr, 1));
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.front = front;
    sh.vertexShader = `attribute float along; attribute float era; varying float vAlong; varying float vEra;\n${sh.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvAlong = along; vEra = era;');
    sh.fragmentShader = `uniform float front; varying float vAlong; varying float vEra;\n${sh.fragmentShader}`.replace('void main() {', 'void main() {\nif ((vEra > 30.0 && vAlong > front) || (vEra > 20.0 && vEra < 30.0 && vAlong < front)) discard;');
  };
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; mesh.frustumCulled = false; return mesh;
}

/* ── shapes built here. They all face +z, towards the road ── */
function made() {
  const group = (f) => { const g = new THREE.Group(), mats = {}; const b = (x, y, z, w, h, d, c, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), (mats[c] ??= Object.assign(new THREE.MeshBasicMaterial({ color: c === 'tint' ? 0xffffff : lin(c) }), { name: c === 'tint' ? 'car_paint' : '' }))); m.position.set(x, y + h / 2, z); m.rotation.y = ry; g.add(m); return m; }; f(b, g); return bake(g); };
  const gable = (b, x, y, z, w, h, d, c) => { const r = b(x, y, z, w, .1, d, c); r.geometry = new THREE.CylinderGeometry(.577, .577, w, 3).rotateX(-Math.PI / 2).rotateZ(0).rotateY(Math.PI / 2); r.geometry.computeBoundingBox(); const q = r.geometry.boundingBox; r.geometry.translate(0, -q.min.y, -(q.min.z + q.max.z) / 2).scale(1, h / (q.max.y - q.min.y), d / (q.max.z - q.min.z)); r.position.y = y; return r; };
  return {
    // a terrace house: two floors, a tiled roof, a car porch and a gate
    house: group((b) => {
      b(0, 0, -3, 7, 6.2, 9, 'tint'); gable(b, 0, 6.2, -3, 7.2, 2.2, 10.4, '#c4553e'); b(0, 2.9, 3.6, 6.8, .25, 4.6, '#b04a36'); for (const x of [-3.2, 3.2]) b(x, 0, 5.6, .28, 2.9, .28, WHITE);
      b(-1.6, .1, 1.55, 1.1, 2.2, .12, '#7a4a2b'); b(1.3, .9, 1.55, 2.2, 1.3, .12, '#5f7f95'); for (const x of [-1.7, 1.7]) { b(x, 4, 1.55, 1.7, 1.3, .12, '#5f7f95'); b(x, 3.85, 1.6, 1.9, .15, .3, WHITE); }
      for (const x of [-3.45, 3.45]) b(x, 0, 5, .16, 1.2, 7, '#e8e2d4'); b(-2.6, 0, 8.5, 1.8, 1.2, .16, '#e8e2d4'); b(.9, .1, 8.5, 5, 1, .08, '#2f3a44'); b(-2.6, 1.2, 8.4, 1.6, .5, .5, '#4c8f55');
    }),
    // a block of flats with walkways along the front and washing on them
    ...Object.fromEntries([['flatsRed', RED], ['flatsBlue', BUS], ['flatsYellow', YEL], ['flatsGreen', BIKE]].map(([k, end]) => [k, group((b) => {
      const F = 10, W = 40; b(0, 0, 0, W, F * 3.1 + 1, 9, '#f0e6d2'); for (const s of [-1, 1]) b(s * (W / 2 + 1.6), 0, 0, 3.4, F * 3.1 + 4, 10, end); b(0, F * 3.1 + 1, 0, W + 1, 1, 10, end);
      for (let f = 0; f < F; f++) { const y = f * 3.1 + .4; b(0, y, 4.55, W, 2.2, .1, '#7f8f98'); b(0, y - .3, 5.2, W, 1.05, 1.3, f % 2 ? '#fbf3e2' : '#e9dcc2'); for (let i = 0; i < 6; i++) if ((i * 7 + f * 5) % 4 < 2) b(-17 + i * 6.8, y + .1, 5.95, 1.5, .8, .1, [RED, BUS, YEL, WHITE, BIKE][(i + f) % 5]); }
      b(0, 0, 5.4, W, 3, 1.6, '#c9b893'); for (let i = 0; i < 6; i++) b(-15 + i * 6, .1, 6.2, 3.6, 2.3, .1, '#2f3a44');
    })])),
    mall: group((b) => {
      b(0, 0, -10, 58, 17, 30, '#f7f2e8'); b(0, 17, -10, 59, 1, 31, RED); b(-17, 0, 5.4, 22, 13, 1.4, '#7fb6d9'); b(17, 0, 5.4, 22, 13, 1.4, '#7fb6d9');
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) b(s * (8 + i * 3.7), 0, 6.2, .22, 13, .22, WHITE); for (const y of [4.2, 8.6]) for (const s of [-1, 1]) b(s * 17, y, 6.2, 22, .3, .3, WHITE);
      b(0, 0, 4, 11, 20, 5, RED); b(0, 0, 6.6, 7.4, 5, .3, '#fff3c4'); b(0, 5.2, 8.4, 12, .5, 5, WHITE); for (const [x, c] of [[-24, RED], [-13, YEL], [13, BIKE], [24, BUS]]) b(x, 6.4, 6.7, 2.4, 5.6, .14, c);
    }),
    school: group((b) => {
      b(0, 0, -4, 38, 7.4, 8, '#fff4d6'); b(0, 7.4, -4, 39.4, .5, 10.4, BUS); gable(b, 0, 7.9, -4, 39, 2, 10, '#c4553e'); for (const y of [.1, 3.8]) { b(0, y, .1, 36, 2.6, .1, '#6f8794'); b(0, y - .1, .9, 38, .9, .16, BIKE); } b(0, 3.5, .6, 38, .3, 2, WHITE); for (let i = 0; i < 9; i++) b(-18.4 + i * 4.6, 0, 1.4, .3, 7.4, .3, WHITE);
      b(12, 0, 12, .16, 9, .16, '#c9ccd0'); b(13.2, 7.4, 12, 2.4, 1.4, .06, RED); b(12.7, 8.1, 12.05, 1.2, .7, .06, BUS);
    }),
    office: group((b) => { b(0, 0, 0, 18, 30, 14, 'tint'); for (let f = 0; f < 8; f++) for (const z of [-7.05, 7.05]) b(0, 1.2 + f * 3.6, z, 16.4, 2, .1, '#5f8fb0'); for (let f = 0; f < 8; f++) for (const x of [-9.05, 9.05]) b(x, 1.2 + f * 3.6, 0, .1, 2, 12.4, '#5f8fb0'); b(0, 30, 0, 18.6, .8, 14.6, WHITE); b(4, 30.8, 0, 5, 2.2, 5, '#c9ccd0'); }),
    play: group((b) => { b(0, 0, 0, 12, .12, 9, '#d9a35c'); b(-2.6, .1, 0, 2.4, 1.7, 2.4, RED); b(-2.6, 3.2, 0, 2.8, .3, 2.8, YEL); for (const x of [-3.6, -1.6]) for (const z of [-1, 1]) b(x, 0, z, .16, 3.3, .16, WHITE); const s = b(.6, .9, 0, 4, .16, 1.2, BUS); s.rotation.z = -.42; for (const z of [-2.4, 2.4]) b(4, 0, z, .16, 2.6, .16, BIKE); b(4, 2.6, 0, .2, .2, 5, BIKE); for (const z of [-1, 1]) { b(4, .6, z, .8, .12, .5, INK); b(4, .7, z, .05, 1.9, .05, '#c9ccd0'); } }),
    twin: group((b, g) => { for (const x of [-17, 17]) { for (const [r, h, y] of [[11, 70, 0], [9.4, 22, 70], [7.4, 16, 92], [4.8, 12, 108], [2.2, 14, 120]]) { const m = b(x, y, 0, 1, h, 1, '#cfdbe2'); m.geometry = new THREE.CylinderGeometry(r * .92, r, h, 12); } for (let i = 1; i < 14; i++) { const m = b(x, i * 6.6, 0, 1, .9, 1, '#8fa9b8'); m.geometry = new THREE.CylinderGeometry(i > 10 ? 9.7 : 11.2, i > 10 ? 9.7 : 11.2, .9, 12); } b(x, 134, 0, .5, 12, .5, WHITE); } b(0, 56, 0, 24, 3.4, 3, '#dfe8ec'); }),
    tower: group((b) => { b(0, 0, 0, 22, 74, 20, 'tint'); for (let f = 0; f < 18; f++) { b(0, 2 + f * 4, 0, 22.3, 1.9, 20.3, '#6f93a8'); } b(0, 74, 0, 14, 7, 12, 'tint'); }),
    carFar: group((b) => { b(0, .3, 0, 1.85, .62, 4.4, 'tint'); b(0, .92, -.25, 1.6, .52, 2.3, INK); b(0, 1.44, -.3, 1.5, .08, 1.7, 'tint'); for (const x of [-.8, .8]) for (const z of [-1.4, 1.4]) b(x, 0, z, .24, .6, .62, INK); }),
    pole: group((b) => { b(0, 0, 0, .14, 2.9, .14, '#8d969e'); b(0, 2.3, 0, .7, .7, .1, BUS); b(0, 2.5, .06, .46, .3, .02, WHITE); }),
    lamp: group((b) => { b(0, 0, 0, .16, 7, .16, '#5b6570'); b(1.1, 6.9, 0, 2.4, .12, .16, '#5b6570'); b(2.1, 6.75, 0, .7, .14, .3, '#fff3c4'); }),
    bench: group((b) => { b(0, .4, 0, 2, .1, .6, '#a8713f'); for (const x of [-.8, .8]) b(x, 0, 0, .1, .4, .5, '#5b6570'); }),
    court: group((b) => { b(0, 0, 0, 22, .08, 13, '#2f7fc4'); for (const [x, z, w, d] of [[0, 6.4, 22, .16], [0, -6.4, 22, .16], [-10.9, 0, .16, 13], [10.9, 0, .16, 13], [0, 0, .16, 13]]) b(x, .05, z, w, .05, d, WHITE); for (const s of [-1, 1]) { for (const z of [-1.6, 1.6]) b(s * 10.9, 0, z, .14, 2, .14, WHITE); b(s * 10.9, 2, 0, .14, .14, 3.3, WHITE); } }),
  };
}
const INK = '#1b2127';

/* ── what stands where ── */
const items = [], movers = [], used = [];
function put(shape, s, lat, o = {}) {
  const p = at(s, lat), it = { shape, S: s, x: p.x, z: p.z, y: o.y ?? 0, s: Array.isArray(o.s) ? o.s : [o.s ?? 1, o.s ?? 1, o.s ?? 1], r: p.h + (o.r ?? 0) * Math.PI / 180, c: o.c ? lin(o.c) : null, year: o.year ?? 0, k: 1, step: o.step };
  items.push(it); if (o.step) movers.push(it); return it;
}
const box = (s, lat, w, h, d, c, o = {}) => put('box', s, lat, { ...o, s: [w, h, d], c }); // w across the road, d along it
/** A building facing the road. w along the road, d back from it. Left out when it would sit on the road or on another building. */
function build(shape, s, lat, w, d, o = {}) {
  const side = Math.sign(lat), face = -side * 90 + (o.turn ?? 0), p = at(s, lat), t = [Math.sin(p.h), Math.cos(p.h)], n = [Math.cos(p.h), -Math.sin(p.h)], pts = [];
  for (let i = -1; i <= 1; i += .5) for (let j = -1; j <= 1; j += .5) pts.push([p.x + t[0] * i * w / 2 + n[0] * j * d / 2, p.z + t[1] * i * w / 2 + n[1] * j * d / 2]);
  if (pts.some(([x, z]) => clear(x, z) < (o.gap ?? 14.6)) || used.some(([a, b, q]) => pts.some(([x, z]) => Math.abs((x - a) * q.t[0] + (z - b) * q.t[1]) < q.w / 2 - .2 && Math.abs((x - a) * q.n[0] + (z - b) * q.n[1]) < q.d / 2 - .2))) return null;
  used.push([p.x, p.z, { t, n, w, d }]); return put(shape, s, lat, { ...o, r: face });
}
const tree = (s, lat, size = .5, year = 0) => { const p = at(s, lat); if (clear(p.x, p.z) < 7.9 || used.some(([a, b, q]) => Math.abs((p.x - a) * q.t[0] + (p.z - b) * q.t[1]) < q.w / 2 + 1 && Math.abs((p.x - a) * q.n[0] + (p.z - b) * q.n[1]) < q.d / 2 + 1)) return; put('tree', s, lat, { s: size * (.85 + rnd() * .35), r: rnd() * 360, year }); };
const parked = (s, lat, r = 0, year = 0) => put('car', s, lat, { r, c: pick(CARS), y: .05, year });
/** people strolling up and down a stretch of path */
function stroll(s0, s1, lat, year, who = pick(PEOPLE), v = 1.2 + rnd() * .3, off = rnd()) {
  const len = s1 - s0, q = {}; put(who, s0, lat, { year, y: .16, step: (t, it) => { const p = ((t * v / len + off * 2) % 2 + 2) % 2, f = p < 1 ? p : 2 - p; it.S = s0 + len * f; at(it.S, lat, q); it.x = q.x; it.z = q.z; it.r = q.h + (p < 1 ? 0 : Math.PI); it.y = .16 + Math.abs(Math.sin(t * 5 + off * 9)) * .05; } });
}
function ride(shape, s0, s1, lat, dir, v, year, off) { const len = s1 - s0, q = {}; put(shape, s0, lat, { year, y: .14, step: (t, it) => { const p = (((t * v / len + off) % 1) + 1) % 1; it.S = dir > 0 ? s0 + len * p : s1 - len * p; at(it.S, lat, q); it.x = q.x; it.z = q.z; it.r = q.h + (dir > 0 ? 0 : Math.PI); it.edge = clamp(Math.min(p, 1 - p) * len / 5); } }); }

function layout() {
  // road, lanes and paths
  strip(S0, S1, -7.8, 7.8, .06, ROAD); strip(S0, S1, -.14, .14, .08, YEL, 26); strip(S0, S1, -.45, .45, .2, '#cfd3d5', 36);
  for (const d of [-1, 1]) {
    const e = (a, b, y, c, year) => strip(S0, S1, d * a, d * b, y, c, year);
    dashes(S0, S1, d * 4.05, 8, 3, .16, .08, WHITE, 26); strip(S0, S1, d * 7.5, d * 7.62, .08, WHITE, 26);
    e(7.8, 14, .04, '#b9ab8c', 26); e(9.8, 11.4, .1, '#b8b3a6', 26);          // a strip of path in the dust
    e(4.1, 7.7, .085, BUS, 36); dashes(S0, S1, d * 5.9, 34, 6, .5, .1, WHITE, 36); e(7.8, 14, .12, NEW, 36); e(8.7, 10.5, .15, BIKE, 36); dashes(S0, S1, d * 9.6, 7, 2.4, .14, .165, WHITE, 36); e(10.9, 11.3, .15, YEL, 36);
  }
  for (const z of ZEBRAS) {
    for (let i = 0; i < 8; i++) { const a = -7.2 + i * 1.92; strip(z - 2, z + 2, a, a + .95, .09, i % 2 ? '#a9adb0' : '#8d9296', 26); strip(z - 2.2, z + 2.2, a, a + .95, .26, WHITE, 36); }
    strip(z - 3.4, z + 3.4, -7.7, 7.7, .24, '#c4553e', 36);
    put('sign', z - 7, 8.2, { y: 2.9, r: 180, year: 36 }); box(z - 7, 8.2, .14, 2.6, .14, '#8d969e', { year: 36 });
  }
  // stops: a pole and a puddle, then a proper one
  for (const h of STOPS) {
    put('pole', h.s + 3, 9.2, { year: 26 }); strip(h.s - 2.4, h.s + 1.6, 8, 9.6, .07, '#6d8797', 26);
    strip(h.s - 9, h.s + 9, 7.8, 13.6, .2, NEW, 36); strip(h.s - 9, h.s + 9, 7.9, 8.3, .215, YEL, 36); put('shelter', h.s + 1, 11.9, { r: -90, y: .18, year: 36 }); put('planter', h.s - 7, 12.4, { s: .7, y: .18, year: 36 });
  }
  const both = (s0, s1, step, f) => { for (let s = s0; s < s1; s += step) for (const d of [1, -1]) f(s, d); };

  // 1. the taman: terrace houses, porches with cars, a corner playground
  build('play', 118, 23, 13, 10); build('surau', 146, -25, 13, 12); 
  both(-84, 172, 7.02, (s, d) => { const h = build('house', s, d * 23.4, 6.9, 13, { c: pick(WALLS), gap: 14 }); if (h && rnd() < .5) parked(s, d * 18.6, 90 * d); });
  both(-84, 172, 7.02, (s, d) => build('house', s, d * 46, 6.9, 13, { c: pick(WALLS), turn: 180, gap: 14 }));
  // 2. shop lots, with food stalls and a mamak
  for (const s of [212, 237, 262, 287, 312]) { build('shoplot', s, 21.5, 24.4, 10.4, { turn: -90, gap: 14 }); build('shoplot', s, -21.5, 24.4, 10.4, { turn: -90, gap: 14 }); }
  for (const s of [206, 224, 300, 318]) build('shops', s, -37, 18, 9, { gap: 20 });
  for (const s of [230, 243, 285, 298]) put('stall', s, -13.4, { r: 90, year: 36, y: .1 });
  for (let s = 205; s < 326; s += 5.6) if (Math.abs(s - 262) > 9) { parked(s, 12.9, 90, 26); parked(s + 2, -12.9, 90, 26); }
  // 3. the park with its lake, and a school across the road
  build('school', 505, -30, 40, 18, { gap: 18 }); build('court', 505, -52, 23, 14); build('play', 480, 30, 13, 10); build('court', 440, 36, 23, 14); build('wakaf', 520, 26, 5, 5, { s: 1.3 });
  const lake = at(392, 58); items.push({ shape: 'cyl', S: 392, x: lake.x, z: lake.z, y: .02, s: [62, .06, 44], r: lake.h, c: lin('#8cb765'), year: 0, k: 1 }, { shape: 'cyl', S: 392, x: lake.x, z: lake.z, y: .05, s: [54, .08, 36], r: lake.h, c: lin('#5f9fb8'), year: 0, k: 1 }); used.push([lake.x, lake.z, { t: [1, 0], n: [0, 1], w: 56, d: 56 }]);
  for (let i = 0; i < 80; i++) tree(338 + rnd() * 250, (rnd() < .72 ? 1 : -1) * (17 + rnd() * 48), .5); for (let i = 0; i < 5; i++) put('bench', 420 + i * 24, 16, { r: 90, y: .02 });
  // 4. the mall, a car park that shrinks, and offices
  build('mall', 690, 33, 60, 32, { gap: 15 }); for (const [s, c] of [[610, '#d8e3ea'], [636, '#f0d9b8'], [746, '#e6efd6']]) build('office', s, 26, 20, 15, { c });
  for (const s of [650, 676, 702, 728]) build('shoplot', s, -21.5, 24.4, 10.4, { turn: -90, gap: 14 }); for (const [s, c] of [[656, '#d8e3ea'], [690, '#f3cfc0'], [724, '#f0e6d2']]) build('office', s, -44, 20, 15, { c });
  // 5. flats with a shared garden, a masjid, more homes
  for (const [s, c] of [[836, 'Red'], [884, 'Blue'], [932, 'Yellow']]) build('flats' + c, s, 34, 45, 13, { gap: 18 }); for (const [s, c] of [[850, 'Green'], [900, 'Red']]) build('flats' + c, s, 64, 45, 13, { gap: 18 });
  build('mosque', 884, -36, 22, 22, { s: .72, gap: 17 }); box(884, -30, 36, .1, 40, NEW, { y: .02 }); for (const s of [866, 902]) for (const l of [-17, -26, -35, -46]) put('tree', s, l, { s: .42, r: s + l * 9 }); build('court', 918, -52, 23, 14); build('play', 822, -44, 13, 10); for (let i = 0; i < 26; i++) tree(800 + rnd() * 170, -(18 + rnd() * 50), .5); for (const s of [828, 846]) build('shoplot', s, -21.5, 24.4, 10.4, { turn: -90, gap: 14 }); both(930, 984, 7.02, (s, d) => build('house', s, d * 23.4, 6.9, 13, { c: pick(WALLS), gap: 14 }));
  for (let s = 818; s < 960; s += 2.8) if (Math.abs(s - 880) > 10) { if (rnd() < .85) parked(s, 17.4, 90, 26); } for (const s of [824, 850, 912, 940]) { put('wakaf', s, 18.4, { year: 36, r: 90 }); } for (const s of [838, 926]) put('play', s, 19, { r: -90, year: 36, s: .8 });
  // 6. the station, the line over the road, and KL
  const st = build('station', END + 4, 41, 50, 46, { turn: 90, gap: 14 }); if (st) st.y = .1; else console.warn('drive: no room for the station');
  build('twin', 1420, -52, 62, 26, { gap: 20 }); build('play', 1150, 24, 13, 10); build('court', 1186, 30, 23, 14); for (const s of [1140, 1168, 1200]) for (const l of [18, 34, 46]) tree(s, l, .46);
  const PALE = ['#d8e3ea', '#f0d9b8', '#e6efd6', '#f3cfc0', '#f0e6d2', '#dfe3e6'], STEEL = ['#c7d5dd', '#e4d8c4', '#cfdbe2', '#dfe3e6'];
  both(1000, 1470, 25, (s, d) => { if (rnd() < .34) build('shoplot', s, d * 21.5, 24.4, 10.4, { turn: -90, gap: 14 }); else build('office', s, d * 25, 20, 15, { c: pick(PALE), gap: 15 }); });
  both(1020, 1490, 31, (s, d) => { if (rnd() < .8) build('tower', s, d * (54 + rnd() * 14), 23, 21, { c: pick(STEEL), gap: 22, s: [1, .55 + rnd() * .75, 1] }); });
  // green all along: a few trees now, a shaded street later
  for (let s = S0 + 6; s < S1 - 6; s += 13) for (const d of [1, -1]) { const near = STOPS.some((h) => Math.abs(h.s - s) < 13) || ZEBRAS.some((z) => Math.abs(z - s) < 9); if (!near) { put('tree', s, d * 12.6, { s: .3 + rnd() * .1, r: rnd() * 360, year: 36, y: .1 }); if (s % 3 < 1) tree(s, d * 14.6, .4, 26); } if (!near && Math.round(s) % 2) put('lamp', s + 6, d * 8.2, { r: d > 0 ? 180 : 0 }); }
  for (let i = 0; i < 150; i++) tree(S0 + rnd() * (S1 - S0), (rnd() < .5 ? 1 : -1) * (30 + rnd() * 70), .62);
  // life on the paths
  for (let s = 0; s < 1380; s += 46) { for (const d of [1, -1]) { stroll(s, s + 34, d * 11.9, 36); stroll(s + 8, s + 40, d * 12.6, 36); } stroll(s, s + 30, (s % 92 ? 1 : -1) * 10.6, 26); }
  for (let i = 0; i < 18; i++) { ride('bike', 0, 1400, 9.6, 1, 4.6, 36, i / 18); ride('bike', 0, 1400, -9.6, -1, 4.6, 36, i / 18 + .04); }
}

/* ── the scene ── */
export async function createTown(scene, shadows) {
  layout(); const front = { value: S0 - 50 };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2200).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: lin(GRASS) })); ground.position.set(430, 0, -120); ground.receiveShadow = true; scene.add(ground, stripMesh(front));
  // the train over the road by the last stop
  const p = at(END + 30), line = new THREE.Group(); line.position.set(p.x, 0, p.z); line.rotation.y = p.h + Math.PI / 2; scene.add(line);
  const slab = (x, y, z, w, h, d, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: lin(c) })); m.position.set(x, y, z); m.castShadow = shadows; m.receiveShadow = true; line.add(m); };
  slab(0, 9.4, 0, 9, 1.4, 420, '#dfe3e5'); for (const x of [-4.4, 4.4]) slab(x, 10.6, 0, .3, 1, 420, WHITE); for (const z of [-190, -150, -110, -70, -34, 34, 70, 110, 150, 190]) slab(0, 4.4, z, 2.6, 8.8, 3, '#c3c7c9');
  const train = new THREE.Group(); line.add(train);

  const geo = { ...shapes(), ...made() }, sets = {}, mat = new THREE.MeshLambertMaterial({ vertexColors: true }), many = mat.clone(), white = new THREE.Color(1, 1, 1);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), pv = new THREE.Vector3(), sv = new THREE.Vector3(), frustum = new THREE.Frustum(), ball = new THREE.Sphere();
  const make = (k, list, max = list.length) => { const m = new THREE.InstancedMesh(geo[k], many, Math.max(1, max)); m.frustumCulled = false; m.receiveShadow = true; m.castShadow = shadows; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.setColorAt(0, white); m.count = 0; /* after the colours, which are sized by count */ const g = geo[k]; g.computeBoundingSphere(); const b = g.boundingSphere; m.userData = { list, r: b.radius + Math.hypot(b.center.x, b.center.z), y: b.center.y }; sets[k] = m; scene.add(m); };
  const pop = (k) => (k >= 1 ? 1 : k <= 0 ? 0 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2);

  const town = {
    geo, mat, items,
    /** 2036 behind s, 2026 ahead of it */
    setFront(s) { front.value = s; for (const it of items) if (it.year) { const p = clamp((s - it.S) / (it.step ? 3 : 14) + .5); it.k = it.year === 36 ? pop(clamp(p * 1.8 - .8)) : 1 - clamp(p * 2); } },
    move(t) { for (const it of movers) it.step(t, it); train.position.z = ((t * 13) % 420) - 210; train.visible = Math.abs(train.position.z) < 185; },
    /** cars: [{ x, z, r, y, c, k }], drawn with the parked ones */
    draw(cam, s, cars, far, detail) {
      cam.updateMatrixWorld(); frustum.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
      for (const k in sets) {
        const mesh = sets[k], u = mesh.userData, out = mesh.instanceMatrix.array, big = u.r > 30; let n = 0;
        const one = (it) => {
          if (k === 'car' && Math.abs(it.S - s) > detail) return; if (k === 'carFar' && Math.abs(it.S - s) <= detail) return;
          const f = (it.k ?? 1) * (it.edge ?? 1); if (f < .01 || (!big && Math.abs(it.S - s) > far)) return;
          const a = it.s ?? [1, 1, 1], r = u.r * Math.max(a[0], a[1], a[2]); ball.center.set(it.x, it.y + u.y * a[1], it.z); ball.radius = r + Math.min(r, 34) * .8; if (!frustum.intersectsSphere(ball)) return;
          Q.setFromAxisAngle(UP, it.r); M.compose(pv.set(it.x, it.y, it.z), Q, sv.set(a[0] * f, a[1] * f, a[2] * f)).toArray(out, n * 16); const c = it.c ?? white; mesh.instanceColor.setXYZ(n, c.r, c.g, c.b); n++;
        };
        for (const it of u.list) one(it); if (k === 'car' || k === 'carFar') for (const it of cars) one(it);
        mesh.count = n; mesh.visible = n > 0; mesh.instanceMatrix.updateRange.count = n * 16; mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = n > 0;
      }
    },
  };
  const kinds = [...new Set(items.map((i) => i.shape))], of = (k) => items.filter((i) => i.shape === k), extra = 180;
  for (const k of kinds) if (geo[k]) make(k, of(k)); make('carFar', of('car'), of('car').length + extra);
  const fetchOne = async (k) => { const [f, node] = MODELS[k].split('#'); try { const g = await load(f); geo[k] = bake(node ? g.scene.getObjectByName(node) : g.scene); } catch (e) { console.warn('drive: could not load', f, e); } };
  town.ready = Promise.all([...new Set([...kinds.filter((k) => !geo[k]), ...PEOPLE, 'bus', 'car', 'train'])].map(async (k) => { await fetchOne(k); if (geo[k] && (kinds.includes(k) || k === 'car')) make(k, of(k), of(k).length + (k === 'car' ? extra : 0)); }))
    .then(() => { if (geo.train) { const m = new THREE.Mesh(geo.train, mat); m.position.y = 10.1; m.castShadow = shadows; train.add(m); } });
  return town;
}
export const carColour = () => lin(pick(CARS));

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

/*
 * Everything in the scene is an item: one instance of a shared shape, with a year it belongs to (26, 36 or both).
 * Items are listed in build(); flipping the year grows one set and shrinks the other, starting at the stop you're on.
 * Metres. x runs home to KL, -z is north, y is up. Traffic keeps left.
 */
const BASE = '/3d/';
export const EDGE = { x0: -134, x1: 214, z0: -92, z1: 26 };
export const lin = (c) => new THREE.Color(c).convertSRGBToLinear();
const items = [], movers = [];

/** add(shape, x, z, { y, s: size or [w, h, d], r: degrees, c: colour, year, grow: 'x' | 'y' }) */
function add(shape, x, z, o = {}) {
  const s = o.s ?? 1, it = { shape, x, z, y: o.y ?? 0, s: Array.isArray(s) ? s : [s, s, s], r: (o.r ?? 0) * Math.PI / 180, c: o.c ? lin(o.c) : null, year: o.year ?? 0, grow: o.grow, k: 1, move: o.move };
  items.push(it); if (o.move) movers.push(it);
  return it;
}
const box = (x, z, w, h, d, c, o = {}) => add('box', x, z, { ...o, s: [w, h, d], c });
/** flat strip whose top sits at y */
const flat = (x, z, w, d, c, y, o = {}) => add('box', x, z, { ...o, s: [w, .3, d], c, y: y - .3 });

const ROAD = '#39414a', PAVE = '#b8b3a6', NEW = '#eadfc8', GRASS = '#7fa35c', DEEP = '#4c8f55', TACT = '#f5b518', WHITE = '#f4f5f5', BUS = '#0b55c4', BIKE = '#11875f', RED = '#d92332', BRICK = '#c4553e';
const CARS = ['#d92332', '#eef0f1', '#8b98a3', '#0b55c4', '#2f3a44', '#eef0f1', '#c9ccd0'];
const RAILS = [-60.5, -70.5], PAST = 70; // how far the road and rails carry on beyond the letters
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = (a) => a[Math.floor(rnd() * a.length)];
const tree = (x, z, s = .5, year = 0) => add('tree', x, z, { s: s * (.9 + rnd() * .25), r: rnd() * 360, year });
export const PEOPLE = ['Ped_Student', 'Ped_Worker', 'Ped_Grandmother', 'Ped_Child', 'Ped_Parent_Stroller', 'Ped_Wheelchair'];
const person = (x, z, r, year, who, y = .2) => add(who ?? pick(PEOPLE), x, z, { r, year, y });
/** someone walking back and forth between two points */
function walker(who, a, b, year, speed = 1.3, at = rnd(), y = .2) {
  const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), r = Math.atan2(dx, dz);
  add(who, a[0], a[1], { year, y, move: (t, it) => {
    const p = ((t * speed / len + at * 2) % 2 + 2) % 2, f = p < 1 ? p : 2 - p;
    it.x = a[0] + dx * f; it.z = a[1] + dz * f; it.r = p < 1 ? r : r + Math.PI; it.y = y + (who === 'Ped_Wheelchair' ? 0 : Math.abs(Math.sin(t * speed * 2.6 + at * 9)) * .06);
  } });
}
function zebra(x, z, along, len, y, year, raised) {
  const w = 5, n = Math.floor(len / 1.7);
  if (raised) flat(x, z, along === 'x' ? len : w + 2.4, along === 'x' ? w + 2.4 : len, BRICK, y - .02, { year });
  for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 1.7; along === 'x' ? flat(x + o, z, .9, w, '#fbfbfa', y, { year }) : flat(x, z + o, w, .9, '#fbfbfa', y, { year }); }
}
const planter = (x, z, r, year) => { box(x, z, r ? 6.4 : 1.7, .35, r ? 1.7 : 6.4, NEW, { year }); add('planter', x, z, { r, s: .72, year, y: .2 }); };
const sign30 = (x, z, year) => { box(x, z, .14, 2.6, .14, '#8d969e', { year }); add('sign', x, z, { y: 2.9, year }); };

/** west: how far the main road carries on past the home street, for the opening of the home page ride. */
function build(west = 0, extra) {
  items.length = movers.length = 0; seed = 11;
  // the ride has no edges: the land runs on past the letters, and horizon() fades it into the sky
  const { x0, x1, z0, z1 } = EDGE, xa = x0 - west - (west ? PAST : 0), W = x1 - xa, cx = (xa + x1) / 2, D = z1 - z0, cz = (z0 + z1) / 2;
  if (!west) box(cx, cz, W, 7, D, '#6e5a45', { y: -7.3 });
  flat(cx, cz, W, D, GRASS, 0);

  // main road: 28 m between sidewalks in both years
  const RW = W, rx = cx;
  flat(rx, 0, RW, 28, ROAD, .06);
  for (const s of [-1, 1]) {
    flat(rx, s * 17, RW, 6, PAVE, .16);
    for (const l of [4, 7.4, 10.8]) for (let x = xa + 4; x < x1; x += 9) flat(x, s * l, 3, .16, WHITE, .09, { year: 26 });
    flat(rx, s * 9.8, RW, 3.5, BUS, .1, { year: 36, grow: 'x' }); flat(rx, s * 12.75, RW, 2.2, TACT, .1, { year: 36, grow: 'x' });
    flat(rx, s * 17, RW, 6, NEW, .2, { year: 36, grow: 'x' }); flat(rx, s * 15.4, RW, 2, BIKE, .23, { year: 36, grow: 'x' });
    for (let x = xa + 9; x < x1 - 6; x += 14) box(x, s * 7.7, 11, .55, .5, DEEP, { year: 36 });
    for (let x = xa + 4; x < x1; x += 9) flat(x, s * 4.4, 3, .16, WHITE, .09, { year: 36 });
  }
  flat(rx, 0, RW, .3, WHITE, .09, { year: 26 });
  for (let x = xa + 9; x < x1 - 6; x += 14) { box(x, 0, 11, .4, 1.5, NEW, { year: 36 }); box(x, 0, 10.6, .7, 1, DEEP, { year: 36 }); }

  // railway along the back. Both station models carry their own 50 m of track, so the line stops at x 23 and carries on at x 73.
  flat(cx, -65.5, W, 15, '#8f897c', .08); flat(cx, -65.5, W, 4.4, DEEP, .3);
  for (const z of RAILS) for (const [a, b] of [[xa, 23], [73, x1]]) { for (const o of [-.75, .75]) box((a + b) / 2, z + o, b - a, .3, .16, '#4a525a'); for (let x = a + 1.5; x < b; x += 3) box(x, z, .5, .2, 2.4, '#6b6256'); }
  for (const [a, b] of [[xa, 22], [74, x1]]) box((a + b) / 2, -57.6, b - a, 1.3, .7, DEEP);

  // 1. home street
  const H = -98;
  flat(H, -35.5, 8, 41, ROAD, .06); flat(H, -53, 15, 6, ROAD, .061);
  for (const s of [-1, 1]) {
    flat(H + s * 6, -35, 4, 30, PAVE, .16); flat(H + s * 6, -35, 4, 30, NEW, .2, { year: 36, grow: 'z' });
    for (let i = 0; i < 5; i++) {
      const z = -25 - i * 7.4, c = ['#efe3cd', '#e8c98f', '#cfe0d4', '#f0d8cc', '#dfe6ea'][(i + (s > 0 ? 2 : 0)) % 5];
      box(H + s * 15, z, 10, 5.6, 7.1, c); add('roof', H + s * 15, z, { y: 5.6, s: [11, 2.4, 7.4], c: BRICK });
      box(H + s * 9.95, z + 1.6, .2, 2.2, 1.3, '#6e4a32'); box(H + s * 9.95, z - 1.3, .2, 1.4, 2.2, '#2f6f9e', { y: 1 }); box(H + s * 9.95, z, .2, 1.3, 4.4, '#2f6f9e', { y: 3.6 });
    }
    for (let i = 0; i < 4; i++) add('car', H + s * 5.1, -26 - i * 8.6 - (s > 0 ? 3 : 0), { r: s > 0 ? 180 : 0, c: pick(CARS), y: .14, year: 26 });
    for (let i = 0; i < 3; i++) { const z = -27 - i * 9.2; box(H + s * 3.3, z, 1.7, .35, 3.4, NEW, { year: 36 }); box(H + s * 3.3, z, 1.2, .5, 2.9, DEEP, { year: 36 }); tree(H + s * 3.3, z, .36, 36); }
  }
  for (const [a, b] of [[-103.6, -31], [-92.8, -44], [-104, -47]]) flat(a, b, 1.5, 1.6, '#4a3f35', .19, { year: 26 });
  flat(H, -17, 8, 6.4, ROAD, .22, { year: 26 }); flat(H, -16.9, 8.2, 6.2, NEW, .21, { year: 36 }); flat(H, -18.7, 24, .5, TACT, .24, { year: 36 });
  zebra(H, -42, 'x', 8, .24, 36, true); sign30(H + 5.2, -22, 36);
  for (const [w, z, sp] of [['Ped_Grandmother', -17.6, .8], ['Ped_Wheelchair', -18.2, 1], ['Ped_Child', -17.2, 1.2]]) walker(w, [H - 11, z], [H + 11, z], 36, sp);
  walker('Ped_Student', [H - 7, -42.6], [H + 7, -42.6], 36, 1); walker('Ped_Parent_Stroller', [H - 7, -41], [H + 7, -41], 36, .9);
  walker('Ped_Student', [H - 2, -50], [H - 2, -24], 26, 1.2, .3, .1); walker('Ped_Grandmother', [H + 2.2, -24], [H + 2.2, -50], 26, .8, .7, .1);
  add('car', H, -23.4, { c: RED, y: .1, year: 36 });
  // the masjid, beside the houses, with its own way in from the sidewalk
  const Q = -126.5;
  flat(Q, -42, 15, 21, PAVE, .14); flat(Q, -26, 6, 13, PAVE, .14); flat(Q, -42, 15, 21, NEW, .19, { year: 36, grow: 'z' }); flat(Q, -26, 6, 13, NEW, .19, { year: 36, grow: 'z' });
  add('mosque', Q, -45, { s: .42, y: .15 });
  for (const s of [-1, 1]) { tree(Q + s * 5.6, -28, .34); for (const z of [-23, -26]) box(Q + s * 3.6, z, .7, .7, 2.4, DEEP); }
  for (let i = 0; i < 4; i++) add('moto', Q - 5.6 + i * 1.3, -34, { r: 180, y: .15, year: 26 });
  walker('Ped_Worker', [Q - 1.2, -20], [Q - 1.2, -37], 0, 1.1); walker('Ped_Grandmother', [Q + 1.2, -36], [Q + 1.2, -20], 0, .8); walker('Ped_Wheelchair', [Q + .2, -20], [Q + .2, -36], 36, 1);
  // homes across the railway. Their road runs along the tracks to the back of the station
  const B0 = -136, B1 = 12;
  flat((B0 + B1) / 2, -77.6, B1 - B0, 6, ROAD, .06); flat((B0 + B1) / 2, -81.6, B1 - B0, 2, PAVE, .15); flat((B0 + B1) / 2, -81.6, B1 - B0, 2, NEW, .19, { year: 36 });
  for (let x = B0 + 4; x < B1; x += 9) flat(x, -77.6, 3, .16, WHITE, .09);
  [[-124, 5, '#efe3cd', RED], [-101, 7, '#dfe6ea', BUS], [-78, 4, '#f0d8cc', BIKE], [-55, 6, '#efe3cd', TACT], [-32, 5, '#cfe0d4', RED], [-9, 7, '#dfe6ea', BUS]].forEach(([x, n, c, k]) => {
    const h = n * 3.1; box(x, -87.2, 17, h, 7, c); box(x, -87.2, 17.6, .7, 7.6, k, { y: h }); box(x + 7, -83.6, 2.2, h + 1.6, 1, k);
    for (let i = 0; i < n; i++) { box(x - 1.6, -83.65, 13, 1.3, .12, '#2f6f9e', { y: i * 3.1 + 1.2 }); if (i) box(x - 1.6, -83.2, 13.4, .8, .9, WHITE, { y: i * 3.1 + .2 }); }
    tree(x + 11.6, -86, .42);
  });
  for (const x of [-113, -66, -20]) add('car', x, -76.2, { r: 90, c: pick(CARS), y: .1 });
  for (let i = 0; i < 4; i++) walker(PEOPLE[i], [-122 + i * 32, -81.6], [-98 + i * 32, -81.6], 0, 1.1, undefined, .2);
  // 2036: a bridge with a lift at each end, from the homes to the masjid
  box(Q - 4.5, -66.3, 3.4, .5, 25, WHITE, { y: 7, year: 36 }); box(Q - 4.5, -66.3, 4, .3, 26, BIKE, { y: 10.4, year: 36 });
  for (const s of [-1, 1]) { box(Q - 4.5 + s * 1.65, -66.3, .12, 1.1, 25, '#7fb6d9', { y: 7.5, year: 36 }); box(Q - 4.5, -66.3 + s * 12.6, 3.6, 11, 2.6, BUS, { year: 36 }); for (const z of [-73.6, -65.5, -57]) box(Q - 4.5 + s * 1.6, z, .2, z < -60 && z > -70 ? 7 : 10.4, .2, WHITE, { year: 36 }); }
  walker('Ped_Parent_Stroller', [Q - 4.8, -56], [Q - 4.8, -76], 36, .9, undefined, 7.5); walker('Ped_Student', [Q - 4, -76], [Q - 4, -56], 36, 1.2, undefined, 7.5);

  // 2. the big car park
  const P = -51;
  flat(P, -39, 50, 36, ROAD, .08, { year: 26 }); flat(P, -39, 50, 36, '#8cb765', .1, { year: 36 });
  box(P + 8, -52.5, 33, 7.5, 9, '#eef0f1'); box(P + 8, -47.9, 33.4, 2, .4, BUS, { y: 5 }); box(P + 8, -47.9, 15, 3.4, .2, '#7fb6d9', { y: .1 });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 16; i++) { const x = P - 21 + i * 2.8, z = -24.5 - r * 7.6; flat(x - 1.4, z, .14, 5, WHITE, .11, { year: 26 }); if (rnd() < .27) add('car', x, z, { r: rnd() < .5 ? 0 : 180, c: pick(CARS), y: .1, year: 26 }); }
  for (let l = 0; l < 4; l++) { box(P - 17.5, -49, 13, .5, 16, WHITE, { y: 3 + l * 3, year: 36 }); box(P - 17.5, -40.9, 13, .9, .3, l % 2 ? BIKE : TACT, { y: 3.5 + l * 3, year: 36 }); for (let i = 0; i < 4; i++) add('car', P - 22 + i * 3, -44.5, { r: i % 2 * 180, c: pick(CARS), y: l * 3 + (l ? .5 : .1), year: 36 }); }
  for (const x of [-23.6, -11.4]) for (const z of [-56.6, -49, -41.4]) box(P + x, z, .6, 15, .6, WHITE, { year: 36 });
  for (let i = 0; i < 3; i++) box(P - 17.5, -52 + i * 3, 11, .5, 2, DEEP, { y: 12.5, year: 36 });
  // cafes in a curve round a garden, with a wide gap so the hypermarket's own front stays in view
  const CX = P + 5, CZ = -29;
  add('cyl', CX, CZ, { s: [13, .1, 13], y: .1, c: NEW, year: 36 }); add('cyl', CX, CZ, { s: [11.6, .1, 11.6], y: .14, c: '#79b457', year: 36 });
  add('cyl', CX, CZ, { s: [5, .1, 5], y: .2, c: NEW, year: 36 }); add('cyl', CX, CZ, { s: [3.8, .1, 3.8], y: .26, c: '#6fb3cf', year: 36 });
  for (let i = 0; i < 5; i++) { const a = i * 1.257; add('cyl', CX + Math.cos(a) * 1.1, CZ + Math.sin(a) * 1.1, { s: [.16, 1.5, .16], y: .3, c: WHITE, year: 36 }); }
  [6, 29, 52, 128, 151, 174].forEach((d, i) => {
    const a = d * Math.PI / 180, r = d - 90, h = i % 2 ? 3 : 5.2, at = (R) => [CX + R * Math.cos(a), CZ - R * Math.sin(a)];
    box(...at(10.8), 4.3, h, 3.8, ['#e8d3ae', WHITE, '#d9a07a'][i % 3], { r, y: .1, year: 36 }); box(...at(10.8), 4.6, .3, 4.1, i % 2 ? DEEP : '#c4553e', { r, y: h + .1, year: 36 });
    box(...at(8.85), 3.4, 1.7, .12, '#ffd48a', { r, y: .3, year: 36 }); box(...at(8.2), 4, .16, 1.5, [RED, BIKE, TACT, BUS, RED, TACT][i], { r, y: 2.3, year: 36 });
    for (const s of [-.11, .11]) { const x = CX + 7.3 * Math.cos(a + s), z = CZ - 7.3 * Math.sin(a + s); add('cyl', x, z, { s: [.12, 1.7, .12], y: .1, c: '#8d969e', year: 36 }); add('cone', x, z, { s: [1.5, .5, 1.5], y: 1.7, c: s > 0 ? WHITE : RED, year: 36 }); }
    person(...at(6.3), r, 36, undefined, .1);
  });
  flat(P + 19.5, -40.3, 10, 7, '#2f7fc4', .16, { year: 36 }); // futsal court
  for (const [x, z, w, d] of [[19.5, -37, 9.6, .16], [19.5, -43.6, 9.6, .16], [14.7, -40.3, .16, 6.6], [24.3, -40.3, .16, 6.6], [19.5, -40.3, .16, 6.6]]) flat(P + x, z, w, d, WHITE, .19, { year: 36 });
  for (const s of [-1, 1]) { for (const z of [-41.4, -39.2]) box(P + 19.5 + s * 4.7, z, .16, 1.7, .16, WHITE, { year: 36 }); box(P + 19.5 + s * 4.7, -40.3, .16, .16, 2.3, WHITE, { y: 1.7, year: 36 }); }
  for (const [x, z] of [[16.5, -39], [19, -42], [22, -39.5]]) walker('Ped_Student', [P + x, z], [P + x + 1.4, z - 1], 36, 2, undefined, .18);
  for (const x of [-12, 18.5, 23]) add('stall', P + x, -25, { r: 180, s: 1.1, y: .1, year: 36 });
  box(P - 17.5, -36.4, 8, 3, 1.4, WHITE, { year: 36 }); box(P - 17.5, -35.5, 8.6, .8, 3.4, BIKE, { y: 3, year: 36 }); // recycling wall
  [BUS, RED, '#8d969e', BIKE, TACT].forEach((c, i) => { box(P - 20.5 + i * 1.5, -35.66, 1.2, 1, .1, c, { y: .9, year: 36 }); });
  person(P - 19, -34.2, 180, 36, 'Ped_Grandmother', .1); person(P - 16, -34, 180, 36, 'Ped_Wheelchair', .1);
  for (const [x, z] of [[-24, -36], [-24, -26], [-10.5, -31], [-9.5, -41], [23.5, -31], [19, -33]]) tree(P + x, z, .5, 36);
  for (let i = 0; i < 6; i++) person(P - 9 + i * 4, -22.6 - rnd(), rnd() * 360, 36, undefined, .1);

  // 3. main road: stop, shops, footbridge
  for (const x of [-12, 7]) add('shops', x, -30, { y: .1 }); flat(-2.5, -24, 40, 9, PAVE, .14); flat(-2.5, -24, 40, 9, NEW, .19, { year: 36 });
  add('shelter', 2, -17.6, { y: .16 }); add('shelter', -9, 17.6, { r: 180, y: .16, year: 36 });
  add('bridge', 19.5, 0, { r: 90, s: [1.16, 1, 1] });
  for (let i = 0; i < 7; i++) person(-1.5 + i * 1.15, -16.2 - (i % 2) * .7, 0, 26, PEOPLE[i % 6], .16);
  for (let i = 0; i < 3; i++) person(.5 + i * 1.5, -16.9, 0, 36, PEOPLE[i], .2);
  for (const [w, z] of [['Ped_Worker', -19], ['Ped_Parent_Stroller', -20], ['Ped_Wheelchair', -21.2], ['Ped_Grandmother', 18.4]]) walker(w, [-26, z], [28, z], 36, 1.2);
  for (let x = x0 + 12; x < x1 - 8; x += 13) for (const s of [-1, 1]) if (!(s < 0 && (Math.abs(x - H) < 9 || Math.abs(x - 2) < 8 || Math.abs(x - 126) < 9 || Math.abs(x - 158) < 8)) && Math.abs(x - 19.5) > 7) tree(x, s * 18.6, .34, 36);

  // 4. station
  const T = 48;
  flat(T, -24, 46, 8, ROAD, .1, { year: 26 }); flat(T, -24, 46, 8, NEW, .15, { year: 36 });
  add('stationOld', T, -51, { r: 90, year: 26 }); add('station', T, -51, { r: 90, year: 36 });
  add('blockA', 90, -44, { r: 0, year: 36 }); add('blockC', 24, -81, { year: 36, s: .8 }); add('blockB', 62, -82, { year: 36, s: .8 });
  flat(90, -40, 32, 36, '#a99f8a', .08, { year: 26 }); for (let i = 0; i < 9; i++) add('car', 80 + (i % 5) * 4.6, -28 - Math.floor(i / 5) * 9, { c: pick(CARS), y: .1, year: 26 });
  flat(90, -40, 34, 40, NEW, .12, { year: 36 });
  for (const x of [72, 84]) add('walkway', x, -24.5, { r: 90, year: 36, y: .15 });
  for (const [x, z] of [[30, -23.5], [38, -23], [58, -23], [68, -24], [106, -26], [106, -38], [74, -40]]) tree(x, z, .45, 36);
  for (let i = 0; i < 8; i++) walker(PEOPLE[i % 6], [34 + i * 3.4, -21.5 - (i % 3)], [60 + i * 3, -22 - (i % 4)], 36, 1 + rnd() * .4);
  person(46, -21, 0, 26); person(50, -21.5, 0, 26);

  // 5. KL
  const K = 126;
  // the street goes round the block: in from the main road, along the railway, and back out past the towers
  const K2 = 158, BACK = -52.5;
  flat(K, -35, 11, 42, ROAD, .06); flat((K + K2) / 2, BACK, K2 - K + 9, 7.4, ROAD, .062); flat(K2, -35, 9, 42, ROAD, .06);
  for (const [x, w] of [[K, 11], [K2, 9]]) flat(x, -17, w, 6.4, ROAD, .22, { year: 26 }); // the road runs straight through the sidewalk
  flat(K - 8.5, -36.5, 6, 39, PAVE, .15); flat(K - 8, -36.5, 5, 39, NEW, .2, { year: 36, grow: 'z' });
  flat(K + 8.5, -34, 6, 28, PAVE, .15); flat(K + 8, -34, 5, 28, NEW, .2, { year: 36, grow: 'z' });
  flat(K2 - 6, -34, 3, 28, PAVE, .15); flat(K2 - 6, -34, 3, 28, NEW, .2, { year: 36, grow: 'z' });
  for (let z = -22; z > -47; z -= 6) { flat(K, z, .18, 2.8, WHITE, .1); flat(K2, z, .18, 2.8, WHITE, .1); }
  for (let x = K + 9; x < K2 - 5; x += 6) flat(x, BACK, 2.8, .18, WHITE, .1);
  for (const [x, w] of [[K - 2.7, 4.6], [K2 - 2.2, 3.6]]) flat(x, -20.6, w, .35, WHITE, .1); // stop lines
  const tower = (x, z, w, h, d, c, g) => { box(x, z, w, h, d, c); for (let y = 2; y < h - 1.5; y += 3.2) box(x, z, w + .3, 1.5, d + .3, g, { y }); box(x, z, w * .9, .6, d * .9, DEEP, { y: h, year: 36 }); box(x, z, w * .5, 1.6, d * .5, '#aeb6bd', { y: h, year: 26 }); };
  tower(K - 18, -32, 12, 26, 12, '#eef0f1', '#2f6f9e'); tower(K - 18, -50, 12, 38, 12, '#e8d3ae', '#39414a'); tower(K + 18, -29, 12, 20, 10, '#efe3cd', '#11875f'); tower(K + 18, -43, 12, 32, 11, '#dfe6ea', '#0b55c4');
  for (const x of [K - 9, K + 7]) { let y = 0; for (const [w, h] of [[10, 34], [8.4, 14], [6.4, 9], [4, 6]]) { add('cyl', x, -80, { s: [w, h, w], y, c: '#d3dbe1' }); for (let b = 2; b < h; b += 3.4) add('cyl', x, -80, { s: [w * 1.03, 1.1, w * 1.03], y: y + b, c: '#7f97a8' }); y += h; } add('cone', x, -80, { s: [1.6, 13, 1.6], y, c: '#eef0f1' }); }
  box(K - 1, -80, 7, 2, 2.4, '#d3dbe1', { y: 24 });
  add('cyl', K + 28, -78, { s: [4, 44, 4], c: '#e9e4d8' }); add('cyl', K + 28, -78, { s: [11, 5, 11], y: 42, c: '#d8b25a' }); add('cone', K + 28, -78, { s: [2.4, 20, 2.4], y: 47, c: RED });
  for (let i = 0; i < 2; i++) for (const s of [-1, 1]) if ((i + (s > 0)) % 2) { const z = -24 - i * 9.4; box(K + s * 3.6, z, 3.6, .35, 6.6, NEW, { year: 36 }); box(K + s * 3.6, z, 2.8, .5, 5.8, DEEP, { year: 36 }); tree(K + s * 3.6, z, .42, 36); }
  zebra(K, -38.4, 'x', 11, .24, 36, true); flat(K, -16.9, 11.2, 6.2, NEW, .21, { year: 36 }); flat(K2, -16.9, 9.2, 6.2, NEW, .21, { year: 36 }); sign30(K + 6.6, -21.6, 36);
  for (let i = 0; i < 6; i++) walker(PEOPLE[i], [K - 9, -36.6 - (i % 4) * 1.1], [K + 9, -37 - (i % 4) * 1.1], 36, .9 + rnd() * .4);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) walker(PEOPLE[(i * 2 + (s > 0)) % 6], [K + s * 9, -22], [K + s * 9.4, -44], 36, 1.1);
  // 2026: a few cars, driven fast round the block
  const LOOP = [[K - 2.7, -14.5], [K - 2.7, BACK - 1.8], [K2 + 2.2, BACK - 1.8], [K2 + 2.2, -14.5]];
  const sides = [0, 1, 2].map((i) => { const [a, b] = LOOP[i], [c, d] = LOOP[i + 1]; return { a, b, dx: Math.sign(c - a), dz: Math.sign(d - b), len: Math.abs(c - a) + Math.abs(d - b) }; }), round = sides.reduce((s, q) => s + q.len, 0);
  for (let i = 0; i < 6; i++) add('car', K, -30, { c: pick(CARS), y: .1, year: 26, move: (n, it) => {
    const p = (n * 13 + i * round / 6) % round; let q = 0, d = p; while (q < 2 && d > sides[q].len) d -= sides[q++].len;
    const s = sides[q]; it.x = s.a + s.dx * d; it.z = s.b + s.dz * d; it.r = Math.atan2(s.dx, s.dz); it.y = it.z > -20.4 ? .24 : .1; it.edge = Math.min(1, p / 4, (round - p) / 4);
  } });
  person(K + 9, -40, -90, 26); person(K + 9, -42, -90, 26, 'Ped_Wheelchair');
  add('car', K - 2.6, -25, { r: 180, c: '#0b55c4', y: .1, year: 36 }); add('car', K + 2.6, -32, { c: WHITE, y: .1, year: 36 }); add('car', K2 + 2.2, -36, { c: RED, y: .1, year: 36 });

  // 6. power, on its own headland behind the railway, well away from the road
  const N = 184, Z = -72; box(182, -118, 64, 7, 52, '#6e5a45', { y: -7.3 }); flat(182, -118, 64, 52, GRASS, 0);
  flat(207, cz - 26, 14, D + 52, '#3f93bd', .05); for (const z of [-128, -104, -84, -44, -30, 6]) flat(205, z, .5, 9, '#9fd0e6', .08);
  flat(N - 8, -42 + Z, 46, 40, '#a99f8a', .08); flat(152, -112, 6, 5, ROAD, .1);
  box(N - 6, -50 + Z, 20, 13, 12, '#8b98a3', { year: 26 }); box(N + 8, -48 + Z, 9, 20, 9, '#6b757f', { year: 26 });
  for (const x of [-14, -3]) { add('cyl', N + x, -61.5 + Z, { s: [3.6, 40, 3.6], c: '#dfe2e4', year: 26 }); for (const y of [26, 34]) add('cyl', N + x, -61.5 + Z, { s: [3.8, 4, 3.8], y, c: RED, year: 26 }); for (let i = 0; i < 4; i++) add('ball', N + x + 2 + i * 4.4, -61.5 + Z - i, { y: 42 + i * 3.4, s: 4 + i * 1.9, c: '#5b6168', year: 26 }); }
  for (const [x, z, w] of [[-13, -32, 11], [-3, -30, 9], [6, -33, 12]]) add('cone', N + x, z + Z, { s: [w, w * .5, w], c: '#23282e', year: 26 });
  for (const x of [-19, 2]) { add('cooling', N + x, -55 + Z, { c: '#eef0f1', year: 36 }); for (let i = 0; i < 3; i++) add('ball', N + x + i * 3.6, -55 + Z - i, { y: 26 + i * 3.2, s: 6.6 + i * 1.8, c: '#ffffff', year: 36 }); }
  add('cyl', N - 14, -35 + Z, { s: [11, 9, 11], c: '#eadfc8', year: 36 }); add('dome', N - 14, -35 + Z, { y: 9, s: [11, 9, 11], c: '#eadfc8', year: 36 }); box(N, -35 + Z, 14, 6, 9, '#0b55c4', { year: 36 }); box(N, -35 + Z, 14.3, 1, 9.3, WHITE, { y: 4, year: 36 });
  // the power walks to the railway
  for (const [x, z] of [[N - 7, -94], [N - 7, -80]]) { box(x, z, .6, 15, .6, '#8d969e'); for (const y of [10, 13]) box(x, z, 7, .4, .4, '#8d969e', { y }); }
  box(N - 7, -53, 9, 3.4, 5, WHITE); box(N - 7, -53, 9.4, .5, 5.4, BUS, { y: 3.4 });
  for (const [x, z] of [[-17, -30], [-17, -42], [-12, -30], [2, -26], [10, -38], [-4, -42], [12, -52], [-31, -98], [-31, -122], [14, -98], [13, -116]]) tree(N + x, z, .5);
  for (const [x, z] of [[-14, -48], [6, -47], [12, -28]]) tree(N + x, z, .5, 36);

  // empty bits get trees in both years
  for (const [x, z] of [[92, -80], [148, -80], [-22, -45], [-6, -48], [12, -46], [-80, -30]]) tree(x, z, .55);

  // traffic. Each lane is a queue that wraps around at the ends.
  const L = RW - 6, wrap = (v) => ((v % L) + L) % L + xa + 3;
  const drive = (shape, z, dir, at, speed, year, c, y = .1) => add(shape, 0, z, { r: dir * 90, c, y, year, move: (t, it) => { it.x = wrap(at + dir * speed * t); it.edge = Math.min(1, (it.x - xa - 3) / 5, (x1 - 3 - it.x) / 5); } });
  for (const s of [-1, 1]) {
    [2.2, 5.7, 9.1, 12.4].forEach((l, k) => { for (let i = 0, a = k * 3; a < L - 8; i++) { const bus = k === 2 && i % 13 === 6; drive(bus ? 'bus' : 'car', s * l, -s, -s * a, 1.5 + k * .12, 26, bus ? null : pick(CARS)); a += bus ? 13 : 7.6 + rnd() * 5; if (bus) continue; } });
    [2.7, 6].forEach((l, k) => { for (let a = k * 14; a < L - 10; a += 27 + rnd() * 18) drive('car', s * l, -s, -s * a, 8 + k, 36, pick(CARS)); });
    for (let a = 10; a < L; a += 86) drive('bus', s * 9.8, -s, -s * a, 9.5, 36);
    for (let a = 0; a < L; a += 24 + rnd() * 9) drive('moto', s * 12.75, -s, -s * a, 9, 36);
    for (let a = 5; a < L; a += 34 + rnd() * 9) drive('bike', s * 15.4, -s, -s * a, 4.2, 36, null, .24);
    for (let a = 5; a < L; a += 40 + rnd() * 9) drive('moto', s * 7.4, -s, -s * a, 5, 26);
  }
  for (const [z, d, a] of [[RAILS[0], 1, 20], [RAILS[1], -1, 190]]) drive('train', z, d, a, 15, 0, null, .4);
  if (west) opening(x0 - west, x0);
  extra?.(add, PEOPLE);
}

/** People and things on the letter street. The letters are in street.js. */
function opening(xa, xb) {
  const a = xa + 5, b = xb - 6;
  // 2026: cars and crates on the covered walk, so people take the road
  for (let x = a + 4; x < b; x += 11 + rnd() * 4) add('car', x, -15.4, { r: 90, c: pick(CARS), y: .16, year: 26 });
  for (let i = 0; i < 9; i++) walker(PEOPLE[i % 6], [a + 6 + i * 9, -13.3], [a + 16 + i * 9, -13.3], 26, .9, undefined, .1);
  // 2036: clear, level and shared
  for (let i = 0; i < 14; i++) walker(PEOPLE[(i * 5) % 6], [a + i * 5.6, -18.9 - (i % 3) * .6], [a + 14 + i * 5.6, -18.9 - (i % 3) * .6], 36, .8 + rnd() * .5);
  for (let i = 0; i < 6; i++) walker(PEOPLE[i], [a + 8 + i * 13, 17.8], [a + 20 + i * 13, 17.8], 36, 1.1);
  for (let x = a + 3; x < b; x += 9) { tree(x, -30 - rnd() * 4, .5, x % 2 > 1 ? 0 : 36); tree(x + 4, 21.5, .2, 36); }
  // a green edge along the railway, and a few trees past it
  for (let x = a - 50; x < b; x += 13) tree(x + rnd() * 4, -50 - rnd() * 4, .5);
  for (let x = a - 60; x < EDGE.x1 - 70; x += 17) tree(x + rnd() * 8, -98 - rnd() * 34, .6);
  // your bus: the yellow line is always at its nose
  hero = add('bus', 0, -9.8, { r: 90, y: .1, move: (t, it) => { it.x = lead - 6.6; if (lane !== null) it.z = lane; it.edge = clamp01((it.x - xa + PAST - 4) / 5) * clamp01((EDGE.x1 - 7 - it.x) / 5); } });
}
const clamp01 = (v) => Math.max(0, Math.min(1, v));
let hero = null, lead = -1e4, lane = null; // lane: set when a player drives the bus (drive.js)

/* ── shapes ── */
export const MODELS = {
  car: 'map/kl_sedan', bus: 'map/rapidkl_750_bus', train: 'map/kl_lrt_train_set', moto: 'kl_motorbike_rider', bike: 'kl_bicycle_rider', tree: 'malaysian_rain_tree#Rain_Tree', planter: 'roadside_flower_planter',
  shops: 'malaysian_shophouse_row', shelter: 'kl_bus_shelter', bridge: 'kl_jejantas_bridge', station: 'kl_station_grand', stationOld: 'kl_station_old', walkway: 'kl_covered_walkway',
  blockA: 'kl_tod_blocks#TOD_Block_A', blockB: 'kl_tod_blocks#TOD_Block_B', blockC: 'kl_tod_blocks#TOD_Block_C',
  mosque: 'malaysian_street_life#Blue_Mosque_Silhouette', stall: 'malaysian_street_life#Pasar_Malam_Stall', wakaf: 'malaysian_street_life#Wakaf_Pavilion',
  shoplot: 'kl_shoplot_row', surau: 'malaysian_street_life#Surau_Landmark', mamak: 'malaysian_street_life#Mamak_Corner',
  ...Object.fromEntries(PEOPLE.map((p) => [p, 'kl_pedestrians#' + p])),
};
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const files = {}; export const load = (f) => (files[f] ??= loader.loadAsync(`${BASE}assets/models/${f}.glb`));

/** One geometry with the material colours baked into vertices. `tint` parts stay white so an instance colour shows. */
export function bake(root) {
  const pos = [], nor = [], col = [], v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), one = new THREE.Color(1, 1, 1);
  root.updateMatrixWorld(true); const inv = new THREE.Matrix4().makeTranslation(-root.position.x, -root.position.y, -root.position.z);
  root.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material, g = o.geometry, p = g.attributes.position, idx = g.index, mtx = inv.clone().multiply(o.matrixWorld);
    const paint = /car_paint/.test(m.name) ? one : m.color.clone(); if (m.emissive && m.emissiveIntensity) paint.add(m.emissive.clone().multiplyScalar(.6)); paint.r = Math.min(1, paint.r); paint.g = Math.min(1, paint.g); paint.b = Math.min(1, paint.b);
    const n = idx ? idx.count : p.count, P = [a, b, c], flip = mtx.determinant() < 0;
    for (let i = 0; i < n; i += 3) {
      for (let k = 0; k < 3; k++) { const j = i + (flip ? 2 - k : k); P[k].fromBufferAttribute(p, idx ? idx.getX(j) : j).applyMatrix4(mtx); }
      v.copy(b).sub(a).cross(c.clone().sub(a)).normalize();
      for (const q of P) { pos.push(q.x, q.y, q.z); nor.push(v.x, v.y, v.z); col.push(paint.r, paint.g, paint.b); }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
function plain(g, flatShade) { const k = lin('#ffffff'), n = g.index ? g.toNonIndexed() : g, out = []; if (flatShade) n.computeVertexNormals(); for (let i = 0; i < n.attributes.position.count; i++) out.push(k.r, k.g, k.b); n.setAttribute('color', new THREE.Float32BufferAttribute(out, 3)); return n; }
function signGeometry() {
  const g = new THREE.Group(), add2 = (r, d, c) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, 24).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: lin(c) })); g.add(m); return m; };
  add2(.8, .1, RED); add2(.6, .16, WHITE);
  const bar = (x, y, w, h) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .22), new THREE.MeshBasicMaterial({ color: lin('#14191f') })); m.position.set(x, y, 0); g.add(m); };
  for (const y of [-.28, 0, .28]) bar(-.24, y, .32, .1); bar(-.1, 0, .1, .6); for (const y of [-.28, .28]) bar(.24, y, .32, .1); for (const x of [.1, .38]) bar(x, 0, .1, .6);
  return bake(g);
}
export function shapes() {
  const T = THREE, up = (g) => g.translate(0, .5, 0), roof = new T.CylinderGeometry(.577, .577, 1, 3).rotateX(-Math.PI / 2);
  roof.computeBoundingBox(); const bb = roof.boundingBox; roof.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, 0).scale(1 / (bb.max.x - bb.min.x), 1 / (bb.max.y - bb.min.y), 1);
  const cool = new T.LatheGeometry([[8, 0], [6.4, 6], [5.2, 13], [4.9, 18], [5.5, 24], [4.9, 24], [4.4, 18]].map(([x, y]) => new T.Vector2(x, y)), 28);
  return {
    box: plain(up(new T.BoxGeometry(1, 1, 1))), cyl: plain(up(new T.CylinderGeometry(.5, .5, 1, 18))), cone: plain(up(new T.ConeGeometry(.5, 1, 18))),
    dome: plain(new T.SphereGeometry(.5, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2)), ball: plain(new T.IcosahedronGeometry(.5, 1)), roof: plain(roof, true), cooling: plain(cool), sign: signGeometry(),
  };
}

/** Land, road and rails carrying on past the map and fading out, so the ride never shows an edge. */
function horizon(xa) {
  const { x1, z0, z1 } = EDGE, KEEP = 40, FADE = 150, pos = [], col = [];
  const alpha = (x, z) => { const d = Math.hypot(Math.max(xa - x, x - x1, 0), Math.max(z0 - z, z - z1, 0)), k = Math.max(0, Math.min(1, 1 - (d - KEEP) / FADE)); return k * k * (3 - 2 * k); };
  const sheet = (xs, zs, y, c) => { c = lin(c); for (let i = 1; i < xs.length; i++) for (let j = 1; j < zs.length; j++) for (const [a, b] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const x = xs[i - 1 + a], z = zs[j - 1 + b]; pos.push(x, y, z); col.push(c.r, c.g, c.b, alpha(x, z)); } };
  const steps = (a, b, s) => { const n = Math.ceil((b - a) / s); return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n); };
  sheet(steps(xa - 190, x1 + 190, 20), steps(z0 - 190, z1 + 190, 20), -.015, GRASS);
  for (const [a, b] of [[xa - 190, xa], [x1, x1 + 190]]) for (const [z, w, y, c] of [[0, 28, .04, ROAD], [17, 6, .14, PAVE], [-17, 6, .14, PAVE], [-65.5, 15, .06, '#8f897c'], [-65.5, 4.4, .28, DEEP]]) sheet(steps(a, b, 19), [z - w / 2, z + w / 2], y, c);
  const g = new THREE.BufferGeometry(), up = new Float32Array(pos.length); for (let i = 1; i < up.length; i += 3) up[i] = 1;
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(up, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false })); m.receiveShadow = true; m.frustumCulled = false; m.renderOrder = -1; return m;
}

/* ── instances ── */
export async function createWorld(scene, shadows, west, extra) {
  hero = lane = null; build(west, extra); if (west) scene.add(horizon(EDGE.x0 - west - PAST));
  const use = items, kinds = [...new Set(use.map((i) => i.shape))], geo = shapes(), sets = {};
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.FrontSide }), white = new THREE.Color(1, 1, 1), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), pv = new THREE.Vector3(), sv = new THREE.Vector3();
  const make = (k) => {
    const list = use.filter((i) => i.shape === k), mesh = new THREE.InstancedMesh(geo[k], mat, list.length);
    mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.castShadow = shadows;
    const g = geo[k]; g.computeBoundingSphere(); const s = g.boundingSphere;
    // everything lives in `all`; cull() copies only what's on screen into the mesh
    mesh.userData = { list, all: new Float32Array(list.length * 16), seen: new Int32Array(list.length).fill(-1), r: s.radius + Math.hypot(s.center.x, s.center.z), y: s.center.y };
    list.forEach((it, i) => { it.i = i; it.mesh = mesh; mesh.setColorAt(i, it.c ?? white); });
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.count = 0;
    sets[k] = mesh; scene.add(mesh);
  };
  const place = (it) => {
    if (!it.mesh) return;
    const k = it.k * (it.edge ?? 1), [w, h, d] = it.s;
    it.off = k < .004; if (it.off) return;
    { Q.setFromAxisAngle(UP, it.r); sv.set(it.grow === 'z' ? w : w * k, it.grow ? h : h * k, it.grow === 'x' ? d : d * k); M.compose(pv.set(it.x + (it.slide ?? 0), it.y, it.z), Q, sv); }
    M.toArray(it.mesh.userData.all, it.i * 16);
  };
  let year = 0, focus = 0; const frustum = new THREE.Frustum(), ball = new THREE.Sphere();
  const pop = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2), clamp = (v) => Math.max(0, Math.min(1, v));
  const grow = (it) => {
    if (!it.year) return 1;
    const d = Math.min(1, Math.abs((it.grow === 'x' ? focus : it.x) - focus) / 190) * .5, p = clamp((year - d) / .5);
    return it.year === 36 ? pop(clamp(p * 1.7 - .7)) : 1 - clamp(p * 2);
  };
  let front = null;
  const side = (it) => {
    if (it.grow === 'x') { const w = it.s[0], k = clamp((front - it.x + w / 2) / w); it.slide = -w * (1 - k) / 2; return k; }
    const p = clamp((front - it.x) / (it.move ? 3 : 16) + .5); // traffic swaps right at the line, so no toy-sized buses
    return it.year === 36 ? pop(clamp(p * 1.8 - .8)) : 1 - clamp(p * 2);
  };
  const world = {
    /** y: 0 is 2026, 1 is 2036. The change spreads out from x. */
    setYear(y, x) { year = y; focus = x; for (const it of use) { const k = grow(it); if (k !== it.k || !it.set) { it.k = k; it.set = true; place(it); } } },
    /** 2036 on the home side of x, 2026 on the KL side. Moving things change as they cross it. */
    setFront(x) { front = x; if (lane === null) lead = x; for (const it of use) if (it.year || !it.set) { const k = it.year ? side(it) : 1; if (k !== it.k || !it.set) { it.k = k; it.set = true; place(it); } } },
    /** nose of the player's bus, and its lane */
    setBus(x, z) { lead = x; lane = z; },
    move(t) { for (const it of movers) { if (front === null && it.k < .004) continue; it.move(t, it); if (hero && it !== hero && it.z === -9.8 && Math.abs(it.x - hero.x) < 16) it.edge = 0; if (lane !== null && it !== hero && it.z === -9.1 && it.x > hero.x - 15 && it.x < hero.x + 9) it.edge = 0; if (front !== null && it.year) it.k = side(it); place(it); } },
    /** Call before every render. Things off screen, or not there that year, aren't drawn at all. */
    cull(cam) {
      cam.updateMatrixWorld(); frustum.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
      for (const k in sets) {
        const mesh = sets[k], u = mesh.userData, out = mesh.instanceMatrix.array; let n = 0, fresh = false;
        for (const it of u.list) {
          if (it.off) continue;
          const s = Math.max(it.s[0], it.s[1], it.s[2]), r = u.r * s;
          // a little extra, because tall things just out of view still throw a shadow into it
          ball.center.set(it.x + (it.slide ?? 0), it.y + u.y * it.s[1], it.z); ball.radius = r + Math.min(r, 40) * .8;
          if (!frustum.intersectsSphere(ball)) continue;
          const a = it.i * 16, b = n * 16; for (let j = 0; j < 16; j++) out[b + j] = u.all[a + j];
          if (u.seen[n] !== it.i) { u.seen[n] = it.i; const c = it.c ?? white; mesh.instanceColor.setXYZ(n, c.r, c.g, c.b); fresh = true; }
          n++;
        }
        mesh.count = n; mesh.visible = n > 0; mesh.instanceMatrix.updateRange.count = n * 16; mesh.instanceMatrix.needsUpdate = n > 0; if (fresh) mesh.instanceColor.needsUpdate = true;
      }
    },
    items: use,
  };
  kinds.filter((k) => geo[k]).forEach(make);
  world.ready = Promise.all(kinds.filter((k) => !geo[k]).map(async (k) => {
    const [f, node] = MODELS[k].split('#');
    try { const g = await load(f); geo[k] = bake(node ? g.scene.getObjectByName(node) : g.scene); make(k); for (const it of use) if (it.shape === k) { it.move?.(0, it); it.k = front === null ? grow(it) : it.year ? side(it) : 1; place(it); } }
    catch (e) { console.warn('map: could not load', f, e); }
  }));
  return world;
}

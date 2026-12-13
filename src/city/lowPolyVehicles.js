import * as THREE from 'three';
import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Procedural low-poly "toy model" vehicles and people. Each builder returns a THREE.Group shaped like the glTF scene it replaces:
 * one merged mesh per material (so a model costs a handful of draw calls), the same material NAMES the scene code looks for
 * (car_paint, Body, Rider_Clothes, paint_blue / paint_red, tail-light materials with an emissive colour, ...), the model's
 * front on +z, its right-hand (door) side on +x, and its lowest point at y = 0 (prepGLB would ground it anyway).
 * Palette: cobalt, red, emerald, sandstone, amber. No purple, no magenta.
 */

const COBALT = 0x0047ab, RED = 0xd92332, EMERALD = 0x0e7c59, SANDSTONE = 0xd6cbb8, AMBER = 0xffb259;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _e = new THREE.Euler();
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _z = new THREE.Vector3(0, 0, 1);

function mat(name, color, o = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.roughness ?? 0.6, metalness: o.metalness ?? 0.05, flatShading: true });
  m.name = name;
  if (o.emissive !== undefined) { m.emissive = new THREE.Color(o.emissive); m.emissiveIntensity = o.intensity ?? 1; }
  if (o.opacity !== undefined) { m.transparent = true; m.opacity = o.opacity; m.depthWrite = false; }
  return m;
}

/** Collects geometry per material, then emits one mesh per material. */
class Parts {
  constructor(mats) { this.mats = mats; this.lists = {}; }
  put(matName, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    _e.set(rx, ry, rz); _q.setFromEuler(_e); _p.set(x, y, z);
    geo.applyMatrix4(_m.compose(_p, _q, _s));
    (this.lists[matName] || (this.lists[matName] = [])).push(geo);
    return geo;
  }
  /** a box of size w x h x l centred at (x, y, z) */
  box(matName, w, h, l, x, y, z, rx = 0, ry = 0, rz = 0) { return this.put(matName, new THREE.BoxGeometry(w, h, l), x, y, z, rx, ry, rz); }
  /** a box tapered towards the top (top face scaled by sx, sz) */
  taperedBox(matName, w, h, l, x, y, z, sx, sz) {
    const g = new THREE.BoxGeometry(w, h, l);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * sx); p.setZ(i, p.getZ(i) * sz); }
    g.computeVertexNormals();
    return this.put(matName, g, x, y, z);
  }
  /** a wheel with its axle along x */
  wheel(matName, r, thick, x, y, z, seg = 8) { return this.put(matName, new THREE.CylinderGeometry(r, r, thick, seg), x, y, z, 0, 0, Math.PI / 2); }
  /** a square-section bar from point a to point b (arrays of 3) */
  bar(matName, a, b, t, t2 = t) {
    _a.fromArray(a); _b.fromArray(b);
    const d = _b.clone().sub(_a), len = d.length();
    const g = new THREE.BoxGeometry(t, t2, len);
    _q.setFromUnitVectors(_z, d.normalize());
    _p.copy(_a).add(_b).multiplyScalar(0.5);
    g.applyMatrix4(_m.compose(_p, _q, _s));
    (this.lists[matName] || (this.lists[matName] = [])).push(g);
    return g;
  }
  sphere(matName, r, x, y, z, ws = 6, hs = 4) { return this.put(matName, new THREE.SphereGeometry(r, ws, hs), x, y, z); }
  /** Merge per material into a Group (`name` prefixes each mesh). */
  build(name) {
    const root = new THREE.Group();
    root.name = name;
    Object.keys(this.lists).forEach((k) => {
      const list = this.lists[k];
      const geo = list.length > 1 ? BufferGeometryUtils.mergeBufferGeometries(list, false) : list[0];
      list.forEach((g) => { if (g !== geo) g.dispose(); });
      const mesh = new THREE.Mesh(geo, this.mats[k]);
      mesh.name = name + '_' + k;
      root.add(mesh);
    });
    return root;
  }
}

/** Triangles in a group (indexed or not). */
export function countTriangles(root) {
  let n = 0;
  root.traverse((o) => { if (o.isMesh) n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; });
  return n;
}

// Shared material set for the motor vehicles (names match the old glTF exports, so every material lookup keeps working).
function vehicleMats() {
  return {
    paint_white: mat('paint_white', 0xf1ede2),
    paint_blue: mat('paint_blue', COBALT),
    paint_red: mat('paint_red', RED),
    foliage_emerald: mat('foliage_emerald', EMERALD),
    car_paint: mat('car_paint', 0xc8ccd2, { roughness: 0.45, metalness: 0.2 }),
    glass_dark: mat('glass_dark', 0x14212e, { roughness: 0.25, opacity: 0.55 }),
    glass_solid: mat('glass_dark', 0x1c2a38, { roughness: 0.25 }),
    metal_dark: mat('metal_dark', 0x23282e, { roughness: 0.7 }),
    metal_silver: mat('metal_silver', 0xa7b0b8, { roughness: 0.4, metalness: 0.3 }),
    tire_rubber: mat('tire_rubber', 0x15171a, { roughness: 0.9 }),
    emissive_headlight: mat('emissive_headlight', 0xe8f4ff, { emissive: 0xcfe6ff, intensity: 0.9 }),
    emissive_tail: mat('emissive_tail', 0xff1a24, { emissive: 0xff0a16, intensity: 1 }),
    emissive_amber: mat('emissive_amber', AMBER, { emissive: 0xffa21a, intensity: 1 }),
    emissive_cabin: mat('emissive_cabin', 0xfff0c8, { emissive: 0xffc878, intensity: 1 })
  };
}

/** RapidKL city bus, 11.8 long, 2.5 wide, 3.2 tall. Warm white body, cobalt lower band, dark window band, red rear lamps. */
export function buildLowPolyBus() {
  const P = new Parts(vehicleMats());
  const L = 11.6;                                         // body length (bumpers bring it to 11.8)
  // body shell
  P.box('paint_white', 2.5, 0.85, L, 0, 0.825, 0);        // lower body y .40 .. 1.25
  P.box('paint_blue', 2.53, 0.38, L - 0.1, 0, 0.59, 0);   // RapidKL cobalt lower band
  P.box('paint_red', 2.52, 0.08, L - 0.1, 0, 1.12, 0);    // red belt line
  P.box('paint_white', 2.5, 0.45, L, 0, 2.825, 0);        // roof y 2.60 .. 3.05
  P.box('metal_silver', 1.6, 0.18, 3.0, 0, 3.14, -1.2);   // roof air-con pod
  P.box('metal_dark', 2.3, 0.1, L - 0.2, 0, 0.45, 0);     // floor / chassis rail
  // window band (see-through, so the passengers show) and its pillars
  P.box('glass_dark', 2.46, 1.35, L - 0.04, 0, 1.925, 0);
  [-5.0, -3.0, -1.0, 1.0, 3.0, 4.8].forEach((z) => { P.box('paint_white', 0.1, 1.35, 0.16, 1.25, 1.925, z); P.box('paint_white', 0.1, 1.35, 0.16, -1.25, 1.925, z); });
  P.box('emissive_cabin', 2.0, 0.04, L - 1.2, 0, 2.55, 0);   // warm interior light strip
  // door (right-hand side, front)
  P.box('metal_dark', 0.05, 1.9, 1.15, 1.26, 1.4, 4.2);
  // front: bumper, headlights, destination board
  P.box('metal_dark', 2.5, 0.3, 0.14, 0, 0.5, 5.85);
  P.box('emissive_headlight', 0.4, 0.2, 0.06, 0.9, 0.95, 5.82); P.box('emissive_headlight', 0.4, 0.2, 0.06, -0.9, 0.95, 5.82);
  P.box('emissive_amber', 1.8, 0.2, 0.06, 0, 2.75, 5.8);
  // rear: bumper and red lamps (the LED sign is drawn over the rear window by scene.js)
  P.box('metal_dark', 2.5, 0.3, 0.14, 0, 0.5, -5.85);
  P.box('emissive_tail', 0.3, 0.3, 0.06, 1.0, 0.95, -5.82); P.box('emissive_tail', 0.3, 0.3, 0.06, -1.0, 0.95, -5.82);
  P.box('emissive_tail', 0.3, 0.12, 0.06, 0.55, 2.7, -5.82); P.box('emissive_tail', 0.3, 0.12, 0.06, -0.55, 2.7, -5.82);
  // mirrors
  P.box('metal_dark', 0.1, 0.45, 0.2, 1.42, 1.9, 5.6); P.box('metal_dark', 0.1, 0.45, 0.2, -1.42, 1.9, 5.6);
  // wheels
  [3.7, -3.5].forEach((z) => { P.wheel('tire_rubber', 0.52, 0.32, 1.12, 0.52, z); P.wheel('tire_rubber', 0.52, 0.32, -1.12, 0.52, z); });
  return P.build('RapidKL_Bus');
}

/** Sedan, about 4.5 x 1.8 x 1.45. Paint is the 'car_paint' material (tinted per car). */
export function buildLowPolySedan() {
  const P = new Parts(vehicleMats());
  P.box('car_paint', 1.8, 0.55, 4.5, 0, 0.575, 0);                    // body
  P.taperedBox('glass_solid', 1.56, 0.5, 2.5, 0, 1.1, -0.25, 0.86, 0.7);   // greenhouse
  P.box('car_paint', 1.34, 0.1, 1.75, 0, 1.4, -0.25);                  // roof
  P.box('emissive_headlight', 0.34, 0.14, 0.06, 0.62, 0.66, 2.24); P.box('emissive_headlight', 0.34, 0.14, 0.06, -0.62, 0.66, 2.24);
  P.box('emissive_tail', 0.4, 0.12, 0.06, 0.6, 0.7, -2.24); P.box('emissive_tail', 0.4, 0.12, 0.06, -0.6, 0.7, -2.24);
  P.box('metal_dark', 1.78, 0.16, 0.1, 0, 0.4, 2.2); P.box('metal_dark', 1.78, 0.16, 0.1, 0, 0.4, -2.2);
  [1.4, -1.4].forEach((z) => { P.wheel('tire_rubber', 0.33, 0.24, 0.83, 0.33, z, 6); P.wheel('tire_rubber', 0.33, 0.24, -0.83, 0.33, z, 6); });
  return P.build('Sedan');
}

/** Motorbike with a helmeted rider. 'Body' is tinted per bike, 'Rider_Clothes' stays the rider's. About 1.9 long, 1.65 tall. */
export function buildLowPolyMotorbike() {
  const mats = {
    Body: mat('Body', RED, { roughness: 0.45, metalness: 0.15 }),
    Seat_Tyres: mat('Seat_Tyres', 0x15171a, { roughness: 0.9 }),
    Metal: mat('Metal', 0x8a939b, { roughness: 0.4, metalness: 0.3 }),
    Rider_Clothes: mat('Rider_Clothes', COBALT),
    Rider_Skin: mat('Rider_Skin', 0xb87a52),
    Helmet: mat('Helmet', 0xe8e4da, { roughness: 0.35 }),
    Headlight: mat('Headlight', 0xfff0c8, { emissive: 0xffc878, intensity: 1 }),
    Taillight: mat('Taillight', 0xff1a24, { emissive: 0xff0a16, intensity: 1 })
  };
  const P = new Parts(mats);
  P.wheel('Seat_Tyres', 0.31, 0.13, 0, 0.31, 0.66); P.wheel('Seat_Tyres', 0.31, 0.15, 0, 0.31, -0.62);
  P.box('Body', 0.26, 0.24, 0.55, 0, 0.78, 0.18);              // tank
  P.box('Body', 0.24, 0.2, 0.5, 0, 0.7, -0.38);                // tail fairing
  P.box('Body', 0.2, 0.2, 0.16, 0, 0.9, 0.52);                 // front cowl
  P.box('Seat_Tyres', 0.26, 0.08, 0.55, 0, 0.86, -0.18);       // seat
  P.box('Metal', 0.24, 0.26, 0.34, 0, 0.45, 0.02);             // engine
  P.bar('Metal', [0.08, 0.31, 0.66], [0.07, 0.95, 0.44], 0.05); P.bar('Metal', [-0.08, 0.31, 0.66], [-0.07, 0.95, 0.44], 0.05);   // forks
  P.bar('Metal', [0, 0.4, 0.0], [0, 0.31, -0.62], 0.07);       // swing arm
  P.box('Metal', 0.62, 0.04, 0.04, 0, 1.0, 0.42);              // handlebar
  P.box('Headlight', 0.16, 0.14, 0.06, 0, 0.95, 0.62);
  P.box('Taillight', 0.18, 0.08, 0.05, 0, 0.78, -0.66);
  // rider, leaning slightly forward
  P.bar('Rider_Clothes', [0, 0.95, -0.2], [0, 1.4, 0.0], 0.34, 0.24);                                 // torso
  P.bar('Rider_Clothes', [0.15, 0.95, -0.18], [0.2, 0.7, 0.25], 0.14); P.bar('Rider_Clothes', [-0.15, 0.95, -0.18], [-0.2, 0.7, 0.25], 0.14);   // thighs
  P.bar('Rider_Clothes', [0.2, 0.7, 0.25], [0.2, 0.42, 0.14], 0.12); P.bar('Rider_Clothes', [-0.2, 0.7, 0.25], [-0.2, 0.42, 0.14], 0.12);       // shins
  P.bar('Rider_Clothes', [0.17, 1.35, 0.0], [0.28, 1.02, 0.4], 0.1); P.bar('Rider_Clothes', [-0.17, 1.35, 0.0], [-0.28, 1.02, 0.4], 0.1);       // arms
  P.sphere('Rider_Skin', 0.05, 0.28, 1.0, 0.42); P.sphere('Rider_Skin', 0.05, -0.28, 1.0, 0.42);                                               // hands
  P.sphere('Helmet', 0.15, 0, 1.58, 0.06, 7, 5);
  P.box('Rider_Skin', 0.16, 0.07, 0.05, 0, 1.56, 0.2);         // visor opening
  return P.build('KL_MotorbikeRider');
}

/** Bicycle with a rider, about 1.78 long and 1.72 tall. 'Rider_Clothes' is tinted per rider. */
export function buildLowPolyBicycle() {
  const mats = {
    Frame: mat('Frame', EMERALD, { roughness: 0.5 }),
    Tyres: mat('Tyres', 0x15171a, { roughness: 0.9 }),
    Metal: mat('Metal', 0x8a939b, { roughness: 0.4, metalness: 0.3 }),
    Rider_Clothes: mat('Rider_Clothes', AMBER),
    Rider_Skin: mat('Rider_Skin', 0xb87a52),
    Helmet: mat('Helmet', 0xe8e4da, { roughness: 0.35 })
  };
  const P = new Parts(mats);
  P.wheel('Tyres', 0.34, 0.05, 0, 0.34, 0.55, 10); P.wheel('Tyres', 0.34, 0.05, 0, 0.34, -0.55, 10);
  P.wheel('Metal', 0.24, 0.02, 0, 0.34, 0.55, 8); P.wheel('Metal', 0.24, 0.02, 0, 0.34, -0.55, 8);   // rim discs
  const R = [0, 0.34, -0.55], BB = [0, 0.3, -0.05], S = [0, 0.92, -0.2], H = [0, 0.9, 0.36], HB = [0, 0.62, 0.42], F = [0, 0.34, 0.55];
  P.bar('Frame', R, BB, 0.04); P.bar('Frame', BB, S, 0.04); P.bar('Frame', R, S, 0.035); P.bar('Frame', S, H, 0.04); P.bar('Frame', BB, HB, 0.045);
  P.bar('Metal', HB, F, 0.035);                                                     // fork
  P.bar('Metal', H, [0, 1.02, 0.34], 0.03);                                         // stem
  P.box('Metal', 0.46, 0.03, 0.03, 0, 1.03, 0.33);                                  // handlebar
  P.box('Rider_Clothes', 0.12, 0.05, 0.3, 0, 0.97, -0.22);                          // saddle (rider colour reads well at distance)
  // rider
  P.bar('Rider_Clothes', [0, 0.98, -0.22], [0, 1.45, 0.05], 0.3, 0.2);             // torso
  P.bar('Rider_Clothes', [0.1, 0.98, -0.22], [0.12, 0.78, 0.14], 0.12); P.bar('Rider_Clothes', [-0.1, 0.98, -0.22], [-0.12, 0.62, 0.0], 0.12);   // thighs
  P.bar('Rider_Clothes', [0.12, 0.78, 0.14], [0.12, 0.32, 0.0], 0.1); P.bar('Rider_Clothes', [-0.12, 0.62, 0.0], [-0.12, 0.26, -0.1], 0.1);    // shins
  P.bar('Rider_Clothes', [0.16, 1.4, 0.05], [0.22, 1.03, 0.33], 0.09); P.bar('Rider_Clothes', [-0.16, 1.4, 0.05], [-0.22, 1.03, 0.33], 0.09);  // arms
  P.sphere('Rider_Skin', 0.12, 0, 1.56, 0.1, 6, 4);
  P.sphere('Helmet', 0.14, 0, 1.6, 0.08, 7, 4);
  return P.build('KL_BicycleRider');
}

/** One LRT coach, 11.6 long, 2.9 wide, 3.6 tall. paint_blue / paint_red are recoloured by the station district. */
export function buildLowPolyLrt() {
  const P = new Parts(vehicleMats());
  const L = 11.6;
  P.box('metal_dark', 2.5, 0.4, L - 0.4, 0, 0.9, 0);           // under-frame
  P.box('metal_dark', 2.3, 0.5, 2.2, 0, 0.25, 3.8); P.box('metal_dark', 2.3, 0.5, 2.2, 0, 0.25, -3.8);   // bogies
  P.box('paint_blue', 2.9, 0.6, L, 0, 1.4, 0);                 // cobalt skirt y 1.1 .. 1.7
  P.box('foliage_emerald', 2.92, 0.1, L - 0.1, 0, 1.75, 0);    // emerald stripe
  P.box('paint_red', 2.92, 0.1, L - 0.1, 0, 1.87, 0);          // second stripe (amber after recolouring)
  P.box('paint_white', 2.9, 1.43, L, 0, 2.585, 0);             // body y 1.87 .. 3.3
  P.box('glass_dark', 2.94, 0.85, L - 1.6, 0, 2.55, 0);        // window band
  [-4.4, -2.2, 0, 2.2, 4.4].forEach((z) => P.box('paint_white', 2.96, 0.85, 0.16, 0, 2.55, z));         // door / window pillars
  P.box('emissive_cabin', 2.4, 0.04, L - 1.6, 0, 3.05, 0);     // interior light strip
  P.box('glass_dark', 2.2, 0.9, 0.05, 0, 2.5, 5.78);           // cab glass
  P.box('emissive_amber', 1.3, 0.18, 0.05, 0, 3.1, 5.78);      // destination display
  P.box('emissive_headlight', 0.3, 0.2, 0.05, 1.0, 1.5, 5.78); P.box('emissive_headlight', 0.3, 0.2, 0.05, -1.0, 1.5, 5.78);
  P.box('emissive_tail', 0.3, 0.2, 0.05, 1.0, 1.5, -5.78); P.box('emissive_tail', 0.3, 0.2, 0.05, -1.0, 1.5, -5.78);
  P.box('metal_silver', 2.1, 0.28, 3.6, 0, 3.44, 2.0); P.box('metal_silver', 2.1, 0.28, 3.6, 0, 3.44, -2.0);   // roof air-con units
  return P.build('LRT_Coach');
}

/** The six pedestrian archetypes the city instances (names are what scene.js asks for). Faces +z. */
export function buildLowPolyPedestrians() {
  const mats = {
    Skin: mat('Skin', 0xb87a52), Hair: mat('Hair', 0x1b1512), Cloth_A: mat('Cloth_A', EMERALD), Cloth_B: mat('Cloth_B', 0x1d2a44),
    Cloth_C: mat('Cloth_C', 0xe8e4da), Bag: mat('Bag', AMBER), Metal: mat('Metal', 0x8a939b, { metalness: 0.3 }),
    Accent: mat('Accent', COBALT), Tyres: mat('Tyres', 0x15171a, { roughness: 0.9 })
  };
  const root = new THREE.Group();
  root.name = 'Pedestrians';
  const person = (name, { h, top, legs, bag = false, hair = true, seated = false, cane = false, z = 0 }) => {
    const P = new Parts(mats);
    const legH = h * 0.47, torsoH = h * 0.33, w = h * 0.22;
    if (seated) {
      P.box(legs, w * 0.9, 0.14, 0.5, 0.1, 0.62, z + 0.2); P.box(legs, w * 0.9, 0.14, 0.5, -0.1, 0.62, z + 0.2);              // thighs on the seat
      P.box(legs, 0.12, 0.45, 0.14, 0.1, 0.4, z + 0.45); P.box(legs, 0.12, 0.45, 0.14, -0.1, 0.4, z + 0.45);                   // shins
      P.box(top, w * 1.6, torsoH * 1.1, w * 0.9, 0, 0.7 + torsoH * 0.55, z - 0.02);
      P.sphere('Skin', 0.11, 0, 0.78 + torsoH * 1.1 + 0.1, z, 6, 4);
      if (hair) P.box('Hair', 0.2, 0.08, 0.2, 0, 0.78 + torsoH * 1.1 + 0.18, z - 0.01);
      return P;
    }
    P.box(legs, 0.13, legH, 0.15, 0.09, legH / 2, z); P.box(legs, 0.13, legH, 0.15, -0.09, legH / 2, z);
    P.box(top, w * 1.7, torsoH, w * 0.9, 0, legH + torsoH / 2, z);
    P.box(top, 0.09, torsoH * 0.9, 0.1, w * 0.95 + 0.02, legH + torsoH * 0.5, z); P.box(top, 0.09, torsoH * 0.9, 0.1, -(w * 0.95 + 0.02), legH + torsoH * 0.5, z);
    const headY = legH + torsoH + 0.13;
    P.sphere('Skin', 0.11, 0, headY, z, 6, 4);
    if (hair) P.box('Hair', 0.2, 0.09, 0.21, 0, headY + 0.08, z - 0.01);
    if (bag) P.box('Bag', w * 1.4, torsoH * 0.8, 0.12, 0, legH + torsoH * 0.55, z - w * 0.7);
    if (cane) P.bar('Metal', [0.26, 0.05, z + 0.12], [0.2, legH + 0.1, z + 0.1], 0.03);
    return P;
  };
  const add = (name, P) => { const g = P.build(name); root.add(g); };
  add('Ped_Child', person('Ped_Child', { h: 1.15, top: 'Cloth_C', legs: 'Cloth_B', bag: true }));
  add('Ped_Grandmother', person('Ped_Grandmother', { h: 1.5, top: 'Cloth_A', legs: 'Cloth_C', cane: true }));
  add('Ped_Student', person('Ped_Student', { h: 1.68, top: 'Cloth_C', legs: 'Cloth_B', bag: true }));
  add('Ped_Worker', person('Ped_Worker', { h: 1.74, top: 'Accent', legs: 'Cloth_B' }));
  {
    const P = person('Ped_Wheelchair', { h: 1.55, top: 'Cloth_A', legs: 'Cloth_B', seated: true });
    P.wheel('Tyres', 0.3, 0.05, 0.28, 0.3, 0.0, 8); P.wheel('Tyres', 0.3, 0.05, -0.28, 0.3, 0.0, 8);                                // big rear wheels
    P.wheel('Tyres', 0.08, 0.05, 0.22, 0.08, 0.6, 5); P.wheel('Tyres', 0.08, 0.05, -0.22, 0.08, 0.6, 5);                            // castors
    P.box('Metal', 0.5, 0.05, 0.5, 0, 0.5, 0.2); P.box('Metal', 0.5, 0.5, 0.05, 0, 0.8, -0.22);                                     // seat and back
    add('Ped_Wheelchair', P);
  }
  {
    const P = person('Ped_Parent_Stroller', { h: 1.7, top: 'Cloth_B', legs: 'Cloth_C', z: -0.3 });
    P.box('Accent', 0.5, 0.3, 0.7, 0, 0.62, 0.4); P.box('Metal', 0.5, 0.05, 0.7, 0, 0.45, 0.4);                                      // canopy and tray
    P.bar('Metal', [0.2, 0.6, -0.05], [0.2, 1.0, -0.15], 0.03); P.bar('Metal', [-0.2, 0.6, -0.05], [-0.2, 1.0, -0.15], 0.03);       // push bar
    P.wheel('Tyres', 0.12, 0.05, 0.27, 0.12, 0.65, 6); P.wheel('Tyres', 0.12, 0.05, -0.27, 0.12, 0.65, 6);
    P.wheel('Tyres', 0.12, 0.05, 0.27, 0.12, 0.15, 6); P.wheel('Tyres', 0.12, 0.05, -0.27, 0.12, 0.15, 6);
    add('Ped_Parent_Stroller', P);
  }
  return root;
}

/** Palette the code above draws from (exported so the other modules can match it). */
export const LOWPOLY_PALETTE = { COBALT, RED, EMERALD, SANDSTONE, AMBER };

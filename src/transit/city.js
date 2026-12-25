import * as THREE from 'three';
import { PAL } from './palette.js';
import { Parts, materials, mat, std, extrudeCentered, rrShape, labelTexture, plane, createBus, createTrain } from './models.js';
import { createMotorbike, createCyclist, createBusLaneStop, createViaduct } from './street.js';

/**
 * Continuous Malaysian street: shophouse rows, towers, rain trees, a viaduct behind, bus lane with island stops.
 * buildCity({ modules }) returns { group, length, update(t), setMood('day'|'golden') }.
 * Module = 90 m along X. Palette stays in the owner's colours; shophouse wall tints are warm cream, sand, white, pale teal.
 */

const WALLS = [0xf1e6cf, 0xe8d9b8, 0xf5f2ea, 0xcfe3dc, 0xf3dfb4, 0xe6dccb];
WALLS.forEach((c, i) => { materials['wall' + i] = () => mat('wall' + i, () => std(c, { roughness: 0.9 })); });
materials.clay = () => mat('clay', () => std(0xa9552f, { roughness: 0.85 }));
materials.shutter = () => mat('shutter', () => std(0x2f6b57, { roughness: 0.7 }));
materials.shutterB = () => mat('shutterB', () => std(0x1d4f8f, { roughness: 0.7 }));
materials.trunk = () => mat('trunk', () => std(0x5b4636, { roughness: 1 }));
materials.canopyLeaf = () => mat('canopyLeaf', () => std(0x2f8a4f, { roughness: 1 }));
materials.canopyLeafL = () => mat('canopyLeafL', () => std(0x58b36a, { roughness: 1 }));
materials.towerGlass = () => mat('towerGlass', () => std(0x7fa8c6, { roughness: 0.15, metalness: 0.6 }));
materials.towerWhite = () => mat('towerWhite', () => std(0xe9eef1, { roughness: 0.5 }));

/** Terraced shophouses along +X, front facing +Z (street side). Five-foot-way arcade, shutters, clay roof, signs. */
export function createShophouseRow({ units = 8, w = 5.6, floors = 3, seed = 1 } = {}) {
  const P = new Parts(); let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const signs = ['gold', 'red', 'emerald', 'cobalt', 'white'];
  const fh = 3.5, depth = 14;
  for (let i = 0; i < units; i++) {
    const x = (i - (units - 1) / 2) * w, wall = 'wall' + Math.floor(rnd() * WALLS.length), fl = floors + (rnd() > 0.7 ? 1 : 0);
    P.box(w - 0.04, (fl - 1) * fh, depth, wall, x, fh + ((fl - 1) * fh) / 2, 0);   // upper floors, full depth
    P.box(w - 0.04, fh, depth - 3.0, wall, x, fh / 2, -1.5);                         // ground floor, set back for the five-foot way
    P.box(w - 0.04, 0.12, 3.0, 'concrete', x, 0.06, depth / 2 - 1.5);               // arcade floor
    // arcade: recess ground floor front, columns
    P.box(w - 0.04, fh, 0.2, 'dark', x, fh / 2, depth / 2 - 1.5);                 // shop front dark glass
    P.box(w - 1.2, fh - 1.0, 0.06, 'glassClear', x, fh / 2 - 0.1, depth / 2 - 1.46);
    P.box(w - 0.04, 0.25, 1.6, wall, x, fh + 0.12, depth / 2 - 0.7);              // overhang slab
    P.rbox(0.42, fh, 0.42, 0.06, 'white', x - w / 2 + 0.25, fh / 2, depth / 2 - 0.3); // arcade column
    P.rbox(w - 0.8, 0.65, 0.12, 0.04, signs[Math.floor(rnd() * signs.length)], x, fh - 0.5, depth / 2 - 0.12);   // shop sign
    P.box(w - 0.8, 0.12, 1.3, rnd() > 0.5 ? 'red' : 'cobalt', x, fh - 0.9, depth / 2 - 0.8, 0.35, 0, 0);       // awning
    // upper floors: louvred shutter windows with a small balcony
    for (let f = 1; f < fl; f++) {
      const y = f * fh + 1.5, sh = rnd() > 0.5 ? 'shutter' : 'shutterB';
      P.box(w - 1.7, 1.8, 0.08, 'glass', x, y, depth / 2 + 0.01); P.box(0.7, 1.9, 0.12, sh, x - (w - 1.7) / 2 - 0.15, y, depth / 2 + 0.04); P.box(0.7, 1.9, 0.12, sh, x + (w - 1.7) / 2 + 0.15, y, depth / 2 + 0.04);
      P.box(w - 0.9, 0.08, 0.6, 'white', x, y - 1.0, depth / 2 + 0.3); P.box(w - 0.9, 0.5, 0.05, 'steel', x, y - 0.7, depth / 2 + 0.6);
      P.box(w - 0.04, 0.12, 0.06, 'white', x, f * fh + 0.05, depth / 2 + 0.03);
    }
    P.box(w - 0.04, 0.35, 0.3, 'white', x, fl * fh + 0.1, depth / 2 + 0.1);          // cornice
    P.box(1.2, 0.8, 0.1, 'white', x, fl * fh + 0.7, depth / 2 - 0.1);                // parapet cartouche
    // pitched clay roof (prism along X per unit)
    const tri = new THREE.Shape(); tri.moveTo(-depth / 2 - 0.4, 0); tri.lineTo(depth / 2 + 0.6, 0); tri.lineTo(0.1, 2.2); tri.lineTo(-depth / 2 - 0.4, 0);
    const prism = extrudeCentered(tri, w - 0.1, 0); prism.rotateY(Math.PI / 2);
    P.add(prism, 'clay', x, fl * fh + 0.25, 0);
  }
  const g = P.build(); g.userData.kit = { kind: 'shophouses', length: units * w, depth }; return g;
}

/** Modern block with glass bands, setbacks and a crown. */
export function createTower({ w = 16, d = 16, h = 70, seed = 2 } = {}) {
  const P = new Parts();
  P.box(w + 4, 3, d + 4, 'concrete', 0, 1.5, 0);
  let y = 3, ww = w, dd = d; const steps = 3;
  for (let i = 0; i < steps; i++) {
    const hh = (h - 3) / steps;
    P.box(ww, hh, dd, 'towerGlass', 0, y + hh / 2, 0);
    for (let b = 0; b < hh / 4; b++) P.box(ww + 0.12, 0.35, dd + 0.12, 'towerWhite', 0, y + b * 4 + 0.2, 0);
    [-1, 1].forEach((a) => [-1, 1].forEach((c) => P.box(0.7, hh, 0.7, 'towerWhite', a * ww / 2, y + hh / 2, c * dd / 2)));
    y += hh; ww *= 0.84; dd *= 0.84;
  }
  P.box(ww * 0.5, 3, dd * 0.5, 'cobalt', 0, y + 1.5, 0); P.rod([0, y + 3, 0], [0, y + 14, 0], 0.18, 'steel');
  const g = P.build(); g.userData.kit = { kind: 'tower' }; return g;
}

/** Rain tree: forked trunk, wide flat crown (merged spheres). */
export function createRainTree({ h = 8, r = 5 } = {}) {
  const P = new Parts();
  P.add(new THREE.CylinderGeometry(0.28, 0.45, h * 0.7, 8), 'trunk', 0, h * 0.35, 0);
  P.rod([0, h * 0.6, 0], [r * 0.45, h * 0.92, 0.5], 0.14, 'trunk'); P.rod([0, h * 0.6, 0], [-r * 0.4, h * 0.9, -0.6], 0.14, 'trunk');
  [[0, 0, 0, 1], [r * 0.5, -0.4, 0.5, 0.75], [-r * 0.5, -0.5, -0.4, 0.75], [r * 0.2, 0.3, -r * 0.4, 0.7], [-r * 0.2, 0.2, r * 0.45, 0.7]].forEach(([x, y, z, k], i) => {
    const sph = new THREE.SphereGeometry(r * 0.55 * k, 12, 8); sph.scale(1, 0.55, 1); P.add(sph, i % 2 ? 'canopyLeafL' : 'canopyLeaf', x, h + y, z);
  });
  const g = P.build(); g.userData.kit = { kind: 'tree' }; return g;
}

export function createStreetLight() {
  const P = new Parts();
  P.add(new THREE.CylinderGeometry(0.07, 0.1, 6.5, 8), 'steel', 0, 3.25, 0); P.rod([0, 6.4, 0], [1.4, 6.8, 0], 0.06, 'steel'); P.rbox(0.8, 0.12, 0.28, 0.05, 'lamp', 1.6, 6.78, 0);
  return P.build();
}

const clone = (o, x, y, z, ry = 0) => { const c = o.clone(); c.position.set(x, y, z); c.rotation.y = ry; return c; };

export function buildCity({ modules = 6, M = 90 } = {}) {
  const root = new THREE.Group(), length = modules * M;
  const streetMod = createBusLaneStop({ length: M });
  const viaductMod = createViaduct({ spans: 4, span: M / 4, deckY: 16 });
  const shop = createShophouseRow({ units: 14, seed: 3 }), shop2 = createShophouseRow({ units: 14, seed: 11, floors: 2 });
  const tower = createTower({ h: 62 }), tower2 = createTower({ w: 20, d: 14, h: 84 }), tower3 = createTower({ w: 14, d: 14, h: 52 });
  const tree = createRainTree(), light = createStreetLight();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(length + 400, 400), new THREE.MeshStandardMaterial({ color: 0xb9cfae, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.set(length / 2, -0.4, -20); root.add(ground);
  const kerbFar = new THREE.Mesh(new THREE.PlaneGeometry(length + 400, 16), new THREE.MeshStandardMaterial({ color: 0x3d484e, roughness: 1 })); kerbFar.rotation.x = -Math.PI / 2; kerbFar.position.set(length / 2, -0.15, 19.5); root.add(kerbFar);
  for (let m = 0; m < modules; m++) {
    const x0 = m * M + M / 2, mod = new THREE.Group(); mod.position.x = x0;
    mod.add(m % 2 ? streetMod.clone() : streetMod.clone());
    const v = viaductMod.clone(); v.position.set(0, 0, -52); mod.add(v);
    const sh = (m % 2 ? shop : shop2).clone(); sh.position.set(0, 0, -29); mod.add(sh);
    const sh2 = (m % 2 ? shop2 : shop).clone(); sh2.position.set(M / 2 + 5, 0, -29); sh2.scale.x = 0.0001; // spacer: row covers 78 m already
    const tw = [tower, tower2, tower3][m % 3].clone(); tw.position.set(-18 + (m % 2) * 30, 0, -66); mod.add(tw);
    const tw2 = [tower3, tower, tower2][m % 3].clone(); tw2.position.set(26 - (m % 2) * 20, 0, -88); mod.add(tw2);
    for (let i = 0; i < 4; i++) mod.add(clone(tree, -34 + i * 22 + (i % 2) * 4, 0, -12.5));
    for (let i = 0; i < 6; i++) mod.add(clone(light, -40 + i * 16, 0, 7.4, Math.PI));
    root.add(mod);
  }
  // moving traffic (positions wrap around the strip)
  const movers = [];
  const add = (obj, z, speed, x, dir = 1) => { obj.position.set(x, 0, z); if (dir < 0) obj.rotation.y = Math.PI; root.add(obj); movers.push({ obj, speed: speed * dir, z }); };
  for (let i = 0; i < 5; i++) add(createBus({ line: i % 2 ? 'BRT' : 'BUS', dest: i % 2 ? 'SUBANG' : 'KL SENTRAL' }), 4.2, 7 + (i % 3), 40 + i * 110);
  for (let i = 0; i < 9; i++) add(createMotorbike({ body: ['red', 'cobalt', 'gold', 'emerald'][i % 4] }), -0.4, 9 + (i % 4), 20 + i * 62);
  for (let i = 0; i < 6; i++) add(createCyclist({ frame: i % 2 ? 'gold' : 'emerald' }), -10.6, 4.5, 30 + i * 90);   // on the promenade bike track
  for (let i = 0; i < 3; i++) { const t = createTrain({ cars: 3, line: i % 2 ? 'MRT' : 'LRT' }); add(t, -52 + 1.75, 14, 60 + i * 190); t.position.y = 16; }
  for (let i = 0; i < 10; i++) add(createCar(i), 8.1 + (i % 2) * 3.2 , 8 + (i % 4) * 1.5, 25 + i * 53, 1);
  function update(dt) {
    movers.forEach((m) => { m.obj.position.x = (m.obj.position.x + m.speed * dt + length) % length; });
  }
  const lights = [];
  function setMood(mood, scene) {
    const gold = mood === 'golden';
    scene.background.set(gold ? 0xf4c88f : 0xcfe5f7); scene.fog.color.set(gold ? 0xf1c28d : 0xcfe5f7);
    lights.forEach((l) => { if (l.isHemisphereLight) { l.color.set(gold ? 0xffd9a8 : 0xcfe2f5); l.intensity = gold ? 0.6 : 0.7; } else { l.color.set(gold ? 0xffa95a : 0xfff0d8); l.intensity = gold ? 1.0 : 0.85; l.position.set(gold ? -40 : -14, gold ? 14 : 22, 16); } });
  }
  return { group: root, length, update, setMood, lights };
}

export function createCar(i = 0) {
  const P = new Parts(), body = ['white', 'red', 'steel', 'cobaltDeep', 'sand'][i % 5];
  P.rbox(4.3, 0.75, 1.8, 0.25, body, 0, 0.75, 0); P.rbox(2.4, 0.6, 1.62, 0.22, 'glass', -0.15, 1.3, 0); P.rbox(2.1, 0.07, 1.5, 0.03, body, -0.15, 1.62, 0);
  [1.35, -1.35].forEach((x) => [0.9, -0.9].forEach((z) => P.wheel(0.34, 0.22, 'tyre', x, 0.34, z)));
  P.box(0.05, 0.16, 0.4, 'lamp', 2.17, 0.85, 0.6); P.box(0.05, 0.16, 0.4, 'lamp', 2.17, 0.85, -0.6); P.box(0.05, 0.14, 0.4, 'tail', -2.17, 0.85, 0.6); P.box(0.05, 0.14, 0.4, 'tail', -2.17, 0.85, -0.6);
  return P.build();
}

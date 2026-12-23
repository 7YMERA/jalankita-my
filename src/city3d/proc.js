import * as THREE from 'three';
import { Mesher } from './mesher.js';
import { C } from './ground.js';

/** wrap a Mesher in the same shape as a library asset so the Stamper can instance it */
export function procAsset(name, mesher, material) {
  const geometry = mesher.toGeometry(); geometry.computeBoundingBox();
  const box = geometry.boundingBox.clone();
  return { name, parts: [{ geometry, material, local: new THREE.Matrix4(), name, glass: false }], box, size: box.getSize(new THREE.Vector3()), centre: box.getCenter(new THREE.Vector3()) };
}

export function makeProcAssets(mats) {
  const out = {};
  // ---- KL-tower-style landmark: tapered shaft, pod, mast ------------------------------------
  { const m = new Mesher(); const conc = C('#E8E2D2'), pod = C('#F4F1E8'), glassc = C('#5E8FC4'), gold = C('#FFB259'), red = C('#D92332');
    m.cyl(0, 0, 0, 16, 11, 14, conc, 12); m.cyl(0, 14, 0, 11, 5.5, 150, conc, 12);
    m.cyl(0, 164, 0, 5.5, 15, 6, pod, 14); m.cyl(0, 170, 0, 15, 15, 10, glassc, 14, 0.8); m.cyl(0, 180, 0, 15, 13, 5, gold, 14, 0.5); m.cyl(0, 185, 0, 13, 4, 8, pod, 14);
    m.cyl(0, 193, 0, 2.2, 0.8, 70, conc, 8); m.cyl(0, 262, 0, 0.5, 0.1, 6, red, 6, 1.2);
    out.klTower = procAsset('klTower', m, mats.solid); }

  // ---- kampung house on stilts (two roof/wall variants) --------------------------------
  const kampung = (wall, roof, trim, name) => {
    const m = new Mesher(); const post = C('#6B4A2F');
    for (const x of [-3, 0, 3]) for (const z of [-2, 2]) m.cyl(x, 0, z, 0.16, 0.14, 1.7, post, 6);
    m.box(-3.6, 1.7, -2.6, 3.6, 1.95, 2.6, trim);                 // floor
    m.box(-3.3, 1.95, -2.3, 3.3, 4.2, 2.3, wall);                 // walls
    m.box(3.3, 1.95, -1.2, 5.4, 3.5, 1.2, wall);                  // dapur annex
    m.gable(5.0, 3.5, 0, 1.4, 1.6, 0.9, roof);
    m.gable(0, 4.2, 0, 4.1, 3.2, 2.0, roof);                      // main roof, deep eaves
    m.box(-3.0, 2.5, 2.31, -1.8, 3.5, 2.36, C('#2C3A44'), 0.55);  // windows (glow at night)
    m.box(1.8, 2.5, 2.31, 3.0, 3.5, 2.36, C('#2C3A44'), 0.55);
    m.box(-0.5, 1.95, 2.31, 0.5, 3.4, 2.36, C('#5A3C26'));        // door
    m.box(-1.2, 1.7, 2.6, 1.2, 1.75, 3.4, trim);                  // veranda
    for (let s = 0; s < 6; s++) m.box(-0.6, 0.28 * s, 3.4 + (6 - s) * 0.32 - 0.9, 0.6, 0.28 * s + 0.28, 3.4 + (6 - s) * 0.32 - 0.6, trim);
    return procAsset(name, m, mats.solid);
  };
  out.kampungA = kampung(C('#D9B77E'), C('#B2523A'), C('#8A5A33'), 'kampungA');
  out.kampungB = kampung(C('#7DB5A0'), C('#7E8F9B'), C('#6B4A2F'), 'kampungB');
  out.kampungC = kampung(C('#E8DDC6'), C('#9C4A33'), C('#7A5232'), 'kampungC');

  // ---- Chinese temple ----------------------------------------------------------------------
  { const m = new Mesher(); const red = C('#C8281E'), gold = C('#D6A22E'), roofG = C('#E0B03A'), jade = C('#1F8A6A'), stone = C('#CFC6B4');
    m.box(-11, 0, -9, 11, 0.5, 9, stone); m.box(-9, 0.5, -7, 9, 1.0, 7, stone);
    m.box(-6.5, 1.0, -4.5, 6.5, 6.5, 4.5, red);
    m.box(-2.2, 1.0, 4.4, 2.2, 4.6, 4.6, C('#6B1F14'), 0.25);
    for (const x of [-6, -3.4, 3.4, 6]) m.cyl(x, 1.0, 5.6, 0.32, 0.32, 5.4, red, 8);
    m.box(-7, 6.5, -5.2, 7, 6.9, 5.2, jade);
    m.frustum(0, 6.9, 0, 8.8, 6.6, 5.2, 3.2, 2.1, roofG);   // lower roof
    m.box(-5.4, 9.0, -3.6, 5.4, 11.0, 3.6, red);
    m.frustum(0, 11.0, 0, 7.4, 5.6, 0.6, 0.5, 3.6, roofG);   // upper roof
    m.box(-1.2, 14.6, -0.3, 1.2, 15.6, 0.3, gold);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { m.cyl(sx * 8.6, 6.9, sz * 6.4, 0.18, 0.06, 1.6, gold, 4); }
    // courtyard gate (paifang)
    for (const x of [-4, 4]) m.cyl(x, 0.5, 8.2, 0.4, 0.4, 6.2, red, 8);
    m.box(-5.4, 6.4, 7.9, 5.4, 7.2, 8.5, red); m.frustum(0, 7.2, 8.2, 6.2, 1.2, 4.8, 0.5, 1.4, roofG);
    // lantern strings
    for (let k = -4; k <= 4; k++) { m.cyl(k * 1.4, 4.2 + (Math.abs(k) % 2) * 0.4, 8.0, 0.32, 0.32, 0.7, C('#E03A2A'), 8, 1.0); }
    m.cyl(0, 1.0, -2.6, 0.9, 0.7, 1.0, C('#3A3A3A'), 8);
    out.temple = procAsset('temple', m, mats.solid); }

  // ---- Hindu temple gopuram ---------------------------------------------------------------
  { const m = new Mesher(); const cols = ['#EADFC7', '#2FA39A', '#E6A23A', '#F2E8D0', '#D9683B', '#EADFC7', '#1F8A8A'].map(C);
    m.box(-9, 0, -7, 9, 0.6, 7, C('#D8CCB4'));
    m.box(-6, 0.6, -4, 6, 7, 4, cols[0]);
    for (const x of [-5, -2.5, 0, 2.5, 5]) m.box(x - 0.45, 0.6, 4, x + 0.45, 6, 4.5, cols[3]);
    m.box(-3.4, 0.6, 3.9, 3.4, 5, 4.2, C('#5A3C26'), 0.3);
    let y = 7, hx = 5.2, hz = 3.4;
    for (let t = 0; t < 6; t++) { m.box(-hx, y, -hz, hx, y + 1.6, hz, cols[(t + 1) % cols.length]); m.box(-hx - 0.3, y + 1.6, -hz - 0.3, hx + 0.3, y + 1.85, hz + 0.3, cols[3]);
      for (let w = -3; w <= 3; w++) if (Math.abs(w * 1.4) < hx - 0.6) m.box(w * 1.4 - 0.35, y + 0.3, hz, w * 1.4 + 0.35, y + 1.2, hz + 0.12, C('#7A5232'));
      y += 1.85; hx *= 0.82; hz *= 0.82; }
    m.frustum(0, y, 0, hx, hz, 0.5, 0.5, 1.8, C('#D6A22E')); for (const x of [-1, 0, 1]) m.cyl(x * 0.9, y + 1.8, 0, 0.12, 0.03, 1.2, C('#D6A22E'), 4);
    out.gopuram = procAsset('gopuram', m, mats.solid); }

  // ---- pasar-malam canopy hall -----------------------------------------------------------
  { const m = new Mesher(); const hw = 20, hd = 13;
    for (let x = -hw; x <= hw; x += 10) for (const z of [-hd, hd]) m.cyl(x, 0, z, 0.22, 0.22, 4.2, C('#5A6670'), 6);
    m.frustum(0, 4.2, 0, hw + 2, hd + 2, 6, 3, 3.2, C('#2C7BB8'));
    m.frustum(0, 4.2, 0, hw + 1.9, hd + 1.9, 5.9, 2.9, 3.1, C('#2B6EA4'));
    for (let x = -hw + 2; x <= hw - 2; x += 2) { m.box(x - 0.08, 4.0, -hd + 0.2, x + 0.08, 4.18, hd - 0.2, C('#FFE29A'), 0.35); }
    out.market = procAsset('market', m, mats.solid); }

  // ---- lamp post (street light) ------------------------------------------------------------
  { const m = new Mesher(); const metal = C('#59646E');
    m.cyl(0, 0, 0, 0.14, 0.09, 6.4, metal, 6); m.box(-0.05, 6.1, 0, 0.05, 6.4, 1.5, metal);
    m.box(-0.28, 6.0, 1.1, 0.28, 6.12, 1.8, C('#FFE9B0'), 1.0);
    out.lamp = procAsset('lamp', m, mats.solid); }

  // ---- low podium for towers ---------------------------------------------------------------
  { const m = new Mesher();
    m.box(-24, 0, -24, 24, 9, 24, C('#B7C3CC'));
    m.box(-24.2, 0.4, -24.2, 24.2, 3.8, 24.2, C('#2F4A5C'), 0.9);
    m.box(-24.3, 4.6, -24.3, 24.3, 8.2, 24.3, C('#3E6A84'), 0.35);
    m.box(-24.6, 8.8, -24.6, 24.6, 9.2, 24.6, C('#E9EEF0'));
    out.podium = procAsset('podium', m, mats.solid); }
  return out;
}

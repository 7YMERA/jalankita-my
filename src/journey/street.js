import * as THREE from 'three';
import { bake, lin } from './world.js';

/*
 * The opening: a row of shophouses whose upper floors are the letters KAKILIMA.
 * The ground floor is a kaki lima, the covered walk the site is named after.
 * Everything is built twice, as it is in 2026 and in 2036, and each copy is cut off at the yellow line.
 */
export const STREET = { x0: -232, z0: -38, mid: -183 };
const H = 13, GAP = 1.5, FLOOR = 4.6, FRONT = -17.6, DEPTH = 7;
const GLYPH = {
  K: { w: 10.6, p: [[0, 0], [3.4, 0], [3.4, 4], [4.6, 5.3], [6.9, 0], [10.6, 0], [7.1, 7.6], [10.4, 13], [6.7, 13], [3.4, 8.2], [3.4, 13], [0, 13]] },
  A: { w: 12, p: [[0, 0], [3.5, 0], [4.4, 3], [7.6, 3], [8.5, 0], [12, 0], [8, 13], [4, 13]], hole: [[5, 5.6], [7, 5.6], [6, 9.6]] },
  I: { w: 3.6, p: [[0, 0], [3.6, 0], [3.6, 13], [0, 13]] },
  L: { w: 8, p: [[0, 0], [8, 0], [8, 3.4], [3.5, 3.4], [3.5, 13], [0, 13]] },
  M: { w: 13, p: [[0, 0], [3.3, 0], [3.3, 7.6], [6.5, 3], [9.7, 7.6], [9.7, 0], [13, 0], [13, 13], [9.8, 13], [6.5, 8.2], [3.2, 13], [0, 13]] },
};
const FRESH = ['#d92332', '#ffc02e', '#0b55c4', '#11a06f', '#f0764a', '#2aa5c9', '#ffc02e', '#d92332'];
const TIRED = ['#a39d92', '#b3ada1', '#989590', '#aaa498', '#9d9a93', '#b0a99c', '#a19c93', '#aba598'];
const DOORS = ['#8fd0bd', '#f6d58a', '#f2a88c', '#a9cfe8'];

const width = (word) => [...word].reduce((a, c) => a + GLYPH[c].w + GAP, -GAP);
const inside = (x, y, poly) => { let r = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [c, d] = poly[j]; if ((b > y) !== (d > y) && x < ((c - a) * (y - b)) / (d - b) + a) r = !r; } return r; };
const fits = (g, x, y, w, h) => [[-w, -h], [w, -h], [w, h], [-w, h], [0, 0], [-w, 0], [w, 0]].every(([a, b]) => inside(x + a, y + b, g.p) && !(g.hole && inside(x + a, y + b, g.hole)));

/** rows: words from the bottom up. fresh: 2036 or 2026. */
function row(rows, fresh) {
  const g = new THREE.Group(), mats = {}, unit = new THREE.BoxGeometry(1, 1, 1);
  const mat = (c) => (mats[c] ??= new THREE.MeshBasicMaterial({ color: lin(c) }));
  const box = (x, y, z, w, h, d, c) => { const m = new THREE.Mesh(unit, mat(c)); m.position.set(x, y + h / 2, z); m.scale.set(w, h, d); g.add(m); };
  const W = Math.max(...rows.map(width)), left = STREET.mid - W / 2;
  let n = rows.length > 1 ? 4 : 0;
  rows.forEach((word, r) => {
    let x = STREET.mid - width(word) / 2; const y0 = FLOOR + r * (H + 1.1);
    [...word].forEach((ch, i) => {
      const G = GLYPH[ch], shape = new THREE.Shape(G.p.map(([a, b]) => new THREE.Vector2(a, b))), id = (n + i) % 8;
      if (G.hole) shape.holes.push(new THREE.Path(G.hole.map(([a, b]) => new THREE.Vector2(a, b))));
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: false }), mat((fresh ? FRESH : TIRED)[id])); m.position.set(x, y0, FRONT - DEPTH); g.add(m);
      // windows wherever a stroke is wide enough
      for (let wy = 1.9; wy < H - 1; wy += 3.05) {
        let last = -9;
        for (let wx = .9; wx < G.w - .8; wx += .1) if (wx - last > 2.5 && fits(G, wx, wy, .95, 1.05)) {
          // sit in the middle of the stroke
          let e = wx; while (fits(G, e + .1, wy, .95, 1.05) && e - wx < 1.6) e += .1; const cx = x + (wx + e) / 2; last = e; wx = e;
          box(cx, y0 + wy - .8, FRONT, 1, 1.6, .3, fresh ? '#fff1c9' : '#4c5258');
          if (fresh) { for (const s of [-1, 1]) box(cx + s * .74, y0 + wy - .8, FRONT + .1, .44, 1.6, .24, '#f4f5f5'); box(cx, y0 + wy - 1.12, FRONT + .3, 1.7, .3, .6, '#f4f5f5'); box(cx, y0 + wy - .82, FRONT + .3, 1.5, .28, .5, '#4c8f55'); }
          else if ((i * 7 + Math.round(wy)) % 3 === 0) box(cx + .1, y0 + wy - 1, FRONT + .35, 1.05, .75, .7, '#d5d2ca');
          else box(cx, y0 + wy - 1.05, FRONT + .1, 1.4, .2, .3, '#7f7a70');
        }
      }
      x += G.w + GAP;
    });
    n = 0;
    if (r) box(STREET.mid, y0 - 1.1, FRONT - DEPTH / 2, W + 1.2, 1.1, DEPTH + .6, fresh ? '#f4f5f5' : '#8d887e');
  });
  // ground floor: shops set back, the walk in front of them, columns, and the floor above as its roof
  box(STREET.mid, FLOOR - .7, FRONT - DEPTH / 2, W + 1.2, .7, DEPTH + .6, fresh ? '#f4f5f5' : '#8d887e');
  box(STREET.mid, 0, FRONT - 5.4, W + .4, FLOOR - .7, 3.4, fresh ? '#efe3cd' : '#7d7970');
  const bays = Math.round(W / 6), bay = W / bays;
  for (let i = 0; i <= bays; i++) box(left + i * bay, 0, FRONT - .35, .6, FLOOR - .7, .6, fresh ? '#f4f5f5' : '#99948a');
  for (let i = 0; i < bays; i++) {
    const x = left + (i + .5) * bay, z = FRONT - 3.66;
    if (fresh) { box(x, .3, z, bay - 1.6, 2.5, .1, '#ffe3a1'); box(x, 2.9, z + .1, bay - 1.2, .7, .2, DOORS[i % 4]); box(x, FLOOR - 1.25, FRONT + .1, bay - .8, .5, .12, DOORS[(i + 2) % 4]); }
    else { box(x, .2, z, bay - 1.6, 2.9, .1, i % 3 ? '#5d6167' : '#6d6a64'); for (let k = 0; k < 4; k++) box(x, .7 + k * .62, z + .06, bay - 1.7, .08, .08, '#4a4e54'); if (i % 3 === 1) for (const [a, h] of [[-.8, .9], [.1, 1.3], [.9, .7]]) box(x + a, .2, FRONT - 1.6, .8, h, .8, '#8a6b45'); }
  }
  box(STREET.mid, -.06, FRONT - 1.9, W + 1.2, .28, 3.8, fresh ? '#eadfc8' : '#9a9488');
  if (fresh) box(STREET.mid, 0, FRONT - 1.1, W, .25, .4, '#f5b518');
  return { geo: bake(g), W };
}

/** The letters, one long row on a wide screen and two short ones on a tall screen. */
export function createStreet(scene) {
  const now = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0), then = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
  const make = (rows) => {
    const g = new THREE.Group();
    for (const [fresh, plane] of [[false, now], [true, then]]) {
      const { geo, W } = row(rows, fresh), m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, clippingPlanes: [plane], clipShadows: true }));
      m.castShadow = m.receiveShadow = true; g.add(m); g.userData.W = W;
    }
    scene.add(g); return g;
  };
  const wide = make(['KAKILIMA']), tall = make(['LIMA', 'KAKI']);
  return {
    layout(isTall) { wide.visible = !isTall; tall.visible = isTall; },
    setFront(x) { now.constant = -x; then.constant = x; },
  };
}

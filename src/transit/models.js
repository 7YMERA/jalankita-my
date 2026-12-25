import * as THREE from 'three';
import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { PAL, LINES, hex } from './palette.js';

/**
 * Procedural 3D transit kit (three r128). No external files, a handful of draw calls per model.
 * Units are metres. Vehicles face +X, stand on y = 0. Everything merges by material, so a bus is ~8 draws.
 * Shared materials are cached module-wide; call dispose(obj) to free an instance's geometry and textures.
 */

const M = {};
export function mat(key, make) { return M[key] || (M[key] = make()); }
export const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.55, metalness: 0.05 }, o));
export const materials = {
  white:  () => mat('white',  () => std(hex(PAL.paper), { roughness: 0.4 })),
  cobalt: () => mat('cobalt', () => std(hex(PAL.cobalt), { roughness: 0.32, metalness: 0.15 })),
  cobaltDeep: () => mat('cobaltDeep', () => std(hex(PAL.cobaltDeep), { roughness: 0.4 })),
  red:    () => mat('red',    () => std(hex(PAL.red), { roughness: 0.4 })),
  emerald:() => mat('emerald',() => std(hex(PAL.emerald), { roughness: 0.5 })),
  gold:   () => mat('gold',   () => std(hex(PAL.gold), { roughness: 0.45 })),
  sand:   () => mat('sand',   () => std(hex(PAL.sand), { roughness: 0.9 })),
  concrete:() => mat('concrete',() => std(0xc9cfd2, { roughness: 0.95 })),
  steel:  () => mat('steel',  () => std(0x9fb0b8, { roughness: 0.35, metalness: 0.7 })),
  dark:   () => mat('dark',   () => std(0x1a252b, { roughness: 0.8 })),
  glass:  () => mat('glass',  () => std(0x14354d, { roughness: 0.12, metalness: 0.55 })),
  glassClear: () => mat('glassClear', () => std(0x9ec7e0, { roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.32, depthWrite: false })),
  lamp:   () => mat('lamp',   () => new THREE.MeshBasicMaterial({ color: 0xfff1c8 })),
  tail:   () => mat('tail',   () => new THREE.MeshBasicMaterial({ color: 0xff3b3b })),
  leaf:   () => mat('leaf',   () => std(0x3f9a5f, { roughness: 0.9 })),
  laneGold: () => mat('laneGold', () => std(0xe9a23b, { roughness: 0.9 })),
  hedge: () => mat('hedge', () => std(0x2f7d4f, { roughness: 1 })),
  asphalt: () => mat('asphalt', () => std(0x3d484e, { roughness: 1 })),
  jacket: () => mat('jacket', () => std(0xffb259, { roughness: 0.7 })),
  skin: () => mat('skin', () => std(0xc58c63, { roughness: 0.8 })),
  tyre: () => mat('tyre', () => std(0x12181c, { roughness: 0.95 })),
  canopy: () => mat('canopy', () => std(hex(PAL.paper), { roughness: 0.4, side: THREE.DoubleSide })),
  timber: () => mat('timber', () => std(0xb98b5e, { roughness: 0.8 })),
};
const lineMat = (id) => mat('line' + id, () => std(hex(LINES[id].color), { roughness: 0.4 }));

/* ---------- geometry helpers ---------- */

export class Parts {
  constructor() { this.by = new Map(); }
  add(geo, key, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.deleteAttribute('uv2');
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1));
    g.applyMatrix4(m);
    (this.by.get(key) || this.by.set(key, []).get(key)).push(g);
    return this;
  }
  box(w, h, d, key, x, y, z, rx, ry, rz) { return this.add(new THREE.BoxGeometry(w, h, d), key, x, y, z, rx, ry, rz); }
  rbox(w, h, d, r, key, x, y, z, rx, ry, rz) { return this.add(roundedBox(w, h, d, r), key, x, y, z, rx, ry, rz); }
  /** cylinder with its axis along Z (wheels) */
  wheel(r, w, key, x, y, z) { return this.add(new THREE.CylinderGeometry(r, r, w, 20), key, x, y, z, Math.PI / 2, 0, 0); }
  /** cylinder between two points (a, b are [x,y,z]) */
  rod(a, b, r, key, seg = 8) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
    const g = new THREE.CylinderGeometry(r, r, len, seg);
    g.applyMatrix4(new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)));
    (this.by.get(key) || this.by.set(key, []).get(key)).push(g.toNonIndexed());
    return this;
  }
  /** flat ribbon along a polyline [[x,z],...] of given width at height y */
  ribbon(pts, width, y, key) {
    const pos = [], idx = [];
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      pos.push(p[0] - tz * width / 2, y, p[1] + tx * width / 2, p[0] + tz * width / 2, y, p[1] - tx * width / 2);
      if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx); g.computeVertexNormals();
    const ng = g.toNonIndexed(); const n = ng.attributes.normal;
    for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
    ng.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n.count * 2), 2));
    (this.by.get(key) || this.by.set(key, []).get(key)).push(ng);
    return this;
  }
  build() {
    const g = new THREE.Group();
    this.by.forEach((list, key) => {
      const geo = BufferGeometryUtils.mergeBufferGeometries(list, false);
      const m = materials[key] ? materials[key]() : lineMat(key);
      const mesh = new THREE.Mesh(geo, m);
      mesh.userData.kitMat = key;
      g.add(mesh);
    });
    return g;
  }
}

export function rrShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
export function extrudeCentered(shape, depth, bevel) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.001, depth - 2 * bevel), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 8 });
  g.translate(0, 0, -(depth - 2 * bevel) / 2);
  return g;
}
export function roundedBox(w, h, d, r) {
  const b = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
  return extrudeCentered(rrShape(w - 2 * b, h - 2 * b, Math.max(0.001, r - b)), d, b);
}

export function labelTexture(draw, w = 512, h = 128) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  t.userData = { canvas: c, ctx: g, draw, w, h };
  return t;
}
export const ledSign = (text, color = '#ffb259') => labelTexture((g, w, h) => {
  g.fillStyle = '#0a1218'; g.fillRect(0, 0, w, h);
  g.fillStyle = color; g.font = `700 ${h * 0.58}px "Atkinson Hyperlegible Next Variable", ui-monospace, monospace`;
  g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(text, w / 2, h / 2 + 3);
});
export const plane = (w, h, tex) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));

/* ---------- Bus (about 12 m, faces +X) ---------- */

export function createBus({ line = 'BUS', dest = 'KL SENTRAL', scale = 1 } = {}) {
  const P = new Parts();
  const L = line in LINES ? line : 'BUS';
  const body = L === 'T1' ? 'gold' : L === 'BRT' ? 'emerald' : 'cobalt';
  // shell
  P.add(extrudeCentered(rrShape(12, 2.9, 0.42), 2.5, 0.08), body, 0, 1.95, 0);
  P.box(12.1, 0.2, 2.54, 'white', 0, 1.18, 0);
  P.box(12.1, 0.08, 2.54, 'red', 0, 0.98, 0);
  P.box(10.9, 1.0, 2.54, 'glass', -0.25, 2.55, 0);              // side glass band
  for (let i = -4; i <= 4; i++) P.box(0.08, 1.0, 2.56, body, i * 1.2 - 0.25, 2.55, 0); // pillars
  P.box(1.15, 1.9, 2.55, 'gold', 3.15, 1.95, 0);                 // front door leaf (both sides)
  P.box(1.05, 1.0, 2.57, 'glass', 3.15, 2.2, 0);
  P.rbox(9.6, 0.28, 2.2, 0.12, 'white', -0.6, 3.5, 0);           // roof pod
  P.box(0.34, 1.35, 2.15, 'glass', 5.99, 2.45, 0);               // windscreen
  P.box(0.3, 0.14, 0.35, 'lamp', 6.02, 1.0, 0.85); P.box(0.3, 0.14, 0.35, 'lamp', 6.02, 1.0, -0.85);
  P.box(0.3, 0.14, 0.35, 'tail', -6.02, 1.0, 0.85); P.box(0.3, 0.14, 0.35, 'tail', -6.02, 1.0, -0.85);
  P.box(0.12, 0.2, 1.5, 'dark', 6.05, 0.62, 0);                  // bumper plate
  // premium details: mirrors, grille, bumpers, door seams, rear glass, wipers, roof vents, side skirts
  [1.3, -1.3].forEach((z) => { P.rod([5.7, 2.9, z * 0.97], [5.55, 2.7, z * 1.3], 0.025, 'dark'); P.rbox(0.1, 0.42, 0.16, 0.04, 'dark', 5.55, 2.55, z * 1.34); });
  P.rbox(0.14, 0.5, 1.6, 0.05, 'dark', 6.04, 0.6, 0); P.box(0.04, 0.3, 1.2, 'steel', 6.1, 0.82, 0);
  for (let i = -3; i <= 3; i++) P.box(0.03, 0.04, 1.2, 'dark', 6.1, 0.72 + i * 0.03, 0);
  P.box(0.3, 0.9, 1.6, 'glass', -5.99, 2.5, 0);
  P.rod([5.95, 1.95, -0.7], [5.95, 2.2, 0.5], 0.015, 'dark'); P.rod([5.95, 1.95, 0.1], [5.95, 2.25, 1.0], 0.015, 'dark');
  [-3, -1.6, 0.2].forEach((x) => P.rbox(0.9, 0.12, 0.7, 0.05, 'steel', x - 0.6, 3.67, 0));
  P.box(8.6, 0.12, 2.56, 'dark', -0.9, 0.62, 0);                                             // side skirts
  P.box(0.03, 1.9, 2.58, 'dark', 2.55, 1.95, 0); P.box(0.03, 1.9, 2.58, 'dark', 3.75, 1.95, 0); // door seams
  P.rbox(0.1, 0.22, 0.4, 0.04, 'gold', -2.0, 1.95, 1.28); P.rbox(0.1, 0.22, 0.4, 0.04, 'gold', -2.0, 1.95, -1.28);  // accessibility ramp door
  // wheels and arches
  [3.7, -3.3].forEach((x) => {
    P.wheel(0.52, 0.42, 'dark', x, 0.52, 1.02); P.wheel(0.52, 0.42, 'dark', x, 0.52, -1.02);
    P.wheel(0.26, 0.45, 'steel', x, 0.52, 1.03); P.wheel(0.26, 0.45, 'steel', x, 0.52, -1.03);
    P.box(1.45, 0.14, 2.56, 'dark', x, 1.06, 0);
  });
  const g = P.build();
  const dir = ledSign(L + '  ' + dest, '#ffb259');
  const front = plane(2.0, 0.32, dir); front.position.set(6.06, 3.2, 0); front.rotation.y = Math.PI / 2; g.add(front);
  const side = (zz, ry) => { const s = plane(2.6, 0.3, dir); s.position.set(1.8, 3.0, zz); s.rotation.y = ry; g.add(s); };
  side(1.27, 0); side(-1.27, Math.PI);
  const wm = plane(0.6, 0.3, ledSign(L, '#ffb259')); wm.position.set(-6.06, 3.0, 0); wm.rotation.y = -Math.PI / 2; g.add(wm);
  g.scale.setScalar(scale);
  g.userData.kit = { kind: 'bus', line: L, length: 12 * scale, setDestination(t) { dir.userData.draw = ledSign(L + '  ' + t).userData.draw; dir.userData.draw(dir.userData.ctx, dir.userData.w, dir.userData.h); dir.needsUpdate = true; } };
  return g;
}

/* ---------- Train (LRT / MRT, N cars, faces +X) ---------- */

function noseShape(len, h, y0) {
  const s = new THREE.Shape(); const x1 = len / 2, x0 = -len / 2, t = y0 + h;
  s.moveTo(x0 + 0.3, y0); s.lineTo(x1 - 1.4, y0);
  s.quadraticCurveTo(x1 + 0.1, y0 + 0.1, x1 + 0.1, y0 + h * 0.5);
  s.quadraticCurveTo(x1 - 0.2, t - 0.15, x1 - 2.4, t);
  s.lineTo(x0 + 0.3, t); s.quadraticCurveTo(x0, t, x0, t - 0.3); s.lineTo(x0, y0 + 0.3); s.quadraticCurveTo(x0, y0, x0 + 0.3, y0);
  return s;
}

export function createTrain({ cars = 3, line = 'LRT', scale = 1 } = {}) {
  const P = new Parts();
  const L = line in LINES ? line : 'LRT';
  const len = 18, w = 2.7, y0 = 0.75, h = 3.3, gap = 0.5, total = cars * len + (cars - 1) * gap;
  for (let c = 0; c < cars; c++) {
    const cx = -total / 2 + len / 2 + c * (len + gap);
    const lead = c === cars - 1;
    const shape = lead ? noseShape(len, h, y0) : rrShape(len, h, 0.35);
    P.add(extrudeCentered(shape, w, 0.08), 'white', cx, lead ? 0 : y0 + h / 2, 0);
    P.box(len - (lead ? 3.6 : 0.6), 0.35, w + 0.04, L, cx - (lead ? 1.5 : 0), 1.25, 0); // line stripe
    P.box(len - (lead ? 4.4 : 0.8), 0.95, w + 0.03, 'glass', cx - (lead ? 1.7 : 0), 2.85, 0);
    P.box(len - 0.8, 0.12, 2.0, 'steel', cx, y0 + h + 0.05, 0);                                  // roof gear
    for (let d = -1; d <= 1; d++) {                                                              // doors
      const dx = cx + d * 5.6 - (lead && d === 1 ? 3.0 : 0);
      P.box(1.35, 2.3, w + 0.06, 'cobaltDeep', dx, 2.2, 0); P.box(1.25, 1.35, w + 0.08, 'glassClear', dx, 2.6, 0);
    }
    [-5.7, 5.7].forEach((bx) => { P.box(2.6, 0.45, 2.2, 'dark', cx + bx, 0.42, 0); P.wheel(0.42, 2.0, 'steel', cx + bx - 0.8, 0.42, 0); P.wheel(0.42, 2.0, 'steel', cx + bx + 0.8, 0.42, 0); });
    if (c < cars - 1) P.box(gap + 0.2, 2.9, w - 0.5, 'dark', cx + len / 2 + gap / 2, 2.3, 0); // gangway bellows
    if (c === Math.floor((cars - 1) / 2)) { P.box(0.1, 0.1, 2.2, 'steel', cx, y0 + h + 0.55, 0); P.box(0.1, 0.9, 0.1, 'steel', cx - 0.5, y0 + h + 0.35, 0.5, 0, 0, 0.5); P.box(0.1, 0.9, 0.1, 'steel', cx - 0.5, y0 + h + 0.35, -0.5, 0, 0, 0.5); }
  }
  const noseX = total / 2 + 0.1;
  for (let c = 0; c < cars; c++) { const cx = -total / 2 + len / 2 + c * (len + gap); [1.38, -1.38].forEach((z) => P.box(len - 1.2, 0.4, 0.06, 'dark', cx, 0.78, z)); }  // skirts
  P.rbox(0.2, 1.0, 2.0, 0.08, 'dark', noseX - 0.12, 1.55, 0); P.rbox(0.18, 0.3, 1.5, 0.05, 'steel', noseX - 0.05, 0.95, 0); // nose mask + coupler cover
  P.box(0.05, 0.28, 0.6, 'white', noseX + 0.02, 1.62, 0);
  [1.3, -1.3].forEach((z) => { P.rod([noseX - 1.0, 3.4, z * 0.95], [noseX - 1.1, 3.25, z * 1.18], 0.02, 'dark'); P.rbox(0.1, 0.3, 0.1, 0.03, 'dark', noseX - 1.1, 3.1, z * 1.2); });
  P.box(0.3, 1.35, 2.2, 'glass', noseX - 0.5, 2.9, 0, 0, 0, -0.2);                               // windscreen
  P.box(0.2, 0.18, 0.4, 'lamp', noseX - 0.1, 1.45, 0.85); P.box(0.2, 0.18, 0.4, 'lamp', noseX - 0.1, 1.45, -0.85);
  P.box(0.2, 0.14, 0.4, L, noseX - 0.05, 1.8, 0);
  const g = P.build();
  g.scale.setScalar(scale);
  g.userData.kit = { kind: 'train', line: L, length: total * scale };
  return g;
}

/** Straight double-rail track with sleepers, along X, y = 0 at rail foot. */
export function createTrack({ length = 120, ballast = true } = {}) {
  const P = new Parts();
  if (ballast) P.box(length, 0.2, 4.2, 'concrete', 0, -0.1, 0);
  for (let x = -length / 2; x <= length / 2; x += 0.9) P.box(0.3, 0.12, 3.0, 'dark', x, 0.06, 0);
  P.box(length, 0.16, 0.12, 'steel', 0, 0.2, 0.72); P.box(length, 0.16, 0.12, 'steel', 0, 0.2, -0.72);
  const g = P.build(); g.userData.kit = { kind: 'track' }; return g;
}

/* ---------- Bus stop, floating island shelter (local +Z faces the bus lane) ---------- */

export function createBusStop({ line = 'BUS', name = 'Section 13', rows } = {}) {
  const P = new Parts();
  const L = line in LINES ? line : 'BUS';
  P.rbox(11, 0.3, 3.4, 0.08, 'concrete', 0, 0.15, 0);                           // island
  P.box(11, 0.012, 0.5, 'gold', 0, 0.31, 1.45);                                 // tactile strip on bus side
  P.box(11, 0.1, 0.12, 'sand', 0, 0.35, 1.7); P.box(11, 0.1, 0.12, 'sand', 0, 0.35, -1.7);
  const cols = [-3.2, 3.2];
  cols.forEach((x) => [-1.3, 1.3].forEach((z) => P.box(0.12, 2.6, 0.12, 'steel', x, 1.6, z)));
  // canopy: curved sheet (cylinder arc, axis along X), plus cobalt fascia
  const roof = new THREE.CylinderGeometry(2.15, 2.15, 8.0, 28, 1, true, Math.PI / 2 - 0.84, 1.68);
  roof.rotateZ(Math.PI / 2);                                                   // axis along X, arc over the top
  P.add(roof, 'canopy', 0, 1.15, 0);
  P.box(8.1, 0.14, 0.2, L, 0, 2.62, 1.6); P.box(8.1, 0.14, 0.2, L, 0, 2.62, -1.6);
  // back panel (glass) and side braces
  P.box(6.4, 1.9, 0.06, 'glassClear', 0, 1.3, -0.95); P.box(6.5, 0.1, 0.1, 'steel', 0, 0.45, -0.95); P.box(6.5, 0.1, 0.1, 'steel', 0, 2.3, -0.95);
  // bench + leaning rail
  P.box(2.4, 0.1, 0.55, 'timber', -1.0, 0.85, -0.55); P.box(0.08, 0.5, 0.45, 'steel', -1.9, 0.6, -0.55); P.box(0.08, 0.5, 0.45, 'steel', -0.1, 0.6, -0.55);
  P.box(0.07, 0.07, 1.9, 'steel', 2.4, 1.0, 0.0); P.box(0.07, 0.7, 0.07, 'steel', 2.4, 0.65, 0.9); P.box(0.07, 0.7, 0.07, 'steel', 2.4, 0.65, -0.9);
  // sign pole with roundel
  P.box(0.08, 3.4, 0.08, 'steel', 4.6, 1.85, 1.1);
  P.add(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 28), L, 4.6, 3.45, 1.1, Math.PI / 2, 0, 0);
  // bin, planter with plant, bike hoop
  P.rbox(0.5, 0.9, 0.5, 0.06, 'cobaltDeep', -4.4, 0.75, -0.9);
  P.rbox(0.9, 0.5, 0.9, 0.08, 'sand', -4.4, 0.55, 0.7); P.add(new THREE.SphereGeometry(0.5, 12, 8), 'leaf', -4.4, 1.1, 0.7);
  const hoop = new THREE.TorusGeometry(0.32, 0.03, 8, 20, Math.PI); P.add(hoop, 'steel', 4.0, 0.62, -1.0);
  const g = P.build();
  // live board (two faces on a post) and roundel glyph
  const board = labelTexture(() => {}, 256, 160);
  const rowsDefault = rows || [{ line: L, to: 'KL Sentral', min: 3 }, { line: L, to: 'Section 13', min: 9 }];
  const draw = (rs) => {
    board.userData.draw = (c, w, h) => {
      c.fillStyle = '#0a1218'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#00307a'; c.fillRect(0, 0, w, 30);
      c.fillStyle = '#fff'; c.font = '700 20px "Atkinson Hyperlegible Next Variable", system-ui, sans-serif'; c.textBaseline = 'middle'; c.fillText(name, 12, 16);
      rs.slice(0, 3).forEach((r, i) => {
        const y = 52 + i * 34;
        c.fillStyle = LINES[r.line] ? LINES[r.line].color : PAL.cobalt; c.fillRect(10, y - 13, 56, 26);
        c.fillStyle = LINES[r.line] ? LINES[r.line].ink : '#fff'; c.font = '700 18px "Atkinson Hyperlegible Next Variable", monospace'; c.textAlign = 'center'; c.fillText(r.line, 38, y + 1);
        c.textAlign = 'left'; c.fillStyle = '#eaf1f5'; c.font = '500 19px "Atkinson Hyperlegible Next Variable", system-ui, sans-serif'; c.fillText(r.to, 76, y + 1);
        c.textAlign = 'right'; c.fillStyle = r.min <= 1 ? '#6be3b0' : '#ffd28a'; c.font = '700 19px "Atkinson Hyperlegible Next Variable", monospace'; c.fillText(r.min <= 1 ? 'Due' : r.min + ' min', 244 - 0, y + 1);
      });
      c.textAlign = 'left';
    };
    board.userData.draw(board.userData.ctx, board.userData.w, board.userData.h); board.needsUpdate = true;
  };
  draw(rowsDefault);
  const mk = (zz, ry) => { const b = plane(1.5, 0.94, board); b.position.set(-2.9, 2.35, zz); b.rotation.y = ry; return b; };
  const bf = new THREE.Group();
  [mk(-0.88, Math.PI)].forEach((b) => bf.add(b));
  g.add(bf);
  const roundel = labelTexture((c, w, h) => { c.fillStyle = LINES[L].color; c.fillRect(0, 0, w, h); c.fillStyle = LINES[L].ink; c.font = `800 ${h * 0.5}px "Atkinson Hyperlegible Next Variable", monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(LINES[L].label, w / 2, h / 2 + 4); }, 128, 128);
  [0.05, -0.05].forEach((o, i) => { const r = new THREE.Mesh(new THREE.CircleGeometry(0.4, 28), new THREE.MeshBasicMaterial({ map: roundel, toneMapped: false })); r.position.set(4.6, 3.45, 1.1 + (i ? -o : o)); r.rotation.y = i ? Math.PI : 0; g.add(r); });
  g.userData.kit = { kind: 'busStop', line: L, updateBoard: draw };
  return g;
}

/* ---------- Grand station: tropical umbrella roof + white heritage arcade ---------- */

export function createStation({ name = 'Stesen Section 13', line = 'LRT' } = {}) {
  const P = new Parts();
  const L = line in LINES ? line : 'LRT';
  P.rbox(34, 0.5, 12, 0.1, 'concrete', 0, 0.25, 0);
  P.box(34, 0.012, 0.6, 'gold', 0, 0.51, 3.0);
  // heritage arcade facade (white, arched openings) at the back
  const wall = new THREE.Shape(); wall.moveTo(-14, 0); wall.lineTo(14, 0); wall.lineTo(14, 6.6); wall.lineTo(-14, 6.6); wall.lineTo(-14, 0);
  for (let i = 0; i < 6; i++) {
    const cx = -11.5 + i * 4.6, r = 1.45, p = new THREE.Path();
    p.moveTo(cx - r, 0); p.lineTo(cx - r, 3.2); p.absarc(cx, 3.2, r, Math.PI, 0, true); p.lineTo(cx + r, 0); p.lineTo(cx - r, 0);
    wall.holes.push(p);
  }
  P.add(extrudeCentered(wall, 0.7, 0), 'white', 0, 0.5, -5.2);
  P.box(28.6, 0.35, 0.95, 'sand', 0, 7.0, -5.2);                                 // cornice
  P.box(28, 1.0, 0.05, L, 0, 6.1, -4.8);
  // tropical umbrella roof on tree columns
  [-10, -3.4, 3.4, 10].forEach((x) => {
    P.add(new THREE.CylinderGeometry(0.22, 0.34, 6.0, 12), 'steel', x, 3.5, 1.2);
    P.add(new THREE.ConeGeometry(5.3, 1.6, 4, 1, true), 'canopy', x, 7.0, 1.2, 0, Math.PI / 4, 0);
    P.add(new THREE.ConeGeometry(5.35, 0.18, 4, 1, true), 'canopy', x, 6.25, 1.2, Math.PI, Math.PI / 4, 0);
    for (let k = 0; k < 4; k++) P.box(0.1, 1.6, 0.1, 'steel', x + Math.cos(k * Math.PI / 2 + Math.PI / 4) * 1.4, 6.5, 1.2 + Math.sin(k * Math.PI / 2 + Math.PI / 4) * 1.4, Math.sin(k * Math.PI / 2 + Math.PI / 4) * 0.7, 0, -Math.cos(k * Math.PI / 2 + Math.PI / 4) * 0.7);
  });
  // benches, lift tower, stairs hint
  [-7, 0, 7].forEach((x) => { P.box(2.6, 0.1, 0.55, 'timber', x, 0.95, 1.4); P.box(0.1, 0.4, 0.45, 'steel', x - 1.1, 0.7, 1.4); P.box(0.1, 0.4, 0.45, 'steel', x + 1.1, 0.7, 1.4); });
  P.box(1.8, 3.6, 1.8, 'glassClear', 14.2, 2.3, 2.6); P.box(1.9, 0.12, 1.9, 'steel', 14.2, 4.14, 2.6); P.box(0.12, 3.6, 0.12, 'steel', 13.3, 2.3, 1.7); P.box(0.12, 3.6, 0.12, 'steel', 15.1, 2.3, 1.7);
  P.box(0.12, 3.6, 0.12, 'steel', 13.3, 2.3, 3.5); P.box(0.12, 3.6, 0.12, 'steel', 15.1, 2.3, 3.5);
  const g = P.build();
  const sign = labelTexture((c, w, h) => { c.fillStyle = PAL.cobaltDeep; c.fillRect(0, 0, w, h); c.fillStyle = LINES[L].color; c.fillRect(0, 0, 120, h); c.fillStyle = '#fff'; c.font = '800 54px "Atkinson Hyperlegible Next Variable", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(LINES[L].label, 60, h / 2 + 3); c.textAlign = 'left'; c.font = '700 44px "Atkinson Hyperlegible Next Variable", system-ui, sans-serif'; c.fillText(name, 142, h / 2 + 3); }, 1024, 128);
  const s = plane(8, 1.0, sign); s.position.set(0, 5.6, -4.82); g.add(s);
  g.userData.kit = { kind: 'station', line: L };
  return g;
}

/** Free an instance's geometries and textures. Shared materials stay cached. */
export function dispose(obj) {
  obj.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material && o.material.map) { o.material.map.dispose(); o.material.dispose(); }
  });
}

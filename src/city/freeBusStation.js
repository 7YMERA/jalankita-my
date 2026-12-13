import * as THREE from 'three';
import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { crossFadeY } from './growth.js';

/**
 * "Free and fast: the bus, like Albuquerque" (#stage-freebus): the island stop at z -220 on the right-hand side of the boulevard.
 * The bus is the one stop-bus of scene.js (instanced like every other bus); this module adds, in world space:
 *   2026 (f = 0): one door, a queue at the front paying at a validator, a kerb-height island (no raised platform).
 *   2036 (f = 1): a level-boarding platform with a tactile edge, a fare-gate-less entry arch, doors open along the whole bus with people stepping
 *                 in from the platform edge at each one, and an amber LED sign on the bus: "PERCUMA · FREE" (never a route number).
 * People are the city's shared pedestrian archetypes (registered by scene.js, drawn in its instanced sets), so they cost no draw calls here.
 * Budget: 6 draw calls, a few hundred triangles.
 */
export const FREEBUS_STOP = { z: -220, doorZ: [4.2, 0.0, -4.0], busScale: 11.4 / 11.8 };

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

function box(w, h, l, x, y, z, color) { const g = new THREE.BoxGeometry(w, h, l); g.translate(x, y, z); return { geo: g, color }; }
function bake(list) {
  const geos = list.map(({ geo, color }) => {
    const g = geo.toNonIndexed();
    if (g.attributes.uv) g.deleteAttribute('uv');
    const n = g.attributes.position.count, c = new Float32Array(n * 3), k = new THREE.Color(color);
    for (let i = 0; i < n; i++) { c[i * 3] = k.r; c[i * 3 + 1] = k.g; c[i * 3 + 2] = k.b; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    return g;
  });
  return BufferGeometryUtils.mergeBufferGeometries(geos, false);
}
function ledTexture(lines, w, h, font) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = '#120a02'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffb21a'; g.textBaseline = 'middle'; g.textAlign = 'center';
  g.font = font;
  lines.forEach(([t, y]) => g.fillText(t, w / 2, y));
  g.fillStyle = 'rgba(8,4,0,0.6)';   // LED grid
  for (let x = 0; x < w; x += 6) g.fillRect(x, 0, 1.6, h);
  for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 1.6);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  return t;
}

export function createFreeBus({ X, busObj, makePed }) {
  const Z = FREEBUS_STOP.z;
  const root = new THREE.Group();
  root.visible = false;
  const g26 = new THREE.Group(), g36 = new THREE.Group();
  g26.visible = false; g36.visible = false;
  root.add(g26, g36);
  let tris = 0;
  const countTris = (g) => { tris += (g.index ? g.index.count : g.attributes.position.count) / 3; };

  const SAND = 0xd6cbb8, COBALT = 0x0047ab, EMERALD = 0x0e7c59, AMBER = 0xffb259;
  const px0 = X.islandIn, px1 = X.islandIn + 1.0;   // the level-boarding strip along the bay side of the island

  // ── 2036: the platform, its tactile edge, the entry arch ───────────────────────────────────────────────────────
  {
    const L = [];
    L.push(box(px1 - px0, 0.26, 12.4, (px0 + px1) / 2, 0.27 + 0.13, Z, SAND));                       // raised to the bus floor
    L.push(box(0.34, 0.012, 12.4, px0 + 0.17, 0.545, Z, AMBER));                                      // tactile edge
    L.push(box(1.0, 0.1, 1.0, (px0 + px1) / 2, 0.32, Z + 6.7, SAND), box(1.0, 0.1, 1.0, (px0 + px1) / 2, 0.32, Z - 6.7, SAND));   // the two short steps down to the island
    // the entry: no gates, just an open arch with a sign, and a ramp-free level approach
    const ax = X.islandIn + 1.7, az = Z - 9.2;
    L.push(box(0.16, 2.9, 0.16, ax - 0.85, 1.45 + 0.27, az, 0x4a5058), box(0.16, 2.9, 0.16, ax + 0.85, 1.45 + 0.27, az, 0x4a5058));
    L.push(box(2.0, 0.22, 0.24, ax, 3.0 + 0.27, az, COBALT));
    L.push(box(0.12, 0.012, 2.4, ax, 0.275, az + 0.1, EMERALD));                                     // a green carpet: this way in
    const geo = bake(L);
    countTris(geo);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: true }));
    g36.add(m);
    const sign = ledTexture([['FREE ENTRY', 44], ['NO GATES', 92]], 512, 128, '800 46px system-ui, sans-serif');
    const sm = new THREE.MeshBasicMaterial({ map: sign, toneMapped: false, side: THREE.DoubleSide });
    sm.color.setScalar(1.4);
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.42), sm);
    sp.position.set(ax, 3.0 + 0.27, az);
    sp.geometry.translate(0, 0.35, 0);
    g36.add(sp);
    tris += 2;
  }
  // ── 2026: a validator pole where everyone pays at the front door ───────────────────────────────────────────────
  {
    const L = [box(0.14, 1.1, 0.14, X.islandIn + 0.5, 0.27 + 0.55, Z + 4.2 + 0.55, 0x4a5058), box(0.36, 0.3, 0.3, X.islandIn + 0.5, 0.27 + 1.2, Z + 4.2 + 0.55, 0x23282e), box(0.2, 0.06, 0.2, X.islandIn + 0.5, 0.27 + 1.38, Z + 4.2 + 0.55, AMBER)];
    const geo = bake(L);
    countTris(geo);
    g26.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })));
  }

  // ── on the bus: amber LED signs and the extra open doors (children of the stop bus, drawn in its own frame) ─────
  const onBus = new THREE.Group();
  onBus.scale.setScalar(FREEBUS_STOP.busScale);
  onBus.visible = false;
  busObj.add(onBus);
  {
    const front = ledTexture([['PERCUMA', 52], ['FREE', 140]], 512, 200, '800 80px "JetBrains Mono", monospace');
    const side = ledTexture([['PERCUMA  ·  FREE  ·  PERCUMA  ·  FREE', 50]], 1536, 100, '800 64px "JetBrains Mono", monospace');
    const mk = (tex, w, h) => {
      const m = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      m.color.setScalar(1.7);
      return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    };
    const fp = mk(front, 1.9, 0.74);
    fp.position.set(0, 2.72, 5.87);
    const sp = mk(side, 6.2, 0.4);
    sp.position.set(1.262, 2.83, 0.4);
    sp.rotation.y = Math.PI / 2;
    onBus.add(fp, sp);
    tris += 4;
    const doors = [];
    FREEBUS_STOP.doorZ.forEach((dz) => {
      doors.push(box(0.04, 1.9, 1.15, 1.262, 1.4, dz, 0x0e7c59));
      doors.push(box(0.05, 0.12, 1.3, 1.264, 2.4, dz, 0xffb259));   // a lit header over each open door
    });
    const dg = bake(doors);
    countTris(dg);
    onBus.add(new THREE.Mesh(dg, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })));
  }

  // ── people: 5 in the 2026 queue, 6 stepping in through three doors in 2036 ───────────────────────────────────
  const NAMES = ['Ped_Worker', 'Ped_Student', 'Ped_Grandmother', 'Ped_Parent_Stroller', 'Ped_Child', 'Ped_Wheelchair', 'Ped_Student', 'Ped_Worker', 'Ped_Child', 'Ped_Grandmother', 'Ped_Student'];
  const queue = [], allDoor = [];
  for (let i = 0; i < 5; i++) { const o = makePed(NAMES[i]); if (o) queue.push({ obj: o, i }); }
  for (let i = 0; i < 6; i++) { const o = makePed(NAMES[5 + i]); if (o) allDoor.push({ obj: o, d: i % 3, j: Math.floor(i / 3) }); }
  const hide = (o) => { o.visible = false; };
  const show = (o, x, z, k) => {
    o.visible = k > 0.02;
    if (!o.visible) return;
    o.position.set(x, 0.27, z);
    o.rotation.y = -Math.PI / 2;
    o.scale.setScalar(Math.max(0.001, k));
  };

  return {
    group: root,
    /** on: the stage plays. f: 0 = 2026, 1 = 2036. sb: the stop bus record from scene.js ({ obj, cyc, dwell }). */
    update(on, f, sb, dt, reduced) {
      root.visible = on;
      if (!on || !sb) { queue.forEach((q) => hide(q.obj)); allDoor.forEach((q) => hide(q.obj)); onBus.visible = false; return; }
      const is36 = crossFadeY(g26, g36, f, { mid: 0.5, overlap: 0.2, dip: 0.3, instant: reduced });
      onBus.visible = is36 && busObj.visible;
      const c = sb.cyc || 0, u = sb.dwell || 0;
      const bx = busObj.position.x, bz = busObj.position.z;
      const waiting = c < 7 ? smooth(0, 2.5, c) : 1;                                // they walk up while the bus rolls in
      const open = c >= 7 && c < 13.4;
      const doorX = bx + 1.262 * FREEBUS_STOP.busScale;                              // the open doors' plane
      const edgeX = px0 + 0.55;
      // 2036: all doors, two people each, no fares
      for (let k = 0; k < allDoor.length; k++) {
        const p = allDoor[k], o = p.obj;
        if (!is36 || c >= 13.4) { hide(o); continue; }
        const dz = Z + FREEBUS_STOP.doorZ[p.d] * FREEBUS_STOP.busScale;
        const t0 = 0.06 + p.j * 0.2 + p.d * 0.05, dur = 0.34;
        const w = open ? Math.min(1, Math.max(0, (u - t0) / dur)) : 0;
        const z = dz + (p.j ? 0.5 : -0.5) * (1 - w * 0.6);
        const x = lerp(edgeX + p.j * 0.5, doorX - 0.2, smooth(0, 1, w));
        show(o, x, z, waiting * (1 - smooth(0.82, 1, w)));
      }
      // 2026: everyone pays at the front door, one at a time
      for (let k = 0; k < queue.length; k++) {
        const q = queue[k], o = q.obj;
        if (is36 || (c >= 13.4)) { hide(o); continue; }
        const t0 = 0.06 + q.i * 0.2, dur = 0.16;
        let ahead = 0;
        for (let j = 0; j < q.i; j++) if (open && u > 0.06 + j * 0.2 + dur * 0.6) ahead++;
        const slot = q.i - ahead;
        const w = open ? Math.min(1, Math.max(0, (u - t0) / dur)) : 0;
        const dz = Z + FREEBUS_STOP.doorZ[0] * FREEBUS_STOP.busScale;
        const z = dz + 0.9 + 0.8 * slot - w * (0.9 + 0.8 * slot);
        const x = lerp(X.islandIn + 0.75, doorX - 0.2, smooth(0.5, 1, w));
        show(o, x, z, waiting * (1 - smooth(0.85, 1, w)));
      }
    },
    get triangles() { return Math.round(tris); }
  };
}

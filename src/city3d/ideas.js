import * as THREE from 'three';
import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BLVD, XS, ZS, STATIONS, ISLAND_STOPS } from './layout.js';

// The plan ideas, as things you can see. Each idea has an overlay group (shown when the idea is ON) and/or a "today" overlay
// (shown when it is OFF). Traffic changes live in traffic.setIdea.
const mat = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const merged = (list) => (list.length ? BufferGeometryUtils.mergeBufferGeometries(list) : null);

export function buildIdeas(scene, dist, traffic, animated) {
  const spans = dist.spans || [];
  const g = { lane: new THREE.Group(), lanePlain: new THREE.Group(), bike: new THREE.Group(), bikePlain: new THREE.Group(), shade: new THREE.Group(), park: new THREE.Group(), pasar: new THREE.Group() };
  for (const k in g) { g[k].name = 'idea-' + k; scene.add(g[k]); }
  // "today": the reserved lanes and bike track are just grey road
  const plain = [], bikePlain = [];
  for (const [za, zb] of spans) for (const s of [-1, 1]) {
    const L = zb - za, zc = (za + zb) / 2, strip = (r) => [s * (r[0] + r[1]) / 2, r[1] - r[0]];
    for (const r of [BLVD.bus, BLVD.moto]) { const [x, w] = strip(r); plain.push(box(w, 0.02, L, x, 0.075, zc)); }
    { const [x, w] = strip(BLVD.bike); bikePlain.push(box(w, 0.02, L, x, 0.18, zc)); }
  }
  // island-stop modules carry their own baked paint: cover their flat lane quads too
  for (const c of ISLAND_STOPS) for (const s of [-1, 1]) plain.push(box(13.2, 0.02, 42, s * 21.85, 0.078, c));
  const a = merged(plain), b = merged(bikePlain);
  if (a) { const m = new THREE.Mesh(a, mat(0x4A5058)); m.receiveShadow = true; g.lanePlain.add(m); }
  if (b) { const m = new THREE.Mesh(b, mat(0x6E7378)); m.receiveShadow = true; g.bikePlain.add(m); }

  // shaded five-foot ways: roof panels on posts along the promenades, denser round the stations
  const roofs = [], posts = [];
  for (const [za, zb] of spans) for (const s of [-1, 1]) for (let z = za + 8; z < zb - 6; z += 12) {
    const near = STATIONS.some((st) => Math.abs(z - st) < 130); if (!near && ((z / 12) | 0) % 2) continue;
    const x = s * 33.9; roofs.push(box(5.4, 0.22, 10.4, x, 3.6, z)); roofs.push(box(5.4, 0.12, 0.3, x, 3.78, z - 5.1));
    for (const dz of [-4.6, 4.6]) for (const dx of [-2.4, 2.4]) posts.push(box(0.2, 3.5, 0.2, x + dx, 1.8, z + dz));
  }
  { const m = new THREE.Mesh(merged(roofs), mat(0x0E7C59)); m.castShadow = true; g.shade.add(m); const q = new THREE.Mesh(merged(posts), mat(0xE8E2D2)); q.castShadow = true; g.shade.add(q); }

  // car parks become places for people: parking stacked underneath, a green deck with trees on top
  { const slabs = [], tops = [], trunks = [], crowns = [], paths = [];
    for (const l of dist.lots || []) {
      const w = l.x1 - l.x0, d = l.z1 - l.z0, cx = (l.x0 + l.x1) / 2, cz = (l.z0 + l.z1) / 2;
      slabs.push(box(w, 2.5, d, cx, 1.45, cz)); tops.push(box(w - 0.6, 0.14, d - 0.6, cx, 2.77, cz)); paths.push(box(w - 3, 0.04, 1.2, cx, 2.87, cz));
      for (let x = l.x0 + 4; x < l.x1 - 2; x += 8) { trunks.push(box(0.3, 1.6, 0.3, x, 3.65, cz + (x % 16 ? 1.2 : -1.2))); crowns.push(new THREE.IcosahedronGeometry(1.5, 0).translate(x, 5.2, cz + (x % 16 ? 1.2 : -1.2))); }
    }
    for (const [list, c, cast] of [[slabs, 0xC9C4B8, true], [tops, 0x58B35A, false], [paths, 0xD6CBB8, false], [trunks, 0x8A5A33, true], [crowns, 0x2FA35B, true]]) { const gm = merged(list); if (gm) { const m = new THREE.Mesh(gm, mat(c)); m.castShadow = cast; m.receiveShadow = true; g.park.add(m); } }
  }

  // car-free pasar malam street beside the market: warm paving, striped stall roofs, bulb strings
  { const x = XS[5], z0 = ZS[4] + 7, z1 = ZS[5] - 7, pave = new THREE.Mesh(box(14, 0.03, z1 - z0, x, 0.23, (z0 + z1) / 2), mat(0xE2C79A)); pave.receiveShadow = true; g.pasar.add(pave);
    const red = [], white = [], posts = [], bulbs = [];
    for (let z = z0 + 6; z < z1 - 4; z += 7) for (const sx of [-1, 1]) { const px = x + sx * 4.2; red.push(box(3.2, 0.2, 2.6, px, 2.7, z)); white.push(box(3.2, 0.21, 0.9, px, 2.71, z)); posts.push(box(0.12, 2.6, 0.12, px - 1.4, 1.5, z - 1.1), box(0.12, 2.6, 0.12, px + 1.4, 1.5, z - 1.1), box(2.6, 0.9, 1.2, px, 0.7, z + 0.2)); }
    for (let z = z0 + 2; z < z1 - 2; z += 2.2) bulbs.push(box(0.3, 0.3, 0.3, x - 0.6 + Math.sin(z * 0.8) * 0.2, 4.6, z));
    for (const [list, c, basic] of [[red, 0xD92332], [white, 0xF4F1E8], [posts, 0x8A5A33], [bulbs, 0xFFE29A, true]]) { const gm = merged(list); if (gm) { const m = new THREE.Mesh(gm, basic ? new THREE.MeshBasicMaterial({ color: c }) : mat(c)); m.castShadow = !basic; g.pasar.add(m); } } }

  g.lanePlain.traverse((o) => { if (o.material) o.material.transparent = true; }); g.bikePlain.traverse((o) => { if (o.material) o.material.transparent = true; });
  const ease = (t) => { t = Math.min(1, Math.max(0, t)); return 1 - Math.pow(1 - t, 3) + Math.sin(t * Math.PI) * 0.06 * (1 - t); };
  const fade = (grp, o) => grp.traverse((m) => { if (m.material) m.material.opacity = o; });
  /** partial state for the time-lapse: t 0 (today) to 1 (plan) */
  const anim = (id, t) => {
    const e = ease(t);
    if (id === 'lane') { g.lanePlain.visible = t < 1; fade(g.lanePlain, 1 - Math.min(1, t * 1.2)); g.lane.visible = true; traffic.setIdea('lane', t > 0.5); }
    if (id === 'bike') { g.bikePlain.visible = t < 1; fade(g.bikePlain, 1 - t); animated?.setCyclists(t > 0.5); }
    for (const k of ['shade', 'park', 'pasar']) if (id === k) { g[k].visible = t > 0.001; g[k].scale.set(1, Math.max(0.001, e), 1); if (k === 'pasar') traffic.setIdea('pasar', t > 0.5); }
    if (id === 'mrt') traffic.setIdea('mrt', t > 0.5);
  };
  const finish = () => { for (const k of ['lanePlain', 'bikePlain']) fade(g[k], 1); for (const k of ['shade', 'park', 'pasar']) g[k].scale.set(1, 1, 1); };
  const state = { lane: true, bike: true, shade: true, park: true, pasar: true, mrt: true };
  const set = (id, on) => {
    state[id] = on; finish();
    if (id === 'lane') { g.lane.visible = on; g.lanePlain.visible = !on; traffic.setIdea('lane', on); }
    if (id === 'bike') { g.bike.visible = on; g.bikePlain.visible = !on; animated?.setCyclists(on); }
    if (id === 'shade') g.shade.visible = on;
    if (id === 'park') g.park.visible = on;
    if (id === 'pasar') { g.pasar.visible = on; traffic.setIdea('pasar', on); }
    if (id === 'mrt') traffic.setIdea('mrt', on);
  };
  for (const id of Object.keys(state)) set(id, state[id]);
  return { set, state, anim, finish };
}

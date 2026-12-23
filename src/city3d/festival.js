import * as THREE from 'three';
import { loadCute, loadPlain } from './glb.js';
import { SkeletonUtils } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { neonMats } from './neon.js';
import { batchStatic, placement } from './batch.js';

const BASE = import.meta.env?.BASE_URL ?? './';
const load = (n) => (n === 'cute_anim_lion_dance' ? loadPlain('assets/models/cute/festive/skinned/cute_anim_lion_dance.glb').then((g) => { g.skinned = true; return g; }).catch(() => loadCute(`assets/models/cute/festive/${n}.glb`)) : loadCute(`assets/models/cute/festive/${n}.glb`));

/**
 * Festival dressing, one at a time: 'raya' (pelita rows, ketupat strings), 'cny' (lion dance with a drummer),
 * 'deepavali' (kolam and diya lamps). Pieces are placed against the shophouse rows and the mosque courtyards.
 * The flame materials join `neonMats`, so they bloom with the night.
 */
export async function buildFestival(scene, rows, masjids, reduced = false, lite = false) {
  const [flames, stat, lions, extras, cnyX, depX] = await Promise.all(['cute_anim_flames', 'cute_festive_static', 'cute_anim_lion_dance', 'cute_raya_extras', 'cute_cny_extras', 'cute_deepavali_extras'].map((n) => load(n).catch(() => null)));
  const sets = { raya: new THREE.Group(), cny: new THREE.Group(), deepavali: new THREE.Group() };
  for (const g of Object.values(sets)) { g.visible = false; scene.add(g); }
  const mixers = [];
  const by0 = (list, re) => list.find((x) => re.test(x.r.name));
  const roots = (g) => g.scene.children.map((r) => ({ skinned: !!g.skinned, r, clips: g.animations.filter((c) => c.tracks.some((t) => r.getObjectByName(THREE.PropertyBinding.parseTrackName(t.name).nodeName))) }));
  const statics = new Map(); // set -> Map(src -> placements): static pieces are instanced instead of cloned
  const put = (set, src, x, y, z, yaw, sc = 1) => {
    if (!src.clips.length) { if (!statics.has(set)) statics.set(set, new Map()); const m = statics.get(set); if (!m.has(src)) m.set(src, []); m.get(src).push(placement(x, y, z, yaw, sc)); return null; }
    const o = src.skinned ? SkeletonUtils.clone(src.r) : src.r.clone(true); o.position.set(x, y, z); o.rotation.y = yaw; o.scale.setScalar(sc);
    o.traverse((m) => { if (m.isMesh) m.castShadow = false; });
    set.add(o);
    if (src.clips.length && !reduced) { const mx = new THREE.AnimationMixer(o); src.clips.forEach((c) => mx.clipAction(c, o).play()); mixers.push({ mx, o, set }); }
    return o;
  };
  // flames glow with the night
  for (const g of [flames]) g?.scene.traverse((m) => { if (m.isMesh && m.material?.emissive && m.material.emissive.getHex() > 0 && !m.material.userData.base) { m.material.userData.base = 1.4; m.material.emissiveIntensity = 1.4; neonMats.push(m.material); } });
  const CX = cnyX ? roots(cnyX) : [], DX = depX ? roots(depX) : [];
  const X = extras ? roots(extras) : [], kuih = by0(X, /Kuih/), lemang = by0(X, /Lemang/), arch = by0(X, /Arch/);
  const F = flames ? roots(flames) : [], S = stat ? roots(stat) : [], L = lions ? roots(lions) : [];
  const by = (list, re) => list.find((x) => re.test(x.r.name));
  const pelita = by(F, /Pelita/), diyaRow = by(F, /Diya_Row/), diyaCl = by(F, /Diya_Cl/), ketupat = by(S, /Ketupat/), kolams = S.filter((x) => /Kolam/.test(x.r.name)), lionRoots = L;
  // row-local to world, as in neon.js (front of the row is local +z, arcade at 4.35)
  const world = (r, lx, lz) => { const c = Math.cos(r.yaw), s = Math.sin(r.yaw), x = lx * r.s, z = lz - r.cz; return [r.x + x * c + z * s, r.z - x * s + z * c]; };
  const pick = (a, n) => a.filter((_, i) => i % 2 === 0).slice(0, n);
  const heritage = rows.filter((r) => r);
  const nRows = lite ? 4 : 9;
  // Raya: pelita at the foot of the five-foot way, ketupat strings hung across the arcade, pelita in the mosque courtyard
  if (pelita) pick(heritage, nRows).forEach((r) => { const [x, z] = world(r, 0, 5.6); put(sets.raya, pelita, x, 0.25, z, r.yaw, 1); });
  if (ketupat) pick(heritage.slice(1), nRows).forEach((r) => { const [x, z] = world(r, 0, 4.5); put(sets.raya, ketupat, x, 3.7, z, r.yaw, 1); });
  if (pelita) masjids.slice(0, lite ? 2 : 4).forEach((m) => { for (const dx of [-12, 12]) put(sets.raya, pelita, m.x + dx, 0.25, m.z + 8.2, 0, 1.3); });
  // Raya extras at the mosque courtyards: kuih stall, lemang stand, and a gateway arch on the approach
  masjids.slice(0, lite ? 1 : 3).forEach((m) => { if (kuih) put(sets.raya, kuih, m.x + 16, 0.2, m.z + 12, 0, 1); if (lemang && !lite) put(sets.raya, lemang, m.x - 16, 0.2, m.z + 12, 0, 1); if (arch) put(sets.raya, arch, m.x, 0.2, m.z + 18, 0, 1); });
  // Chinese New Year: lion dances on the pavement in the five-foot way, so no traffic passes through them
  if (lionRoots.length) pick(heritage.slice(2), lite ? 1 : 3).forEach((r) => {
    const [x, z] = world(r, -2.2, 5.5), [x2, z2] = world(r, 0.6, 5.5), [x3, z3] = world(r, 4.6, 5.5);
    put(sets.cny, by(L, /Lion_Gold/) || L[0], x, 0.2, z, r.yaw, 0.8); put(sets.cny, by(L, /Lion_Red/) || L[0], x2, 0.2, z2, r.yaw, 0.8); put(sets.cny, by(L, /Drummer/) || L[0], x3, 0.2, z3, r.yaw + 0.3, 0.9);
  });
  // Deepavali: kolam on the pavement, diya lamps along the shopfront
  if (kolams.length) pick(heritage, nRows).forEach((r, i) => { const [x, z] = world(r, i % 2 ? 4 : -4, 6.4); put(sets.deepavali, kolams[i % kolams.length], x, 0.26, z, r.yaw, 1); });
  if (diyaRow) pick(heritage.slice(1), nRows).forEach((r) => { const [x, z] = world(r, 0, 4.9); put(sets.deepavali, diyaRow, x, 0.25, z, r.yaw, 1); });
  if (diyaCl) pick(heritage, lite ? 2 : 5).forEach((r) => { const [x, z] = world(r, 9, 5.2); put(sets.deepavali, diyaCl, x, 0.25, z, r.yaw, 1); });
  // CNY extras beside the lion dances: mandarin orange stall, angpao tree, red lantern arch on the kerb
  const cnyRows = pick(heritage.slice(2), lite ? 1 : 3);
  cnyRows.forEach((r, i) => {
    const o = by0(CX, /Mandarin/), t = by0(CX, /Angpao/), a = by0(CX, /Arch/); const [x, z] = world(r, 8.2, 6.2), [x2, z2] = world(r, -6.8, 5.8), [x3, z3] = world(r, 0, 8.2);
    if (o) put(sets.cny, o, x, 0.2, z, r.yaw, 0.9); if (t) put(sets.cny, t, x2, 0.2, z2, r.yaw, 1); if (a && i === 0) put(sets.cny, a, x3, 0.2, z3, r.yaw, 1);
  });
  // Deepavali extras: sweets stall, rangoli stand and a marigold-gold arch
  pick(heritage, lite ? 1 : 3).forEach((r, i) => {
    const o = by0(DX, /Sweets/), t = by0(DX, /Rangoli/), a = by0(DX, /Arch/); const [x, z] = world(r, -8.2, 6.2), [x2, z2] = world(r, 7.4, 5.8), [x3, z3] = world(r, 0, 8.2);
    if (o) put(sets.deepavali, o, x, 0.2, z, r.yaw, 0.9); if (t) put(sets.deepavali, t, x2, 0.2, z2, r.yaw, 1); if (a && i === 0) put(sets.deepavali, a, x3, 0.2, z3, r.yaw, 1);
  });
  for (const [set, m] of statics) for (const [src, list] of m) for (const im of batchStatic(scene, src.r, list)) { scene.remove(im); set.add(im); }
  let cur = 'off';
  return {
    get current() { return cur; },
    set(name) { cur = name; for (const [k, g] of Object.entries(sets)) g.visible = k === name; },
    update(dt, cam) {
      if (cur === 'off' || reduced) return;
      for (const m of mixers) { if (m.set.visible && Math.hypot(m.o.position.x - cam.x, m.o.position.z - cam.z) < (lite ? 80 : 140)) m.mx.update(dt); }
    },
  };
}

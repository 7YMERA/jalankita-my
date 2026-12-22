import * as THREE from 'three';
import { loadCute, loadPlain } from './glb.js';
import { SkeletonUtils } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { neonMats } from './neon.js';
import { batchStatic, placement } from './batch.js';

const BASE = import.meta.env?.BASE_URL ?? './';
const load = (n) => (n === 'cute_anim_lion_dance' ? loadPlain('assets/models/cute/festive/skinned/cute_anim_lion_dance.glb').then((g) => { g.skinned = true; return g; }).catch(() => loadCute(`assets/models/cute/festive/${n}.glb`)) : loadCute(`assets/models/cute/festive/${n}.glb`));

/**
 * Festival dressing, one at a time: 'raya' (pelita rows, ketupat strings), 'cny' (lion dance with a drummer),
 * 'deepavali' (kolam and diya lamps). Packs lazy-load the first time each festival is switched on so initial boot
 * downloads zero festival bytes. Flame materials join `neonMats`, so they bloom with the night.
 */
export async function buildFestival(scene, rows, masjids, reduced = false, lite = false) {
  const sets = { raya: new THREE.Group(), cny: new THREE.Group(), deepavali: new THREE.Group() };
  for (const g of Object.values(sets)) { g.visible = false; scene.add(g); }
  const mixers = [];
  const cache = new Map();
  const get = (n) => {
    if (!cache.has(n)) cache.set(n, load(n).catch(() => null));
    return cache.get(n);
  };
  const by = (list, re) => list.find((x) => re.test(x.r.name));
  const roots = (g) => g.scene.children.map((r) => ({ skinned: !!g.skinned, r, clips: g.animations.filter((c) => c.tracks.some((t) => r.getObjectByName(THREE.PropertyBinding.parseTrackName(t.name).nodeName))) }));
  const world = (r, lx, lz) => { const c = Math.cos(r.yaw), s = Math.sin(r.yaw), x = lx * r.s, z = lz - r.cz; return [r.x + x * c + z * s, r.z - x * s + z * c]; };
  const pick = (a, n) => a.filter((_, i) => i % 2 === 0).slice(0, n);
  const heritage = rows.filter((r) => r);
  const nRows = lite ? 4 : 9;
  const built = new Set();
  const building = new Map();

  let flamesWired = false;
  function wireFlames(flames) {
    if (flamesWired || !flames) return;
    flamesWired = true;
    flames.scene.traverse((m) => { if (m.isMesh && m.material?.emissive && m.material.emissive.getHex() > 0 && !m.material.userData.base) { m.material.userData.base = 1.4; m.material.emissiveIntensity = 1.4; neonMats.push(m.material); } });
  }

  function makePutter(set) {
    const statics = new Map();
    const put = (src, x, y, z, yaw, sc = 1) => {
      if (!src) return null;
      if (!src.clips.length) { if (!statics.has(src)) statics.set(src, []); statics.get(src).push(placement(x, y, z, yaw, sc)); return null; }
      const o = src.skinned ? SkeletonUtils.clone(src.r) : src.r.clone(true); o.position.set(x, y, z); o.rotation.y = yaw; o.scale.setScalar(sc);
      o.traverse((m) => { if (m.isMesh) m.castShadow = false; });
      set.add(o);
      if (src.clips.length && !reduced) { const mx = new THREE.AnimationMixer(o); src.clips.forEach((c) => mx.clipAction(c, o).play()); mixers.push({ mx, o, set }); }
      return o;
    };
    const flush = () => {
      for (const [src, list] of statics) for (const im of batchStatic(scene, src.r, list)) { scene.remove(im); set.add(im); }
    };
    return { put, flush };
  }

  async function ensure(name) {
    if (built.has(name) || !sets[name]) return;
    if (building.has(name)) return building.get(name);
    const p = (async () => {
      const set = sets[name];
      const { put, flush } = makePutter(set);
      if (name === 'raya') {
        const [flames, stat, extras] = await Promise.all([get('cute_anim_flames'), get('cute_festive_static'), get('cute_raya_extras')]);
        wireFlames(flames);
        const F = flames ? roots(flames) : [], S = stat ? roots(stat) : [], X = extras ? roots(extras) : [];
        const pelita = by(F, /Pelita/), ketupat = by(S, /Ketupat/), kuih = by(X, /Kuih/), lemang = by(X, /Lemang/), arch = by(X, /Arch/);
        if (pelita) pick(heritage, nRows).forEach((r) => { const [x, z] = world(r, 0, 5.6); put(pelita, x, 0.25, z, r.yaw, 1); });
        if (ketupat) pick(heritage.slice(1), nRows).forEach((r) => { const [x, z] = world(r, 0, 4.5); put(ketupat, x, 3.7, z, r.yaw, 1); });
        if (pelita) masjids.slice(0, lite ? 2 : 4).forEach((m) => { for (const dx of [-12, 12]) put(pelita, m.x + dx, 0.25, m.z + 8.2, 0, 1.3); });
        masjids.slice(0, lite ? 1 : 3).forEach((m) => { if (kuih) put(kuih, m.x + 16, 0.2, m.z + 12, 0, 1); if (lemang && !lite) put(lemang, m.x - 16, 0.2, m.z + 12, 0, 1); if (arch) put(arch, m.x, 0.2, m.z + 18, 0, 1); });
      } else if (name === 'cny') {
        const [lions, cnyX] = await Promise.all([get('cute_anim_lion_dance'), get('cute_cny_extras')]);
        const L = lions ? roots(lions) : [], CX = cnyX ? roots(cnyX) : [];
        const cnyRows = pick(heritage.slice(2), lite ? 1 : 3);
        // Place lions slightly forward of the five-foot-way pillars (lz 6.3) so they have clear room to perform
        if (L.length) cnyRows.forEach((r) => {
          const [x, z] = world(r, -2.6, 6.3), [x2, z2] = world(r, 0.8, 6.3), [x3, z3] = world(r, 4.8, 6.3);
          put(by(L, /Lion_Gold/) || L[0], x, 0.2, z, r.yaw, 0.8); put(by(L, /Lion_Red/) || L[0], x2, 0.2, z2, r.yaw, 0.8); put(by(L, /Drummer/) || L[0], x3, 0.2, z3, r.yaw + 0.3, 0.9);
        });
        cnyRows.forEach((r, i) => {
          const o = by(CX, /Mandarin/), t = by(CX, /Angpao/), a = by(CX, /Arch/); const [x, z] = world(r, 8.2, 6.4), [x2, z2] = world(r, -6.8, 6.0), [x3, z3] = world(r, 0, 8.4);
          if (o) put(o, x, 0.2, z, r.yaw, 0.9); if (t) put(t, x2, 0.2, z2, r.yaw, 1); if (a && i === 0) put(a, x3, 0.2, z3, r.yaw, 1);
        });
      } else if (name === 'deepavali') {
        const [flames, stat, depX] = await Promise.all([get('cute_anim_flames'), get('cute_festive_static'), get('cute_deepavali_extras')]);
        wireFlames(flames);
        const F = flames ? roots(flames) : [], S = stat ? roots(stat) : [], DX = depX ? roots(depX) : [];
        const diyaRow = by(F, /Diya_Row/), diyaCl = by(F, /Diya_Cl/), kolams = S.filter((x) => /Kolam/.test(x.r.name));
        if (kolams.length) pick(heritage, nRows).forEach((r, i) => { const [x, z] = world(r, i % 2 ? 4 : -4, 6.4); put(kolams[i % kolams.length], x, 0.26, z, r.yaw, 1); });
        if (diyaRow) pick(heritage.slice(1), nRows).forEach((r) => { const [x, z] = world(r, 0, 4.9); put(diyaRow, x, 0.25, z, r.yaw, 1); });
        if (diyaCl) pick(heritage, lite ? 2 : 5).forEach((r) => { const [x, z] = world(r, 9, 5.2); put(diyaCl, x, 0.25, z, r.yaw, 1); });
        pick(heritage, lite ? 1 : 3).forEach((r, i) => {
          const o = by(DX, /Sweets/), t = by(DX, /Rangoli/), a = by(DX, /Arch/); const [x, z] = world(r, -8.2, 6.2), [x2, z2] = world(r, 7.4, 5.8), [x3, z3] = world(r, 0, 8.2);
          if (o) put(o, x, 0.2, z, r.yaw, 0.9); if (t) put(t, x2, 0.2, z2, r.yaw, 1); if (a && i === 0) put(a, x3, 0.2, z3, r.yaw, 1);
        });
      }
      flush();
      built.add(name);
      if (cur === name) set.visible = true;
    })().finally(() => building.delete(name));
    building.set(name, p);
    return p;
  }

  let cur = 'off';
  return {
    get current() { return cur; },
    set(name) {
      cur = name;
      for (const [k, g] of Object.entries(sets)) g.visible = k === name && built.has(k);
      if (name !== 'off' && sets[name]) ensure(name);
    },
    update(dt, cam) {
      if (cur === 'off' || reduced) return;
      for (const m of mixers) { if (m.set.visible && Math.hypot(m.o.position.x - cam.x, m.o.position.z - cam.z) < (lite ? 80 : 140)) m.mx.update(dt); }
    },
  };
}

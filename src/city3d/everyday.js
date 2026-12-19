import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

// meshopt stores normalised int16/uint16 attributes and r128 getX() returns the raw integer, so expand to Float32 before baking.
function toFloat(a) {
  if (!a || a.array instanceof Float32Array) return a;
  const f = a.array instanceof Int16Array ? 1 / 32767 : a.array instanceof Int8Array ? 1 / 127 : a.array instanceof Uint16Array ? 1 / 65535 : a.array instanceof Uint8Array ? 1 / 255 : 1;
  const out = new Float32Array(a.count * a.itemSize);
  for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = a.array[i * a.itemSize + k] * (a.normalized ? f : 1);
  return new THREE.BufferAttribute(out, a.itemSize);
}
// Static pieces: bake every mesh of the clone into one geometry per material (a whole interchange becomes ~6 draw calls).
function bakeStatic(root) {
  root.updateMatrixWorld(true); const by = new Map();
  root.traverse((o) => {
    if (!o.isMesh) return;
    const g0 = o.geometry.clone();
    for (const k of Object.keys(g0.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g0.deleteAttribute(k);
    for (const k of ['position', 'normal', 'uv']) if (g0.attributes[k]) g0.setAttribute(k, toFloat(g0.attributes[k]));
    const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(o.matrixWorld);
    if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(g);
  });
  const out = new THREE.Group();
  for (const [mat, geos] of by) { const m = new THREE.Mesh(geos.length > 1 ? BufferGeometryUtils.mergeBufferGeometries(geos, false) : geos[0], mat); m.castShadow = false; m.receiveShadow = true; out.add(m); }
  return out;
}

const BASE = import.meta.env?.BASE_URL ?? './';

// Everyday set (cute/everyday): two bus interchanges on the cross-street kerbs, a wakaf beside the masjid, and stroller / scooter walkers on the boulevard promenade.
// Few instances, so plain clones with a mixer each; far ones are hidden and not animated, like animated.js.
export async function buildEveryday(scene, reduced = false, lite = false) {
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const load = (n) => loader.loadAsync(`${BASE}assets/models/cute/everyday/meshopt/cute_${n}.glb`).catch(() => null);
  const [ic, wk, strollers, scooter] = await Promise.all([load('bus_interchange'), load('wakaf_masjid'), load('anim_stroller_walkers'), load('anim_scooter_student')]);
  const group = new THREE.Group(); group.name = 'everyday'; scene.add(group);
  const mixers = [], walkers = [];
  const place = (src, x, z, yaw = 0, s = 1) => {
    const o = src.scene.clone(true); o.position.set(x, 0.2, z); o.rotation.y = yaw; o.scale.setScalar(s);
    o.traverse((m) => { if (m.isMesh) m.frustumCulled = true; }); group.add(o); return o;
  };
  const animate = (src, o, speed = 1) => {
    const mx = new THREE.AnimationMixer(o); mx.timeScale = reduced ? 0 : speed;
    src.animations.forEach((c) => mx.clipAction(c, o).play()); mixers.push(mx); return mx;
  };
  const stat = (src, x, z, yaw) => { const o = bakeStatic(src.scene); o.position.set(x, 0.2, z); o.rotation.y = yaw; group.add(o); return o; };
  if (ic) { stat(ic, 70, -103, 0); if (!lite) stat(ic, -70, 103, Math.PI); }
  if (wk) stat(wk, -72, -10, 0);
  const cast = strollers ? strollers.scene.children.map((r) => ({ scene: r, animations: strollers.animations.filter((c) => c.name.startsWith(r.name + '_') || c.name.includes(r.name)) })) : [];
  const n = lite ? 2 : 3;
  for (let k = 0; k < n && cast.length; k++) {
    const dir = k % 2 ? 1 : -1; const o = place(cast[k % cast.length], dir * 33.6, -220 + k * 130, k % 2 ? 0 : Math.PI);
    animate(cast[k % cast.length], o); walkers.push({ o, dir, speed: 1.1 + 0.1 * k });
  }
  if (scooter) for (let k = 0; k < n; k++) {
    const dir = k % 2 ? -1 : 1; const o = place(scooter, -dir * 34.4, -300 + k * 150, dir > 0 ? 0 : Math.PI);
    animate(scooter, o); walkers.push({ o, dir, speed: 3.2 + 0.3 * k });
  }
  return {
    update(dt, cam) {
      for (const mx of mixers) {
        const o = mx.getRoot(); const far = cam && Math.hypot(o.position.x - cam.x, o.position.z - cam.z) > 70;
        if (o.visible === far) o.visible = !far; if (!far && !reduced) mx.update(dt);
      }
      if (reduced) return;
      for (const w of walkers) { w.o.position.z += dt * w.speed * w.dir; if (w.o.position.z > 340) w.o.position.z = -340; if (w.o.position.z < -340) w.o.position.z = 340; }
    },
  };
}

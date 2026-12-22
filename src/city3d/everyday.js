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

const SKIN_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0 });
// Skinned template (as the builder's animatedLife.js): every mesh of an actor is baked into ONE skinned geometry whose bones are
// the animated nodes, so a walker costs one draw call instead of ~22.
function makeTemplate(root, clips) {
  const names = new Set(); root.traverse((o) => names.add(o.name));
  const mine = clips.filter((c) => c.tracks.length && names.has(c.tracks[0].name.split('.')[0]));
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const nodes = []; root.traverse((o) => { if (!o.isMesh) nodes.push(o); });
  const geos = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    const g0 = o.geometry.clone();
    for (const k of Object.keys(g0.attributes)) if (k !== 'position' && k !== 'normal') g0.deleteAttribute(k);
    for (const k of ['position', 'normal']) if (g0.attributes[k]) g0.setAttribute(k, toFloat(g0.attributes[k]));
    const g = g0.index ? g0.toNonIndexed() : g0;
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    if (!g.attributes.normal) g.computeVertexNormals();
    const n = g.attributes.position.count, col = new Float32Array(n * 3), c = o.material.color || new THREE.Color(1, 1, 1);
    const e = o.material.emissive && o.material.emissive.getHex() ? o.material.emissive : null;
    for (let i = 0; i < n; i++) { col[i * 3] = Math.min(1, c.r + (e ? e.r * 0.6 : 0)); col[i * 3 + 1] = Math.min(1, c.g + (e ? e.g * 0.6 : 0)); col[i * 3 + 2] = Math.min(1, c.b + (e ? e.b * 0.6 : 0)); }
    const bone = Math.max(0, nodes.indexOf(o.parent)), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { si[i * 4] = bone; sw[i * 4] = 1; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    geos.push(g);
  });
  return { root, clips: mine, geometry: BufferGeometryUtils.mergeBufferGeometries(geos, false), boneInverses: nodes.map((n) => new THREE.Matrix4().multiplyMatrices(inv, n.matrixWorld).invert()) };
}
function cloneBones(node) {
  const o = new THREE.Object3D(); o.name = node.name; o.position.copy(node.position); o.quaternion.copy(node.quaternion); o.scale.copy(node.scale);
  node.children.forEach((c) => { if (!c.isMesh) o.add(cloneBones(c)); }); return o;
}
function spawnSkinned(tpl, reduced, speed = 1) {
  const obj = cloneBones(tpl.root); obj.position.set(0, 0, 0);
  const bones = []; obj.traverse((o) => bones.push(o));
  const mesh = new THREE.SkinnedMesh(tpl.geometry, SKIN_MAT); mesh.frustumCulled = false; mesh.receiveShadow = true; obj.add(mesh);
  const holder = new THREE.Group(); holder.add(obj); holder.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones, tpl.boneInverses), new THREE.Matrix4());
  const mixer = new THREE.AnimationMixer(obj); mixer.timeScale = reduced ? 0 : speed;
  tpl.clips.forEach((c) => mixer.clipAction(c).play()); mixer.update(Math.random() * 2);
  return { holder, mixer };
}

const BASE = import.meta.env?.BASE_URL ?? './';

// Everyday set (cute/everyday). Skinned walkers load the plain GLBs: the skin bake needs unquantised vertex data.
//  two bus interchanges on the cross-street kerbs, a wakaf beside the masjid, and stroller / scooter walkers on the boulevard promenade.
// Few instances, so plain clones with a mixer each; far ones are hidden and not animated, like animated.js.
export async function buildEveryday(scene, reduced = false, lite = false, spots = {}) {
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const load = (n, dir = 'meshopt/') => loader.loadAsync(`${BASE}assets/models/cute/everyday/${dir}cute_${n}.glb`).catch(() => null);
  const loadM = (n, dir = 'meshopt/') => loader.loadAsync(`${BASE}assets/models/cute/morning/${dir}cute_${n}.glb`).catch(() => null);
  // Load base everyday pieces at boot; morning and rain packs lazy-load only when those moods activate.
  const [ic, wk, strollers, scooter] = await Promise.all([load('bus_interchange'), load('wakaf_masjid'), load('anim_stroller_walkers', ''), load('anim_scooter_student', '')]);
  const group = new THREE.Group(); group.name = 'everyday'; scene.add(group);
  const mixers = [], walkers = [];
  const statics = [];
  const stat = (src, x, z, yaw) => { const o = bakeStatic(src.scene); o.position.set(x, 0.2, z); o.rotation.y = yaw; group.add(o); statics.push(o); return o; };
  if (ic) { stat(ic, 70, -103, 0); if (!lite) stat(ic, -70, 103, Math.PI); }
  if (wk) stat(wk, -72, -10, 0);
  const tpls = strollers ? strollers.scene.children.map((r) => { r.position.set(0, 0, 0); return makeTemplate(r, strollers.animations); }) : [];
  if (scooter) tpls.push(makeTemplate(scooter.scene.children.length === 1 ? scooter.scene.children[0] : scooter.scene, scooter.animations));
  const scooterTpl = scooter ? tpls[tpls.length - 1] : null, mumTpls = scooter ? tpls.slice(0, -1) : tpls;
  const n = lite ? 2 : 3;
  const add = (tpl, x, z, yaw, dir, speed, anim) => {
    const { holder, mixer } = spawnSkinned(tpl, reduced, anim); holder.position.set(x, 0.2, z); holder.rotation.y = yaw; group.add(holder);
    mixers.push(mixer); walkers.push({ o: holder, mixer, dir, speed });
  };
  for (let k = 0; k < n && mumTpls.length; k++) { const dir = k % 2 ? 1 : -1; add(mumTpls[k % mumTpls.length], dir * 33.6, -220 + k * 130, k % 2 ? 0 : Math.PI, dir, 1.1 + 0.1 * k, 1); }
  if (scooterTpl) for (let k = 0; k < n; k++) { const dir = k % 2 ? -1 : 1; add(scooterTpl, -dir * 34.4, -300 + k * 150, dir > 0 ? 0 : Math.PI, dir, 3.2 + 0.3 * k, 1); }
  // Time-of-day moments: morning (school bus, roti man, kopi shutter) and rain (poncho riders), lazy-loaded on demand.
  const moments = { morning: new THREE.Group(), wet: new THREE.Group() };
  for (const g of Object.values(moments)) { g.visible = false; group.add(g); }
  const sc = spots.school;
  const rider = (src, set, x, z, dir, speed) => {
    if (!src) return; const tpl = makeTemplate(src.scene.children.length === 1 ? src.scene.children[0] : src.scene, src.animations);
    const { holder, mixer } = spawnSkinned(tpl, reduced, 1); holder.position.set(x, 0.2, z); holder.rotation.y = dir > 0 ? 0 : Math.PI; set.add(holder); walkers.push({ o: holder, mixer, dir, speed, set });
  };
  let morningLoaded = false, wetLoaded = false;
  function ensureMorning() {
    if (morningLoaded) return; morningLoaded = true;
    Promise.all([loadM('morning_static', ''), loadM('anim_roti_man', ''), loadM('anim_kopi_shutter')]).then(([mStat, roti, kopi]) => {
      if (mStat && sc) { const o = bakeStatic(mStat.scene); o.position.set(sc.x + 18, 0.2, sc.z + 38); o.rotation.y = Math.PI / 2; moments.morning.add(o); statics.push(o); }
      if (kopi && sc) { const o = kopi.scene.clone(true); o.position.set(sc.x - 20, 0.2, sc.z + 37); moments.morning.add(o); const mx = new THREE.AnimationMixer(o); mx.timeScale = reduced ? 0 : 1; kopi.animations.forEach((c) => mx.clipAction(c, o).play()); mixers.push(mx); walkers.push({ o, mixer: mx, dir: 0, speed: 0, set: moments.morning }); }
      rider(roti, moments.morning, 25.6, -150, 1, 5.5); if (!lite) rider(roti, moments.morning, -25.6, 120, -1, 5);
    }).catch(() => {});
  }
  function ensureWet() {
    if (wetLoaded) return; wetLoaded = true;
    loadM('anim_poncho_rider', '').then((poncho) => {
      rider(poncho, moments.wet, 26.4, -60, 1, 6); if (!lite) rider(poncho, moments.wet, -26.4, 80, -1, 5.5);
    }).catch(() => {});
  }
  let moment = 'day';
  return {
    setMoment(m) {
      moment = m;
      const isM = m === 'morning', isW = m === 'rain' || m === 'storm';
      if (isM) ensureMorning();
      if (isW) ensureWet();
      moments.morning.visible = isM; moments.wet.visible = isW;
    },
    update(dt, cam) {
      if (cam) for (const o of statics) { const far = Math.hypot(o.position.x - cam.x, o.position.z - cam.z) > 160; if (o.visible === far) o.visible = !far; } // static pieces are ~10 draws each: hide when far
      for (const w of walkers) {
        if (w.set && !w.set.visible) continue;
        const mx = w.mixer, o = w.o; const far = cam && Math.hypot(o.position.x - cam.x, o.position.z - cam.z) > 70;
        if (o.visible === far) o.visible = !far; if (!far && !reduced) mx.update(dt);
      }
      if (reduced) return;
      for (const w of walkers) { if (w.set && !w.set.visible) continue; w.o.position.z += dt * w.speed * w.dir; if (w.o.position.z > 340) w.o.position.z = -340; if (w.o.position.z < -340) w.o.position.z = 340; }
    },
  };
}

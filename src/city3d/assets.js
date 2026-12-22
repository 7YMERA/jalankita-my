// Loads the KL asset library and turns every named root into instanceable "parts".
// A part = one mesh of a root with its transform relative to the root, so a whole
// pack node (shophouse, bus stop, tree...) can be stamped thousands of times cheaply.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { bakedMaterial, bakedGlass } from './materials.js';

const BASE = import.meta.env?.BASE_URL ?? './';
const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);

const FILES = {
  station: 'library/meshopt/kl_viaduct_station',
  island: 'library/meshopt/kl_island_bus_stop',
  cars: 'library/meshopt/kl_cars_pack',
  motos: 'library/meshopt/kl_motorbike_pack',
  hawker: 'library/meshopt/kl_hawker_pack',
  flora: 'library/meshopt/kl_tropical_flora',
  resi: 'library/meshopt/kl_residential',
  towers: 'library/meshopt/kl_skyline_towers',
  mrt: 'library/meshopt/kl_mrt_train',
  lrt: 'library/meshopt/kl_lrt_train_set',
  active: 'library/meshopt/kl_active_travel_pack',
  shophouse: 'malaysian_shophouse_row',
  life: 'malaysian_street_life',
  raintree: 'malaysian_rain_tree',
  tod: 'kl_tod_blocks',
  peds: 'kl_pedestrians',
  bus: 'rapidkl_750_bus',
  bicycle: 'kl_bicycle_rider',
  c_trishaw: 'cute/meshopt/cute_trishaw', c_temple: 'cute/meshopt/cute_chinese_temple', c_gopuram: 'cute/meshopt/cute_gopuram', c_ppr: 'cute/meshopt/cute_ppr_flats', c_terrace: 'cute/meshopt/cute_terrace_houses', c_cendol: 'cute/meshopt/cute_cendol_cart', c_satay: 'cute/meshopt/cute_satay_cart', c_flag: 'cute/meshopt/cute_flag_pole', c_lantern: 'cute/meshopt/cute_lantern_string', c_wau: 'cute/meshopt/cute_wau_kite', c_petrol: 'cute/meshopt/cute_petrol_station', c_tlight: 'cute/meshopt/cute_traffic_light',
  c_lrtplat: 'cute/meshopt/cute_lrt_platform', c_masjid: 'cute/meshopt/cute_masjid', c_kamhouse: 'cute/meshopt/cute_kampung_house', c_clock: 'cute/meshopt/cute_clock_tower', c_saga: 'cute/meshopt/cute_saga_sedan', c_compact: 'cute/meshopt/cute_compact_hatch', c_feeder: 'cute/meshopt/cute_feeder_bus', c_trucks: 'cute/meshopt/cute_food_trucks',
  c_bus: 'cute/meshopt/cute_bus', c_stop: 'cute/meshopt/cute_bus_stop', c_cars: 'cute/meshopt/cute_cars', c_palm: 'cute/meshopt/cute_coconut_palm', c_cyc: 'cute/meshopt/cute_cyclist',
  c_bridge: 'cute/meshopt/cute_footbridge', c_lrt: 'cute/meshopt/cute_lrt', c_mamak: 'cute/meshopt/cute_mamak_stall', c_moto: 'cute/meshopt/cute_moto_rider', c_ppl: 'cute/meshopt/cute_people',
  c_tree: 'cute/meshopt/cute_rain_tree', c_shop: 'cute/meshopt/cute_shophouse_row', c_surau: 'cute/meshopt/cute_surau', c_tower: 'cute/meshopt/cute_tower_block', c_wakaf: 'cute/meshopt/cute_wakaf', c_pasar: 'cute/meshopt/cute_pasar_malam_stall', c_durian: 'cute/meshopt/cute_durian_stall', c_kopi: 'cute/meshopt/cute_kopitiam', c_deliv: 'cute/meshopt/cute_delivery_rider', c_nat: 'cute/meshopt/cute_national_hatch', c_banana: 'cute/meshopt/cute_banana_plant', c_bench: 'cute/meshopt/cute_bench_bin',
};
// Detailed-only files whose roots are completely replaced by cute models in the default cute style.
const DETAILED_ONLY = new Set(['cars', 'resi', 'mrt', 'lrt', 'active', 'shophouse', 'life', 'peds', 'bus', 'bicycle']);

export async function loadLibrary(onProgress, cute = true) {
  const keys = Object.keys(FILES).filter((k) => !cute || !DETAILED_ONLY.has(k));
  let done = 0;
  const lib = {};
  await Promise.all(keys.map(async (k) => {
    const g = await loader.loadAsync(`${BASE}assets/models/${FILES[k]}.glb`);
    g.scene.updateMatrixWorld(true);
    if (k === 'bus') { g.scene.name = 'Bus'; lib.Bus = rootToAsset(g.scene); }
    else for (const root of g.scene.children) lib[root.name] = rootToAsset(root);
    onProgress?.(++done / keys.length);
  }));
  return lib;
}

const denorm = (a) => (a.normalized ? (a.array instanceof Int16Array ? 1 / 32767 : a.array instanceof Int8Array ? 1 / 127 : a.array instanceof Uint16Array ? 1 / 65535 : a.array instanceof Uint8Array ? 1 / 255 : 1) : 1);
const readV3 = (a, k, v) => { const f = denorm(a); return v.set(a.getX(k) * f, a.getY(k) * f, a.getZ(k) * f); };
// Asset = { name, parts:[{geometry, material, local:Matrix4}], box:Box3, size:Vector3 }
// Every mesh of a root is baked into ONE vertex-coloured geometry (plus one for glass), so a whole building is a single draw call.
function rootToAsset(root) {
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const solid = { p: [], n: [], c: [], e: [], r: [], i: [] }, glass = { p: [], n: [], c: [], e: [], r: [], i: [] };
  const v = new THREE.Vector3(), nm = new THREE.Matrix3(), col = new THREE.Color();
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.updateWorldMatrix(true, false);
    const local = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(local);
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    const isGlass = /glass/i.test(m.name); const T = isGlass ? glass : solid;
    const em = m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > 0.01 && (m.emissiveIntensity ?? 1) > 0;
    const isMetal = /metal|steel|silver/i.test(m.name);
    col.copy(em ? m.emissive : m.color);
    const g = o.geometry, pos = g.attributes.position, nor = g.attributes.normal; const base = T.p.length / 3;
    for (let k = 0; k < pos.count; k++) {
      readV3(pos, k, v).applyMatrix4(local); T.p.push(v.x, v.y, v.z);
      if (nor) { readV3(nor, k, v).applyMatrix3(nm).normalize(); T.n.push(v.x, v.y, v.z); } else T.n.push(0, 1, 0);
      T.c.push(col.r, col.g, col.b); T.e.push(em ? 1 : (isGlass ? 0.16 : 0)); T.r.push(em ? 0.6 : Math.min(1, Math.max(0.35, m.roughness ?? 0.8)), isMetal ? 0.55 : (m.metalness ?? 0));
    }
    if (g.index) for (let k = 0; k < g.index.count; k++) T.i.push(base + g.index.getX(k)); else for (let k = 0; k < pos.count; k++) T.i.push(base + k);
  });
  const mk = (T, material, glassFlag) => {
    if (!T.p.length) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(T.p, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(T.n, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(T.c, 3)); geo.setAttribute('emit', new THREE.Float32BufferAttribute(T.e, 1)); geo.setAttribute('pbr', new THREE.Float32BufferAttribute(T.r, 2));
    geo.setIndex(T.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(T.i, 1) : new THREE.Uint16BufferAttribute(T.i, 1));
    geo.computeBoundingBox(); return { geometry: geo, material, local: new THREE.Matrix4(), name: root.name, glass: glassFlag };
  };
  const parts = [mk(solid, bakedMaterial, false), mk(glass, bakedGlass, true)].filter(Boolean);
  const box = new THREE.Box3(); for (const p of parts) box.union(p.geometry.boundingBox);
  return { name: root.name, parts, box, size: box.getSize(new THREE.Vector3()), centre: box.getCenter(new THREE.Vector3()) };
}

/** Collects instances per chunk and emits culled InstancedMeshes. */
/** A 12-triangle stand-in for a heavy part: its bounding box, every vertex attribute set to the part's average (colour, emission, material). */
const lodCache = new WeakMap();
function impostorGeometry(p) {
  if (lodCache.has(p)) return lodCache.get(p);
  const g = p.geometry, bb = g.boundingBox || (g.computeBoundingBox(), g.boundingBox), size = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
  const box = new THREE.BoxGeometry(Math.max(size.x, 0.1), Math.max(size.y, 0.1), Math.max(size.z, 0.1)).translate(c.x, c.y, c.z).toNonIndexed();
  const out = new THREE.BufferGeometry(); const n = box.attributes.position.count;
  for (const k of Object.keys(g.attributes)) {
    if (k === 'position' || k === 'normal') { out.setAttribute(k, box.attributes[k].clone()); continue; }
    const a = g.attributes[k], sz = a.itemSize, avg = new Array(sz).fill(0), cnt = a.count, step = Math.max(1, Math.floor(cnt / 400));
    let m = 0; for (let i = 0; i < cnt; i += step) { for (let j = 0; j < sz; j++) avg[j] += [a.getX, a.getY, a.getZ, a.getW][j].call(a, i); m++; }
    const arr = new Float32Array(n * sz); for (let i = 0; i < n; i++) for (let j = 0; j < sz; j++) arr[i * sz + j] = k === 'uv' ? 0 : avg[j] / m;
    out.setAttribute(k, new THREE.BufferAttribute(arr, sz));
  }
  // building stand-ins get a window grid in the shader (attribute win = 1)
  if (/shophouse|terrace|flats|block|tower|temple|masjid|kopitiam|surau|mosque|podium/i.test(p.name || '')) out.setAttribute('win', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1));
  out.boundingBox = bb; lodCache.set(p, out); return out;
}
const triCount = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;

export class Stamper {
  constructor(scene, chunkSize = 160) {
    this.scene = scene; this.cs = chunkSize; this.map = new Map(); this.count = 0;
    this.meshes = [];
  }
  /** place asset at pos with yaw (rad) and optional uniform/xyz scale. origin: re-centre the showroom offset. */
  add(asset, x, y, z, yaw = 0, scale = 1, opts = {}) {
    const key = Math.floor(x / this.cs) + ',' + Math.floor(z / this.cs);
    let ch = this.map.get(key); if (!ch) this.map.set(key, ch = new Map());
    const sx = typeof scale === 'number' ? scale : scale[0], sy = typeof scale === 'number' ? scale : scale[1], sz = typeof scale === 'number' ? scale : scale[2];
    const place = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromAxisAngle(THREE.Object3D.DefaultUp, yaw),
      new THREE.Vector3(sx, sy, sz));
    const re = opts.recentre ? new THREE.Matrix4().makeTranslation(-asset.centre.x, 0, -asset.centre.z) : null;
    const tint = opts.tint;
    for (const p of asset.parts) {
      let lst = ch.get(p); if (!lst) ch.set(p, lst = []);
      const m = new THREE.Matrix4().multiplyMatrices(place, re ? new THREE.Matrix4().multiplyMatrices(re, p.local) : p.local);
      lst.push(m, tint);
    }
    this.count++;
    return place;
  }
  build() {
    const tmpBox = new THREE.Box3(), pos = new THREE.Vector3();
    for (const [, ch] of this.map) for (const [p, lst] of ch) {
      const n = lst.length / 2;
      const geo = new THREE.BufferGeometry();
      geo.index = p.geometry.index;
      for (const k in p.geometry.attributes) geo.setAttribute(k, p.geometry.attributes[k]);
      for (const g of p.geometry.groups) geo.addGroup(g.start, g.count, g.materialIndex);
      geo.boundingBox = p.geometry.boundingBox;
      const mesh = new THREE.InstancedMesh(geo, p.material, n);
      const box = new THREE.Box3();
      let tinted = false;
      for (let i = 0; i < n; i++) {
        const m = lst[i * 2]; mesh.setMatrixAt(i, m);
        tmpBox.copy(p.geometry.boundingBox).applyMatrix4(m); box.union(tmpBox);
        if (lst[i * 2 + 1]) { tinted = true; mesh.setColorAt(i, lst[i * 2 + 1]); }
      }
      geo.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
      mesh.instanceMatrix.needsUpdate = true;
      mesh.castShadow = !p.glass; mesh.receiveShadow = true;
      mesh.frustumCulled = false; // r128 has no per-instance bounds; we cull by our own sphere below
      mesh.userData.sphere = geo.boundingSphere;
      this.scene.add(mesh); this.meshes.push(mesh);
      // far variant: same instance buffers, drawn as boxes beyond the LOD distance (the culling loop in main.js picks one of the two)
      const sz = p.geometry.boundingBox.getSize(new THREE.Vector3());
      if (!p.glass && triCount(p.geometry) >= 400 && sz.length() < 70) {
        const far = new THREE.InstancedMesh(impostorGeometry(p), p.material, n);
        far.instanceMatrix = mesh.instanceMatrix; if (mesh.instanceColor) far.instanceColor = mesh.instanceColor;
        far.castShadow = false; far.receiveShadow = true; far.frustumCulled = false; far.visible = false;
        far.userData = { sphere: mesh.userData.sphere, casts: false, far: true };
        mesh.userData.farMesh = far; far.userData.pair = mesh; mesh.userData.jit = ((Math.abs(Math.round(mesh.userData.sphere.center.x * 7 + mesh.userData.sphere.center.z * 13)) % 97) / 97) * 120 - 60; this.scene.add(far); this.meshes.push(far);
      } else if (p.glass && triCount(p.geometry) >= 300) mesh.userData.hideFar = true;
      if (!p.glass && sz.length() < 9) mesh.userData.small = true; // benches, bins, lamps, small plants: dropped far away
    }
  }
  /** per-frame manual frustum cull (r128 InstancedMesh has no bounds of its own) */
  cull(frustum) {
    for (const m of this.meshes) m.visible = frustum.intersectsSphere(m.userData.sphere);
  }
}

/** Cut a pack node that holds several buildings side by side along X into one asset per building. */
export function splitAssetX(asset, gap = 2.5) {
  // 1. find the buildings: connected components of the biggest part (vertices welded at 1 cm)
  const tris = [];
  const ref = asset.parts.filter((p) => !p.glass).sort((a, b) => (b.geometry.index?.count || 0) - (a.geometry.index?.count || 0))[0];
  const triOf = (p) => { const g = p.geometry, idx = g.index, n = idx ? idx.count : g.attributes.position.count; const out = []; for (let t = 0; t < n; t += 3) out.push([0, 1, 2].map((k) => (idx ? idx.getX(t + k) : t + k))); return out; };
  const pos = ref.geometry.attributes.position; const key = (i) => `${Math.round(pos.getX(i) * 50)},${Math.round(pos.getY(i) * 50)},${Math.round(pos.getZ(i) * 50)}`;
  const parent = new Map(); const find = (a) => { while (parent.get(a) !== a) { parent.set(a, parent.get(parent.get(a))); a = parent.get(a); } return a; };
  const refTris = triOf(ref);
  for (const ids of refTris) for (const i of ids) { const k = key(i); if (!parent.has(k)) parent.set(k, k); }
  for (const ids of refTris) { const r0 = find(key(ids[0])); for (const i of ids.slice(1)) { const r1 = find(key(i)); if (r1 !== r0) parent.set(r1, r0); } }
  const comps = new Map();
  for (const ids of refTris) { const r = find(key(ids[0])); let c = comps.get(r); if (!c) comps.set(r, c = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9, n: 0 }); c.n++; for (const i of ids) { c.x0 = Math.min(c.x0, pos.getX(i)); c.x1 = Math.max(c.x1, pos.getX(i)); c.z0 = Math.min(c.z0, pos.getZ(i)); c.z1 = Math.max(c.z1, pos.getZ(i)); } }
  // floors/frames of one tower overlap in plan: merge overlapping footprints into one building
  let raw = [...comps.values()].filter((c) => c.n >= 4);
  const par = raw.map((_, i) => i); const fnd = (a) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  for (let i = 0; i < raw.length; i++) for (let j = i + 1; j < raw.length; j++) { const a = raw[i], b = raw[j]; if (a.x0 < b.x1 + 1 && b.x0 < a.x1 + 1 && a.z0 < b.z1 + 1 && b.z0 < a.z1 + 1) par[fnd(i)] = fnd(j); }
  const merged = new Map();
  raw.forEach((c, i) => { const r = fnd(i); let m = merged.get(r); if (!m) merged.set(r, m = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9, n: 0 }); m.x0 = Math.min(m.x0, c.x0); m.x1 = Math.max(m.x1, c.x1); m.z0 = Math.min(m.z0, c.z0); m.z1 = Math.max(m.z1, c.z1); m.n += c.n; });
  const boxes = [...merged.values()];
  if (boxes.length < 2) return [asset];
  // 2. every triangle of every part goes to the nearest building footprint
  const clusters = boxes.map(() => new Map());
  for (const p of asset.parts) {
    const g = p.geometry, P = g.attributes.position;
    for (const ids of triOf(p)) {
      let cx = 0, cz = 0; for (const id of ids) { cx += P.getX(id) / 3; cz += P.getZ(id) / 3; }
      let best = 0, bd = 1e12; boxes.forEach((b, k) => { const dx = Math.max(b.x0 - cx, 0, cx - b.x1), dz = Math.max(b.z0 - cz, 0, cz - b.z1); const d = dx * dx + dz * dz; if (d < bd) { bd = d; best = k; } });
      let l = clusters[best].get(p); if (!l) clusters[best].set(p, l = []); l.push(ids);
    }
  }
  return clusters.map((cl, k) => {
    const parts = []; const box = new THREE.Box3(); const v = new THREE.Vector3();
    for (const [p, list] of cl) {
      const g = p.geometry; const ng = new THREE.BufferGeometry();
      for (const name of Object.keys(g.attributes)) {
        const at = g.attributes[name], sz = at.itemSize, arr = new Float32Array(list.length * 3 * sz); let o = 0;
        for (const ids of list) for (const id of ids) for (let q = 0; q < sz; q++) arr[o++] = at.array[id * sz + q];
        ng.setAttribute(name, new THREE.BufferAttribute(arr, sz));
      }
      ng.computeBoundingBox(); box.union(ng.boundingBox);
      parts.push({ geometry: ng, material: p.material, local: new THREE.Matrix4(), name: p.name + '_' + k, glass: p.glass });
    }
    const c = box.getCenter(new THREE.Vector3());
    const re = new THREE.Matrix4().makeTranslation(-c.x, 0, -c.z);
    for (const p of parts) { p.geometry.applyMatrix4(re); p.geometry.computeBoundingBox(); }
    const b2 = new THREE.Box3(); for (const p of parts) b2.union(p.geometry.boundingBox);
    return { name: asset.name + '_' + k, parts, box: b2, size: b2.getSize(new THREE.Vector3()), centre: b2.getCenter(new THREE.Vector3()) };
  });
}

/** Swap the detailed models for the chunky "cute" low-poly redesigns (same names, so every district just works). */
const CUTE = {
  Malaysian_Shophouse_Row: 'Cute_Shophouse_Row', Bus: 'Cute_Bus', KL_Hatch_Cobalt: 'Cute_Sedan_Cobalt', KL_Hatch_Red: 'Cute_Hatch_Red', KL_Sedan_White: 'Cute_Taxi', KL_Sedan_Taxi: 'Cute_Taxi',
  KL_MPV_Sand: 'Cute_MPV_Mint', KL_Pickup_Emerald: 'Cute_National_Hatch', KL_Delivery_Rider: 'Cute_Delivery_Rider', KL_Moto_Family: 'Cute_Moto_Rider', KL_BicycleRider: 'Cute_Cyclist', KL_Cargo_Bike: 'Cute_Cyclist',
  Ped_Child: 'Cute_Kid', Ped_Grandmother: 'Cute_Auntie', Ped_Parent_Stroller: 'Cute_Girl_Hijab', Ped_Student: 'Cute_Boy', Ped_Wheelchair: 'Cute_Worker', Ped_Worker: 'Cute_Worker',
  KL_MRT_Train: 'Cute_LRT', KL_LRT_Kelana: 'Cute_LRT', KL_Coconut_Palm: 'Cute_Coconut_Palm', Rain_Tree: 'Cute_Rain_Tree', KL_Angsana_Tree: 'Cute_Rain_Tree',
  Mamak_Corner: 'Cute_Mamak_Stall', Wakaf_Pavilion: 'Cute_Wakaf', Surau_Landmark: 'Cute_Surau', KL_Flat_Block_PPR: 'Cute_PPR_Flats', KL_Rumah_Teres_Row: 'Cute_Terrace_Houses', KL_Cendol_Cart: 'Cute_Cendol_Cart', KL_Satay_Grill: 'Cute_Satay_Cart',
  Pasar_Malam_Stall: 'Cute_Pasar_Malam_Stall', KL_Kopitiam_Corner: 'Cute_Kopitiam', Banana_Cluster: 'Cute_Banana_Plant',
};
export function styleLibrary(lib, cute) {
  if (!cute) return lib;
  const out = { ...lib };
  for (const [k, v] of Object.entries(CUTE)) if (lib[v]) out[k] = lib[v];
  return out;
}

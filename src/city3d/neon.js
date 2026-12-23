import * as THREE from 'three';
import { loadCute } from './glb.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Night details for the shophouse rows: neon blade signs and fascia boards in Jawi, Chinese, Tamil and
 * Latin (instanced, 2 draw calls per sign type for the whole city) and swaying laundry poles on some upper floors.
 * districts.js records every row into SHOP_ROWS; buildNeon() runs after that.
 * Row-local frame (cute_shophouse_row): width x -6.2..6.2, front wall +z = 2.97 with a 3.9 m deep arcade in front.
 */
export const neonMats = []; // emissive materials, scaled by the time of day in main.js
export const SHOP_ROWS = []; // { x, z, yaw, s, cz }: row centre, yaw, x scale, asset centre z

const BASE = import.meta.env?.BASE_URL ?? './';
const BLADES = ['Cute_Sign_Jawi', 'Cute_Sign_Chinese', 'Cute_Sign_Tamil', 'Cute_Sign_Mamak', 'Cute_Sign_Sundry'];
const FASCIAS = ['Cute_Fascia_NasiLemak', 'Cute_Fascia_Biriyani', 'Cute_Fascia_Restoran'];
const BAYS = [-4.2, 0, 4.2];
const INTERIORS = ['Cute_Interior_Kopitiam', 'Cute_Interior_Sundry', 'Cute_Interior_Tailor'];
const PIERS = [-2.1, 2.1];

function bake(root) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const byMat = new Map();
  root.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!byMat.has(o.material.uuid)) byMat.set(o.material.uuid, { material: o.material, geos: [] });
    byMat.get(o.material.uuid).geos.push(g);
  });
  return [...byMat.values()].map(({ material, geos }) => ({ material, geometry: geos.length > 1 ? BufferGeometryUtils.mergeBufferGeometries(geos, false) : geos[0] }));
}

export async function buildNeon(scene, reduced = false, lite = false) {
  const rows = SHOP_ROWS.filter((r) => r);
  if (!rows.length) return null;
  const group = new THREE.Group(); group.name = 'neon';
  const [details, laundry] = await Promise.all([
    // plain-geometry copy: bake() reads raw vertex arrays, which meshopt quantisation garbles; lite mode takes the half-resolution textures
    new GLTFLoader().loadAsync(`${BASE}assets/models/cute/shop/${lite ? 'half/' : ''}cute_shop_details.glb`).catch(() => null),
    loadCute('assets/models/cute/anim/cute_anim_laundry.glb').catch(() => null),
  ]);
  const mixers = [];
  if (details) {
    const kit = {};
    details.scene.children.forEach((c) => { if (/^Cute_(Sign|Fascia|Interior)_/.test(c.name)) { c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); kit[c.name] = bake(c); } });
    Object.values(kit).forEach((parts) => parts.forEach((p) => { if (p.material.emissiveMap || (p.material.emissive && p.material.emissive.getHex() > 0)) { p.material.userData.base = 1.3; p.material.emissiveIntensity = 1.3; neonMats.push(p.material); } }));
    const items = {};
    const rowM = new THREE.Matrix4(), local = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    const world = (r, lx, ly, lz, ry, sc) => {
      const yaw = r.yaw + ry;
      const c = Math.cos(r.yaw), s = Math.sin(r.yaw), x = lx * r.s, z = lz - r.cz;
      return new THREE.Matrix4().compose(new THREE.Vector3(r.x + x * c + z * s, ly, r.z - x * s + z * c), q.setFromAxisAngle(up, yaw).clone(), new THREE.Vector3(sc, sc, sc));
    };
    rows.forEach((r, i) => {
      const push = (name, lx, ly, lz, ry, sc = 1) => (items[name] = items[name] || []).push(world(r, lx, ly, lz, ry, sc));
      BAYS.forEach((bx, b) => push(FASCIAS[(i + b) % FASCIAS.length], bx, 2.85, 3.95, 0, 0.9));
      push(BLADES[i % BLADES.length], PIERS[i % 2], 1.9, 4.35, Math.PI / 2);
      // lit interiors set into the arcade bays, in front of the dark shutters
      BAYS.forEach((bx, b) => { if ((i + b) % 3 !== 2) push(INTERIORS[(i + 2 * b) % 3], bx, 0.3, 4.35, 0); });
    });
    for (const [name, mats] of Object.entries(items)) {
      for (const part of kit[name]) {
        const im = new THREE.InstancedMesh(part.geometry, part.material, mats.length);
        mats.forEach((m, j) => im.setMatrixAt(j, m));
        im.instanceMatrix.needsUpdate = true; im.frustumCulled = false;
        group.add(im);
      }
    }
    // laundry poles on every fourth row, upper floor, swaying
    if (laundry) {
      const roots = laundry.scene.children;
      rows.forEach((r, i) => {
        if (i % 4 !== 1) return;
        const src = roots[i % roots.length];
        const o = src.clone(true); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0);
        const m = world(r, i % 2 ? -2.1 : 2.1, 5.6, 3.0, 0, 1); m.decompose(o.position, o.quaternion, o.scale);
        o.traverse((n) => { if (n.isMesh) n.castShadow = false; });
        group.add(o);
        const mx = new THREE.AnimationMixer(o); mx.timeScale = reduced ? 0 : 1;
        laundry.animations.filter((c) => c.tracks.length && c.tracks[0].name.split('.')[0].startsWith(src.name.replace('Cute_Laundry_', 'Cute_Laundry_'))).forEach((c) => mx.clipAction(c, o).play());
        mixers.push(mx);
      });
    }
  }
  scene.add(group);
  return {
    group,
    update(dt, cam) {
      // the laundry poles are separate meshes: hide and freeze the ones far from the camera (draw-call budget)
      for (const mx of mixers) {
        const o = mx.getRoot(); const near = !cam || Math.hypot(o.position.x - cam.x, o.position.z - cam.z) < 110;
        o.visible = near; if (near && !reduced) mx.update(dt);
      }
    },
  };
}

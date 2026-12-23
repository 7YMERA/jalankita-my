import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Neon signs for the cute shophouse rows (assets/models/cute/shop/cute_shop_details.glb):
 * Jawi, Chinese, Tamil and Latin blade signs on the piers and fascia boards over each bay.
 * Every sign type is drawn with InstancedMeshes (2 draw calls per type, however many copies).
 * Row-local frame (shophouse_row.glb): width x -6.2..6.2, front wall at z = +2.97, three 4 m bays.
 */
const URL = (import.meta.env && import.meta.env.BASE_URL ? import.meta.env.BASE_URL : '/') + 'assets/models/cute/shop/meshopt/cute_shop_details.glb';
const BLADES = ['Cute_Sign_Jawi', 'Cute_Sign_Chinese', 'Cute_Sign_Tamil', 'Cute_Sign_Mamak', 'Cute_Sign_Sundry'];
const FASCIAS = ['Cute_Fascia_NasiLemak', 'Cute_Fascia_Biriyani', 'Cute_Fascia_Restoran'];
const BAYS = [-4.2, 0, 4.2];
const PIERS = [-2.1, 2.1];

let loadPromise = null;
let kit = null;

function bake(root) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const byMat = new Map();
  root.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    const key = o.material.uuid;
    if (!byMat.has(key)) byMat.set(key, { material: o.material, geos: [] });
    byMat.get(key).geos.push(g);
  });
  return [...byMat.values()].map(({ material, geos }) => {
    geos.forEach((g) => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); });
    return { material, geometry: geos.length > 1 ? BufferGeometryUtils.mergeBufferGeometries(geos, false) : geos[0] };
  });
}

export function loadNightKit() {
  if (kit) return Promise.resolve(kit);
  if (loadPromise) return loadPromise;
  loadPromise = new Promise((res) => {
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(URL, (g) => {
      const out = {};
      g.scene.children.forEach((c) => { if (/^Cute_(Sign|Fascia)_/.test(c.name)) { c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); out[c.name] = bake(c); } });
      Object.values(out).forEach((parts) => parts.forEach((p) => { if (p.material.emissiveMap) p.material.emissiveIntensity = 1.1; }));
      kit = out;
      res(kit);
    }, undefined, () => res(null));
  });
  return loadPromise;
}

const tmpShop = new THREE.Object3D();
const tmpLocal = new THREE.Object3D();
const mat = new THREE.Matrix4();

export class NightDetails {
  constructor() { this.group = new THREE.Group(); }
  load() { return loadNightKit(); }
  clear() {
    this.group.children.forEach((m) => { if (m.dispose) m.dispose(); });
    while (this.group.children.length) this.group.remove(this.group.children[0]);
  }

  /** shops: [{ x, z, sd, dim }] as built by play3d. Dim (shuttered) shops get no signs. */
  populate(parent, { shops = [], phone = false } = {}) {
    this.clear();
    if (!kit) return;
    if (this.group.parent !== parent) parent.add(this.group);
    const items = {};
    const push = (name, k, lx, ly, lz, ry) => {
      tmpShop.position.set(k.x, 0, k.z); tmpShop.rotation.set(0, k.sd < 0 ? Math.PI / 2 : -Math.PI / 2, 0); tmpShop.updateMatrix();
      tmpLocal.position.set(lx, ly, lz); tmpLocal.rotation.set(0, ry, 0); tmpLocal.scale.setScalar(name.includes('Fascia') ? 0.9 : 1); tmpLocal.updateMatrix();
      (items[name] = items[name] || []).push(new THREE.Matrix4().multiplyMatrices(tmpShop.matrix, tmpLocal.matrix));
    };
    const blades = phone ? BLADES.slice(0, 3) : BLADES;
    shops.forEach((k, i) => {
      if (k.dim) return;
      BAYS.forEach((bx, b) => { if ((i + b) % (phone ? 2 : 1) === 0) push(FASCIAS[(i + b) % FASCIAS.length], k, bx, 2.85, 3.95, 0); });
      // blade signs stand proud of the pier, turned to read along the street
      const pier = PIERS[i % 2];
      push(blades[i % blades.length], k, pier, 1.9, 4.35, Math.PI / 2);
    });
    for (const [name, mats] of Object.entries(items)) {
      for (const part of kit[name]) {
        const im = new THREE.InstancedMesh(part.geometry, part.material, mats.length);
        mats.forEach((m, j) => im.setMatrixAt(j, m));
        im.instanceMatrix.needsUpdate = true;
        im.frustumCulled = false;
        this.group.add(im);
      }
    }
  }
}

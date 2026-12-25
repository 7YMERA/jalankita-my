import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

/**
 * Cute low-poly Malaysian kit (assets/models/cute). Loads GLBs once, bakes each mesh's
 * node transform into its geometry and exposes `ModelSet`: N instances of a model drawn
 * with one InstancedMesh per sub-mesh (so a whole model is ~5-12 draw calls however many copies).
 */
const BASE = (import.meta.env && import.meta.env.BASE_URL ? import.meta.env.BASE_URL : '/') + 'assets/models/cute/';
const FILES = ['bus', 'cars', 'people', 'moto_rider', 'cyclist', 'shophouse_row', 'rain_tree', 'coconut_palm', 'lamp_post', 'mamak_stall', 'wakaf', 'surau', 'tower_block', 'raised_zebra'];

export const GLOW = [];
let kitPromise = null;
let kit = null;

function bakeParts(root) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const parts = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry.clone();
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    const m = o.material.clone();
    if (m.map) m.map = null;
    parts.push({ geometry: g, material: m });
  });
  return parts;
}

// The variants in one file sit side by side (cars 3 m apart), so each is moved back to x = 0;
// otherwise a taxi placed in a car lane is drawn in the bus lane.
function centreX(parts) {
  const box = new THREE.Box3();
  for (const p of parts) { p.geometry.computeBoundingBox(); box.union(p.geometry.boundingBox); }
  const cx = (box.min.x + box.max.x) / 2;
  for (const p of parts) p.geometry.translate(-cx, 0, 0);
  return parts;
}

export function loadKit() {
  if (kit) return Promise.resolve(kit);
  if (kitPromise) return kitPromise;
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  kitPromise = Promise.all(FILES.map((f) => new Promise((res) => {
    loader.load(`${BASE}cute_${f}.glb`, (gltf) => res([f, gltf.scene]), undefined, () => res([f, null]));
  }))).then((list) => {
    const models = {};
    for (const [f, scene] of list) {
      if (!scene) continue;
      if (f === 'cars' || f === 'people') {
        // several variants in one file: one entry per top-level child
        const variants = [];
        scene.updateMatrixWorld(true);
        scene.children.forEach((c) => { const p = bakeParts(c); if (p.length) variants.push(centreX(p)); });
        models[f] = { variants };
      } else {
        models[f] = { parts: bakeParts(scene) };
      }
    }
    kit = models;
    return kit;
  });
  return kitPromise;
}

export const getKit = () => kit;

/** N instances of a baked model. Drop-in for the bits of InstancedMesh the street code uses. */
export class ModelSet {
  constructor(parts, count, { shadow = false, tint = 0 } = {}) {
    this.group = new THREE.Group();
    this.meshes = parts.map((p) => {
      let mat = p.material;
      if (tint) { mat = mat.clone(); mat.color.multiplyScalar(tint); }
      if (/glass/i.test(mat.name || '') && mat.emissive) GLOW.push(mat);
      const im = new THREE.InstancedMesh(p.geometry, mat, Math.max(1, count));
      im.castShadow = shadow;
      im.receiveShadow = true;
      im.count = count;
      this.group.add(im);
      return im;
    });
    const self = this;
    this.instanceMatrix = { set needsUpdate(v) { self.meshes.forEach((m) => { m.instanceMatrix.needsUpdate = v; }); } };
  }
  setMatrixAt(i, m) { for (const im of this.meshes) im.setMatrixAt(i, m); }
  set visible(v) { this.group.visible = v; }
  get visible() { return this.group.visible; }
  materials() { return this.meshes.map((m) => m.material); }
}

/** Several model variants spread over N instances (instance i uses variant i % V). */
export class VariantSet {
  constructor(variants, count, opts = {}) {
    const V = variants.length;
    this.V = V;
    this.sets = variants.map((parts, v) => new ModelSet(parts, Math.max(1, Math.ceil((count - v) / V)), opts));
    this.group = new THREE.Group();
    this.sets.forEach((s) => this.group.add(s.group));
    const self = this;
    this.instanceMatrix = { set needsUpdate(val) { self.sets.forEach((s) => { s.instanceMatrix.needsUpdate = val; }); } };
  }
  setMatrixAt(i, m) { this.sets[i % this.V].setMatrixAt(Math.floor(i / this.V), m); }
  set visible(v) { this.group.visible = v; }
  get visible() { return this.group.visible; }
}

/** No-op stand-in for a companion InstancedMesh the cute models no longer need. */
export const NullSet = { group: null, setMatrixAt() {}, instanceMatrix: { set needsUpdate(v) {} }, visible: false };

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Animated life for the Street Studio (assets/models/cute/anim).
 * Walkers on the kaki lima, cyclists on the protected track, a satay seller beside each
 * mamak stall, cats and a flock of birds. Every figure is a small node-animated group
 * (no skins), so it is cloned with Object3D.clone and driven by its own AnimationMixer.
 * Cost is deliberately tiny: <= ~14 actors, ~9 meshes each, shared geometry and materials.
 *
 * Usage (see docs/animated-life-hook.md):
 *   const life = new AnimatedLife();   life.load();               // once
 *   life.populate(parentGroup, { L, length, stallSpots, phone }); // after each street rebuild
 *   life.update(dt);                                              // once per frame
 *   life.clear();                                                 // before a rebuild
 */
const BASE = (import.meta.env && import.meta.env.BASE_URL ? import.meta.env.BASE_URL : '/') + 'assets/models/cute/anim/meshopt/';
const FILES = ['walkers', 'people', 'cyclist', 'satay_seller', 'cats', 'birds', 'laundry'];

let loadPromise = null;
let kit = null;

function stripTextures(root) {
  root.traverse((o) => { if (o.isMesh && o.material && o.material.map) { o.material = o.material.clone(); o.material.map = null; } });
}

const SKIN_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0 });

/**
 * One actor template. All meshes of the figure are baked into ONE skinned geometry (vertex colours,
 * one material) whose bones are the figure's animated nodes, so an actor costs a single draw call
 * instead of one per limb. `bones` is the non-mesh node list in traverse order; clones rebuild it.
 */
function makeTemplate(root, clips) {
  const names = new Set();
  root.traverse((o) => names.add(o.name));
  const mine = clips.filter((c) => c.tracks.length && names.has(c.tracks[0].name.split('.')[0]));
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const nodes = [];
  root.traverse((o) => { if (!o.isMesh) nodes.push(o); });
  const geos = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    if (!g.attributes.normal) g.computeVertexNormals();
    const n = g.attributes.position.count;
    const col = new Float32Array(n * 3);
    const c = o.material.color || new THREE.Color(1, 1, 1);
    const e = o.material.emissive && o.material.emissive.getHex() ? o.material.emissive : null;
    for (let i = 0; i < n; i += 1) {
      col[i * 3] = Math.min(1, c.r + (e ? e.r * 0.6 : 0)); col[i * 3 + 1] = Math.min(1, c.g + (e ? e.g * 0.6 : 0)); col[i * 3 + 2] = Math.min(1, c.b + (e ? e.b * 0.6 : 0));
    }
    const bone = Math.max(0, nodes.indexOf(o.parent));
    const si = new Uint16Array(n * 4); const sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i += 1) { si[i * 4] = bone; sw[i * 4] = 1; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    geos.push(g);
  });
  const geometry = BufferGeometryUtils.mergeBufferGeometries(geos, false);
  const boneInverses = nodes.map((n) => new THREE.Matrix4().multiplyMatrices(inv, n.matrixWorld).invert());
  return { root, clips: mine, geometry, boneInverses, nodes };
}

function cloneBones(node) {
  const o = new THREE.Object3D();
  o.name = node.name;
  o.position.copy(node.position); o.quaternion.copy(node.quaternion); o.scale.copy(node.scale);
  node.children.forEach((c) => { if (!c.isMesh) o.add(cloneBones(c)); });
  return o;
}

export function loadAnimKit() {
  if (kit) return Promise.resolve(kit);
  if (loadPromise) return loadPromise;
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  loadPromise = Promise.all(FILES.map((f) => new Promise((res) => {
    loader.load(`${BASE}cute_anim_${f}.glb`, (g) => res([f, g]), undefined, () => res([f, null]));
  }))).then((list) => {
    const out = {};
    for (const [f, g] of list) {
      if (!g) continue;
      stripTextures(g.scene);
      const split = f === 'walkers' || f === 'people' || f === 'cats' || f === 'laundry';
      out[f] = split
        ? g.scene.children.map((c) => { c.position.set(0, 0, 0); return makeTemplate(c, g.animations); })
        : [makeTemplate(g.scene, g.animations)];
    }
    kit = out;
    return kit;
  });
  return loadPromise;
}

function spawn(tpl, parent, mixers, shadow) {
  const obj = cloneBones(tpl.root);
  parent.add(obj);
  const bones = [];
  obj.traverse((o) => bones.push(o));
  const mesh = new THREE.SkinnedMesh(tpl.geometry, SKIN_MAT);
  mesh.castShadow = shadow; mesh.receiveShadow = true; mesh.frustumCulled = false;
  obj.add(mesh);
  obj.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones, tpl.boneInverses), new THREE.Matrix4());
  const mixer = new THREE.AnimationMixer(obj);
  tpl.clips.forEach((c) => mixer.clipAction(c).play());
  mixer.update(Math.random() * 2);
  mixers.push(mixer);
  return obj;
}

export class AnimatedLife {
  constructor() {
    this.group = new THREE.Group();
    this.mixers = [];
    this.walkers = [];
    this.cyclists = [];
    this.birds = null;
    this.t = 0;
  }

  load() { return loadAnimKit(); }

  clear() {
    this.mixers.forEach((m) => m.stopAllAction());
    this.mixers.length = 0;
    this.walkers.length = 0;
    this.cyclists.length = 0;
    this.birds = null;
    while (this.group.children.length) this.group.remove(this.group.children[0]);
  }

  /**
   * L: the street layout ({ walk, walkIn, walkOut, walkC, bike, bikeC }), length: street length,
   * stallSpots: [[side, z], ...] where mamak stalls stand, phone: reduce the count.
   */
  populate(parent, { L, length = 156, stallSpots = [], phone = false, shops = [] } = {}) {
    this.clear();
    if (!kit) return;
    if (this.group.parent !== parent) parent.add(this.group);
    const half = length / 2;
    const shadow = !phone;
    const pick = (arr, i) => arr[i % arr.length];

    // Walkers on both kaki lima, some each way, slightly different speeds
    if (kit.walkers && L.walk > 0.8) {
      const n = phone ? 4 : 10;
      for (let i = 0; i < n; i += 1) {
        const side = i % 2 ? 1 : -1;
        const dir = (i >> 1) % 2 ? 1 : -1;
        const pool = kit.people ? kit.walkers.concat(kit.people) : kit.walkers;
        const o = spawn(pick(pool, i), this.group, this.mixers, shadow);
        const lane = (i % 3) - 1;
        o.scale.setScalar(0.62);
        this.walkers.push({ o, x: side * (L.walkC + lane * Math.min(0.5, L.walk * 0.18)), z: -half + ((i * 37) % length), dir, v: 0.9 + (i % 4) * 0.12 });
        o.position.set(this.walkers[i].x, 0.2, this.walkers[i].z);
        o.rotation.y = dir > 0 ? 0 : Math.PI;
      }
    }

    // Cyclists on the protected track, one per lane, riding the way the traffic runs
    if (kit.cyclist && L.bike) {
      [-1, 1].forEach((side, i) => {
        for (let k = 0; k < (phone ? 1 : 2); k += 1) {
          if (phone && i) break;
          const o = spawn(kit.cyclist[0], this.group, this.mixers, shadow);
          o.scale.setScalar(0.8);
          const dir = side < 0 ? 1 : -1;
          this.cyclists.push({ o, x: side * L.bikeC, z: -half + ((i * 53 + k * 71) % length), dir, v: 3.2 + k * 0.7 });
          o.rotation.y = dir > 0 ? 0 : Math.PI;
          o.position.set(side * L.bikeC, 0.12, this.cyclists[this.cyclists.length - 1].z);
        }
      });
    }

    // Satay seller beside every second stall, a cat under the others
    stallSpots.slice(0, phone ? 2 : 4).forEach(([sd, z], i) => {
      const x = sd * (L.walkOut - 1.5);
      if (kit.satay_seller && i % 2 === 0) {
        const o = spawn(kit.satay_seller[0], this.group, this.mixers, shadow);
        o.scale.setScalar(0.6);
        o.position.set(x - sd * 1.6, 0.2, z + 1.2);
        o.rotation.y = sd < 0 ? -Math.PI / 2 : Math.PI / 2;
      } else if (kit.cats) {
        const o = spawn(pick(kit.cats, i), this.group, this.mixers, false);
        o.scale.setScalar(0.5);
        o.position.set(x - sd * 1.2, 0.2, z - 1.6);
        o.rotation.y = sd < 0 ? Math.PI / 2 : -Math.PI / 2;
      }
    });

    // Laundry poles swaying from upper floors of every fifth lit shophouse
    if (kit.laundry) {
      const cap = phone ? 3 : 8;
      let n = 0;
      shops.forEach((k, i) => {
        if (n >= cap || k.dim || i % 3 !== 1) return;
        const o = spawn(pick(kit.laundry, i), this.group, this.mixers, false);
        const ry = k.sd < 0 ? Math.PI / 2 : -Math.PI / 2;
        const lx = i % 2 ? -2.1 : 2.1; const lz = 3.0;
        o.position.set(k.x + lx * Math.cos(ry) + lz * Math.sin(ry), 5.6, k.z - lx * Math.sin(ry) + lz * Math.cos(ry));
        o.rotation.y = ry;
        n += 1;
      });
    }

    // A flock above the street
    if (kit.birds && !phone) {
      const o = spawn(kit.birds[0], this.group, this.mixers, false);
      o.scale.setScalar(1.4);
      o.position.set(0, 4, 0);
      this.birds = o;
    }
  }

  update(dt) {
    if (!this.mixers.length) return;
    this.t += dt;
    for (const m of this.mixers) m.update(dt);
    const half = 78;
    for (const w of this.walkers) {
      w.z += w.dir * w.v * dt;
      if (w.z > half) w.z = -half; else if (w.z < -half) w.z = half;
      w.o.position.z = w.z;
    }
    for (const c of this.cyclists) {
      c.z += c.dir * c.v * dt;
      if (c.z > half) c.z = -half; else if (c.z < -half) c.z = half;
      c.o.position.z = c.z;
    }
  }
}

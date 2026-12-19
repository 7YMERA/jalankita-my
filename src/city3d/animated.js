import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { STATIONS, ISLAND_STOPS } from './layout.js';

const BASE = import.meta.env?.BASE_URL ?? './';
const meshoptLoader = () => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const load = (n) => meshoptLoader().loadAsync(`${BASE}assets/models/cute/anim/meshopt/cute_anim_${n}.glb`);

// Hero animated pieces (keyframed node transforms, played with AnimationMixer): spinning wau,
// rippling flags, a bus with opening doors and a few walkers. Few instances, so no baking.
export async function buildAnimated(scene, reduced, lite = false) {
  const mixers = [], walkers = [];
  const add = (src, x, y, z, yaw = 0, s = 1, speed = 1) => {
    const o = src.scene.clone(true);
    o.position.set(x, y, z); o.rotation.y = yaw; o.scale.setScalar(s);
    o.traverse((m) => { if (m.isMesh) { m.castShadow = false; m.frustumCulled = true; } });
    scene.add(o);
    const mx = new THREE.AnimationMixer(o); mx.timeScale = reduced ? 0 : speed;
    src.animations.forEach((c) => mx.clipAction(c, o).play());
    mixers.push(mx); return o;
  };
  const [wau, flag, doors, walk, cyc, moto, satay, cats, birds, people] = await Promise.all(['wau', 'flag', 'bus_doors', 'walkers', 'cyclist', 'moto', 'satay_seller', 'cats', 'birds', 'people'].map((n) => load(n).catch(() => null)));
  if (wau) for (const [x, y, z] of [[65, 40, -20], [-60, 34, 60], [75, 46, -70]]) add(wau, x, y, z, Math.random() * 6, 2.6, 0.9 + Math.random() * 0.3);
  if (flag) for (const z of [-300, -60, 60, 300]) for (const sx of [-1, 1]) add(flag, sx * 36.6, 6.2, z, sx > 0 ? -Math.PI / 2 : Math.PI / 2, 1.4);
  if (doors) for (const z of ISLAND_STOPS.slice(0, 2)) add(doors, 17.3, 0.2, z + 14, Math.PI / 2, 1);
  const walkersObjs = [];
  if (walk) for (let k = 0; k < 6; k++) { const o = add(walk, (k % 2 ? 1 : -1) * 32.8, 0.2, -300 + k * 90, k % 2 ? 0 : Math.PI, 1, 1); walkers.push({ o, dir: k % 2 ? 1 : -1, speed: 1.3 + (k % 3) * 0.25 }); walkersObjs.push(o); }
  // diverse cast: split the people file by root, each root with its own clips
  const cast = people ? people.scene.children.map((r) => ({ scene: r, animations: people.animations.filter((c) => c.name.startsWith(r.name + '_')) })) : [];
  if (cast.length) {
    walkers.length = 0;
    for (const o of walkersObjs) { scene.remove(o); }
    for (let k = 0; k < 16; k++) { const o = add(cast[k % cast.length], (k % 2 ? 1 : -1) * (32.4 + (k % 3) * 0.8), 0.2, -320 + k * 40, k % 2 ? 0 : Math.PI, 1, 1); walkers.push({ o, dir: k % 2 ? 1 : -1, speed: 1.2 + (k % 4) * 0.2 }); }
    for (const sz of STATIONS) for (let k = 0; k < 8; k++) { const sx = k % 2 ? 1 : -1; const o = add(cast[(k + 3) % cast.length], sx * (32.8 + (k % 3) * 0.7), 0.2, sz - 30 + k * 3, k % 2 ? 0 : Math.PI, 1, 1); walkers.push({ o, dir: k % 2 ? 1 : -1, speed: 0.9, home: sz - 22, range: 14 }); }
  }
  const riders = [];
  if (cyc) for (let k = 0; k < 4; k++) { const o = add(cyc, 30.2, 0.2, -250 + k * 140, k % 2 ? 0 : Math.PI, 1, 1); riders.push({ o, dir: k % 2 ? 1 : -1, speed: 4.5 }); if (k % 2 === 0) o.position.x = 30.2; }
  if (satay) { add(satay, 56, 0.2, 77, Math.PI, 1); add(satay, 74, 0.2, 77, Math.PI, 1); }
  if (cats) for (const [x, z] of [[-60, -12], [-34, -2], [-60, 72], [150, 40]]) add(cats, x, 0.2, z, Math.random() * 6, 1.3);
  if (birds) for (const [x, z] of [[65, -43], [-65, 45], [-65, -43]]) add(birds, x, 30, z, 0, 3);
  let bike = null; if (moto) { bike = moto.scene.clone(true); bike.traverse((m) => { if (m.isMesh) m.castShadow = true; }); bike.position.set(25.6, 0.2, -20); scene.add(bike); const mx = new THREE.AnimationMixer(bike); moto.animations.forEach((c) => mx.clipAction(c, bike).play()); mx.timeScale = reduced ? 0 : 1; mixers.push(mx); }
  // wau bob is in the clip; walkers also drift along the promenade
  return {
    bike,
    cyclists: riders,
    setCyclists(on) { for (const r of riders) r.o.userData.off = !on; },
    update(dt, cam) {
      // distance culling: far pieces are hidden and not animated (keeps draw calls and CPU down)
      for (let i = 0; i < mixers.length; i++) { const o = mixers[i].getRoot(); if (o === bike) { if (!reduced) mixers[i].update(dt); continue; } const far = cam && Math.hypot(o.position.x - cam.x, o.position.z - cam.z) > (lite ? 90 : 150); const hide = far || o.userData.off; if (o.visible === hide) o.visible = !hide; if (!far && !reduced) mixers[i].update(dt); }
      if (reduced) return;
      for (const w of riders) { w.o.position.z += dt * w.speed * w.dir; if (w.o.position.z > 340) w.o.position.z = -340; if (w.o.position.z < -340) w.o.position.z = 340; }
      for (const w of walkers) {
        w.o.position.z += dt * w.speed * w.dir;
        if (w.range) { if (Math.abs(w.o.position.z - w.home) > w.range) { w.dir *= -1; w.o.rotation.y += Math.PI; } }
        else { if (w.o.position.z > 340) w.o.position.z = -340; if (w.o.position.z < -340) w.o.position.z = 340; }
      }
    },
  };
}

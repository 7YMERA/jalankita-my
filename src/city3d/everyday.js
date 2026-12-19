import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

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
  if (ic) { place(ic, 70, -103, 0); if (!lite) place(ic, -70, 103, Math.PI); }
  if (wk) { place(wk, -72, -10, 0); }
  const cast = strollers ? strollers.scene.children.map((r) => ({ scene: r, animations: strollers.animations.filter((c) => c.name.startsWith(r.name + '_') || c.name.includes(r.name)) })) : [];
  const n = lite ? 2 : 4;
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
        const o = mx.getRoot(); const far = cam && Math.hypot(o.position.x - cam.x, o.position.z - cam.z) > 150;
        if (o.visible === far) o.visible = !far; if (!far && !reduced) mx.update(dt);
      }
      if (reduced) return;
      for (const w of walkers) { w.o.position.z += dt * w.speed * w.dir; if (w.o.position.z > 340) w.o.position.z = -340; if (w.o.position.z < -340) w.o.position.z = 340; }
    },
  };
}

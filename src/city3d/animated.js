import * as THREE from 'three';
import { loadCute, loadSkinned, loadPlain } from './glb.js';
import { SkeletonUtils } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { neonMats } from './neon.js';
import { batchStatic, placement } from './batch.js';
import { STATIONS, ISLAND_STOPS, ENT } from './layout.js';

const BASE = import.meta.env?.BASE_URL ?? './';
const loadWk = (n) => (/cyclists|joggers|busker|bubbles/.test(n) ? loadPlain(`assets/models/cute/weekend/skinned/${n}.glb`).then((g) => { g.skinned = true; return g; }).catch(() => loadCute(`assets/models/cute/weekend/${n}.glb`)) : loadCute(`assets/models/cute/weekend/${n}.glb`));
const loadDawn = (n) => loadPlain(`assets/models/cute/dawn/skinned/${n}.glb`).then((g) => { g.skinned = true; return g; }).catch(() => null);
const loadT = (n) => (/^commuter/.test(n) ? loadPlain(`assets/models/cute/transit/skinned/cute_anim_${n}.glb`).then((g) => { g.skinned = true; return g; }).catch(() => loadCute(`assets/models/cute/transit/cute_anim_${n}.glb`)) : loadCute(`assets/models/cute/transit/cute_anim_${n}.glb`)); // the e-hail car, feeder bus and delivery rider keep their glowing lamps
const SK_ANIM = /^(cyclist|satay_seller|cats|walkers)$/; // skinned packs (one draw each); emissive glows are baked there, none of these glow
const load = (n) => (SK_ANIM.test(n) ? loadPlain(`assets/models/cute/anim/skinned/cute_anim_${n}.glb`).then((g) => { g.skinned = true; return g; }).catch(() => loadCute(`assets/models/cute/anim/cute_anim_${n}.glb`)) : loadCute(`assets/models/cute/anim/cute_anim_${n}.glb`));

// Hero animated pieces (keyframed node transforms, played with AnimationMixer): spinning wau,
// rippling flags, a bus with opening doors and a few walkers. Few instances, so no baking.
export async function buildAnimated(scene, reduced, lite = false, spots = {}) {
  const nightCrowd = [], stationMeshes = []; // stationMeshes: batched entrance props, shown only near a station (they are not frustum-culled)
  const mixers = [], walkers = [];
  const add = (src, x, y, z, yaw = 0, s = 1, speed = 1) => {
    const o = src.skinned ? SkeletonUtils.clone(src.scene) : src.scene.clone(true);
    o.position.set(x, y, z); o.rotation.y = yaw; o.scale.setScalar(s);
    o.traverse((m) => { if (m.isMesh) { m.castShadow = false; m.frustumCulled = true; } });
    scene.add(o);
    const mx = new THREE.AnimationMixer(o); mx.timeScale = reduced ? 0 : speed;
    src.animations.forEach((c) => mx.clipAction(c, o).play());
    mixers.push(mx); return o;
  };
  // Core animated pieces needed at boot. Heavy optional packs (weekend, dawn, rain umbrella, and fidget on lite)
  // lazy-load only when their mood or toggle turns on, cutting several megabytes from initial city load.
  const loadPeople = (n) => loadSkinned(n).then((g) => { g.skinned = true; return g; }).catch(() => load(n)).catch(() => null);
  const coreNames = ['wau', 'flag', 'bus_doors', 'cyclist', 'moto', 'satay_seller', 'cats', 'birds'];
  const [wau, flag, doors, cyc, moto, satay, cats, birds, people, pIdle, pFidget] = await Promise.all([
    ...coreNames.map((n) => load(n).catch(() => null)),
    loadPeople('people'),
    lite ? Promise.resolve(null) : loadPeople('people_idle'),
    lite ? Promise.resolve(null) : loadPeople('people_fidget'),
  ]);
  if (wau) for (const [x, y, z] of [[65, 40, -20], [-60, 34, 60], [75, 46, -70]]) add(wau, x, y, z, Math.random() * 6, 2.6, 0.9 + Math.random() * 0.3);
  if (flag) for (const z of [-300, -60, 60, 300]) for (const sx of [-1, 1]) add(flag, sx * 36.6, 6.2, z, sx > 0 ? -Math.PI / 2 : Math.PI / 2, 1.4);
  if (doors) for (const z of ISLAND_STOPS.slice(0, 2)) add(doors, 17.3, 0.2, z + 14, Math.PI / 2, 1);
  // Transit life & station kit (always visible along the boulevard)
  const [tPhone, tWalk, tRider, tEhail, tFeeder, tGantry] = await Promise.all(['commuter_phone', 'commuter_walk_phone', 'delivery_rider', 'ehail_car', 'feeder_bus', 'ticket_gantry'].map((n) => loadT(n).catch(() => null)));
  const stnLoad = (n) => loadCute(`assets/models/cute/station/cute_anim_${n}.glb`).catch(() => null);
  const stnLift = await stnLoad('lift'); // the stairs from the footbridge stay the way up; no escalator
  const stationKit = await loadCute('assets/models/cute/station/cute_station_static.glb').catch(() => null);
  const castOf = (g) => (g ? g.scene.children.map((r) => ({ name: r.name, skinned: !!g.skinned, scene: r, animations: g.animations.filter((c) => c.name.startsWith(r.name + '_')) })) : []);
  const rootsOf = (g) => (g ? g.scene.children.map((r) => ({ name: r.name, skinned: !!g.skinned, scene: r, animations: g.animations.filter((c) => c.tracks.some((t) => r.getObjectByName(THREE.PropertyBinding.parseTrackName(t.name).nodeName))) })) : []);
  const idleCast = castOf(pIdle), fidgetCast = castOf(pFidget);
  const cast = people ? people.scene.children.map((r) => ({ name: r.name, skinned: !!people.skinned, scene: r, animations: people.animations.filter((c) => c.name.startsWith(r.name + '_')) })) : [];
  if (cast.length) {
    for (let k = 0; k < 16; k++) { const o = add(cast[k % cast.length], (k % 2 ? 1 : -1) * (32.4 + (k % 3) * 0.8), 0.2, -320 + k * 40, k % 2 ? 0 : Math.PI, 1, 1); walkers.push({ o, dir: k % 2 ? 1 : -1, speed: 1.2 + (k % 4) * 0.2 }); }
    for (const sz of STATIONS) for (let k = 0; k < 8; k++) { const sx = k % 2 ? 1 : -1; const o = add(cast[(k + 3) % cast.length], sx * (32.8 + (k % 3) * 0.7), 0.2, sz - 30 + k * 3, k % 2 ? 0 : Math.PI, 1, 1); walkers.push({ o, dir: k % 2 ? 1 : -1, speed: 0.9, home: sz - 22, range: 14 }); }
  } else {
    const walk = await load('walkers').catch(() => null);
    if (walk) for (let k = 0; k < 6; k++) { const o = add(walk, (k % 2 ? 1 : -1) * 32.8, 0.2, -300 + k * 90, k % 2 ? 0 : Math.PI, 1, 1); walkers.push({ o, dir: k % 2 ? 1 : -1, speed: 1.3 + (k % 3) * 0.25 }); }
  }
  // City-life moments, shown by time of day: Friday-prayer crowd at the surraus, school-out at the gate
  // (golden hour = early afternoon), people huddled in the five-foot way when it rains, and dawn tai chi / sweepers.
  const moments = { prayer: [], school: [], rain: [], dawn: [] }, dawnRun = [];
  let ci = 0;
  const pick = (list, i) => (list.length ? list[i % list.length] : null);
  const rot = (r, lx, lz) => [r.x + lx * Math.cos(r.yaw) + lz * Math.sin(r.yaw), r.z - lx * Math.sin(r.yaw) + lz * Math.cos(r.yaw)];
  const person = (grp, x, z, yaw, sc = 1, list = null, noUmb = false) => {
    const i = ci++; let src = list && pick(list, i); if (src && noUmb && src.name === 'Cute_Mum_Pram') src = idleCast.find((c) => c.name === src.name) || src; // no umbrella for the pram mum
    const real = !!src;
    const o = add(src || cast[i % cast.length], x, 0.2, z, yaw, sc, real ? 1 : 0.12);
    mixers[mixers.length - 1].setTime(Math.random() * 1.2); o.userData.off = true; grp.push(o); return o;
  };
  if (cast.length) {
    const kidsCast = fidgetCast.filter((c) => /School/.test(c.name));
    // Friday prayer: rows of worshippers on the courtyard in front of each mosque, facing it (mosque front is +z)
    (spots.masjid || []).slice(0, lite ? 3 : 6).forEach((m) => {
      for (let row = 0; row < 3; row++) for (let k = 0; k < 9; k++) person(moments.prayer, m.x + (k - 4) * 1.3, m.z + 10.8 + row * 1.5, Math.PI, 0.95, idleCast);
    });
    const sc = spots.school; // { x, z }: its own school building, gate and yard
    if (sc) {
      const grp = new THREE.Group(), wall = new THREE.MeshLambertMaterial({ color: 0xf1e8d4 }), blue = new THREE.MeshLambertMaterial({ color: 0x0047ab }), red = new THREE.MeshLambertMaterial({ color: 0xd92332 }), glass = new THREE.MeshLambertMaterial({ color: 0x9fd3e8 }), sand = new THREE.MeshLambertMaterial({ color: 0xd6cbb8 }), steel = new THREE.MeshLambertMaterial({ color: 0xb5bcc4 });
      const box = (m, w, h, d, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); grp.add(o); return o; };
      box(wall, 32, 6.4, 8, 0, 3.2, 0); box(blue, 33, 0.6, 9, 0, 6.7, 0); box(red, 33, 0.35, 9.1, 0, 6.2, 0); // two floors, roof band
      for (let f = 0; f < 2; f++) for (let k = 0; k < 9; k++) box(glass, 2.2, 1.7, 0.1, (k - 4) * 3.4, 1.9 + f * 3.1, 4.05);
      box(blue, 5, 3.2, 0.3, 0, 4.9, 4.2); box(sand, 4.6, 0.7, 0.2, 0, 5.1, 4.38); // entrance sign board
      box(steel, 0.18, 11, 0.18, 12, 5.5, 8.5); box(red, 1.8, 0.9, 0.05, 12.95, 10.3, 8.5); box(blue, 1.8, 0.9, 0.05, 12.95, 9.4, 8.5); // flagpole
      for (const sx of [-4.2, 4.2]) box(sand, 0.9, 3, 0.9, sx, 1.5, 11.5); box(blue, 9.5, 0.7, 0.8, 0, 3.2, 11.5); // gate posts and beam
      for (const sx of [-1, 1]) for (let k = 0; k < 7; k++) box(steel, 0.1, 1.6, 0.1, sx * (5 + k * 2), 0.8, 11.5); // railings
      box(steel, 28, 0.1, 0.1, 0, 1.5, 11.5).scale.set(1, 1, 1);
      grp.position.set(sc.x, 0.2, sc.z); grp.userData.school = true; scene.add(grp);
      for (let k = 0; k < 16; k++) { const kid = k % 4 !== 0, a = (k / 16) * 6.28, rr = 1.6 + (k % 4) * 0.9; person(moments.school, sc.x + Math.cos(a) * rr * 1.7, sc.z + 14.2 + Math.sin(a) * rr, a + 1.2, kid ? 0.62 : 1, kid && kidsCast.length ? kidsCast : idleCast); }
    }
  }
  const riders = [];
  if (cyc) for (let k = 0; k < 4; k++) { const o = add(cyc, 30.2, 0.2, -250 + k * 140, k % 2 ? 0 : Math.PI, 1, 1); riders.push({ o, dir: k % 2 ? 1 : -1, speed: 4.5 }); if (k % 2 === 0) o.position.x = 30.2; }
  if (satay) { add(satay, 56, 0.2, 77, Math.PI, 1); add(satay, 74, 0.2, 77, Math.PI, 1); }
  if (cats) for (const [x, z] of [[-60, -12], [-34, -2], [-60, 72], [150, 40]]) add(cats, x, 0.2, z, Math.random() * 6, 1.3);
  if (birds) for (const [x, z] of [[65, -43], [-65, 45], [-65, -43]]) add(birds, x, 30, z, 0, 3);
  let bike = null; if (moto) { bike = moto.scene.clone(true); bike.traverse((m) => { if (m.isMesh) m.castShadow = true; }); bike.position.set(25.6, 0.2, -20); scene.add(bike); const mx = new THREE.AnimationMixer(bike); moto.animations.forEach((c) => mx.clipAction(c, bike).play()); mx.timeScale = reduced ? 0 : 1; mixers.push(mx); }

  // Lazy-loaded optional sets: rain umbrella crowd, dawn tai chi/joggers/sweepers, weekend car-free boulevard
  const weekend = { crowd: [], stalls: [] };
  let curMood = 'golden', weekendActive = false;
  let rainLoaded = false, dawnLoaded = false, weekendLoaded = false;
  let wkJogPromise = null;
  const getWkJog = () => (wkJogPromise || (wkJogPromise = loadWk('cute_anim_joggers').catch(() => null)));

  function ensureRain() {
    if (rainLoaded || !cast.length) return; rainLoaded = true;
    loadPeople('people_umbrella').then((pUmb) => {
      const umbCast = castOf(pUmb);
      const rows = spots.shops || [];
      const active = curMood === 'rain' || curMood === 'storm';
      rows.filter((_, i) => i % 3 === 0).slice(0, lite ? 4 : 8).forEach((r) => {
        for (let k = 0; k < 6; k++) {
          const [x, z] = rot({ x: r.x, z: r.z, yaw: r.yaw }, (k - 2.5) * 1.6 * r.s, 4.7 - r.cz);
          const o = person(moments.rain, x, z, r.yaw + (k % 2 ? 0.3 : -0.3), 1, k === 2 ? idleCast : (umbCast.length ? umbCast : idleCast), true);
          o.userData.off = !active;
        }
      });
    }).catch(() => {});
  }

  function ensureDawn() {
    if (dawnLoaded) return; dawnLoaded = true;
    Promise.all([loadDawn('cute_anim_taichi'), loadDawn('cute_anim_sweeper'), getWkJog()]).then(([dawnTaichi, dawnSweeper, wkJog]) => {
      const active = curMood === 'dawn';
      const park = (spots.park || [])[0], wkJogs = rootsOf(wkJog), jog = wkJogs.length ? wkJogs : cast;
      const dp = (src, x, z, yaw, sp, sc = 1) => { const o = add(src, x, 0.2, z, yaw, sc, sp); mixers[mixers.length - 1].setTime(Math.random() * 1.2); o.userData.off = !active; o.userData.cull = lite ? 50 : 75; moments.dawn.push(o); return o; };
      if (park && (idleCast.length || dawnTaichi)) {
        const tc = rootsOf(dawnTaichi);
        for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const i = r * 3 + c; dp(tc.length ? tc[i % tc.length] : idleCast[i % idleCast.length], park.cx + 14 + c * 1.7, park.cz - 8 - r * 1.7, Math.PI, tc.length ? 1 : 0.35); }
        if (jog.length) for (let k = 0; k < (lite ? 2 : 4); k++) { const o = dp(jog[k % jog.length], park.x0 + 6 + k * 9, park.cz + (k % 2 ? 1.0 : -1.0), k % 2 ? Math.PI / 2 : -Math.PI / 2, wkJogs.length ? 1 : 1.7); dawnRun.push({ o, dir: k % 2 ? 1 : -1, speed: 2.7 + (k % 2) * 0.4, min: park.x0 + 4, max: park.x1 - 4 }); }
      }
      if (cast.length) for (let k = 0; k < (lite ? 1 : 2); k++) {
        const sw = rootsOf(dawnSweeper)[0], sd = k ? 1 : -1, o = dp(sw || cast[(k + 2) % cast.length], sd * 34.4, -120 + k * 200, sd > 0 ? 0 : Math.PI, sw ? 1 : 0.7);
        if (!sw) {
          const broom = new THREE.Group(), wood = new THREE.MeshLambertMaterial({ color: 0x8a5a33 }), bristle = new THREE.MeshLambertMaterial({ color: 0xd6cbb8 });
          const pole = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.5, 0.06), wood); pole.position.set(0, 0.8, 0); pole.rotation.x = 0.5; broom.add(pole);
          const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.14), bristle); head.position.set(0, 0.08, 0.5); broom.add(head);
          broom.position.set(0.35, 0.15, 0.35); o.add(broom);
        }
        walkers.push({ o, dir: sd, speed: 0.55 });
      }
    }).catch(() => {});
  }

  function ensureWeekend() {
    if (weekendLoaded) return; weekendLoaded = true;
    // Procedural chalk drawings and families show immediately; GLB weekend pack joins as soon as loaded.
    {
      const geos = [], col = new THREE.Color(), push = (g, hex, x, z, ry = 0) => { g.rotateX(-Math.PI / 2); g.rotateY(ry); g.translate(x, 0.29, z); const n = g.attributes.position.count, c = new Float32Array(n * 3); col.setHex(hex); for (let i = 0; i < n; i++) { c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); geos.push(g.index ? g.toNonIndexed() : g); };
      const P = [0xffffff, 0xffe08a, 0x8fd3f4, 0xffb259, 0x7fd6a4];
      for (let k = 0; k < (lite ? 5 : 11); k++) {
        const sd = k % 2 ? 1 : -1, x = sd * (11.6 + (k % 3) * 1.5), z = -250 + k * 46;
        if (k % 3 === 0) for (let r = 0; r < 8; r++) push(new THREE.PlaneGeometry(0.62, 0.62), P[r % 5], x + (r % 3 === 1 ? -0.35 : r % 3 === 2 ? 0.35 : 0), z + r * 0.7 * (sd > 0 ? 1 : -1));
        else if (k % 3 === 1) { push(new THREE.CircleGeometry(1.1, 16), P[(k + 1) % 5], x, z); for (let r = 0; r < 8; r++) push(new THREE.PlaneGeometry(0.2, 0.9), P[(k + 1) % 5], x + Math.cos(r * 0.785) * 1.8, z + Math.sin(r * 0.785) * 1.8, -r * 0.785 + 1.57); }
        else { push(new THREE.CircleGeometry(0.7, 14), P[2], x, z); push(new THREE.CircleGeometry(0.4, 12), P[0], x, z); for (let r = 0; r < 5; r++) push(new THREE.CircleGeometry(0.35, 10), P[3 + (r % 2)], x + Math.cos(r * 1.256) * 1.0, z + Math.sin(r * 1.256) * 1.0); }
      }
      if (geos.length) { const chalk = new THREE.Mesh(BufferGeometryUtils.mergeBufferGeometries(geos), new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); chalk.visible = weekendActive; chalk.frustumCulled = false; scene.add(chalk); weekend.stalls.push(chalk); }
      if (cast.length) for (let k = 0; k < (lite ? 3 : 7); k++) {
        const sd = k % 2 ? 1 : -1, z0 = -260 + k * 78, x0 = sd * (12.4 + (k % 3) * 1.3), sp = 0.85 + (k % 3) * 0.1;
        for (let m = 0; m < 3 + (k % 2); m++) { const kid = m >= 2; const o = add(cast[(k * 3 + m) % cast.length], x0 + (m % 2) * 0.9 * sd, 0.2, z0 - m * 0.5 * sd, sd > 0 ? 0 : Math.PI, kid ? 0.62 : 1, 0.7); o.userData.off = !weekendActive; o.userData.cull = lite ? 55 : 85; walkers.push({ o, dir: sd, speed: sp }); weekend.crowd.push(o); }
      }
    }
    Promise.all([loadWk('cute_anim_cyclists_weekend').catch(() => null), getWkJog(), loadWk('cute_anim_busker').catch(() => null), loadWk('cute_anim_bubbles').catch(() => null), loadWk('cute_popup_stalls').catch(() => null)]).then(([wkCyc, wkJog, wkBusk, wkBub, wkStalls]) => {
      const wkCycs = rootsOf(wkCyc), wkJogs = rootsOf(wkJog);
      const wkRiders = wkCycs.length ? wkCycs : (cyc ? [cyc] : []);
      for (let k = 0; wkRiders.length && k < (lite ? 6 : 12); k++) {
        const sd = k % 2 ? 1 : -1, o = add(wkRiders[k % wkRiders.length], sd * (12.1 + (k % 3) * 1.7), 0.2, -280 + k * 50, sd > 0 ? 0 : Math.PI, 1, 1);
        o.userData.off = !weekendActive; o.userData.cull = lite ? 55 : 85; riders.push({ o, dir: sd, speed: 3.8 + (k % 4) * 0.5, weekend: true }); weekend.crowd.push(o);
      }
      for (let k = 0; k < (lite ? 8 : 18); k++) {
        const sd = k % 2 ? 1 : -1, src = wkJogs.length ? wkJogs[k % wkJogs.length] : cast[(k + 5) % (cast.length || 1)]; if (!src) break;
        const o = add(src, sd * (12.6 + (k % 4) * 1.0), 0.2, -300 + k * 34, sd > 0 ? 0 : Math.PI, 1, wkJogs.length ? 1 : 1.7);
        o.userData.off = !weekendActive; o.userData.cull = lite ? 55 : 85; walkers.push({ o, dir: sd, speed: 2.8 + (k % 3) * 0.4 }); weekend.crowd.push(o);
      }
      for (const [g, pts] of [[wkBusk, [[-14.2, -96], [14.2, 118], [-14.2, 205]]], [wkBub, [[14.2, -150], [-14.2, 36], [14.2, 262]]]]) {
        if (!g) continue;
        for (const [x, z] of pts.slice(0, lite ? 1 : 3)) { const o = add({ scene: g.scene.children[0], skinned: !!g.skinned, animations: g.animations }, x, 0.2, z, x > 0 ? -Math.PI / 2 : Math.PI / 2, 1, 1); o.userData.off = !weekendActive; o.userData.cull = lite ? 55 : 85; weekend.crowd.push(o); }
      }
      if (wkStalls) {
        const kinds = wkStalls.scene.children.filter((c) => !/Bunting/.test(c.name)), bunting = wkStalls.scene.children.find((c) => /Bunting/.test(c.name));
        wkStalls.scene.updateMatrixWorld(true);
        const slots = kinds.map(() => []), buntSlots = [], q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
        let i = 0; for (let z = -270; z <= 270; z += lite ? 90 : 44) for (const sd of [-1, 1]) {
          const m = new THREE.Matrix4().compose(new THREE.Vector3(sd * 14.7, 0.2, z + (sd > 0 ? 14 : 0)), q.setFromAxisAngle(up, sd > 0 ? -Math.PI / 2 : Math.PI / 2).clone(), new THREE.Vector3(1, 1, 1));
          slots[i++ % kinds.length].push(m); if (!lite && i % 3 === 0) buntSlots.push(m);
        }
        const batch = (root, list) => { for (const im of batchStatic(scene, root, list, { visible: weekendActive })) weekend.stalls.push(im); };
        kinds.forEach((k, j) => batch(k, slots[j])); if (bunting) batch(bunting, buntSlots);
      } else {
        const zs = []; for (let z = -270; z <= 270; z += 30) zs.push(z);
        const n = zs.length * 2, canopy = new THREE.InstancedMesh(new THREE.BoxGeometry(3.2, 0.18, 2.6), new THREE.MeshLambertMaterial({ color: 0xffffff }), n), table = new THREE.InstancedMesh(new THREE.BoxGeometry(2.7, 1, 1.3), new THREE.MeshLambertMaterial({ color: 0x8a5a33 }), n);
        const cols = [0xd92332, 0x0047ab, 0xf4f1e8, 0x0e7c59, 0xffb259], m = new THREE.Matrix4(), c = new THREE.Color(); let i = 0;
        for (const z of zs) for (const sd of [-1, 1]) {
          const zz = z + (sd > 0 ? 9 : 0);
          m.makeTranslation(sd * 14.7, 2.55, zz); canopy.setMatrixAt(i, m); canopy.setColorAt(i, c.setHex(cols[i % cols.length]));
          m.makeTranslation(sd * 14.7, 0.7, zz); table.setMatrixAt(i, m); i++;
        }
        for (const im of [canopy, table]) { im.frustumCulled = false; im.visible = weekendActive; im.instanceMatrix.needsUpdate = true; scene.add(im); weekend.stalls.push(im); }
        canopy.instanceColor.needsUpdate = true;
      }
    }).catch(() => {});
  }
  // Transit life: phone commuters waiting at the island stops, phone walkers on the promenade, a parked feeder bus,
  // an e-hail car pulling over beside each station, delivery riders on the motorbike lane, ticket gantries on the platforms
  if (tPhone) ISLAND_STOPS.slice(0, lite ? 2 : 4).forEach((z, i) => { for (const [dx, dz] of [[0, 5], [1.1, 7.5], [-0.8, 9.5]]) { const sd = i % 2 ? 1 : -1; add(tPhone, sd * 21.2 + dx * sd, 0.2, z + dz, sd > 0 ? -Math.PI / 2 : Math.PI / 2, 1, 0.5); } });
  if (tWalk) for (let k = 0; k < (lite ? 3 : 7); k++) { const sd = k % 2 ? 1 : -1, o = add(tWalk, sd * (33.6 + (k % 2) * 0.7), 0.2, -240 + k * 70, sd > 0 ? 0 : Math.PI, 1, 1); walkers.push({ o, dir: sd, speed: 1.1 + (k % 3) * 0.15 }); }
  if (tFeeder && !lite) for (const sd of [-1, 1]) add(tFeeder, sd * 26.2, 0.2, sd * 160, sd > 0 ? Math.PI : 0, 1, 1);
  if (tEhail) for (const [i, z] of STATIONS.entries()) add(tEhail, (i ? 1 : -1) * 26.2, 0.2, z + (i ? -20 : 20), i ? Math.PI : 0, 1, 1);
  if (tRider) for (let k = 0; k < (lite ? 2 : 5); k++) { const sd = k % 2 ? 1 : -1, o = add(tRider, sd * 25.6, 0.2, -280 + k * 110, sd > 0 ? 0 : Math.PI, 1, 1); riders.push({ o, dir: sd, speed: 7.5 + (k % 3) }); }
  // Station entrance pavilions: at the foot of each footbridge stair, on the median kerb side, a small ground-level
  // concourse with a canopy, ticket gantries, a kiosk, a wayfinding pillar and a lift; the footbridge stairs are the way up
  { const stnBatch = new Map(), fcGeos = new Map();
    const cobalt = new THREE.MeshLambertMaterial({ color: 0x0047ab }), red = new THREE.MeshLambertMaterial({ color: 0xd92332 }), emerald = new THREE.MeshLambertMaterial({ color: 0x0e7c59 }), sand = new THREE.MeshLambertMaterial({ color: 0xd6cbb8 }), steel = new THREE.MeshLambertMaterial({ color: 0xb5bcc4 });
    const part = (re) => stationKit?.scene.children.find((c) => re.test(c.name));
    for (const sz of STATIONS) for (const sd of [-1, 1]) {
      const g = new THREE.Group(), face = sd > 0 ? Math.PI / 2 : -Math.PI / 2; // local +x points at the stairs side (the kerb)
      const box = (m, w, h, d, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
      box(sand, 4.4, 0.08, 9, -1.1, 0.04, 0); // paved forecourt, ends at the kerb
      for (const [x, z] of [[-3.3, -4.6], [-3.3, 4.6], [1.1, -4.6], [1.1, 4.6]]) box(steel, 0.2, 3.3, 0.2, x, 1.65, z); // full canopy over the forecourt
      box(emerald, 4.8, 0.28, 10, -1.1, 3.45, 0); box(cobalt, 4.9, 0.14, 10.1, -1.1, 3.2, 0); box(cobalt, 4.9, 0.08, 10.1, -1.1, 3.64, 0);
      g.position.set(sd * ENT.x, 0.23, sz + ENT.z); g.updateMatrixWorld(true); // static boxes: merged per material across all forecourts below
      g.children.forEach((c) => { const geo = c.geometry.clone().applyMatrix4(c.matrixWorld); if (!fcGeos.has(c.material)) fcGeos.set(c.material, []); fcGeos.get(c.material).push(geo); });
      const at = (lx, lz) => [sd * ENT.x + (sd > 0 ? lx : -lx), sz + ENT.z + lz]; // local +x = toward the kerb, stairs side
      if (tGantry) for (const k of [-1.1, 1.1]) { const [x, z] = at(-1.4, k); const gt = add(tGantry, x, 0.23, z, sd > 0 ? Math.PI / 2 : -Math.PI / 2, 1.3, 1); gt.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.multiply(new THREE.Color(0xffa83a)); m.material.emissive = new THREE.Color(0xff9a2e); m.material.userData.base = 0.9; m.material.emissiveIntensity = 0.9; neonMats.push(m.material); } }); }
      const k = part(/Kiosk/), w = part(/Wayfinding/), bn = part(/Bench_Timber/);
      const put = (c, x, z, ry) => { if (!c) return; if (!stnBatch.has(c)) stnBatch.set(c, []); stnBatch.get(c).push(placement(x, 0.23, z, ry)); };
      let [x, z] = at(-2.2, -3.2); put(k, x, z, sd > 0 ? -Math.PI / 2 : Math.PI / 2);
      [x, z] = at(0.5, 3.9); put(w, x, z, face); [x, z] = at(-2.6, 3.4); put(bn, x, z, sd > 0 ? -Math.PI / 2 : Math.PI / 2);
      if (stnLift) { [x, z] = at(-2.4, 2.4); add(stnLift, x, 0.23, z, sd > 0 ? -Math.PI / 2 : Math.PI / 2, 1, 1); }
    }
    for (const [c, list] of stnBatch) stationMeshes.push(...batchStatic(scene, c, list));
    for (const [mat, geos] of fcGeos) { const m = new THREE.Mesh(BufferGeometryUtils.mergeBufferGeometries(geos.map((g) => (g.index ? g.toNonIndexed() : g))), mat); m.frustumCulled = false; scene.add(m); stationMeshes.push(m); }
  }
  // Night market: the aisles fill up after dark (people browsing the stalls)
  const nightCast = idleCast.length ? idleCast : cast;
  if (nightCast.length) for (const b of (spots.pasar || []).slice(0, lite ? 2 : 3)) for (let k = 0; k < (lite ? 8 : 18); k++) {
    const x = b.cx - 17 + (k % 9) * 4.2 + (k % 2) * 1.3, z = b.cz - 8 + ((k * 7) % 5) - 1.5, src = nightCast[(k * 5 + 1) % nightCast.length];
    const o = add(src, x, 0.2, z, k % 2 ? 0 : Math.PI, 1, idleCast.length ? 1 : 0.12); mixers[mixers.length - 1].setTime(Math.random() * 1.2); o.userData.off = true; o.userData.cull = lite ? 60 : 95; nightCrowd.push(o);
  }
  // wau bob is in the clip; walkers also drift along the promenade
  return {
    bike,
    cyclists: riders,
    // phase: 'day' | 'golden' | 'night' | 'wet'
    setMoment(mood) {
      curMood = mood;
      if (mood === 'rain' || mood === 'storm') ensureRain();
      if (mood === 'dawn') ensureDawn();
      const on = { prayer: mood === 'golden', school: mood === 'golden', rain: mood === 'rain' || mood === 'storm', dawn: mood === 'dawn' };
      for (const k of ['prayer', 'school', 'rain', 'dawn']) for (const o of moments[k]) o.userData.off = !on[k];
    },
    setWeekend(on) {
      weekendActive = on;
      if (on) ensureWeekend();
      for (const o of weekend.crowd) { o.userData.off = !on; o.userData.cull = lite ? 55 : 85; }
      for (const im of weekend.stalls) im.visible = on;
    },
    setNight(on) { for (const o of nightCrowd) o.userData.off = !on; },
    setCyclists(on) { for (const r of riders) if (!r.weekend) r.o.userData.off = !on; },
    update(dt, cam) {
      if (cam && stationMeshes.length) { let dn = 1e9; for (const z of STATIONS) dn = Math.min(dn, Math.hypot(cam.x, cam.z - z)); const sv = dn < (lite ? 150 : 220); if (stationMeshes[0].visible !== sv) for (const m of stationMeshes) m.visible = sv; }
      // distance culling: far pieces are hidden and not animated (keeps draw calls and CPU down)
      for (let i = 0; i < mixers.length; i++) { const o = mixers[i].getRoot(); if (o === bike) { if (!reduced) mixers[i].update(dt); continue; } const far = cam && Math.hypot(o.position.x - cam.x, o.position.z - cam.z) > (o.userData.cull || (lite ? 70 : 110)); const hide = far || o.userData.off; if (o.visible === hide) o.visible = !hide; if (!far && !reduced) mixers[i].update(dt); }
      if (reduced) return;
      for (const w of riders) { w.o.position.z += dt * w.speed * w.dir; if (w.o.position.z > 340) w.o.position.z = -340; if (w.o.position.z < -340) w.o.position.z = 340; }
      for (const w of dawnRun) { if (w.o.userData.off) continue; w.o.position.x += dt * w.speed * w.dir; if (w.o.position.x > w.max || w.o.position.x < w.min) { w.dir *= -1; w.o.rotation.y += Math.PI; w.o.position.x = Math.min(w.max, Math.max(w.min, w.o.position.x)); } }
      for (const w of walkers) {
        w.o.position.z += dt * w.speed * w.dir;
        if (w.range) { if (Math.abs(w.o.position.z - w.home) > w.range) { w.dir *= -1; w.o.rotation.y += Math.PI; } }
        else { if (w.o.position.z > 340) w.o.position.z = -340; if (w.o.position.z < -340) w.o.position.z = 340; }
      }
    },
  };
}

import * as THREE from 'three';
import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RES, RES_CROSS } from './layout.js';
import { bakePlain } from './mergeStatic.js';

/**
 * Goal Zero ("nobody dies walking by 2036", the headline goal): a calm illustration on the residential crossing (RES_CROSS).
 * At t = 0 a row of 18 small white markers stands at the kerb (18 = about one day of Malaysia's road deaths in 2023, total for all
 * road users, not pedestrians). Five levers switch on one by one, the way Helsinki did it: 30 km/h, narrower lanes, a speed camera,
 * a raised zebra with a walk-first signal, a continuous kaki lima with shade. At the end the markers give way to 18 people walking
 * and crossing, and an emerald "0" ring stands over the crossing. No blood, no crashes, no pink or purple.
 *
 * Cost: 13 draw calls, ~5k triangles. Everything is one plain mesh per lever (scaled in along y) plus one InstancedMesh for the people.
 * update(dt, levers[5], people, ring, time, reduced) is called by the scene only while the stage is on screen.
 */
export const ZERO_LEVER_AT = [0.14, 0.28, 0.42, 0.56, 0.70];   // goalT thresholds at which lever 1..5 light up (src/app.js uses the same numbers)
export const ZERO_PEOPLE_AT = 0.86;                            // markers turn into people
export const ZERO_N = 18;

export function createGoalZero() {
  const cx = RES.x, z0 = RES_CROSS.z;
  const E = 3.6;                                                 // half width of the raised table (the narrowed carriageway)
  const hz = RES_CROSS.table / 2 * 1.9;
  const slab = (x0, x1, za, zb, y0, y1) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, Math.abs(za - zb)); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (za + zb) / 2); return g; };
  const cyl = (x, y0, y1, z, r, seg = 6) => { const g = new THREE.CylinderGeometry(r, r, y1 - y0, seg); g.translate(x, (y0 + y1) / 2, z); return g; };
  const SAND = 0xd6cbb8, PAVER = 0xcfa982, WHITE = 0xf6f3ec, EMERALD = 0x0e7c59, LIT = 0x22d39a, COBALT = 0x0047ab, GOLD = 0xffb259, POLE = 0x2b2f35, HEDGE = 0x1f5a2a;
  const HW = 7.0, PV = 9.2, LANE0 = 3.4, LANE1 = 1.8, NARROW = 3.6, ZL = 44;   // 2026 carriageway half width, pavement edge, lane centres before/after, half width after the build-outs, half length of the street
  const group = new THREE.Group();
  group.name = 'goalZero';
  group.visible = false;

  // ── the 2026 street (this stage comes before the lane stage, so the residential street is not built yet): wide, fast, bare ──────────
  const sList = [];
  sList.push({ geo: slab(cx - HW, cx + HW, z0 + ZL, z0 - ZL, 0, 0.05), color: 0x6c7077 });                    // asphalt
  sList.push({ geo: slab(cx - HW - 0.25, cx - HW, z0 + ZL, z0 - ZL, 0, 0.16), color: 0xb9b5ab });             // kerbs
  sList.push({ geo: slab(cx + HW, cx + HW + 0.25, z0 + ZL, z0 - ZL, 0, 0.16), color: 0xb9b5ab });
  sList.push({ geo: slab(cx - PV, cx - HW - 0.25, z0 + ZL, z0 - ZL, 0, 0.14), color: 0xcdc6b8 });             // bare pavements
  sList.push({ geo: slab(cx + HW + 0.25, cx + PV, z0 + ZL, z0 - ZL, 0, 0.14), color: 0xcdc6b8 });
  for (let z = z0 - ZL + 2; z < z0 + ZL - 2; z += 6) sList.push({ geo: slab(cx - 0.07, cx + 0.07, z + 1.6, z, 0.05, 0.06), color: 0xe9e6dd });   // dashed centre line
  const HOUSE = [0xe9dfc9, 0xd8e3d0, 0xf0d9a8, 0xcfdceb, 0xe6cdb0, 0xdfe8d6];
  for (let i = 0; i < 9; i++) [-1].forEach((sd, k) => {
    const z = z0 - 36 + i * 9, h = 5.6 + ((i * 7 + k * 3) % 4) * 0.7, x = cx + sd * (PV + 3.6);
    sList.push({ geo: slab(x - 3.4, x + 3.4, z + 3.6, z - 3.6, 0, h), color: HOUSE[(i + k * 2) % HOUSE.length] });
    sList.push({ geo: slab(x - 3.6, x + 3.6, z + 3.8, z - 3.8, h, h + 0.35), color: 0x8c5a3c });
    for (let r = 0; r < 2; r++) for (let q = -1; q <= 1; q++) sList.push({ geo: slab(x + 3.4, x + 3.46, z + q * 2.0 + 0.6, z + q * 2.0 - 0.6, 1.0 + r * 2.4, 2.2 + r * 2.4), color: 0x3b4650 });
  });
  const street = bakePlain(sList, { roughness: 0.9 });
  street.traverse && street.material && (street.material.polygonOffset = true, street.material.polygonOffsetFactor = -2, street.material.polygonOffsetUnits = -2);
  group.add(street);

  // fast cars (one InstancedMesh): 12 m/s in 2026, slower with the levers, and they stop for the zebra at the end
  const carBody = slab(-0.9, 0.9, 2.1, -2.1, 0.25, 0.85), carTop = slab(-0.75, 0.75, 1.0, -1.1, 0.85, 1.4);
  const cg = BufferGeometryUtils.mergeBufferGeometries([carBody.toNonIndexed(), carTop.toNonIndexed()], false);
  cg.deleteAttribute('uv');
  const cars = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }), 10);
  cars.frustumCulled = false;
  const carCols = [COBALT, 0xe9e6dd, 0x9aa3ad, 0x2f3a46, 0xd6cbb8];
  const col0 = new THREE.Color();
  const carList = [];
  for (let i = 0; i < 10; i++) {
    const dir = i < 5 ? -1 : 1;   // drive on the left: heading -z keeps to -x
    carList.push({ dir, z: z0 + dir * (ZL - 4) - dir * (i % 5) * 17 - dir * 5, x: cx + dir * LANE0, speed: 0, lane: 0 });
    col0.setHex(carCols[i % carCols.length]); cars.setColorAt(i, col0);
  }
  cars.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(cars);
  const cdum = new THREE.Object3D();

  const levers = [];      // one group per lever (scale.y grows from the ground, so no pivots are needed)
  const mk = (mesh) => { const g = new THREE.Group(); g.add(mesh); g.visible = false; group.add(g); levers.push(g); return g; };

  // ── the 18 markers: slim white standing figures along the west kerb ───────────────────────────────────────────────
  const markerX = cx + 7.0 + 0.9;
  const markPos = [];
  for (let i = 0; i < ZERO_N; i++) markPos.push([markerX + (i % 2) * 0.6, z0 + (i - (ZERO_N - 1) / 2) * 0.82]);
  const mList = [];
  markPos.forEach(([x, z]) => {
    mList.push({ geo: cyl(x, 0.0, 0.78, z, 0.13, 6), color: WHITE });
    const h = new THREE.SphereGeometry(0.15, 6, 5); h.translate(x, 0.95, z);
    mList.push({ geo: h, color: WHITE });
    mList.push({ geo: cyl(x, 0.0, 0.05, z, 0.26, 8), color: SAND });   // a little base, like a candle holder
  });
  const markers = bakePlain(mList, { roughness: 0.7 });
  group.add(markers);

  // ── lever 1: 30 km/h (paint on the road + signs) ──────────────────────────────────────────────────────────────────
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
  let c = cv.getContext('2d');
  c.clearRect(0, 0, 128, 128);
  c.strokeStyle = '#f6f3ec'; c.lineWidth = 9; c.beginPath(); c.arc(64, 64, 54, 0, Math.PI * 2); c.stroke();
  c.fillStyle = '#f6f3ec'; c.font = '800 66px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('30', 64, 70);
  const paintTex = new THREE.CanvasTexture(cv); paintTex.anisotropy = 4; paintTex.encoding = THREE.sRGBEncoding;
  const paintMat = new THREE.MeshBasicMaterial({ map: paintTex, transparent: true, opacity: 0, depthWrite: false });
  const paints = [[cx - 1.5, z0 + 9.5], [cx + 1.5, z0 - 9.5]].map(([x, z]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.8), paintMat);
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.27, z); m.renderOrder = 2; group.add(m); return m;
  });
  const cs = document.createElement('canvas'); cs.width = 128; cs.height = 128;
  c = cs.getContext('2d');
  c.fillStyle = '#d92332'; c.beginPath(); c.arc(64, 64, 62, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(64, 64, 47, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#15181c'; c.font = '800 58px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('30', 64, 68);
  const signTex = new THREE.CanvasTexture(cs); signTex.anisotropy = 4; signTex.encoding = THREE.sRGBEncoding;
  const signMat = new THREE.MeshBasicMaterial({ map: signTex });
  const signG = new THREE.Group();
  const poleList = [];
  [[cx + 7.0 + 0.9, z0 + 8.0, 1], [cx - 7.0 - 0.9, z0 - 8.0, -1]].forEach(([x, z, f]) => {
    poleList.push({ geo: cyl(x, 0, 2.5, z, 0.05), color: POLE });
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), signMat);
    p.position.set(x, 2.6, z + 0.07); signG.add(p);
    const back = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), new THREE.MeshBasicMaterial({ color: 0x8a8f96 }));
    back.rotation.y = Math.PI; back.position.set(x, 2.6, z + 0.05); signG.add(back);
  });
  signG.add(bakePlain(poleList));
  const L1 = mk(signG);

  // ── lever 2: narrower car lanes (planted kerb extensions grow in from both kerbs; a flat landing stays at the crossing) ──────────
  const mkSide = (sd) => {
    const l = [];
    const xe = cx + sd * HW, xi = cx + sd * NARROW, x0 = Math.min(xe, xi), x1 = Math.max(xe, xi);
    [1, -1].forEach((sz) => {
      const za = z0 + sz * (hz + 1.4), zb = z0 + sz * (hz + 16);
      l.push({ geo: slab(x0, x1, za, zb, 0, 0.16), color: SAND });
      l.push({ geo: slab(x0 + 0.2, x1 - 0.2, za - sz * 0.25, zb + sz * 0.25, 0.16, 0.42), color: HEDGE });
      for (let q = 0; q < 3; q++) l.push({ geo: cyl((x0 + x1) / 2, 0.42, 1.5, za + sz * (2.4 + q * 4.4), 0.3, 6), color: HEDGE });
    });
    l.push({ geo: slab(x0, x1, z0 + hz + 1.4, z0 - hz - 1.4, 0, 0.13), color: SAND });   // the landing, level with the pavement
    const m = bakePlain(l);
    m.position.x = -xe;   // pivot on the outer kerb so the strip grows inward
    const g = new THREE.Group(); g.position.x = xe; g.add(m);
    return g;
  };
  const side2 = [mkSide(-1), mkSide(1)];
  const L2 = new THREE.Group(); L2.visible = false; side2.forEach((g) => L2.add(g)); group.add(L2); levers.push(L2);

  // ── lever 3: speed camera on a pole where people walk ─────────────────────────────────────────────────────────────
  const camList = [];
  const camX = cx - 7.0 - 1.1, camZ = z0 - 11.5;
  camList.push({ geo: cyl(camX, 0, 4.4, camZ, 0.08), color: POLE });
  camList.push({ geo: slab(camX - 0.2, camX + 0.5, camZ + 0.28, camZ - 0.28, 4.2, 4.8), color: COBALT });
  camList.push({ geo: slab(camX + 0.5, camX + 0.7, camZ + 0.16, camZ - 0.16, 4.4, 4.6), color: GOLD });
    const L3 = mk(bakePlain(camList));

  // ── lever 4: raised zebra + walk-first signal ─────────────────────────────────────────────────────────────────────
  const zList = [];
  zList.push({ geo: slab(cx - E, cx + E, z0 + hz, z0 - hz, 0, 0.16), color: PAVER });
  for (let x = -RES.car + 0.5; x < RES.car - 0.2; x += 1.0) zList.push({ geo: slab(cx + x - 0.28, cx + x + 0.28, z0 + hz - 0.4, z0 - hz + 0.4, 0.16, 0.175), color: WHITE });
  zList.push({ geo: slab(cx - E, cx + E, z0 + hz - 0.1, z0 + hz - 0.3, 0.16, 0.18), color: WHITE });
  zList.push({ geo: slab(cx - E, cx + E, z0 - hz + 0.3, z0 - hz + 0.1, 0.16, 0.18), color: WHITE });
  [[cx + E + 0.6, z0 + hz + 0.5], [cx - E - 0.6, z0 - hz - 0.5]].forEach(([x, z]) => {
    zList.push({ geo: cyl(x, 0, 2.7, z, 0.06), color: POLE });
    zList.push({ geo: slab(x - 0.22, x + 0.22, z + 0.12, z - 0.12, 2.2, 3.1), color: POLE });
    zList.push({ geo: slab(x - 0.14, x + 0.14, z + 0.125, z + 0.14, 2.45, 2.95), color: LIT });   // the walk lamp (emerald, lit)
  });
  const L4 = mk(bakePlain(zList));

  // ── lever 5: continuous kaki lima with shade along the west side ──────────────────────────────────────────────────
  const kk = [];
  const wx0 = cx - 9.2, wx1 = cx - 7.0 - 0.3;
  kk.push({ geo: slab(wx0, wx1, z0 + 15, z0 - 15, 0, 0.08), color: SAND });
  for (let z = z0 - 14; z <= z0 + 14.1; z += 4.7) kk.push({ geo: cyl(wx0 + 0.25, 0, 3.0, z, 0.07), color: POLE });
  kk.push({ geo: slab(wx0 - 0.1, wx1 - 0.55, z0 + 15, z0 - 15, 3.0, 3.12), color: 0xe9dfc9 });
  kk.push({ geo: slab(wx0 - 0.1, wx0 + 0.3, z0 + 15, z0 - 15, 3.12, 3.28), color: HEDGE });
  const L5 = mk(bakePlain(kk));

  // ── the 18 people (one InstancedMesh, ~120 tris each) ─────────────────────────────────────────────────────────────
  const body = cyl(0, 0.0, 0.8, 0, 0.17, 6), head = new THREE.SphereGeometry(0.14, 6, 5); head.translate(0, 0.96, 0);
  const pg = BufferGeometryUtils.mergeBufferGeometries([body.index ? body.toNonIndexed() : body, head.index ? head.toNonIndexed() : head], false);
  const people = new THREE.InstancedMesh(pg, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }), ZERO_N);
  people.frustumCulled = false;
  const pCol = [COBALT, EMERALD, GOLD, 0xe9dfc9, 0xffffff, 0x2f3a46, 0x4f8fd9];
  const col = new THREE.Color();
  for (let i = 0; i < ZERO_N; i++) { col.setHex(pCol[(i * 3) % pCol.length]); people.setColorAt(i, col); }
  people.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(people);
  // routes: 7 cross at the zebra (x from kerb to kerb), the rest stroll along the shaded kaki lima
  const routes = markPos.map(([x, z], i) => {
    const crosser = i % 5 < 2 || i === 4;
    return crosser
      ? { cross: true, z: z0 + ((i % 3) - 1) * 0.9, ph: i * 0.37, sp: 0.55 + (i % 4) * 0.06, x0: cx - 8.4, x1: cx + 8.4 }
      : { cross: false, x: (i % 2 ? cx + 7.0 + 0.9 + (i % 3) * 0.6 : cx - 7.0 - 1.2 - (i % 3) * 0.5), ph: i * 0.29, sp: 0.35 + (i % 3) * 0.07, z0: z0 - 12, z1: z0 + 12 };
  });
  const dummy = new THREE.Object3D();

  // ── the "0" ring: an emerald sign floating over the crossing ──────────────────────────────────────────────────────
  const ring = new THREE.Group();
  const torus = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.2, 8, 36), new THREE.MeshStandardMaterial({ color: EMERALD, emissive: 0x0b6a4b, emissiveIntensity: 0.6, roughness: 0.5 }));
  ring.add(torus);
  const zc = document.createElement('canvas'); zc.width = 256; zc.height = 256;
  c = zc.getContext('2d');
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(128, 128, 118, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#0e7c59'; c.font = '800 190px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('0', 128, 138);
  const zTex = new THREE.CanvasTexture(zc); zTex.anisotropy = 4; zTex.encoding = THREE.sRGBEncoding;
  const face = new THREE.Mesh(new THREE.CircleGeometry(2.15, 28), new THREE.MeshBasicMaterial({ map: zTex, side: THREE.DoubleSide }));
  face.position.z = -0.02;
  ring.add(face);
  ring.position.set(cx, 6.4, z0 - 1);
  ring.visible = false;
  group.add(ring);

  const state = { lv: [0, 0, 0, 0, 0], people: 0, ring: 0 };
  const k = (cur, want, dt, reduced) => (reduced ? want : cur + (want - cur) * (1 - Math.exp(-4.5 * dt)));

  /** want: 5 lever flags, ppl 0|1, ringW 0|1; dt in seconds; time for the walkers. */
  function update(dt, want, ppl, ringW, time, reduced) {
    let any = false;
    for (let i = 0; i < 5; i++) {
      state.lv[i] = k(state.lv[i], want[i], dt, reduced);
      const v = state.lv[i], g = levers[i];
      g.visible = v > 0.01;
      if (g.visible) {
        any = true;
        if (i === 1) side2.forEach((sg) => { sg.scale.x = Math.max(0.001, v); });   // the kerbs grow inward from each side
        else g.scale.y = Math.max(0.001, v);
      }
    }
    paintMat.opacity = state.lv[0];
    paints.forEach((p) => { p.visible = state.lv[0] > 0.01; });
    // cars: fast at first, slower and nearer the middle as the levers light, and they stop for people at the zebra
    const nLv = state.lv[0] + state.lv[1] + state.lv[2] + state.lv[3] + state.lv[4];
    const vWant = 13 - 6.0 * Math.min(1, nLv / 2.5) - 0 * nLv;
    const laneX = LANE0 + (LANE1 - LANE0) * state.lv[1];
    const yieldK = state.people > 0.5 ? 1 : 0;
    for (let i = 0; i < 10; i++) {
      const c = carList[i];
      let v = reduced ? 0 : vWant;
      if (yieldK) {
        // distance before the stop line (cars in front of it, in the car's own direction); queue behind cars that are ahead
        const line = z0 + c.dir * (hz + 2.6), dist = (c.z - line) * c.dir;   // > 0 means still approaching
        if (dist > -0.5 && dist < 40) {
          let ahead = 0;
          for (let j = 0; j < 10; j++) { const o = carList[j]; if (j !== i && o.dir === c.dir) { const od = (o.z - line) * c.dir; if (od > -0.5 && od < dist) ahead++; } }
          v = Math.min(v, Math.max(0, (dist - ahead * 5.2) * 1.6));
        }
      }
      c.x += (cx + c.dir * laneX - c.x) * (1 - Math.exp(-3 * dt));
      c.z += c.dir * v * dt;
      if ((c.z - z0) * c.dir > ZL - 2) c.z -= c.dir * (2 * ZL - 6);   // wrap: out of the far end, back in at the near end
      cdum.position.set(c.x, 0, c.z);
      cdum.rotation.set(0, c.dir > 0 ? 0 : Math.PI, 0);
      cdum.updateMatrix();
      cars.setMatrixAt(i, cdum.matrix);
    }
    cars.instanceMatrix.needsUpdate = true;
    state.people = k(state.people, ppl, dt, reduced);
    state.ring = k(state.ring, ringW, dt, reduced);
    const pv = state.people;
    markers.visible = pv < 0.99;
    markers.scale.y = Math.max(0.001, 1 - pv);
    people.visible = pv > 0.01;
    if (people.visible) {
      const s = Math.max(0.001, pv);
      for (let i = 0; i < ZERO_N; i++) {
        const r = routes[i], th = reduced ? r.ph * 4 : time * r.sp + r.ph;
        let x, z, ry;
        if (r.cross) {
          const u = 0.5 + 0.5 * Math.sin(th), du = Math.cos(th);
          x = r.x0 + (r.x1 - r.x0) * u; z = r.z; ry = du >= 0 ? Math.PI / 2 : -Math.PI / 2;
        } else {
          const u = 0.5 + 0.5 * Math.sin(th), du = Math.cos(th);
          x = r.x; z = r.z0 + (r.z1 - r.z0) * u; ry = du >= 0 ? 0 : Math.PI;
        }
        // grow from the marker's own spot: blend toward the marker position while s < 1
        const m = markPos[i];
        const q = Math.min(1, s * 1.15);
        dummy.position.set(m[0] + (x - m[0]) * q, 0, m[1] + (z - m[1]) * q);
        dummy.rotation.set(0, ry, 0);
        dummy.scale.set(1, s, 1);
        dummy.updateMatrix();
        people.setMatrixAt(i, dummy.matrix);
      }
      people.instanceMatrix.needsUpdate = true;
    }
    ring.visible = state.ring > 0.01;
    if (ring.visible) {
      const s = Math.max(0.001, state.ring);
      ring.scale.setScalar(s);
      ring.position.y = 6.4 + (reduced ? 0 : Math.sin(time * 0.9) * 0.12);
    }
    return any;
  }

  return { group, update, markPos };
}

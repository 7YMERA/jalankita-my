import * as THREE from 'three';

/**
 * "New York did it. In paint first." (#stage-nyc): a side street east of the residential street (the empty cross street at z -12) turns into a
 * pedestrian plaza in three beats, driven by one factor f (0..1):
 *   0.00        grey asphalt with parked cars (2026);
 *   0.35-0.65   the paint pilot: cars leave, a warm tan painted surface with white dots, round planters, bollards at both ends, movable chairs and
 *               tables under cobalt and amber umbrellas, a few people;
 *   0.65-1.00   built in stone: sandstone paving, built kerbs with hedges (the planters' successors), rain trees and a covered pergola.
 * Six merged meshes (cars, paint, furniture, planters, paving, built parts) = 6 draw calls, about 9k triangles. No per-frame allocation.
 * Palette: Cobalt #0047AB, Emerald #0E7C59, Sandstone #D6CBB8, Golden Sky #FFB259, tan #c9a46a. No pink, purple or magenta.
 */
export const NYC_PLAZA = { x: 90, z: -12, w: 24, d: 14 };   // centre and size (x along the street, z across it)

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const easeOut = (t) => 1 - (1 - t) * (1 - t);

/** Collects boxes, cylinders and blobs into one vertex-coloured, non-indexed geometry. */
function mesher() {
  const pos = [], nor = [], col = [];
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(), c = new THREE.Color();
  const add = (geo, x, y, z, hex, ry = 0, sx = 1, sy = 1, sz = 1) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    q.setFromEuler(e.set(0, ry, 0));
    m.compose(p.set(x, y, z), q, s.set(sx, sy, sz));
    g.applyMatrix4(m);
    c.setHex(hex);
    const P = g.attributes.position.array, N = g.attributes.normal.array;
    for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(N[i]); }
    for (let i = 0; i < P.length / 3; i++) col.push(c.r, c.g, c.b);
    g.dispose();
  };
  const unit = new THREE.BoxGeometry(1, 1, 1);
  return {
    /** a box of size w x h x d whose centre is (x, y, z) */
    box(w, h, d, x, y, z, hex, ry = 0) { add(unit, x, y, z, hex, ry, w, h, d); },
    /** a cylinder (or a cone when r1 < r0): radius r0 at the bottom, r1 at the top, base on y */
    cyl(r0, r1, h, seg, x, y, z, hex) { add(new THREE.CylinderGeometry(r1, r0, h, seg), x, y + h / 2, z, hex); },
    /** a low-poly blob (icosahedron) */
    blob(r, x, y, z, hex, sy = 1) { add(new THREE.IcosahedronGeometry(r, 1), x, y, z, hex, 0, 1, sy, 1); },
    build() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      return g;
    }
  };
}

const COBALT = 0x0047ab, EMERALD = 0x0e7c59, SAND = 0xd6cbb8, GOLD = 0xffb259, TAN = 0xc9a46a, RED = 0xd92332, WHITE = 0xf4f1ea;

export function createPilotPlaza() {
  const { x: CX, z: CZ, w: W, d: D } = NYC_PLAZA;
  const hw = W / 2, hd = D / 2;
  const group = new THREE.Group();
  group.position.set(CX, 0, CZ);
  group.visible = false;
  const mat = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, ...o });

  // ── 1. parked cars on the 2026 asphalt (box body + cabin + wheels) ───────────────────────────────────
  const cars = mesher();
  const CAR_COLS = [0xdadde2, COBALT, 0x59616b, WHITE, RED, 0xb9b09a, 0x3b4a5c, 0xe6e8ea, 0x7c8b96, COBALT];
  const carAt = (x, z, i, ry) => {
    const col = CAR_COLS[i % CAR_COLS.length];
    cars.box(4.2, 0.62, 1.78, x, 0.6, z, col, ry);
    cars.box(2.2, 0.62, 1.6, x - 0.15 * Math.cos(ry), 1.2, z + 0.15 * Math.sin(ry), 0xaebfcc, ry);
    [-1.3, 1.3].forEach((dx) => [-0.85, 0.85].forEach((dz) => {
      cars.box(0.7, 0.62, 0.3, x + dx * Math.cos(ry) + dz * Math.sin(ry), 0.31, z - dx * Math.sin(ry) + dz * Math.cos(ry), 0x1c2128, ry);
    }));
  };
  // two rows along the kerbs (heads in opposite directions, as on a two-way street), plus one car left in the middle of the junction end
  [-9.4, -4.6, 0.2, 5, 9.6].forEach((u, i) => { carAt(u, -4.1, i, 0); carAt(u + 0.6, 4.0, i + 5, Math.PI); });
  const carsMat = mat({ transparent: true });
  const carsMesh = new THREE.Mesh(cars.build(), carsMat);
  carsMesh.renderOrder = 3;

  // ── 2. the paint: tan surface with a white dot pattern ───────────────────────────────────────────────
  const paint = mesher();
  paint.box(W, 0.05, D, 0, 0.1, 0, TAN);
  paint.box(W, 0.012, 0.35, 0, 0.14, -hd + 0.5, 0xb88f55);   // darker edge bands so the surface reads as a painted rectangle
  paint.box(W, 0.012, 0.35, 0, 0.14, hd - 0.5, 0xb88f55);
  const dot = (x, z) => paint.cyl(0.2, 0.2, 0.02, 5, x, 0.13, z, WHITE);
  for (let u = -hw + 0.9; u <= hw - 0.8; u += 0.95) { dot(u, -hd + 0.95); dot(u, hd - 0.95); }
  for (let v = -hd + 1.9; v <= hd - 1.8; v += 0.95) { dot(-hw + 0.9, v); dot(hw - 0.9, v); }
  for (let u = -hw + 3; u <= hw - 2.9; u += 2.4) for (let v = -hd + 3; v <= hd - 2.9; v += 2.4) dot(u + ((v > 0) ? 1.2 : 0), v);
  const paintMat = mat({ transparent: true, roughness: 0.96, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const paintMesh = new THREE.Mesh(paint.build(), paintMat);
  paintMesh.renderOrder = 1;

  // ── 3. movable furniture: bollards, chairs, tables, umbrellas, people ────────────────────────────────
  const furn = mesher();
  [-1, 1].forEach((side) => [-4.2, -2.1, 0, 2.1, 4.2].forEach((v) => {
    furn.cyl(0.13, 0.13, 0.9, 6, side * (hw - 0.45), 0.12, v, 0x4a525c);
    furn.cyl(0.14, 0.14, 0.16, 6, side * (hw - 0.45), 0.84, v, GOLD);
  }));
  const UMB = [COBALT, GOLD, COBALT, GOLD];
  [[-8, -1.2], [-3.6, 1.6], [0.8, -1.4], [-6.2, 3.6]].forEach(([u, v], i) => {
    furn.cyl(0.55, 0.55, 0.05, 8, u, 0.82, v, WHITE);      // table top
    furn.cyl(0.07, 0.07, 0.72, 5, u, 0.12, v, 0x59616b);   // stem
    furn.cyl(0.05, 0.05, 2.1, 5, u, 0.12, v, 0x59616b);    // umbrella pole
    furn.cyl(1.35, 0.08, 0.42, 8, u, 2.15, v, UMB[i]);     // umbrella canopy
    [[-0.95, 0], [0.95, 0], [0, 0.95]].forEach(([dx, dz], k) => {
      const cx = u + dx, cz = v + dz, ry = Math.atan2(dx, dz);
      const cc = k === 1 ? GOLD : (i % 2 ? COBALT : SAND);
      furn.box(0.5, 0.06, 0.5, cx, 0.5, cz, cc, ry);       // seat
      furn.box(0.5, 0.5, 0.06, cx - Math.sin(ry) * 0.25, 0.78, cz - Math.cos(ry) * 0.25, cc, ry);   // back
      furn.box(0.06, 0.38, 0.06, cx, 0.3, cz, 0x59616b);    // single leg: cheap, reads as a folding chair
    });
  });
  // loose chairs left where people dragged them
  [[4.8, 3.2, 0.7], [6.4, 2.6, -2.2], [-10, -3.4, 0.3], [3.2, -3.8, 2.6]].forEach(([u, v, ry], i) => {
    const cc = [GOLD, COBALT, SAND, GOLD][i];
    furn.box(0.5, 0.06, 0.5, u, 0.5, v, cc, ry);
    furn.box(0.5, 0.5, 0.06, u - Math.sin(ry) * 0.25, 0.78, v - Math.cos(ry) * 0.25, cc, ry);
    furn.box(0.06, 0.38, 0.06, u, 0.3, v, 0x59616b);
  });
  const SKIN = [0x8d5a3b, 0xc68642, 0xe0ac69, 0xa86b45];
  const SHIRT = [COBALT, RED, EMERALD, GOLD, 0xf4f1ea, COBALT, EMERALD, RED];
  [[-8, 0.2], [-4.4, 1.0], [0.8, -0.2], [2.2, 3.4], [7.2, -0.6], [8.6, 1.6], [-6.2, 4.9], [5.2, -4.6]].forEach(([u, v], i) => {
    furn.cyl(0.24, 0.2, 0.75, 6, u, 0.0, v, i % 3 === 0 ? 0x2b3340 : 0x3b4a5c);   // legs
    furn.cyl(0.27, 0.22, 0.62, 6, u, 0.75, v, SHIRT[i]);                            // torso
    furn.blob(0.19, u, 1.62, v, SKIN[i % SKIN.length]);                             // head
  });
  const furnMesh = new THREE.Mesh(furn.build(), mat());

  // ── 4. planters of the paint pilot (they hand over to the built kerbs) ───────────────────────────────
  const pl = mesher();
  [-1, 1].forEach((side) => [-9.5, -6.2, -2.9, 0.4, 3.7, 7, 10].forEach((u) => {
    const v = side * (hd - 1.55);
    pl.cyl(0.62, 0.55, 0.62, 8, u, 0.12, v, 0xb9ada0);           // pot
    pl.cyl(0.5, 0.5, 0.04, 8, u, 0.74, v, 0x4a3a2a);             // soil
    pl.blob(0.5, u, 1.05, v, EMERALD, 1.1);                      // shrub
  }));
  [-1, 1].forEach((side) => [-3.2, -1.1, 1.1, 3.2].forEach((v) => {   // end planters: the junction is closed to through traffic
    pl.cyl(0.5, 0.45, 0.5, 8, side * (hw - 1.4), 0.12, v, 0xb9ada0);
    pl.blob(0.4, side * (hw - 1.4), 0.86, v, EMERALD, 1.1);
  }));
  const plMesh = new THREE.Mesh(pl.build(), mat());

  // ── 5. built in stone: paving ───────────────────────────────────────────────────────────────────────
  const floor = mesher();
  floor.box(W, 0.07, D, 0, 0.13, 0, SAND);
  for (let u = -hw + 3; u < hw - 1; u += 3) floor.box(0.05, 0.012, D, u, 0.17, 0, 0xb6a98f);   // slab joints
  for (let v = -hd + 3.5; v < hd - 1; v += 3.5) floor.box(W, 0.012, 0.05, 0, 0.17, v, 0xb6a98f);
  floor.box(4.2, 0.012, D - 1.6, 0, 0.175, 0, 0xc4b79f);                                      // a darker inlaid band along the middle
  const floorMat = mat({ transparent: true, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const floorMesh = new THREE.Mesh(floor.build(), floorMat);
  floorMesh.renderOrder = 2;

  // ── 6. built in stone: kerbs with hedges, rain trees, pergola with benches ──────────────────────────
  const st = mesher();
  [-1, 1].forEach((side) => {
    const v = side * (hd - 0.6);
    st.box(W, 0.5, 0.9, 0, 0.35, v, SAND);                    // built kerb bed
    st.box(W - 0.3, 0.3, 0.7, 0, 0.78, v, EMERALD);           // hedge
    [-1, 1].forEach((e) => st.box(0.9, 0.5, D - 1.8, e * (hw - 0.5), 0.35, 0, SAND));   // low end kerbs (bollard line, built)
  });
  [-1, 1].forEach((side) => [-9, -3, 3, 9].forEach((u, k) => {   // rain trees: a trunk and a broad, flat crown
    const x = u + (side > 0 ? 1.5 : -1.5) * (k % 2 ? 1 : -1), z = side * (hd - 0.6);
    st.cyl(0.22, 0.16, 3.6, 6, x, 0.6, z, 0x6a4a30);
    st.blob(2.1, x, 5.0, z, 0x2f8f5b, 0.55);
    st.blob(1.5, x + 1.1, 4.5, z - side * 0.6, 0x3da56a, 0.6);
    st.blob(1.4, x - 1.0, 4.6, z + side * 0.5, EMERALD, 0.6);
  }));
  // pergola on the north half: posts, beams, slatted roof and two benches
  const pu = 6.6, pv = -hd + 3.2, pw = 6.4, pd = 3.6, ph = 3.1, TIMBER = 0x8a5a3a;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => st.box(0.22, ph, 0.22, pu + a * pw / 2, 0.2 + ph / 2, pv + b * pd / 2, TIMBER));
  [-1, 1].forEach((b) => st.box(pw + 0.5, 0.2, 0.2, pu, 0.3 + ph, pv + b * pd / 2, TIMBER));
  for (let i = 0; i <= 10; i++) st.box(0.14, 0.1, pd + 0.4, pu - pw / 2 + (i * pw) / 10, 0.45 + ph, pv, 0xa3714a);
  [-1, 1].forEach((b) => {
    st.box(pw - 1, 0.1, 0.5, pu, 0.55, pv + b * 1.1, TIMBER);        // bench seat
    st.box(pw - 1, 0.45, 0.08, pu, 0.8, pv + b * 1.1 + b * 0.22, TIMBER);   // bench back
  });
  const stMesh = new THREE.Mesh(st.build(), mat());

  [carsMesh, paintMesh, floorMesh, furnMesh, plMesh, stMesh].forEach((m) => { m.castShadow = false; m.receiveShadow = false; m.frustumCulled = true; group.add(m); });
  [furnMesh, plMesh, stMesh].forEach((m) => { m.visible = false; });

  let last = -1, lastFar = null;
  /** f: 0 asphalt and cars, 0.35-0.65 paint pilot, 1 built in stone. `show` false hides everything (stage not near, or Map Mode). `far`: camera too far away to see the small parts. */
  function update(f, show = true, far = false) {
    if (!show) { if (group.visible) group.visible = false; last = -1; return; }
    group.visible = true;
    if (Math.abs(f - last) < 0.0005 && far === lastFar) return;
    last = f; lastFar = far;
    const carK = smooth(0.14, 0.36, f);
    carsMesh.visible = carK < 0.995;
    carsMat.opacity = 1 - carK; carsMat.transparent = carK > 0.001;
    carsMesh.position.y = -0.7 * carK;
    const paintK = smooth(0.28, 0.5, f);
    paintMesh.visible = paintK > 0.01;
    paintMat.opacity = paintK; paintMat.transparent = paintK < 0.999;
    const stoneK = smooth(0.64, 0.82, f);
    floorMesh.visible = stoneK > 0.01;
    floorMat.opacity = stoneK; floorMat.transparent = stoneK < 0.999;
    if (stoneK > 0.01) paintMat.opacity = paintK * (1 - smooth(0.72, 0.9, f)), paintMesh.visible = paintMat.opacity > 0.01;
    const furnK = easeOut(smooth(0.36, 0.62, f));
    furnMesh.visible = furnK > 0.01 && !far;
    furnMesh.scale.y = Math.max(0.001, furnK);
    const plK = easeOut(smooth(0.34, 0.55, f)) * (1 - smooth(0.7, 0.84, f));
    plMesh.visible = plK > 0.01;
    plMesh.scale.y = Math.max(0.001, plK);
    const stK = easeOut(smooth(0.68, 0.95, f));
    stMesh.visible = stK > 0.01;
    stMesh.scale.y = Math.max(0.001, stK);
  }
  update(0, false);
  return { group, update, centre: new THREE.Vector3(CX, 0, CZ) };
}

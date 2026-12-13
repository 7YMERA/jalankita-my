import * as THREE from 'three';
import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { bakePlain } from './mergeStatic.js';
import { crossFadeY, smooth } from './growth.js';
import { DUTCH_SITE, DUTCH_CLEAR } from './layout.js';

/**
 * "The Dutch weren't born on bikes" (#stage-dutch): a Dutch-style protected junction on the east cross street (z -96), beside the station
 * district and clear of every other site. It is drawn in the junction's own frame (x east, z south, origin at the centre) and placed at DUTCH_SITE.
 * update(f): 0 = a plain car junction (wide corners, a slip lane, faded zebras, no space for bikes), 1 = a protected junction: a raised table, an
 * emerald bike ring set back from the carriageway, corner refuge islands with a tight radius, zebra-like crossing blocks, a staffed station bike park
 * and a stream of cyclists (children with school bags among them). No red paint: the palette is cobalt, emerald, sandstone, amber, white.
 * Budget: about 13 draw calls and under 25k triangles, all hidden unless the stage plays.
 */
export { DUTCH_SITE, DUTCH_CLEAR };

const EMERALD = 0x0e7c59, COBALT = 0x0047ab, SAND = 0xd6cbb8, AMBER = 0xffb259, WHITE = 0xf2efe6;
const SLAB_TOP = 0.22, ROAD_TOP = 0.10;
const HALF = 5.75;           // half the carriageway of both streets (11.5 m)
const CAR = 3.0;             // half of the two car lanes
const RING = [5.9, 8.1];     // the bike ring's inner and outer edge, measured from the junction centre
const TABLE = 9.5, RAMP = 11.6;

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _ya = new THREE.Vector3(0, 1, 0);
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _z = new THREE.Vector3(0, 0, 1);

/** Geometry helpers: everything is collected as { geo, color } and baked into one vertex-coloured geometry. */
function boxAt(w, h, l, x, y, z, color) { const g = new THREE.BoxGeometry(w, h, l); g.translate(x, y, z); return { geo: g, color }; }
function barAt(a, b, t, color, t2 = t) {
  _a.fromArray(a); _b.fromArray(b);
  const d = _b.clone().sub(_a), len = d.length();
  const g = new THREE.BoxGeometry(t, t2, len);
  _q.setFromUnitVectors(_z, d.normalize());
  g.applyMatrix4(_m.compose(_p.copy(_a).add(_b).multiplyScalar(0.5), _q, _s.set(1, 1, 1)));
  return { geo: g, color };
}
function wheelAt(r, thick, x, y, z, color, seg = 7) {
  const g = new THREE.CylinderGeometry(r, r, thick, seg);
  g.rotateZ(Math.PI / 2); g.translate(x, y, z);
  return { geo: g, color };
}
function ballAt(r, x, y, z, color, ws = 6, hs = 4) { const g = new THREE.SphereGeometry(r, ws, hs); g.translate(x, y, z); return { geo: g, color }; }
/** A flat polygon on the ground from [[x, z], ...] at height y (faces up). */
function poly(pts, y, color) {
  const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  const g = new THREE.ShapeGeometry(sh);
  g.rotateX(-Math.PI / 2); g.translate(0, y, 0);
  return { geo: g, color };
}
/** A polygon block from y0 up by h. */
function block(pts, y0, h, color) {
  const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 4 });
  g.rotateX(-Math.PI / 2); g.translate(0, y0, 0);
  return { geo: g, color };
}
function arcPts(cx, cz, r, a0, a1, n = 8) {
  const out = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * (i / n); out.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]); }
  return out;
}
/** The wide corner of a car junction: asphalt between the street edges and an arc of radius R (corner signs sx, sz). */
function fillet(sx, sz, R) {
  const c = HALF + R;
  const a0 = Math.atan2(0, -sx), a1 = Math.atan2(-sz, 0);
  let d = a1 - a0;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const pts = [];
  for (let i = 0; i <= 10; i++) { const a = a0 + d * (i / 10); pts.push([sx * c + R * Math.cos(a), sz * c + R * Math.sin(a)]); }
  return [[sx * HALF, sz * HALF], ...pts];
}
/** A sloped quad (x0,y0) -> (x1,y1) across z0..z1, facing up. */
function slopeQuad(x0, y0, x1, y1, z0, z1, color) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([x0, y0, z0, x0, y0, z1, x1, y1, z1, x0, y0, z0, x1, y1, z1, x1, y1, z0], 3));
  g.computeVertexNormals();
  return { geo: g, color };
}
function rotated(list, k) {
  if (!k) return list;
  const mt = new THREE.Matrix4().makeRotationY(k * Math.PI / 2);
  return list.map(({ geo, color }) => { const g = geo.clone(); g.applyMatrix4(mt); return { geo: g, color }; });
}
function vcGeometry(list) {
  const geos = list.map(({ geo, color }) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    ['uv', 'uv2', 'color'].forEach((n) => { if (g.attributes[n]) g.deleteAttribute(n); });
    if (!g.attributes.normal) g.computeVertexNormals();
    const n = g.attributes.position.count, c = new Float32Array(n * 3), k = new THREE.Color(color);
    for (let i = 0; i < n; i++) { c[i * 3] = k.r; c[i * 3 + 1] = k.g; c[i * 3 + 2] = k.b; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    return g;
  });
  const merged = BufferGeometryUtils.mergeBufferGeometries(geos, false);
  geos.forEach((g) => g.dispose());
  return merged;
}

/** A bicycle for the instanced sets: frame and clothes are white (the instance colour tints them), tyres dark. `rider: false` is a parked bike. */
function bikeParts(rider) {
  const T = 0x1b1d21, M = 0x9aa3ab, W = 0xffffff;
  const L = [];
  L.push(wheelAt(0.34, 0.05, 0, 0.34, 0.55, T), wheelAt(0.34, 0.05, 0, 0.34, -0.55, T));
  const R = [0, 0.34, -0.55], BB = [0, 0.3, -0.05], S = [0, 0.92, -0.2], H = [0, 0.9, 0.36];
  L.push(barAt(R, BB, 0.045, W), barAt(BB, S, 0.045, W), barAt(R, S, 0.04, W), barAt(S, H, 0.045, W), barAt([0, 0.62, 0.42], [0, 0.34, 0.55], 0.04, M));
  L.push(boxAt(0.46, 0.035, 0.035, 0, 1.03, 0.33, M), boxAt(0.12, 0.05, 0.3, 0, 0.97, -0.22, W));
  if (rider) {
    L.push(barAt([0, 0.98, -0.22], [0, 1.45, 0.05], 0.3, W, 0.2));
    L.push(barAt([0.1, 0.98, -0.22], [0.12, 0.78, 0.14], 0.12, W), barAt([-0.1, 0.98, -0.22], [-0.12, 0.62, 0.0], 0.12, W));
    L.push(barAt([0.12, 0.78, 0.14], [0.12, 0.32, 0.0], 0.1, W), barAt([-0.12, 0.62, 0.0], [-0.12, 0.26, -0.1], 0.1, W));
    L.push(barAt([0.16, 1.4, 0.05], [0.22, 1.03, 0.33], 0.09, W), barAt([-0.16, 1.4, 0.05], [-0.22, 1.03, 0.33], 0.09, W));
    L.push(ballAt(0.15, 0, 1.6, 0.08, W, 6, 4));
  }
  return L;
}
function carParts() {
  const L = [];
  L.push(boxAt(1.8, 0.55, 4.3, 0, 0.62, 0, 0xffffff), boxAt(1.6, 0.46, 2.3, 0, 1.12, -0.2, 0xb9c6d3), boxAt(1.84, 0.1, 4.2, 0, 0.36, 0, 0x2b3038));
  [[-0.88, 1.35], [0.88, 1.35], [-0.88, -1.35], [0.88, -1.35]].forEach(([x, z]) => L.push(wheelAt(0.33, 0.24, x, 0.33, z, 0x15171a, 8)));
  return L;
}

/** Polyline path with distance lookup. */
function makePath(pts) {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, cum, len: cum[cum.length - 1] };
}
const _pt = { x: 0, z: 0, yaw: 0 };
function sample(path, s) {
  const { pts, cum, len } = path;
  s = ((s % len) + len) % len;
  let i = 1;
  while (i < pts.length - 1 && cum[i] < s) i++;
  const a = pts[i - 1], b = pts[i], u = (s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
  _pt.x = a[0] + (b[0] - a[0]) * u; _pt.z = a[1] + (b[1] - a[1]) * u;
  _pt.yaw = Math.atan2(b[0] - a[0], b[1] - a[1]);
  return _pt;
}
const rotPt = (p, k) => { let [x, z] = p; for (let i = 0; i < k; i++) { const nx = -z; z = x; x = nx; } return [x, z]; };
const surfaceY = (x, z) => { const m = Math.max(Math.abs(x), Math.abs(z)); return m <= TABLE ? SLAB_TOP : m >= RAMP ? ROAD_TOP : SLAB_TOP + (ROAD_TOP - SLAB_TOP) * ((m - TABLE) / (RAMP - TABLE)); };

export function createDutchJunction({ asphaltMat, reducedMotion = false }) {
  const root = new THREE.Group();
  root.position.set(DUTCH_SITE.x, 0, DUTCH_SITE.z);
  root.visible = false;
  const g26 = new THREE.Group(), g36 = new THREE.Group();
  g26.visible = false; g36.visible = false;
  root.add(g26, g36);
  const decalMat = (rough = 0.8) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const solidMat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, flatShading: true });
  const tris = { n: 0 };
  const addMesh = (parent, list, mat, order = 0) => {
    const geo = vcGeometry(list);
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = order; m.receiveShadow = false; m.castShadow = false;
    tris.n += (geo.index ? geo.index.count : geo.attributes.position.count) / 3;
    parent.add(m);
    return m;
  };

  // ── always there: the side street (asphalt, centre dashes) ─────────────────────────────────────────────────────
  {
    const len = DUTCH_SITE.south - DUTCH_SITE.north;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(HALF * 2, ROAD_TOP - 0.002, len), asphaltMat);
    arm.position.set(0, (ROAD_TOP - 0.002) / 2, (DUTCH_SITE.south + DUTCH_SITE.north) / 2);
    arm.receiveShadow = true; arm.renderOrder = -10;
    root.add(arm);
    tris.n += 12;
    const dash = [];
    for (let d = 14; d < 84; d += 6) {
      dash.push(boxAt(2.4, 0.012, 0.18, d, 0.118, 0, WHITE), boxAt(2.4, 0.012, 0.18, -d, 0.118, 0, WHITE));
      if (d < DUTCH_SITE.south) dash.push(boxAt(0.18, 0.012, 2.4, 0, 0.118, d, WHITE));
      if (d < -DUTCH_SITE.north) dash.push(boxAt(0.18, 0.012, 2.4, 0, 0.118, -d, WHITE));
    }
    addMesh(root, dash, decalMat(0.6));
  }

  // ── 2026: a plain car junction with wide corners, a slip lane, faded zebras, signal poles ───────────────────────
  {
    const F = [], fills = [];
    const R = 10;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {   // wide corners: the asphalt runs on beyond the street edge
      const sh = new THREE.Shape(fillet(sx, sz, R).map(([x, z]) => new THREE.Vector2(x, -z)));
      const g = new THREE.ShapeGeometry(sh);
      g.rotateX(-Math.PI / 2); g.translate(0, ROAD_TOP + 0.004, 0);
      fills.push(g);
    });
    {   // the slip-lane corner (south east): a concrete island lets cars cut the corner at speed
      const c = HALF + R;
      F.push(block(arcPts(c, c, R - 3.2, 1.5 * Math.PI, Math.PI, 8), ROAD_TOP, 0.16, 0x9c978b));
      F.push(boxAt(0.5, 0.012, 3.0, HALF + 1.2, 0.12, HALF + 3.6, WHITE), boxAt(3.0, 0.012, 0.5, HALF + 4.6, 0.12, HALF + 1.2, WHITE));   // give-way bars where the slip lane peels off
    }
    for (let k = 0; k < 4; k++) {   // stop lines and faded zebras on every arm
      const stop = [boxAt(0.5, 0.012, 2.9, 6.5, 0.12, 1.55, WHITE)];
      for (let i = -3; i <= 3; i++) stop.push(boxAt(2.4, 0.012, 0.46, 9.2, 0.12, i * 0.88, 0xb8b5aa));
      F.push(...rotated(stop, k));
    }
    // signal poles on the three quiet corners: a street made for cars
    [[8.2, -8.2], [-8.2, -8.2], [-8.2, 8.2]].forEach(([x, z]) => {
      F.push(boxAt(0.18, 5.0, 0.18, x, 2.5, z, 0x4a5058), boxAt(0.5, 1.2, 0.36, x, 4.9, z, 0x23282e), ballAt(0.15, x, 5.2, z + 0.2, 0xd92332, 6, 4), ballAt(0.15, x, 4.65, z + 0.2, 0x0e7c59, 6, 4));
    });
    const fg = BufferGeometryUtils.mergeBufferGeometries(fills.map((g) => (g.index ? g.toNonIndexed() : g)), false);
    const fm = new THREE.Mesh(fg, asphaltMat);
    fm.renderOrder = -9; fm.receiveShadow = true;
    tris.n += fg.attributes.position.count / 3;
    g26.add(fm);
    addMesh(g26, F, decalMat(0.7));
  }

  // ── 2036: the protected junction ────────────────────────────────────────────────────────────────────────────────
  {
    const lanes = [], zebra = [], solids = [], ramps = [], walks = [], trees = [];
    // raised table (sandstone setts) with ramps on all four arms
    solids.push(boxAt(TABLE * 2, SLAB_TOP - ROAD_TOP, TABLE * 2, 0, (SLAB_TOP + ROAD_TOP) / 2, 0, 0xc9b99a));
    for (let k = 0; k < 4; k++) {
      const sh = new THREE.Shape([new THREE.Vector2(TABLE, ROAD_TOP), new THREE.Vector2(TABLE, SLAB_TOP), new THREE.Vector2(RAMP, ROAD_TOP)]);
      const g = new THREE.ExtrudeGeometry(sh, { depth: TABLE * 2, bevelEnabled: false });
      g.translate(0, 0, -TABLE);
      ramps.push(...rotated([{ geo: g, color: 0xc9b99a }], k));
    }
    // the bike ring, set back from the carriageway, and the lanes that feed it (emerald, no red anywhere)
    const yR = SLAB_TOP + 0.006;
    for (const s of [-1, 1]) {
      lanes.push(boxAt(RING[1] - RING[0], 0.012, RING[1] * 2, s * (RING[0] + RING[1]) / 2, yR, 0, EMERALD));
      lanes.push(boxAt(RING[1] * 2, 0.012, RING[1] - RING[0], 0, yR, s * (RING[0] + RING[1]) / 2, EMERALD));
    }
    const arm = [], zk = [];
    for (const sz of [-1, 1]) {
      const zc = 4.4 * sz, lo = Math.min(3.4 * sz, 5.4 * sz), hi = Math.max(3.4 * sz, 5.4 * sz), yL = ROAD_TOP + 0.01;
      arm.push(boxAt(TABLE - RING[1], 0.012, 2.0, (TABLE + RING[1]) / 2, yR, zc, EMERALD));                    // on the table
      arm.push(slopeQuad(TABLE, yR, RAMP, yL, lo, hi, EMERALD));                                                // up the ramp
      arm.push(boxAt(46 - RAMP, 0.012, 2.0, (46 + RAMP) / 2, yL, zc, EMERALD));                                 // the long lane
      arm.push(boxAt(46 - RAMP, 0.14, 0.34, (46 + RAMP) / 2, ROAD_TOP + 0.07, 3.2 * sz, SAND));                // protective kerb between the car lane and the bike lane
      arm.push(boxAt(0.7, 0.012, 0.16, 18, yL + 0.008, zc, WHITE), boxAt(0.7, 0.012, 0.16, 28, yL + 0.008, zc, WHITE));   // a few bike-lane dashes
      arm.push(boxAt(46 - RAMP, 0.1, 2.6, (46 + RAMP) / 2, ROAD_TOP + 0.05, (HALF + 1.3) * sz, SAND));          // a footway beside the lane
      for (const tx of [19, 33, 44]) arm.push(...treeAt(tx, (HALF + 1.6) * sz));
    }
    // zebra-like blocks where the bike ring crosses the carriageway (white bars on the emerald, in the direction of the traffic)
    for (let i = -3; i <= 3; i++) zk.push(boxAt(RING[1] - RING[0] - 0.6, 0.012, 0.46, (RING[0] + RING[1]) / 2, SLAB_TOP + 0.016, i * 0.88, WHITE));
    for (let k = 0; k < 4; k++) { lanes.push(...rotated(arm, k)); zebra.push(...rotated(zk, k)); }
    // corner refuge islands, tight radius on the car side
    const isl = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const r = 1.3, x0 = 3.0, x1 = 5.7;
      const corner = arcPts(x0 + r, x0 + r, r, Math.PI, 1.5 * Math.PI, 5);   // rounded corner on the car side (in +,+ quadrant coordinates)
      const pts = [[x1, x0], ...corner.slice().reverse().map((p) => [p[0], p[1]]), [x0, x1], [x1, x1]];
      const flip = pts.map(([x, z]) => [x * sx, z * sz]);
      if (sx * sz < 0) flip.reverse();
      isl.push(block(flip, SLAB_TOP, 0.18, SAND));
      isl.push(boxAt(0.26, 0.5, 0.26, sx * 4.35, SLAB_TOP + 0.43, sz * 4.35, COBALT));   // a bollard so the island is seen from far off
    }
    solids.push(...isl);
    // sidewalk corner pads and street trees are in `walks` / `trees`; the staffed bike park on the north side
    const park = [];
    const px0 = 14, px1 = 42, pz0 = -9.6, pz1 = -14.6;
    park.push(boxAt(px1 - px0 + 3, 0.1, pz0 - pz1 + 1.4, (px0 + px1) / 2 + 0.5, ROAD_TOP + 0.05, (pz0 + pz1) / 2, 0xd6cbb8));
    for (let x = px0 + 0.5; x <= px1 + 0.01; x += 4.0) for (const z of [pz0 - 0.3, pz1 + 0.3]) park.push(boxAt(0.18, 3.0, 0.18, x, 1.6, z, 0x4a5058));
    park.push(boxAt(px1 - px0 + 1.2, 0.2, pz0 - pz1 + 0.9, (px0 + px1) / 2, 3.2, (pz0 + pz1) / 2, 0xe8e4da));
    park.push(boxAt(px1 - px0 + 1.2, 0.34, 0.14, (px0 + px1) / 2, 3.1, pz0 + 0.5, COBALT));
    park.push(boxAt(px1 - px0 + 1.2, 0.34, 0.14, (px0 + px1) / 2, 3.1, pz1 - 0.5, COBALT));
    park.push(boxAt(0.18, 2.9, pz0 - pz1, px0 - 0.5, 1.55, (pz0 + pz1) / 2, 0x4a5058));   // the end rack: a back wall
    // the staff booth, with a person in a high-vis vest
    park.push(boxAt(2.8, 2.5, 2.6, px1 + 2.2, 1.35, (pz0 + pz1) / 2, 0xe8e4da), boxAt(3.4, 0.18, 3.2, px1 + 2.2, 2.7, (pz0 + pz1) / 2, COBALT), boxAt(0.1, 1.0, 1.6, px1 + 0.78, 1.5, (pz0 + pz1) / 2, 0x1c2a38));
    park.push(boxAt(0.4, 0.7, 0.26, px1 + 0.2, 1.0, pz0 + 0.2, AMBER), ballAt(0.14, px1 + 0.2, 1.52, pz0 + 0.2, 0xb87a52), boxAt(0.3, 0.8, 0.22, px1 + 0.2, 0.5, pz0 + 0.2, 0x2e3440));
    // a few benches/planters would cost draws: the rack of bikes below is the picture
    addMesh(g36, solids.concat(ramps, walks, trees, park), solidMat());
    addMesh(g36, lanes, decalMat(0.6));
    addMesh(g36, zebra, decalMat(0.6), 1);
    function treeAt(x, z) {
      return [boxAt(0.2, 2.0, 0.2, x, 1.1, z, 0x6b4a2a), ballAt(1.25, x, 3.0, z, 0x2f8a52, 6, 4), ballAt(0.9, x + 0.5, 3.6, z - 0.3, 0x3f9d5f, 6, 4)];
    }
  }

  // ── people and traffic (instanced, one draw call each) ──────────────────────────────────────────────────────────
  const white = new THREE.Color(0xffffff);
  const TINTS = [COBALT, AMBER, EMERALD, SAND, 0xe8e4da, 0x7aa6c9, 0xffb259, 0x3e8f6b];
  const riderGeo = vcGeometry(bikeParts(true)), parkedGeo = vcGeometry(bikeParts(false)), carGeo = vcGeometry(carParts());
  const bagGeo = vcGeometry([boxAt(0.3, 0.38, 0.14, 0, 1.22, -0.2, 0xffffff)]);
  tris.n += 0;   // (counted below from the instance counts)
  const vcMat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65, flatShading: true });
  const triOf = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;

  const NPARK = 96;
  const parked = new THREE.InstancedMesh(parkedGeo, vcMat(), NPARK);
  parked.frustumCulled = false; parked.name = 'dutchParked';
  {
    let n = 0;
    for (let row = 0; row < 2; row++) for (let i = 0; i < 48; i++) {
      const x = 14.7 + i * 0.56, z = row ? -13.0 : -11.0, flip = (i + row) % 2 ? Math.PI : 0;
      _m.compose(_p.set(x, ROAD_TOP + 0.1, z), _q.setFromAxisAngle(_ya, flip + (row ? Math.PI : 0)), _s.set(1, 1, 1));
      parked.setMatrixAt(n, _m);
      parked.setColorAt(n, new THREE.Color(TINTS[(i * 3 + row * 5) % TINTS.length]));
      n++;
    }
    parked.instanceMatrix.needsUpdate = true; parked.instanceColor.needsUpdate = true;
    tris.n += triOf(parkedGeo) * NPARK;
    g36.add(parked);
  }
  // path of a west-bound rider (keeps left: the +z side) through the ring, rotated for the other three arms
  const bikeBase = [[46, 4.4], [7.0, 4.4], [7.0, 7.0], [-7.0, 7.0], [-7.0, 4.4], [-46, 4.4]];
  const bikePaths = [0, 1, 2, 3].map((k) => makePath(bikeBase.map((p) => rotPt(p, k))));
  const NBIKE = 16;
  const riders = new THREE.InstancedMesh(riderGeo, vcMat(), NBIKE);
  riders.frustumCulled = false; riders.name = 'dutchRiders';
  const bags = new THREE.InstancedMesh(bagGeo, vcMat(), NBIKE / 2);
  bags.frustumCulled = false; bags.name = 'dutchBags';
  const riderState = [];
  for (let i = 0; i < NBIKE; i++) {
    const child = i % 2 === 1;
    riderState.push({ path: bikePaths[i % 4], s: (Math.floor(i / 4) * 24 + (i % 4) * 7.3) % 96, child, speed: child ? 3.0 : 3.8 });
    riders.setColorAt(i, new THREE.Color(TINTS[(i * 5 + 1) % TINTS.length]));
  }
  for (let i = 0; i < NBIKE / 2; i++) bags.setColorAt(i, new THREE.Color(i % 2 ? AMBER : COBALT));
  riders.instanceColor.needsUpdate = true; bags.instanceColor.needsUpdate = true;
  riders.count = 0; bags.count = 0;   // (instance colours are allocated from the full count above)
  tris.n += triOf(riderGeo) * NBIKE + triOf(bagGeo) * NBIKE / 2;
  root.add(riders, bags);

  // cars keep left and slow down in 2036; the slip-lane car only exists in 2026
  const carPaths = [
    makePath([[46, 1.5], [-46, 1.5]]), makePath([[-46, -1.5], [46, -1.5]]), makePath([[1.5, -46], [1.5, 46]]), makePath([[-1.5, 46], [-1.5, -46]]),
    makePath([[46, 1.5], [26, 2.2], [16.5, 3.5], [10.4, 6.4], [7.0, 10.4], [4.0, 15.5], [1.6, 22], [1.5, 46]]),
    makePath([[46, 1.5], [-46, 1.5]]), makePath([[-46, -1.5], [46, -1.5]]), makePath([[1.5, -46], [1.5, 46]])
  ];
  const NCAR = carPaths.length;
  const cars = new THREE.InstancedMesh(carGeo, vcMat(), NCAR);
  cars.frustumCulled = false; cars.name = 'dutchCars';
  const CAR_TINTS = [0xe8e4da, 0x0047ab, 0xc8ccd2, 0x2e3440, 0xe8e4da, 0x0e7c59, 0xc8ccd2, 0x0047ab];
  const carState = carPaths.map((path, i) => ({ path, s: [30, 70, 20, 60, 8, 90, 50, 80][i] % path.len, speed: 6.5 }));
  carState.forEach((c, i) => cars.setColorAt(i, new THREE.Color(CAR_TINTS[i])));
  cars.instanceColor.needsUpdate = true;
  tris.n += triOf(carGeo) * NCAR;
  root.add(cars);

  const mm = new THREE.Matrix4(), qq = new THREE.Quaternion(), pp = new THREE.Vector3(), ss = new THREE.Vector3(), bm = new THREE.Matrix4(), bo = new THREE.Matrix4().makeTranslation(0, 0, 0);
  function placeAll(dt, f, is36, grow) {
    const nCar = is36 ? 4 : NCAR;
    cars.count = nCar;
    for (let i = 0; i < nCar; i++) {
      const c = carState[i];
      c.s += c.speed * (is36 ? 0.6 : 1) * dt;
      const p = sample(c.path, c.s);
      mm.compose(pp.set(p.x, surfaceY(p.x, p.z), p.z), qq.setFromAxisAngle(_ya, p.yaw), ss.set(1, 1, 1));
      cars.setMatrixAt(i, mm);
    }
    cars.instanceMatrix.needsUpdate = true;
    const nB = is36 ? NBIKE : 0;
    riders.count = nB;
    let nb = 0;
    for (let i = 0; i < nB; i++) {
      const r = riderState[i];
      r.s += r.speed * dt;
      const p = sample(r.path, r.s);
      const k = (r.child ? 0.74 : 1) * Math.max(0.001, grow);
      mm.compose(pp.set(p.x, surfaceY(p.x, p.z) + 0.01, p.z), qq.setFromAxisAngle(_ya, p.yaw), ss.set(k, k, k));
      riders.setMatrixAt(i, mm);
      if (r.child) { bags.setMatrixAt(nb++, mm); }
    }
    bags.count = nB ? nb : 0;
    riders.instanceMatrix.needsUpdate = true; bags.instanceMatrix.needsUpdate = true;
  }

  // a sign for the bike park
  {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#0047ab'; g.fillRect(0, 0, 512, 128);
    g.fillStyle = '#ffffff'; g.font = '800 54px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('BIKE PARK', 256, 48);
    g.fillStyle = '#ffb259'; g.font = '700 34px system-ui, sans-serif';
    g.fillText('STAFFED  ·  FREE', 256, 98);
    const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 1.2), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
    sign.position.set(28, 4.15, -9.45);
    g36.add(sign);
    tris.n += 2;
  }

  let sizeTris = 0;
  return {
    group: root,
    site: DUTCH_SITE,
    /** `on`: the stage (or its Hold view) plays. f: 0 = car junction, 1 = protected junction. */
    update(on, f, dt, reduced) {
      root.visible = on;
      if (!on) return;
      const is36 = crossFadeY(g26, g36, f, { mid: 0.5, overlap: 0.3, dip: 0.2, instant: reduced });
      const grow = smooth(0.5, 0.8, f);
      placeAll(reduced ? 0 : Math.min(dt, 0.1), f, is36, grow);
      if (!sizeTris) sizeTris = tris.n;
    },
    get triangles() { return Math.round(tris.n); }
  };
}

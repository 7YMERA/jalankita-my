import * as THREE from 'three';
import { Mesher } from './mesher.js';
import { XS, ZS, XHW, ZHW, BLVD, STATIONS, ISLAND_STOPS, boulevardIntervals, blocks, WORLD, rng } from './layout.js';

export const C = (hex) => new THREE.Color(hex).convertSRGBToLinear();
export const COL = {
  cobalt: C('#0047AB'), amber: C('#E6A23A'), green: C('#0E8A62'), white: C('#F4F1E8'), yellow: C('#F2C230'), kerb: C('#B9B2A3'),
  paving: C('#D3C9B4'), pavingWarm: C('#D8C6A0'), lawn: C('#6FA84A'), lawnDark: C('#4D8A3C'), concrete: C('#BDB8AE'), concreteDark: C('#8D8A84'),
  red: C('#D92332'), earth: C('#B08A5A'), hedge: C('#2C7A4B'), metal: C('#4B5560'), asphaltDark: C('#3A4046'),
};
const BASE = import.meta.env?.BASE_URL ?? './';

export function loadTex(path, repeat = 1, srgb = true) {
  const t = new THREE.TextureLoader().load(`${BASE}assets/textures/${path}`);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set(repeat, repeat);
  if (srgb) t.encoding = THREE.sRGBEncoding;
  return t;
}

export function buildGround(scene, mats) {
  const paint = new Mesher(), solid = new Mesher(), slabP = new Mesher(), slabG = new Mesher(), kerbs = new Mesher(), lawn = new Mesher();
  const Y = { paint: 0.03, line: 0.045, curb: 0.2 };
  const lampSpots = []; // {x,z} for lamp posts (street lights)

  // ----- asphalt base, countryside --------------------------------------------------
  const pad = 6;
  const asphalt = new THREE.Mesh(new THREE.PlaneGeometry(WORLD.maxX - WORLD.minX + pad * 2, WORLD.maxZ - WORLD.minZ + pad * 2).rotateX(-Math.PI / 2), mats.asphalt);
  asphalt.position.set(0, 0, 0); asphalt.receiveShadow = true;
  const uvAttr = asphalt.geometry.attributes.uv; const W = WORLD.maxX - WORLD.minX + pad * 2, H = WORLD.maxZ - WORLD.minZ + pad * 2;
  for (let k = 0; k < uvAttr.count; k++) uvAttr.setXY(k, uvAttr.getX(k) * W / 7, uvAttr.getY(k) * H / 7);
  scene.add(asphalt);
  const country = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000, 1, 1).rotateX(-Math.PI / 2), mats.grassFar);
  country.position.y = -0.4; country.receiveShadow = true; scene.add(country);

  // ----- block slabs (pavement ring + interior) --------------------------------------
  const bl = blocks();
  for (const b of bl) {
    const ring = 3.2;
    kerbs.box(b.x0, 0, b.z0, b.x1, 0.2, b.z1, COL.kerb);
    slabP.quadUp(b.x0, b.z0, b.x1, b.z1, 0.205, COL.paving, 1 / 5);
    const inner = ['P', 'K', 'E', 'R', 'L'].includes(b.type);
    if (inner) {
      const col = b.type === 'K' ? C('#8FB866') : COL.lawn;
      slabG.quadUp(b.x0 + ring, b.z0 + ring, b.x1 - ring, b.z1 - ring, 0.215, col, 1 / 9);
    }
  }

  // ----- N-S streets (x lines) and E-W streets (z lines): paint, crossings --------------
  const zebra = (cx, cz, alongX, len, w = 3.2) => {
    // stripes laid across the street. alongX: stripes run in x direction (street runs along z)
    const n = Math.floor(len / 0.95);
    for (let k = 0; k < n; k++) {
      const o = -len / 2 + 0.5 + k * 0.95;
      if (alongX) paint.quadUp(cx + o - 0.28, cz - w / 2, cx + o + 0.28, cz + w / 2, Y.line, COL.white);
      else paint.quadUp(cx - w / 2, cz + o - 0.28, cx + w / 2, cz + o + 0.28, Y.line, COL.white);
    }
  };
  const dashed = (ax, az, bx, bz, w, col, dash = 3, gap = 4.5) => {
    const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
    for (let t = 0; t < L - dash; t += dash + gap) paint.strip(ax + ux * t, az + uz * t, ax + ux * (t + dash), az + uz * (t + dash), w, Y.line, col);
  };

  for (let i = 0; i < XS.length; i++) for (let k = 0; k < ZS.length - 1; k++) {
    if (i === 4) continue; // boulevard handled separately
    const hw = XHW[i], x = XS[i], za = ZS[k] + ZHW[k], zb = ZS[k + 1] - ZHW[k + 1];
    if (hw > 5) { // two-way street: dashed centre + edge lines
      dashed(x, za + 1.5, x, zb - 1.5, 0.16, COL.white);
      paint.strip(x - hw + 0.5, za, x - hw + 0.5, zb, 0.14, Y.line, COL.white);
      paint.strip(x + hw - 0.5, za, x + hw - 0.5, zb, 0.14, Y.line, COL.white);
    } else dashed(x, za + 1, x, zb - 1, 0.14, COL.yellow, 2, 3);
  }
  for (let k = 0; k < ZS.length; k++) for (let i = 0; i < XS.length - 1; i++) {
    const hw = ZHW[k], z = ZS[k];
    const xa = XS[i] + XHW[i], xb = XS[i + 1] - XHW[i + 1];
    const crossBlvd = i === 3 || i === 4; // segments touching the boulevard keep the dashes inside the block span only
    if (hw > 5) {
      dashed(xa + 1.5, z, xb - 1.5, z, 0.16, COL.white);
      paint.strip(xa, z - hw + 0.5, xb, z - hw + 0.5, 0.14, Y.line, COL.white);
      paint.strip(xa, z + hw - 0.5, xb, z + hw - 0.5, 0.14, Y.line, COL.white);
    } else dashed(xa + 1, z, xb - 1, z, 0.14, COL.yellow, 2, 3);
  }
  // E-W street centre lines through the boulevard (from carriageway edge across the median)
  for (let k = 1; k < ZS.length - 1; k++) {
    const z = ZS[k];
    dashed(-BLVD.hw + 1.5, z, BLVD.hw - 1.5, z, 0.16, COL.white, 3, 4.5);
  }

  // zebra crossings on all arms of ordinary intersections
  for (let i = 1; i < XS.length - 1; i++) for (let k = 1; k < ZS.length - 1; k++) {
    if (i === 4) continue;
    const x = XS[i], z = ZS[k], hx = XHW[i], hz = ZHW[k];
    zebra(x, z - hz - 2.4, true, hx * 2 - 1.2); zebra(x, z + hz + 2.4, true, hx * 2 - 1.2);
    zebra(x - hx - 2.4, z, false, hz * 2 - 1.2); zebra(x + hx + 2.4, z, false, hz * 2 - 1.2);
  }
  // zebra where cross streets meet the boulevard (both carriageways, both promenade-side arms)
  for (let k = 1; k < ZS.length - 1; k++) {
    const z = ZS[k], hz = ZHW[k];
    for (const s of [-1, 1]) zebra(s * (BLVD.hw + 2.4), z, false, hz * 2 - 1.2);
    for (const s of [-1, 1]) for (const dz of [-1, 1]) zebra(s * (BLVD.median + 2.4), z + dz * (hz + 2.4), true, (BLVD.car[1] - BLVD.car[0] + (BLVD.bus[1] - BLVD.bus[0]) + 6), 3.2);
    // raised green bike crossings
    for (const s of [-1, 1]) paint.quadUp(s * BLVD.bike[0] - (s < 0 ? 3 : 0), z - hz, s * BLVD.bike[0] + (s > 0 ? 3 : 0), z + hz, Y.line + 0.01, COL.green);
  }

  // ----- the boulevard -----------------------------------------------------------------
  const spans = [];
  for (const [za, zb] of boulevardIntervals()) {
    const mod = ISLAND_STOPS.find((c) => c > za && c < zb);
    if (mod !== undefined) { if (mod - 21 > za) spans.push([za, mod - 21]); if (mod + 21 < zb) spans.push([mod + 21, zb]); }
    else spans.push([za, zb]);
  }
  const lawnMid = (za, zb) => { // median lawn (+ kerb)
    kerbs.box(-BLVD.median, 0, za, BLVD.median, 0.22, zb, COL.kerb);
    lawn.quadUp(-BLVD.median + 0.4, za + (za > -359 ? 0 : 0), BLVD.median - 0.4, zb, 0.235, COL.lawn, 1 / 8);
  };
  for (const [za, zb] of boulevardIntervals()) lawnMid(za, zb);
  for (const [za, zb] of spans) for (const s of [-1, 1]) {
    const b = (r) => [s * r[0], s * r[1]].sort((p, q) => p - q);
    const rect = (r, y, col) => { const [a, c] = b(r); paint.quadUp(a, za, c, zb, y, col); };
    rect(BLVD.bus, Y.paint, COL.cobalt);
    paint.strip(s * BLVD.bus[0], za, s * BLVD.bus[0], zb, 0.14, Y.line, COL.white); paint.strip(s * BLVD.bus[1], za, s * BLVD.bus[1], zb, 0.14, Y.line, COL.white);
    // "BAS SAHAJA" marks: chunky white blocks every 24 m
    for (let z = za + 12; z < zb - 4; z += 24) paint.quadUp(s * 16.9, z, s * 17.7, z + 3.2, Y.line, COL.white), paint.quadUp(s * 17.9, z, s * 18.7, z + 3.2, Y.line, COL.white);
    rect(BLVD.moto, Y.paint, COL.amber);
    paint.strip(s * BLVD.moto[0], za, s * BLVD.moto[0], zb, 0.14, Y.line, COL.white);
    // car lane: dashed lane split and edge
    dashed(s * 13.2, za + 2, s * 13.2, zb - 2, 0.14, COL.white);
    // separator planter between bus and moto lanes
    const [sa, sc] = b(BLVD.sep); kerbs.box(sa + 0.3, 0, za, sc - 0.3, 0.3, zb, COL.kerb);
    lawn.quadUp(sa + 0.55, za, sc - 0.55, zb, 0.315, C('#5F9F4A'), 1 / 8);
    // bike track (raised green) + kerb + promenade
    const [ka, kc] = b([BLVD.moto[1], BLVD.bike[0]]); kerbs.box(ka, 0, za, kc, 0.14, zb, COL.kerb);
    const [ba, bc] = b(BLVD.bike); paint.quadUp(ba, za, bc, zb, 0.16, COL.green); paint.strip(s * 30.2, za, s * 30.2, zb, 0.1, 0.17, COL.white);
    for (let z = za + 8; z < zb - 4; z += 20) { paint.quadUp(s * 29.0, z, s * 29.5, z + 1.1, 0.175, COL.white); }
    const [pa, pc] = b(BLVD.prom); slabP.quadUp(pa, za, pc, zb, 0.205, COL.pavingWarm, 1 / 4); kerbs.box(pa, 0, za, pc, 0.2, zb, COL.kerb);
    paint.strip(s * 31.55, za, s * 31.55, zb, 0.3, 0.205, COL.yellow); // tactile strip
  }
  // the island-stop modules bring their own road, but they need median kerbs + a planted promenade verge
  // (module asphalt spans x 11..33, promenade out to 36.1)
  for (const c of ISLAND_STOPS) for (const s of [-1, 1]) {
    const [pa, pc] = [s * 33, s * 36.1].sort((p, q) => p - q);
    slabP.quadUp(pa, c - 21, pc, c + 21, 0.205, COL.pavingWarm, 1 / 4); kerbs.box(pa, 0, c - 21, pc, 0.2, c + 21, COL.kerb);
  }
  // cross-street asphalt through the median: paving "tables" would hide it, so the lawn stops at the street (already by intervals)

  // ----- bake meshes ----------------------------------------------------------------------
  const add = (m, mat, shadow = true, order = 0) => {
    const mesh = new THREE.Mesh(m.toGeometry(), mat); mesh.receiveShadow = shadow; mesh.renderOrder = order; scene.add(mesh); return mesh;
  };
  add(slabP, mats.paving); add(slabG, mats.grass); add(kerbs, mats.solid); add(lawn, mats.grass);
  const pm = add(paint, mats.paint, true, 1);
  return { lampSpots, zebra, paint };
}

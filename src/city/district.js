/**
 * The portfolio's KL skyline (7ymera.github.io, assets/city/klcc_district.json) as Jalan Kita's
 * downtown: one mesh of real KL blocks composed round the Petronas Twin Towers, with Merdeka 118,
 * The Exchange 106 and Menara KL brought in close, as on the portfolio's front page.
 *
 * The district is authored in metres with KLCC at the origin. Here it is scaled by MODEL_SCALE,
 * turned by DISTRICT.rot and moved to KLCC's plot. Any building that would stand on a road, ramp,
 * the river, a story site or a landmark plot (clearance.js `freeSpace`) is cut out whole, roof
 * included, so the roads read clean through the city. Pure geometry, no DOM: tools can run it.
 */
import { MODEL_SCALE } from './layout.js';

/** Where the district sits: KLCC's plot, and a turn that puts every landmark east of the boulevard. */
export const DISTRICT = { x: 80, z: -430, rot: (235 * Math.PI) / 180 };

// The portfolio's composed layout (its LAY table, in portfolio world units; 1 unit = 444.138 / 132 m).
const PORTFOLIO_SC = 132 / 444.138;
const LAY = { klcc: [0, 0, 0], kl: [-134, 9, 0], mer: [-124, -83, -0.5], ex: [38, -129, 0.4] };
// Plots the portfolio clears in the district for its hand-made landmark models, plus the district's own
// coarse baked towers (metres, district-local). Same numbers as the portfolio's CLEAR / BAKED.
const CLEAR_M = [['klcc', 12.5, 12.7, 45], ['kl', 0, 0, 44], ['mer', -2.3, 1.9, 59], ['ex', -0.1, -1.7, 33]];
const BAKED_M = [[-217.4, 303.3, 59], [157.4, 304.7, 37], [-221.3, 181.6, 12]];

function layPointMetres(key, lx, lz) {
  const [px, pz, r] = LAY[key];
  const c = Math.cos(r), s = Math.sin(r);
  return [px / PORTFOLIO_SC + lx * c + lz * s, pz / PORTFOLIO_SC - lx * s + lz * c];
}

/** District-local metres -> Jalan Kita world (x, z). */
export function districtToWorld(mx, mz) {
  const c = Math.cos(DISTRICT.rot), s = Math.sin(DISTRICT.rot);
  const x = mx * MODEL_SCALE, z = mz * MODEL_SCALE;
  return [DISTRICT.x + x * c + z * s, DISTRICT.z - x * s + z * c];
}

/** World position and model rotation of each portfolio landmark, in this scene. */
export function landmarkPlacements() {
  const out = {};
  for (const key of Object.keys(LAY)) {
    const [mx, mz] = layPointMetres(key, 0, 0);
    const [x, z] = districtToWorld(mx, mz);
    out[key] = { x, z, rot: LAY[key][2] + DISTRICT.rot };
  }
  return out;
}

function b64(str) {
  if (typeof atob === 'function') {
    const bin = atob(str), u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return u;
  }
  return new Uint8Array(Buffer.from(str, 'base64'));   // Node (tools)
}

/**
 * Decode the district JSON and cut it to fit. Returns world-space positions (Float32Array, x y z)
 * and indices (Uint32Array). `freeSpace(x, z)` is clearance.js's function; `margin` is how much
 * room a building must leave round any road or site.
 */
export function buildDistrict(json, freeSpace, margin = 2) {
  const q8 = b64(json.positions);
  const q = new Int16Array(q8.buffer, q8.byteOffset, q8.byteLength / 2);
  const nV = q.length / 3;
  const local = new Float32Array(q.length);
  for (let i = 0; i < q.length; i++) local[i] = q[i] * json.scale;
  const i8 = b64(json.indices);
  const ix = new Uint16Array(i8.buffer, i8.byteOffset, i8.byteLength / 2);
  const nT = ix.length / 3;

  // Buildings = connected pieces of the mesh (union-find over triangles), as in the portfolio.
  const par = new Int32Array(nV);
  for (let k = 0; k < nV; k++) par[k] = k;
  const f = (a) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  for (let t = 0; t < nT; t++) {
    const a = f(ix[t * 3]), b = f(ix[t * 3 + 1]), c = f(ix[t * 3 + 2]);
    if (b !== a) par[b] = a;
    if (c !== a && c !== b) par[c] = a;
  }
  const x0 = new Float32Array(nV).fill(1e9), x1 = new Float32Array(nV).fill(-1e9);
  const z0 = new Float32Array(nV).fill(1e9), z1 = new Float32Array(nV).fill(-1e9);
  const y0 = new Float32Array(nV).fill(1e9), y1 = new Float32Array(nV).fill(-1e9);
  for (let v = 0; v < nV; v++) {
    const r = f(v), px = local[v * 3], py = local[v * 3 + 1], pz = local[v * 3 + 2];
    if (px < x0[r]) x0[r] = px; if (px > x1[r]) x1[r] = px;
    if (pz < z0[r]) z0[r] = pz; if (pz > z1[r]) z1[r] = pz;
    if (py < y0[r]) y0[r] = py; if (py > y1[r]) y1[r] = py;
  }

  const circles = CLEAR_M.map(([k, lx, lz, rad]) => [...layPointMetres(k, lx, lz), rad]).concat(BAKED_M);
  const drop = new Uint8Array(nV);
  const roots = [];
  for (let v = 0; v < nV; v++) if (par[v] === v && x1[v] >= x0[v]) roots.push(v);
  for (const r of roots) {
    const big = Math.max(x1[r] - x0[r], z1[r] - z0[r]) > 300;
    // flat pieces (the portfolio's ground, streets and plazas, any size): Jalan Kita has its own ground and roads
    if (y1[r] - y0[r] < 2.5 && y1[r] < 6) { drop[r] = 1; continue; }
    if (big) continue;                                         // hills (Bukit Nanas): keep, never test as a building
    const cx = (x0[r] + x1[r]) / 2, cz = (z0[r] + z1[r]) / 2;
    const halfDiag = Math.hypot(x1[r] - x0[r], z1[r] - z0[r]) / 2;
    if (circles.some(([ax, az, rad]) => Math.hypot(cx - ax, cz - az) < rad + halfDiag * 0.5)) { drop[r] = 1; continue; }
    // the footprint's centre and corners, in world units, against every road and story site
    const pts = [[cx, cz], [x0[r], z0[r]], [x0[r], z1[r]], [x1[r], z0[r]], [x1[r], z1[r]]];
    for (const [mx, mz] of pts) {
      const [wx, wz] = districtToWorld(mx, mz);
      if (freeSpace(wx, wz) < margin) { drop[r] = 1; break; }
    }
  }
  // a roof that only rests on a dropped block goes with it
  for (const r of roots) {
    if (drop[r] || y0[r] <= 4) continue;
    const cx = (x0[r] + x1[r]) / 2, cz = (z0[r] + z1[r]) / 2;
    for (const g of roots) {
      if (drop[g] && cx > x0[g] - 3 && cx < x1[g] + 3 && cz > z0[g] - 3 && cz < z1[g] + 3) { drop[r] = 1; break; }
    }
  }

  const keep = [];
  const groundY = (v) => local[v * 3 + 1] < 1.2;   // a triangle lying on the ground: the portfolio's streets and pavements
  for (let t = 0; t < nT; t++) {
    const a = ix[t * 3], b = ix[t * 3 + 1], c = ix[t * 3 + 2];
    if (drop[f(a)]) continue;
    if (groundY(a) && groundY(b) && groundY(c)) continue;
    keep.push(a, b, c);
  }

  const world = new Float32Array(local.length);
  const c = Math.cos(DISTRICT.rot), s = Math.sin(DISTRICT.rot);
  for (let v = 0; v < nV; v++) {
    const x = local[v * 3] * MODEL_SCALE, y = local[v * 3 + 1] * MODEL_SCALE, z = local[v * 3 + 2] * MODEL_SCALE;
    world[v * 3] = DISTRICT.x + x * c + z * s;
    world[v * 3 + 1] = y;
    world[v * 3 + 2] = DISTRICT.z - x * s + z * c;
  }
  return { positions: world, indices: new Uint32Array(keep), kept: keep.length / 3, total: nT, buildings: roots.length, dropped: roots.filter((r) => drop[r]).length };
}

/** Is (x, z) inside the district's footprint? The plain background blocks stay out of it. */
export function insideDistrict(x, z, pad = 6) {
  const c = Math.cos(-DISTRICT.rot), s = Math.sin(-DISTRICT.rot);
  const dx = (x - DISTRICT.x) / MODEL_SCALE, dz = (z - DISTRICT.z) / MODEL_SCALE;
  const mx = dx * c + dz * s, mz = -dx * s + dz * c;
  const p = pad / MODEL_SCALE;
  return mx > -778 - p && mx < 1115 + p && mz > -925 - p && mz < 1086 + p;
}

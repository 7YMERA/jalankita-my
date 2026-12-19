// The city plan: a connected street grid, one great boulevard (with the LRT/MRT viaduct on its median) and 8x8 blocks.
// Units are metres. +x east, +z south, +y up. Traffic keeps left, as in Malaysia.

export function rng(seed) {
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.range = (a, b) => a + (b - a) * f();
  f.int = (a, b) => Math.floor(a + (b - a + 1) * f());
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  return f;
}

// Street centre lines. hw = half the street width (kerb to kerb). The boulevard is 74 m wide (median 22 m + two carriageways with bus, motorbike and bike lanes and a tree promenade).
export const XS = [-350, -260, -180, -100, 0, 100, 180, 260, 350];
export const ZS = [-360, -270, -180, -90, 0, 90, 180, 270, 360];
export const XHW = [4, 7, 7, 7, 37, 7, 7, 7, 4];
export const ZHW = [4, 7, 7, 10, 7, 7, 7, 7, 4];
export const BOULEVARD_X = 0;
export const ENT = { x: 9.8, z: 17 }; // station entrance forecourt on the median kerb, offset from the station centre (z) and the axis (x)
export const BLVD = { median: 11, car: [11, 15.5], bus: [15.5, 19.1], sep: [19.1, 23], moto: [23, 28.2], bike: [28.7, 31.7], prom: [31.7, 36.1], hw: 37 };
export const STATIONS = [-135, 135]; // z of the two viaduct stations
export const ISLAND_STOPS = [-45, 45, -225, 225, -315, 315]; // z centres of 42 m island-stop modules (both carriageways)
export const WORLD = { minX: -350, maxX: 350, minZ: -360, maxZ: 360 };

// Block types:
// C towers  T transit-oriented blocks  S shophouse heritage  W temple quarter  M mosque  P park  H pasar malam / hawker
// R flats  E terrace estate  K kampung  L lake
export const GRID = [
  'RTCCCCTR',
  'ETCTTCTE',
  'ESSTTSSE',
  'ESSMPWSK',
  'KSSPHWSE',
  'EETTTTEK',
  'KKREERKK',
  'KKKLLKKK',
];
export const DISTRICT = {
  C: 'Pusat Bandar · central towers', T: 'Stesen Quarter · homes and shops at the station', S: 'Pekan Lama · shophouse streets',
  W: 'Kuil & Kedai · temple quarter', M: 'Masjid Square', P: 'Taman Tengah · city park', H: 'Pasar Malam · night market',
  R: 'Rumah Pangsa · flats', E: 'Taman Perumahan · terrace homes', K: 'Kampung · village houses', L: 'Tasik · lakeside',
};

export function blocks() {
  const out = [];
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
    const x0 = XS[i] + XHW[i], x1 = XS[i + 1] - XHW[i + 1];
    const z0 = ZS[j] + ZHW[j], z1 = ZS[j + 1] - ZHW[j + 1];
    out.push({ i, j, x0, x1, z0, z1, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0, type: GRID[j][i] });
  }
  return out;
}

/** Sound zone at a point: a block letter (C T S W M P H R E K L), or 'blvd' on the boulevard; station is true near a viaduct station. */
export function zoneAt(x, z) {
  const station = Math.abs(x) < 45 && STATIONS.some((s) => Math.abs(z - s) < 45);
  for (const b of blocks()) if (x >= b.x0 - 8 && x <= b.x1 + 8 && z >= b.z0 - 8 && z <= b.z1 + 8) return { zone: b.type, station };
  return { zone: Math.abs(x) < BLVD.hw + 2 ? 'blvd' : 'S', station };
}

export function districtAt(x, z) {
  for (const b of blocks()) if (x >= b.x0 - 8 && x <= b.x1 + 8 && z >= b.z0 - 8 && z <= b.z1 + 8) return DISTRICT[b.type];
  if (Math.abs(x) < BLVD.hw + 2) return 'Jalan Kita Boulevard · the viaduct on the median';
  return 'Jalan Kita · city street';
}

/** z intervals of the boulevard between cross streets (cross streets cut across the whole boulevard) */
export function boulevardIntervals() {
  const out = [];
  for (let k = 0; k < ZS.length - 1; k++) out.push([ZS[k] + ZHW[k], ZS[k + 1] - ZHW[k + 1]]);
  return out;
}

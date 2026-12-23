import * as THREE from 'three';
import { Mesher } from './mesher.js';
import { C, COL } from './ground.js';
import { rng, XS, ZS, BLVD, ENT, STATIONS, ISLAND_STOPS, blocks, boulevardIntervals, WORLD } from './layout.js';

const SL = 0.2; // slab height
const TAU = Math.PI * 2;

import { SHOP_ROWS } from './neon.js';
export const SPOTS = { surau: [], masjid: [], school: null, pasar: [], park: [] };
export function populate(lib, proc, S, mats, towers) {
  const solid = new Mesher(), water = new Mesher(), glow = new Mesher();
  const L = lib;
  const colliders = [];
  const SOLID = /Shophouse_Row|TOD_Block|Flat_Block|Teres_Row|Mosque|Surau|temple|gopuram|kampung|market|Tower|podium/i;
  const put = (a, x, z, yaw = 0, s = 1, y = SL, tint) => {
    if (!a) return; S.add(a, x, y, z, yaw, s, { recentre: true, tint });
    if (/Surau/.test(a.name)) SPOTS.surau.push({ x, z, yaw });
    if (/Shophouse_Row/.test(a.name)) SHOP_ROWS.push({ x, z, yaw, s: typeof s === 'number' ? s : s[0], cz: a.centre ? a.centre.z : 0 });
    if (SOLID.test(a.name)) { const sx = typeof s === 'number' ? s : s[0]; const rot = Math.abs(Math.sin(yaw)) > 0.7; let hx = a.size.x * sx / 2, hz = a.size.z / 2; if (rot) [hx, hz] = [hz, hx]; if (/market|podium/.test(a.name)) return; colliders.push([x - hx, x + hx, z - hz, z + hz, a.size.y + 1]); }
  };
  const putRaw = (a, x, y, z, yaw = 0, s = 1) => S.add(a, x, y, z, yaw, s, {}); // keep the asset's own origin (modules, station)
  const lampAt = (x, z, yaw) => { put(proc.lamp, x, z, yaw, 1, SL); const dx = Math.sin(yaw), dz = Math.cos(yaw); const gx = x + dx * 1.45, gz = z + dz * 1.45; glow.quadUp(gx - 6, gz - 6, gx + 6, gz + 6, 0.26, C('#FFCF7A'), 1 / 12); };
  const rainTree = L.Rain_Tree, coconut = L.KL_Coconut_Palm, angsana = L.KL_Angsana_Tree, trav = L.KL_Travellers_Palm, bamboo = L.KL_Bamboo_Clump,
    frangi = L.KL_Frangipani, hibiscus = L.KL_Hibiscus_Hedge, pots = L.KL_Pot_Plants, banana = L.Banana_Cluster;
  const cars = [L.KL_Hatch_Cobalt, L.KL_Hatch_Red, L.KL_Sedan_White, L.KL_Sedan_Taxi, L.KL_MPV_Sand, L.KL_Pickup_Emerald, ...['Cute_Saga_Sedan', 'Cute_Compact_Hatch', 'Cute_Saga_Sedan', 'Cute_Compact_Hatch', 'Cute_Feeder_Bus'].map((k) => L[k]).filter(Boolean)];
  const stats = { shophouses: 0, trees: 0, houses: 0 };

  // ---------- helpers ---------------------------------------------------------------------
  const inner = (b, m) => ({ x0: b.x0 + m, x1: b.x1 - m, z0: b.z0 + m, z1: b.z1 - m });
  const rect = (r) => ({ ...r, w: r.x1 - r.x0, d: r.z1 - r.z0, cx: (r.x0 + r.x1) / 2, cz: (r.z0 + r.z1) / 2 });

  function perimeterRows(b, sides, R, depth = L.Malaysian_Shophouse_Row.size.z, inset = 1.1) {
    const W = L.Malaysian_Shophouse_Row.size.x; const n = {};
    const run = (len, fn) => { let k = Math.max(1, Math.round(len / W)); let s = len / (k * W); if (s > 1.14) { k += 1; s = len / (k * W); } if (s < 0.86) { k = Math.max(1, k - 1); s = len / (k * W); } for (let q = 0; q < k; q++) fn((q + 0.5) * len / k, s); };
    if (sides.includes('N')) run(b.w - 1.2, (t, s) => { put(L.Malaysian_Shophouse_Row, b.x0 + 0.6 + t, b.z0 + inset + depth / 2, Math.PI, [s, 1, 1]); stats.shophouses++; });
    if (sides.includes('S')) run(b.w - 1.2, (t, s) => { put(L.Malaysian_Shophouse_Row, b.x0 + 0.6 + t, b.z1 - inset - depth / 2, 0, [s, 1, 1]); stats.shophouses++; });
    const zA = b.z0 + inset + depth + 0.3, zB = b.z1 - inset - depth - 0.3;
    if (sides.includes('W')) run(zB - zA, (t, s) => { put(L.Malaysian_Shophouse_Row, b.x0 + inset + depth / 2, zA + t, -Math.PI / 2, [s, 1, 1]); stats.shophouses++; });
    if (sides.includes('E')) run(zB - zA, (t, s) => { put(L.Malaysian_Shophouse_Row, b.x1 - inset - depth / 2, zA + t, Math.PI / 2, [s, 1, 1]); stats.shophouses++; });
    return rect(inner(b, inset + depth + 1.4));
  }
  function edgeTrees(b, r, every, kinds, skip = 8) {
    const place = (x, z) => { put(r.pick(kinds), x, z, r() * TAU, 0.85 + r() * 0.3); stats.trees++; };
    for (let x = b.x0 + skip; x < b.x1 - skip; x += every) { place(x, b.z0 + 1.2); place(x + every / 2, b.z1 - 1.2); }
    for (let z = b.z0 + skip; z < b.z1 - skip; z += every) { place(b.x0 + 1.2, z); place(b.x1 - 1.2, z + every / 2); }
  }
  function lampsAround(b, every = 26) {
    for (let x = b.x0 + 12; x < b.x1 - 10; x += every) { lampAt(x, b.z0 + 0.9, Math.PI); lampAt(x + every / 2, b.z1 - 0.9, 0); }
    for (let z = b.z0 + 12; z < b.z1 - 10; z += every) { lampAt(b.x0 + 0.9, z, -Math.PI / 2); lampAt(b.x1 - 0.9, z + every / 2, Math.PI / 2); }
  }
  const hedge = (x0, z0, x1, z1, h = 0.9) => { solid.box(x0, SL, z0, x1, SL + h, z1, C('#2F7D4B'), 0, 1 / 3); };
  const bench = (x, z, yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw); /* axis-aligned only */ const along = Math.abs(c) > 0.7; if (along) solid.box(x - 0.9, SL + 0.4, z - 0.25, x + 0.9, SL + 0.5, z + 0.25, C('#8A5A33')), solid.box(x - 0.85, SL, z - 0.2, x - 0.7, SL + 0.4, z + 0.2, C('#4B5560')), solid.box(x + 0.7, SL, z - 0.2, x + 0.85, SL + 0.4, z + 0.2, C('#4B5560')); else solid.box(x - 0.25, SL + 0.4, z - 0.9, x + 0.25, SL + 0.5, z + 0.9, C('#8A5A33')); };
  const pathQuad = (x0, z0, x1, z1, col = C('#E6D9BC')) => { solid.box(x0, SL, z0, x1, SL + 0.03, z1, col, 0, 1 / 5); };
  const pond = (x0, z0, x1, z1) => water.quadUp(x0, z0, x1, z1, SL + 0.07, C('#2B8EA0'), 1 / 20);
  const lots = [];
  const parkedCars = (x, z, n, along, r, gap = 6) => { if (along === 'x') lots.push({ x0: x - 3.4, x1: x + (n - 1) * gap + 3.4, z0: z - 2.6, z1: z + 2.6 }); for (let k = 0; k < n; k++) { const a = r.pick(cars); put(a, along === 'x' ? x + k * gap : x, along === 'x' ? z : z + k * gap, along === 'x' ? Math.PI / 2 * (r() < 0.5 ? 1 : -1) : (r() < 0.5 ? 0 : Math.PI), 1); } };

  // ---------- block fillers -----------------------------------------------------------------
  const fill = {
    S(b, r) { // shophouse heritage block
      const c = perimeterRows(b, 'NSEW', r);
      const v = (b.i * 3 + b.j * 5) % 4;
      if (v === 0 || b.w < 60) { // pasar malam courtyard
        for (let z = c.z0 + 3; z < c.z1 - 3; z += 8) for (let x = c.x0 + 3; x < c.x1 - 2; x += 7) { if (r() < 0.12) continue; put(L.Pasar_Malam_Stall, x, z, r() < 0.5 ? 0 : Math.PI); }
        put(L.Mamak_Corner, c.cx, c.z1 - 4, Math.PI);
        if (lib.Cute_Clock_Tower) put(lib.Cute_Clock_Tower, c.cx, c.cz, 0, 2.2);
        if (lib.Cute_Foodtruck_Red) put(lib.Cute_Foodtruck_Red, c.x0 + 8, c.z1 - 9, Math.PI / 2, 1);
      } else if (v === 1) { // garden courtyard with rain trees and wakaf
        for (let k = 0; k < 4; k++) { put(rainTree, c.x0 + 9 + r() * (c.w - 18), c.z0 + 9 + r() * (c.d - 18), r() * TAU); stats.trees++; }
        put(L.Wakaf_Pavilion, c.cx, c.cz, 0);
        pond(c.cx + 7, c.cz - 4, c.cx + 13, c.cz + 4);
      } else if (v === 2) { // hawker corner + car park
        put(L.Mamak_Corner, c.x0 + 5, c.z0 + 4, 0); put(L.KL_Satay_Grill, c.x0 + 12, c.z0 + 3, 0); put(L.KL_Cendol_Cart, c.x0 + 15, c.z0 + 4, Math.PI / 2);
        for (let k = 0; k < 5; k++) put(r.pick(L.KL_Plastic_Stool_Set ? [L.KL_Plastic_Stool_Set] : []), c.x0 + 4 + r() * 8, c.z0 + 7 + r() * 3, r() * TAU);
        parkedCars(c.x0 + 4, c.z0 + 18, Math.min(6, Math.floor(c.w / 7)), 'x', r, 7);
        parkedCars(c.x0 + 4, c.z0 + 26, Math.min(6, Math.floor(c.w / 7)), 'x', r, 7);
        for (let k = 0; k < 3; k++) put(frangi, c.x1 - 4 - k * 5, c.z1 - 3, 0);
      } else { // rooftop-garden courtyard: palms + bike shed
        for (let k = 0; k < 6; k++) { put(r.pick([coconut, trav, angsana]), c.x0 + 4 + r() * (c.w - 8), c.z0 + 4 + r() * (c.d - 8), r() * TAU); stats.trees++; }
        put(L.KL_Kopitiam_Corner, c.cx, c.cz, Math.PI / 2);
      }
      if (lib.Cute_Trishaw) { put(lib.Cute_Trishaw, b.x0 + 12, b.z1 - 1.6, 0, 1.2); put(lib.Cute_Trishaw, b.x1 - 20, b.z0 + 1.6, Math.PI, 1.2); }
      if (lib.Cute_Lantern_String) for (let x = b.x0 + 12; x < b.x1 - 12; x += 8) put(lib.Cute_Lantern_String, x, b.z1 - 1.2, 0, 1, 4.2);
      lampsAround(b);
      for (let x = b.x0 + 10; x < b.x1 - 10; x += 22) { put(L.KL_Motorbike_Row, x, b.z0 + 0.7, 0, 1); put(L.KL_Motorbike_Row, x + 7, b.z1 - 0.7, 0, 1); }
    },
    W(b, r) { // temple quarter
      const chinese = b.j === 3;
      const c = perimeterRows(b, 'NS', r);
      const cx = b.cx, cz = b.cz;
      if (chinese) { if (lib.Cute_Chinese_Temple) put(lib.Cute_Chinese_Temple, cx, cz, 0, 3); else put(proc.temple, cx, cz, 0, 1); }
      else if (lib.Cute_Gopuram) { put(lib.Cute_Gopuram, cx, cz - 6, 0, 2.6); put(lib.Cute_Gopuram, cx - 22, cz + 6, 0, 1.4); put(lib.Cute_Gopuram, cx + 22, cz + 6, 0, 1.4); } else put(proc.gopuram, cx, cz - 6, 0, 1.15);
      if (lib.Cute_Lantern_String) for (let x = cx - 24; x < cx + 24; x += 8) put(lib.Cute_Lantern_String, x + 4, cz + 13, 0, 1, 1.5);
      if (lib.Cute_Flag_Pole) for (const sx of [-1, 1]) put(lib.Cute_Flag_Pole, cx + sx * 14, cz + 18, 0, 1.2);
      for (const [dx, dz] of [[-24, -16], [24, -16], [-24, 22], [24, 22]]) { put(r.pick([coconut, angsana, frangi]), cx + dx, cz + dz, r() * TAU); stats.trees++; }
      put(L.KL_Pot_Plants, cx - 8, cz + 17, 0); put(L.KL_Pot_Plants, cx + 8, cz + 17, 0);
      // lantern string across the temple court
      for (let x = cx - 12; x <= cx + 12; x += 3) solid.box(x - 0.2, 5.2 + Math.sin((x - cx) * 0.3) * 0.2, cz + 13, x + 0.2, 5.8 + Math.sin((x - cx) * 0.3) * 0.2, cz + 13.4, C('#E03A2A'), 1);
      lampsAround(b);
    },
    M(b, r) { // mosque
      SPOTS.masjid.push({ x: b.cx, z: b.cz });
      if (lib.Cute_Masjid) put(lib.Cute_Masjid, b.cx, b.cz - 4, 0, 2.5); else put(L.Blue_Mosque_Silhouette, b.cx, b.cz - 4, 0, 1.15);
      pond(b.cx - 8, b.cz + 16, b.cx + 8, b.cz + 24);
      for (let x = b.x0 + 8; x < b.x1 - 6; x += 9) { put(coconut, x, b.z1 - 3.5, r() * TAU); put(coconut, x + 4, b.z0 + 3.5, r() * TAU); stats.trees += 2; }
      put(L.Surau_Landmark, b.x1 - 14, b.z1 - 16, Math.PI / 2, 0.9);
      pathQuad(b.cx - 3, b.z1 - 3, b.cx + 3, b.cz + 24);
      for (let k = 0; k < 6; k++) bench(b.x0 + 7 + k * 6.5, b.z0 + 9, 0);
      lampsAround(b, 22);
    },
    P(b, r) { // city park
      SPOTS.park.push({ cx: b.cx, cz: b.cz, x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1 });
      pond(b.cx - 14, b.cz - 10, b.cx + 6, b.cz + 10);
      pathQuad(b.x0 + 3.2, b.cz - 1.2, b.x1 - 3.2, b.cz + 1.2); pathQuad(b.cx - 1.2, b.z0 + 3.2, b.cx + 1.2, b.z1 - 3.2);
      for (let k = 0; k < 7; k++) { put(rainTree, b.x0 + 8 + r() * (b.w - 16), b.z0 + 8 + r() * (b.d - 16), r() * TAU); stats.trees++; }
      for (let k = 0; k < 10; k++) { put(r.pick([coconut, angsana, trav, bamboo]), b.x0 + 5 + r() * (b.w - 10), b.z0 + 5 + r() * (b.d - 10), r() * TAU, 0.9 + r() * 0.3); stats.trees++; }
      put(L.Wakaf_Pavilion, b.cx + 14, b.cz + 6, 0); put(L.Wakaf_Pavilion, b.cx - 15, b.cz - 20, Math.PI / 2);
      if (lib.Cute_Wau_Kite) for (let k = 0; k < 5; k++) putRaw(lib.Cute_Wau_Kite, b.x0 + 10 + r() * (b.w - 20), 26 + r() * 22, b.z0 + 10 + r() * (b.d - 20), r() * TAU, 2.4);
      if (lib.Cute_Satay_Cart) put(lib.Cute_Satay_Cart, b.cx - 20, b.cz + 14, Math.PI);
      for (let k = 0; k < 8; k++) bench(b.cx - 11 + k * 3, b.cz + 12, 0);
      if (lib.Cute_Clock_Tower) put(lib.Cute_Clock_Tower, b.cx + 4, b.cz - 24, 0, 2.4);
      put(L.Banana_Cluster, b.x0 + 8, b.z1 - 10, 0); put(L.Banana_Cluster, b.x1 - 8, b.z0 + 10, 0);
      lampsAround(b, 24);
    },
    H(b, r) { // pasar malam
      SPOTS.pasar.push({ cx: b.cx, cz: b.cz, x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1 });
      put(proc.market, b.cx, b.cz - 6, 0);
      for (let x = b.cx - 17; x <= b.cx + 17; x += 6.8) for (const z of [b.cz - 14, b.cz + 2]) put(L.Pasar_Malam_Stall, x, z, z < b.cz - 6 ? Math.PI : 0);
      put(L.Mamak_Corner, b.x0 + 12, b.z1 - 9, 0); put(L.Mamak_Corner, b.x1 - 12, b.z1 - 9, 0);
      if (lib.Cute_Foodtruck_Red) { put(lib.Cute_Foodtruck_Red, b.cx - 24, b.z1 - 9, Math.PI); put(lib.Cute_Foodtruck_Mint, b.cx + 24, b.z1 - 9, Math.PI); }
      put(L.KL_Satay_Grill, b.cx - 6, b.z1 - 7, 0); put(L.KL_Satay_Grill, b.cx + 6, b.z1 - 7, 0); put(L.KL_Cendol_Cart, b.cx, b.z1 - 8, Math.PI);
      for (let k = 0; k < 12; k++) put(L.KL_Plastic_Stool_Set, b.x0 + 10 + r() * (b.w - 20), b.z1 - 14 + r() * 5, r() * TAU);
      parkedCars(b.x0 + 4, b.z0 + 4, 7, 'x', r, 7);
      edgeTrees(b, r, 18, [frangi, coconut]);
      // bunting of warm bulbs
      for (let x = b.x0 + 4; x < b.x1 - 4; x += 2.5) solid.box(x - 0.12, 5.6, b.cz - 21, x + 0.12, 5.9, b.cz - 20.7, C('#FFE29A'), 1);
      if (lib.Cute_Durian_Stall) for (let k = 0; k < 4; k++) put(lib.Cute_Durian_Stall, b.x0 + 14 + k * 11, b.z0 + 5, Math.PI);
      if (lib.Cute_Lantern_String) for (const z of [b.cz - 20, b.cz - 4, b.cz + 8]) for (let x = b.x0 + 6; x < b.x1 - 6; x += 8) put(lib.Cute_Lantern_String, x + 4, z, 0, 1, 2.2);
      if (lib.Cute_Trishaw) for (let k = 0; k < 3; k++) put(lib.Cute_Trishaw, b.x0 + 8 + k * 5, b.z0 + 12, Math.PI / 2, 1.2);
      lampsAround(b, 20);
    },
    C(b, r) { // central towers
      const tw = towers[(b.i * 2 + b.j * 3) % towers.length], tw2 = towers[(b.i * 5 + b.j + 2) % towers.length];
      put(proc.podium, b.cx, b.cz, 0, 1, SL, undefined);
      put(tw, b.cx - 9, b.cz - 8, 0, 1); if (b.w > 60) put(tw2, b.cx + 12, b.cz + 10, Math.PI, 1);
      for (let x = b.x0 + 5; x < b.x1 - 4; x += 10) { put(coconut, x, b.z0 + 2.4, 0); put(coconut, x + 5, b.z1 - 2.4, 0); stats.trees += 2; }
      for (let z = b.z0 + 12; z < b.z1 - 8; z += 10) { put(coconut, b.x0 + 2.4, z, 0); put(coconut, b.x1 - 2.4, z + 5, 0); }
      lampsAround(b, 24);
    },
    T(b, r) { // transit-oriented blocks
      const A = L.TOD_Block_A, B = L.TOD_Block_B, Cc = L.TOD_Block_C; const pick = [[A, Cc], [Cc, B], [B, A], [A, B]][(b.i + b.j) % 4];
      put(pick[0], b.cx, b.z0 + b.d * 0.27, ((b.i + b.j) % 2) * Math.PI, 1); put(pick[1], b.cx + (r() - 0.5) * 6, b.z0 + b.d * 0.73, Math.PI, 1);
      for (const [x, z] of [[b.x0 + 7, b.cz], [b.x1 - 7, b.cz]]) { put(r.pick([angsana, rainTree]), x, z, 0); stats.trees++; }
      for (let x = b.x0 + 6; x < b.x1 - 4; x += 12) put(coconut, x, b.cz + (r() - 0.5) * 4, 0);
      put(L.KL_Pot_Plants, b.cx - 6, b.cz, 0); put(L.KL_Pot_Plants, b.cx + 6, b.cz, 0);
      for (let k = 0; k < 4; k++) put(L.KL_Motorbike_Row, b.x0 + 4 + k * 8, b.cz + 2, Math.PI / 2);
      lampsAround(b, 22); edgeTrees(b, r, 30, [frangi], 14);
    },
    R(b, r) { // flats
      const small = L.KL_Flat_Block_PPR.size.y < 30; const n = small ? (b.w > 60 ? 5 : 4) : (b.w > 60 ? 3 : 2);
      for (let k = 0; k < n; k++) put(L.KL_Flat_Block_PPR, b.x0 + 12 + k * (b.w - 24) / Math.max(1, n - 1), b.cz - 4 + (k % 2) * 8, k % 2 ? Math.PI : 0, small ? 1.6 : 1);
      parkedCars(b.x0 + 6, b.z1 - 9, Math.floor((b.w - 12) / 6), 'x', r, 6);
      for (let k = 0; k < 9; k++) { put(r.pick([angsana, coconut, frangi]), b.x0 + 6 + r() * (b.w - 12), b.z0 + 5 + r() * (b.d - 24), r() * TAU); stats.trees++; }
      put(L.Surau_Landmark, b.x1 - 12, b.z1 - 24, 0, 0.9);
      lampsAround(b, 24);
    },
    E(b, r) { // terrace estate
      if (lib.Cute_Petrol_Station && (b.i + b.j) % 3 === 0) { put(lib.Cute_Petrol_Station, b.x1 - 14, b.z0 + 8, Math.PI, 1.5); put(lib.Cute_Flag_Pole, b.x0 + 6, b.z0 + 5, 0, 1); }
      const rowsN = Math.floor((b.d - 8) / 24);
      for (let k = 0; k < rowsN; k++) {
        const z = b.z0 + 9 + k * 24 + 4;
        if (k === rowsN - 1 && !SPOTS.school && rowsN > 1) { SPOTS.school = { x: b.cx, z }; colliders.push([b.cx - 17, b.cx + 17, z - 4.5, z + 4.5, 7]); continue; } // a school takes the last row of the first terrace estate
        for (let cI = 0; cI < (b.w > 62 ? 2 : 1); cI++) {
          const x = b.w > 62 ? b.cx + (cI ? 19 : -19) : b.cx;
          put(L.KL_Rumah_Teres_Row, x, z, 0, 1); stats.houses += 6;
          put(r.pick(cars), x - 10 + r() * 20, z + 10.5, Math.PI / 2, 1); put(r.pick(cars), x - 10 + r() * 20, z + 10.5, Math.PI / 2, 1);
          for (let q = 0; q < 4; q++) { put(r.pick([frangi, hibiscus]), x - 15 + q * 10 + r() * 3, z + 9.8, 0); }
        }
      }
      for (let k = 0; k < 6; k++) { put(r.pick([angsana, coconut]), b.x0 + 6 + r() * (b.w - 12), b.z0 + 5 + r() * (b.d - 10), r() * TAU); stats.trees++; }
      lampsAround(b, 24);
    },
    K(b, r) { // kampung: stilt houses among palms and banana
      const kinds = [proc.kampungA, proc.kampungB, proc.kampungC, ...(lib.Cute_Kampung_House ? [lib.Cute_Kampung_House, lib.Cute_Kampung_House, lib.Cute_Kampung_House] : [])]; const used = [];
      const n = 7 + Math.floor(r() * 4);
      for (let k = 0, tries = 0; k < n && tries < 80; tries++) {
        const x = b.x0 + 12 + r() * (b.w - 24), z = b.z0 + 12 + r() * (b.d - 24);
        if (used.some((u) => Math.hypot(u[0] - x, u[1] - z) < 17)) continue; used.push([x, z]); k++;
        put(r.pick(kinds), x, z, (Math.floor(r() * 4) * Math.PI) / 2, 1.0 + r() * 0.15, 0.2); stats.houses++;
        put(r.pick([coconut, banana, trav]), x + (r() - 0.5) * 12, z + 6 + r() * 4, r() * TAU); put(r.pick([banana, hibiscus]), x - 7 - r() * 3, z + r() * 5, r() * TAU);
        if (r() < 0.5) put(L.KL_Motorbike_Row, x + 6, z + 8, r() * TAU, 1);
      }
      if (b.i % 2 === 0) put(L.Surau_Landmark, b.cx, b.cz + (r() - 0.5) * 6, 0, 0.9);
      if (lib.Cute_Durian_Stall) put(lib.Cute_Durian_Stall, b.x0 + 6, b.z1 - 5, 0);
      for (let k = 0; k < 16; k++) { put(r.pick([coconut, coconut, bamboo, banana, trav]), b.x0 + 4 + r() * (b.w - 8), b.z0 + 4 + r() * (b.d - 8), r() * TAU, 0.9 + r() * 0.4); stats.trees++; }
      lampsAround(b, 32);
    },
    L(b, r) { // lake
      pond(b.x0 + 10, b.z0 + 10, b.x1 - 10, b.z1 - 10);
      for (let k = 0; k < 9; k++) { const t = k / 9 * TAU; put(r.pick([rainTree, coconut]), b.cx + Math.cos(t) * (b.w / 2 - 6), b.cz + Math.sin(t) * (b.d / 2 - 6), r() * TAU); stats.trees++; }
      put(L.Wakaf_Pavilion, b.cx, b.z1 - 12, 0); pathQuad(b.cx - 1.2, b.z1 - 12, b.cx + 1.2, b.z1 - 3.2);
      put(L.Wakaf_Pavilion, b.x0 + 6, b.cz, Math.PI / 2); put(L.Monitor_Lizard, b.x1 - 11, b.cz, 0, 1, 0.26);
      lampsAround(b, 26);
    },
  };
  const stop = lib.Cute_Bus_Stop;
  for (const b of blocks()) { const r0 = rng(7000 + b.j * 8 + b.i); fill[b.type]?.(b, r0); if (stop && 'TREKCPH'.includes(b.type)) { put(stop, b.x0 + 16 + r0() * 10, b.z1 - 1.9, 0); put(stop, b.x1 - 16 - r0() * 10, b.z0 + 1.9, Math.PI); } }
  if (proc.klTower) { put(proc.klTower, 80, -455, 0, 1, 0); put(proc.klTower, -520, 120, 0, 0.7, 0); }
  // LRT halt platforms on the viaduct, scaled to sit between the two tracks
  if (lib.Cute_LRT_Platform) for (const z of [-225, 225]) putRaw(lib.Cute_LRT_Platform, 0, 8.64, z, 0, 0.44);
  // ambient crowd at the stations and island stops
  { const peds = ['Ped_Child', 'Ped_Grandmother', 'Ped_Parent_Stroller', 'Ped_Student', 'Ped_Worker'].map((k) => L[k]).filter(Boolean); const rc = rng(5151);
    if (peds.length) {
      for (const sz of STATIONS) for (const sx of [-1, 1]) for (let k = 0; k < 9; k++) put(rc.pick(peds), sx * (32.4 + rc() * 2.6), sz - 34 + rc() * 22, rc() * TAU);
      for (const z of ISLAND_STOPS) for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) put(rc.pick(peds), sx * (21.2 + rc() * 1.6), z - 6 + k * 3.5 + rc(), sx > 0 ? Math.PI / 2 : -Math.PI / 2, 1, 0.45);
    } }
  // Jalur Gemilang flag poles along the promenade
  if (lib.Cute_Flag_Pole) for (const z of [-300, -200, -60, 60, 200, 300]) for (const sx of [-1, 1]) put(lib.Cute_Flag_Pole, sx * 35.2, z, 0, 1);
  // footbridges (jejantas) from the promenade to the green median, over each carriageway
  if (lib.Cute_Footbridge) for (const z of [-118, 118]) for (const sx of [-1, 1]) putRaw(lib.Cute_Footbridge, sx * 24.5, 0.2, z, 0);

  // ---------- the boulevard -----------------------------------------------------------------
  const r = rng(99);
  const spans = [];
  for (const [za, zb] of boulevardIntervals()) {
    const mod = ISLAND_STOPS.find((c) => c > za && c < zb);
    if (mod !== undefined) { if (mod - 21 > za) spans.push([za, mod - 21]); if (mod + 21 < zb) spans.push([mod + 21, zb]); } else spans.push([za, zb]);
  }
  // island-stop modules: east carriageway as modelled, west carriageway turned 180 degrees
  for (const c of ISLAND_STOPS) { putRaw(L.KL_Island_Bus_Stop, 22, 0, c, 0); putRaw(L.KL_Island_Bus_Stop, -22, 0, c, Math.PI); }
  if (lib.Cute_Bench_And_Bin) for (const [za, zb] of spans) for (const sx of [-1, 1]) for (let z = za + 20; z < zb - 10; z += 40) put(lib.Cute_Bench_And_Bin, sx * 33.2, z, sx > 0 ? -Math.PI / 2 : Math.PI / 2);
  // generic dressing: separators, hedges, promenade trees, median palms
  for (const [za, zb] of spans) for (const s of [-1, 1]) {
    for (let z = za + 6; z < zb - 4; z += 15) { put(r.pick([angsana, angsana, frangi]), s * 34.6, z + (r() - 0.5) * 2, r() * TAU, 0.9, 0.2); stats.trees++; }
    for (let z = za + 3; z < zb - 3; z += 6) { solid.box(Math.min(s * 19.6, s * 22.4), 0.3, z, Math.max(s * 19.6, s * 22.4), 1.0, z + 4.4, C('#2F7D4B'), 0, 1 / 3); }
    for (let z = za + 10; z < zb - 6; z += 30) { lampAt(s * 35.9, z, s > 0 ? -Math.PI / 2 : Math.PI / 2); }
  }
  // median: rain trees, palms, benches, footpath, hedgerows (full length between cross streets)
  for (const [za, zb] of boulevardIntervals()) {
    const inEnt = (x, z) => STATIONS.some((sz) => Math.abs(x) > 5.8 && Math.abs(x) < 11.6 && z > sz + ENT.z - 5.6 && z < sz + ENT.z + 5.6); // keep the station forecourts clear
    for (let z = za + 8; z < zb - 6; z += 17) { for (const x of [-7, 7]) { if (inEnt(x, z)) continue; put(r.pick([rainTree, coconut, coconut, trav]), x + (r() - 0.5) * 2, z + (r() - 0.5) * 4, r() * TAU, 1, 0.235); stats.trees++; } }
    for (let z = za + 5; z < zb - 4; z += 9) { if (!inEnt(-9.3, z)) put(coconut, -9.3, z, r() * TAU, 0.9, 0.235); if (!inEnt(9.3, z + 4)) put(coconut, 9.3, z + 4, r() * TAU, 0.9, 0.235); }
    for (const s of [-1, 1]) solid.box(s * 3.2 - 0.3, 0.235, za, s * 3.2 + 0.3, 0.26, zb, C('#E6D9BC'), 0, 1 / 5);
    for (let z = za + 14; z < zb - 10; z += 28) for (const s of [-1, 1]) bench(s * 4.6, z, 0);
  }
  // viaduct: deck + piers (stations bring their own deck)
  const deckZ = (z0, z1) => {
    solid.box(-4.9, 7.0, z0, 4.9, 8.5, z1, C('#BDB6AA'), 0, 1 / 6);
    solid.box(-4.9, 8.5, z0, -4.4, 9.35, z1, C('#A8A298')); solid.box(4.4, 8.5, z0, 4.9, 9.35, z1, C('#A8A298'));
    solid.box(-4.2, 8.5, z0, 4.2, 8.64, z1, C('#6C6A66'), 0, 1 / 3); // ballast
    for (const x of [-3.76, -2.3, 2.3, 3.76]) solid.box(x - 0.05, 8.64, z0, x + 0.05, 8.78, z1, C('#9AA3AB'));
    solid.box(-0.4, 7.4, z0, 0.4, 7.7, z1, C('#FFD58A'), 1.0);
    // undercarriage lights (warm line)
  };
  const stationRanges = STATIONS.map((s) => [s - 48, s + 47.6]);
  let z = WORLD.minZ; const zE = WORLD.maxZ;
  const segs = []; let cur = z;
  for (const [a, b2] of stationRanges) { if (a > cur) segs.push([cur, a]); cur = b2; }
  segs.push([cur, zE]);
  for (const [a, b2] of segs) {
    deckZ(a, b2);
    for (let pz = Math.ceil(a / 24) * 24 + 12; pz < b2 - 2; pz += 24) {
      solid.box(-1.0, 0.2, pz - 1.3, 1.0, 6.2, pz + 1.3, C('#BFB9AE'), 0, 1 / 6);
      solid.frustum(0, 6.2, pz, 1.0, 1.3, 3.6, 1.8, 0.9, C('#BFB9AE'));
      solid.box(-3.8, 6.95, pz - 1.8, 3.8, 7.1, pz + 1.8, C('#BFB9AE'));
      solid.box(-1.0, 0.2, pz - 1.3, 1.0, 0.7, pz + 1.3, C('#2F7D4B'));
    }
  }
  for (const sz of STATIONS) putRaw(L.KL_Viaduct_Station, 0, 0.23, sz, 0);
  // station forecourt: lawn border + bike & ride benches
  // ---------- outer belt: plantation, kampung fringe and hills ------------------------------------
  const ro = rng(4242);
  const inGrid = (x, z) => x > WORLD.minX - 14 && x < WORLD.maxX + 14 && z > WORLD.minZ - 14 && z < WORLD.maxZ + 14 || (z > -436 && z < -382 && Math.abs(x) < 760);
  for (let k = 0; k < 520; k++) {
    const ang = ro() * TAU, rad = 380 + ro() * 520; let x = Math.cos(ang) * rad * 1.02, zz = Math.sin(ang) * rad * 1.05;
    if (inGrid(x, zz)) continue;
    S.add(ro.pick([coconut, coconut, trav, rainTree, bamboo, banana]), x, -0.35, zz, ro() * TAU, 1.0 + ro() * 0.9, { recentre: true });
  }
  for (let k = 0; k < 30; k++) { // a few villages in the fringe
    const ang = ro() * TAU, rad = 420 + ro() * 160; const x = Math.cos(ang) * rad, zz = Math.sin(ang) * rad * 1.02; if (inGrid(x, zz)) continue;
    S.add(ro.pick([proc.kampungA, proc.kampungB, proc.kampungC]), x, -0.35, zz, ro() * TAU, 1.1, { recentre: true });
  }
  // distant towers on the horizon
  for (let k = 0; k < 14; k++) { const ang = (k / 14) * TAU + ro() * 0.2; const rad = 650 + ro() * 120; S.add(towers[k % towers.length], Math.cos(ang) * rad, -0.35, Math.sin(ang) * rad * 1.02, ro() * TAU, 1.3, { recentre: true }); }

  return { solid, water, glow, stats, colliders, lots, spans };
}

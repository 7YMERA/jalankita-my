import * as THREE from 'three';

/**
 * Street Studio placeable elements: island bus stops, motorbike tunnel under a cross street,
 * raised zebra crossings, footbridge with lifts, Bike & Ride hub.
 * Pure geometry helpers. play3d.js owns the scene; this module only adds boxes through
 * `add(w,h,d,x,y,z,mat)` / `addGeo(geo,mat)` and a few instanced extras into `group`.
 */

export const TUN = { roof: 4, end: 17, depth: 2.3 };
export const STOP = { half: 7, swing: 2.1, island: 2.2, zs: { 1: [36], 2: [-36, 36] } };

/** What actually applies, given the street (elements need their lane to exist). */
export function normalizeElements(cfg, L) {
  const stops = L.bus ? Math.max(0, Math.min(2, Math.round(cfg.stops || 0))) : 0;
  return {
    stops,
    tunnel: Boolean(cfg.tunnel) && L.moto,
    zebra: Math.max(0, Math.min(3, Math.round(cfg.zebra || 0))),
    bridge: Boolean(cfg.bridge),
    bikepark: Boolean(cfg.bikepark) && L.bike,
    lrt: Boolean(cfg.lrt)
  };
}

export function stopCentres(stops, sd) {
  if (stops <= 0) return [];
  if (stops === 1) return [sd < 0 ? -STOP.zs[1][0] : STOP.zs[1][0]];
  return STOP.zs[2].slice();
}

const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Lateral swing (m) for moto/bike lanes and actors around island stops. */
export function stopSwing(z, stops, sd) {
  if (!stops) return 0;
  let v = 0;
  for (const zc of stopCentres(stops, sd)) {
    const d = Math.abs(z - zc);
    v = Math.max(v, 1 - sstep(STOP.half - 4, STOP.half + 5, d));
  }
  return v * STOP.swing;
}

/** Vertical profile of the motorbike lane through the tunnel (0 at street level). */
export function tunnelY(z) {
  const d = Math.abs(z);
  if (d <= TUN.roof) return -TUN.depth;
  if (d >= TUN.end) return 0;
  return -TUN.depth * (1 - (d - TUN.roof) / (TUN.end - TUN.roof));
}

export function zebraZs(n) {
  return [0, -24, 24].slice(0, n);
}

export const LRT = { z: -40, y: 6.6, speed: 15 };

export function makeElementMaterials() {
  return {
    tunnelDark: new THREE.MeshStandardMaterial({ color: 0x151b23, roughness: 0.95 }),
    tunnelFloor: new THREE.MeshStandardMaterial({ color: 0xb9680e, roughness: 0.8 }),
    concrete: new THREE.MeshStandardMaterial({ color: 0xbdb7ab, roughness: 0.9 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x9fd3e3, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.45 }),
    island: new THREE.MeshStandardMaterial({ color: 0xe6dccb, roughness: 0.88 }),
    tactile: new THREE.MeshStandardMaterial({ color: 0xffb259, roughness: 0.8 }),
    zebra: new THREE.MeshStandardMaterial({ color: 0xf6f3ec, roughness: 0.8 }),
    signalRed: new THREE.MeshBasicMaterial({ color: 0xd92332 }),
    signalGreen: new THREE.MeshBasicMaterial({ color: 0x25c07f }),
    crossAsphalt: new THREE.MeshStandardMaterial({ color: 0x3a424d, roughness: 0.88 })
  };
}

/**
 * ctx: { L, E, add, addGeo, mats (street mats), em (element mats), group, dispose[], ROW_HALF }
 */
export function buildElements(ctx) {
  const { L, E, add, addGeo, mats, em } = ctx;
  const edge = L.roadEdge;

  // ── Island bus stops ────────────────────────────────────────────────
  if (E.stops) {
    for (const sd of [-1, 1]) {
      for (const zc of stopCentres(E.stops, sd)) {
        const ix = sd * (L.busOut + STOP.island * 0.5 + 0.1);
        const len = STOP.half * 2;
        // raised floating island
        add(STOP.island, 0.3, len, ix, 0.15, zc, em.island, true);
        add(STOP.island, 0.04, len, ix, 0.32, zc, em.tactile, false);
        add(STOP.island - 0.6, 0.05, len - 0.4, ix, 0.34, zc, em.island, false);
        // shelter
        add(1.7, 0.16, 11, ix, 3.2, zc, mats.shelterRoof, true);
        add(0.12, 3.0, 0.12, ix - 0.7, 1.7, zc - 5, mats.metalDark, false);
        add(0.12, 3.0, 0.12, ix + 0.7, 1.7, zc - 5, mats.metalDark, false);
        add(0.12, 3.0, 0.12, ix - 0.7, 1.7, zc + 5, mats.metalDark, false);
        add(0.12, 3.0, 0.12, ix + 0.7, 1.7, zc + 5, mats.metalDark, false);
        add(0.1, 2.0, 9.6, ix + sd * 0.74, 2.1, zc, em.glass, false);
        add(0.7, 0.5, 2.0, ix, 2.85, zc, mats.amberGlow, false); // live arrivals board
        add(0.5, 0.45, 5.0, ix, 0.58, zc, mats.timber, false); // bench
        // swung motorbike + bike lanes round the island (drawn over the footpath edge)
        const sw = STOP.swing;
        if (L.moto) {
          add(L.motoOut - L.motoIn - 0.2, 0.03, len + 8, sd * (L.motoC + sw), 0.235, zc, mats.motoLane, false);
        }
        if (L.bike) {
          add(L.bikeOut - L.bikeIn - 0.2, 0.03, len + 8, sd * (L.bikeC + sw), 0.245, zc, mats.bikeLane, false);
        }
        // raised zebra from the island across the swung lanes to the footpath
        const zx0 = ix + sd * STOP.island * 0.5;
        const zx1 = sd * (L.walkIn + 0.4);
        const zlen = Math.abs(zx1 - zx0) + 0.3;
        add(zlen, 0.05, 2.6, (zx0 + zx1) * 0.5, 0.26, zc + len * 0.5 - 1.6, em.crossAsphalt, false);
        for (let k = 0; k < 4; k++) add(zlen - 0.2, 0.03, 0.34, (zx0 + zx1) * 0.5, 0.3, zc + len * 0.5 - 2.5 + k * 0.62, em.zebra, false);
      }
    }
  }

  // ── Raised zebra crossings ──────────────────────────────────────────
  for (const z of zebraZs(E.zebra)) {
    const w = edge * 2;
    if (!ctx.useKitZebra) add(w, 0.12, 4.0, 0, 0.12, z, mats.sandstone, false);
    for (const sd of [-1, 1]) {
      if (!ctx.useKitZebra) for (let x = L.carIn + 0.5; x < L.carOut - 0.3; x += 1.0) {
        add(0.5, 0.02, 3.2, sd * x, 0.19, z, em.zebra, false);
      }
      // signal head at each footpath edge
      const px = sd * (L.walkIn + 0.35);
      add(0.1, 3.2, 0.1, px, 1.7, z - 2.4, mats.metalDark, false);
      add(0.34, 0.8, 0.28, px, 3.2, z - 2.4, mats.metalDark, false);
      add(0.18, 0.18, 0.06, px, 3.4, z - 2.55, em.signalRed, false);
      add(0.18, 0.18, 0.06, px, 3.05, z - 2.55, em.signalGreen, false);
    }
    add(0.5, 0.22, 3.4, 0, 0.3, z, mats.kerb, false); // median refuge
    add(0.34, 0.5, 2.2, 0, 0.58, z, mats.foliageB, false);
  }

  // ── Motorbike tunnel ─────────────────────────────────────────────────
  if (E.tunnel) {
    const roof = TUN.roof;
    const end = TUN.end;
    const D = TUN.depth;
    const win = L.motoOut - L.motoIn;
    for (const sd of [-1, 1]) {
      const cx = sd * L.motoC;
      // interior + roof deck (the cross street carries on over the top)
      add(win, D, roof * 2, cx, -D / 2, 0, em.tunnelDark, false);
      add(win, 0.14, roof * 2, cx, -0.02, 0, mats.asphalt, false);
      add(win - 0.2, 0.03, roof * 2, cx, 0.065, 0, mats.motoLane, false);
      // ramps
      const run = end - roof;
      const ang = Math.atan2(D, run);
      const len = Math.sqrt(run * run + D * D);
      for (const zs of [-1, 1]) {
        const g = new THREE.BoxGeometry(win - 0.2, 0.14, len);
        g.rotateX(zs > 0 ? -ang : ang);
        g.translate(cx, -D / 2 + 0.0, zs * (roof + run / 2));
        addGeo(g, em.tunnelFloor, false);
        // retaining walls
        for (const e of [-1, 1]) {
          const w = new THREE.BoxGeometry(0.22, D + 0.14, len);
          // sloped wall approximated by a thin box that follows the ramp; its top rises to meet street level
          w.rotateX(zs > 0 ? -ang : ang);
          w.translate(cx + e * (win / 2), -D / 2 + 0.0, zs * (roof + run / 2));
          addGeo(w, em.concrete, true);
        }
      }
      // portal: cobalt band + LED strip + dark mouth
      for (const zs of [-1, 1]) {
        add(win + 0.6, 0.4, 0.5, cx, 0.35, zs * (roof + 0.15), mats.busLane, false);
        add(win - 0.4, 0.06, 0.1, cx, -0.6, zs * (roof + 0.05), mats.amberGlow, false);
        // planters on the roof edge
        add(win + 0.2, 0.5, 0.7, cx, 0.4, zs * (roof + 1.0), mats.foliageB, false);
      }
    }
    // the cross street over the tunnel roof
    const csLen = 46;
    for (const sd of [-1, 1]) {
      add(csLen, 0.14, roof * 2, sd * (edge + csLen / 2), -0.02, 0, em.crossAsphalt, false);
      add(csLen, 0.02, 0.14, sd * (edge + csLen / 2), 0.07, 0, em.zebra, false);
      add(csLen, 0.2, 0.6, sd * (edge + csLen / 2), 0.1, -roof - 0.35, mats.sandstone, false);
      add(csLen, 0.2, 0.6, sd * (edge + csLen / 2), 0.1, roof + 0.35, mats.sandstone, false);
    }
  }

  // ── Footbridge with lifts (jejantas) ─────────────────────────────────
  if (E.bridge && !ctx.useKitBridge) {
    const zb = -22;
    const hw = L.usedHalf + 0.9;
    add(hw * 2 + 3.6, 0.3, 2.6, 0, 5.5, zb, em.concrete, true);
    add(hw * 2 + 3.6, 0.9, 0.1, 0, 6.1, zb - 1.3, em.glass, false);
    add(hw * 2 + 3.6, 0.9, 0.1, 0, 6.1, zb + 1.3, em.glass, false);
    add(hw * 2 + 3.8, 0.16, 3.0, 0, 7.35, zb, mats.shelterRoof, true);
    for (const sd of [-1, 1]) {
      const tx = sd * (hw + 1.1);
      add(2.0, 7.4, 2.0, tx, 3.7, zb, em.glass, false);
      add(0.18, 7.4, 0.18, tx - 1.0, 3.7, zb - 1.0, mats.metalDark, false);
      add(0.18, 7.4, 0.18, tx + 1.0, 3.7, zb - 1.0, mats.metalDark, false);
      add(0.18, 7.4, 0.18, tx - 1.0, 3.7, zb + 1.0, mats.metalDark, false);
      add(0.18, 7.4, 0.18, tx + 1.0, 3.7, zb + 1.0, mats.metalDark, false);
      add(2.2, 0.2, 2.2, tx, 7.4, zb, mats.shelterRoof, true);
      add(0.5, 0.6, 0.06, tx, 6.5, zb - 1.05, mats.amberGlow, false);
      // stair run
      const run = 10;
      const ang = Math.atan2(5.5, run);
      const g = new THREE.BoxGeometry(1.8, 0.2, Math.sqrt(run * run + 5.5 * 5.5));
      g.rotateX(-ang);
      g.translate(tx, 2.7, zb - 3.0 - run / 2 + 1.0);
      add(1.8, 0.1, 0.4, tx, 5.6, zb - 3.0 - run + 1.0, em.concrete, false);
      addGeo(g, em.concrete, true);
    }
  }

  // ── Elevated LRT viaduct across the street, with station piers ─────────
  if (E.lrt) {
    const zl = LRT.z;
    add(220, 0.9, 6.4, 0, LRT.y - 0.45, zl, em.concrete, true);
    add(220, 0.5, 0.35, 0, LRT.y + 0.1, zl - 3.1, mats.busLane, false);
    add(220, 0.5, 0.35, 0, LRT.y + 0.1, zl + 3.1, mats.busLane, false);
    for (const x of [-L.usedHalf - 4, L.usedHalf + 4, -L.usedHalf - 34, L.usedHalf + 34, -L.usedHalf - 64, L.usedHalf + 64]) {
      add(2.0, LRT.y - 0.9, 2.4, x, (LRT.y - 0.9) / 2, zl, em.concrete, true);
      add(4.4, 0.7, 3.2, x, LRT.y - 1.0, zl, em.concrete, false);
    }
  }

  // ── Bike & Ride hub ─────────────────────────────────────────────────
  if (E.bikepark) {
    const sd = 1;
    const bx = sd * (L.walkOut - 1.0);
    const bz = 10;
    add(1.9, 0.14, 10, bx, 2.5, bz, mats.shelterRoof, true);
    add(0.1, 2.5, 0.1, bx - 0.8, 1.25, bz - 4.8, mats.metalDark, false);
    add(0.1, 2.5, 0.1, bx - 0.8, 1.25, bz + 4.8, mats.metalDark, false);
    add(0.1, 2.5, 0.1, bx + 0.8, 1.25, bz - 4.8, mats.metalDark, false);
    add(0.1, 2.5, 0.1, bx + 0.8, 1.25, bz + 4.8, mats.metalDark, false);
    add(1.6, 0.04, 9.6, bx, 0.12, bz, mats.bikeLane, false);
    add(0.6, 0.5, 0.06, bx, 2.1, bz - 5.0, mats.busLane, false);
    for (let i = 0; i < 9; i++) {
      const z = bz - 4 + i * 1.0;
      add(0.05, 0.6, 0.6, bx - 0.35, 0.45, z, mats.metalDark, false);
      add(0.05, 0.6, 0.6, bx + 0.35, 0.45, z, mats.metalDark, false);
      add(0.8, 0.06, 0.06, bx, 0.7, z, mats.bikeLane, false);
    }
  }
}

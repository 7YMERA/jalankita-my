import * as THREE from 'three';
import { highwayZ, highwayAngle, mergeColoredParts, makeRibbonGeo, DISTRICT_VIEWS } from './klangValley.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

export const DEFAULT_LAYERS = {
  busLane: true,
  motoLane: true,
  stops: true,
  stationCity: true,
  sharedParks: true,
  safeCrossing: true,
  greenHighway: true,
  bridges: true,
  dreamTransit: true,
};

const PIN_COLORS = {
  crossing: 0xd92332,
  shelter: 0x0047ab,
  shade: 0x0e7c59,
  bike: 0xe08618,
};

/**
 * Jalan Kita v2 — All 9 Live Proposals, Decade Build (2026->2036) Cranes & Cones,
 * Low-Glare Commute Race Markers, Subtle Persona Path & Anonymous Civic Pins.
 *
 * Strictly zero end-to-end neon light strips, zero purple/magenta/pink, crisp toy-diorama craft.
 */
export function createProposals(world, { isPhone = false } = {}) {
  const group = new THREE.Group();
  group.name = 'klangValleyProposals';
  world.add(group);

  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const cyl = (rt, rb, h, seg = 8) => new THREE.CylinderGeometry(rt, rb, h, seg);
  const cone = (r, h, seg = 7) => new THREE.ConeGeometry(r, h, seg);

  const vcolMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.76, metalness: 0.05 });
  const busPaintMat = new THREE.MeshStandardMaterial({ color: 0x0047ab, roughness: 0.74, metalness: 0.05 });
  const motoPaintMat = new THREE.MeshStandardMaterial({ color: 0xc97816, roughness: 0.78, metalness: 0.04 });
  const bikePaintMat = new THREE.MeshStandardMaterial({ color: 0x0e7c59, roughness: 0.76, metalness: 0.04 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x9ac7db, roughness: 0.22, metalness: 0.42 });

  const hwyPts = [];
  for (let x = -114; x <= 114; x += 6) hwyPts.push([x, 0.27, highwayZ(x)]);

  /* ── 1. Bus Lane (#0047AB flat road paint, NO neon glow!) & Bike Track (#0E7C59) ── */
  const busLaneGroup = new THREE.Group();
  {
    const northPts = hwyPts.map(([x, y, z]) => [x, y, z - 7.6]);
    const southPts = hwyPts.map(([x, y, z]) => [x, y, z + 7.6]);
    busLaneGroup.add(
      new THREE.Mesh(makeRibbonGeo(northPts, 1.55, 0), busPaintMat),
      new THREE.Mesh(makeRibbonGeo(southPts, 1.55, 0), busPaintMat)
    );
    const bikeN = hwyPts.map(([x, y, z]) => [x, y - 0.02, z - 13.0]);
    const bikeS = hwyPts.map(([x, y, z]) => [x, y - 0.02, z + 13.0]);
    busLaneGroup.add(
      new THREE.Mesh(makeRibbonGeo(bikeN, 0.95, 0), bikePaintMat),
      new THREE.Mesh(makeRibbonGeo(bikeS, 0.95, 0), bikePaintMat)
    );
  }
  group.add(busLaneGroup);

  /* ── 2. Motorbike Lane (#C97816 warm amber paint + low bollards) ── */
  const motoLaneGroup = new THREE.Group();
  {
    const motoN = hwyPts.map(([x, y, z]) => [x, y - 0.01, z - 10.6]);
    const motoS = hwyPts.map(([x, y, z]) => [x, y - 0.01, z + 10.6]);
    motoLaneGroup.add(
      new THREE.Mesh(makeRibbonGeo(motoN, 1.25, 0), motoPaintMat),
      new THREE.Mesh(makeRibbonGeo(motoS, 1.25, 0), motoPaintMat)
    );
  }
  group.add(motoLaneGroup);

  /* ── 3. Floating Island Bus Stops with Teal Rain Canopies ── */
  const stopsGroup = new THREE.Group();
  {
    const parts = [];
    [-76, -34, -4, 34, 68].forEach((sx) => {
      const zc = highwayZ(sx);
      const ang = highwayAngle(sx);
      [-1, 1].forEach((side) => {
        const z = zc + side * 9.2;
        parts.push([box(10.5, 0.36, 1.9), sx, 0.34, z, 0xe2d7c4, ang]);     // sandstone island platform
        parts.push([box(9.8, 0.28, 2.5), sx, 3.25, z, 0x0f6e6a, ang]);      // teal rain canopy
        parts.push([box(9.9, 0.14, 2.6), sx, 3.44, z, 0xc9a24a, ang]);      // brass roof trim
        parts.push([box(0.24, 2.9, 0.24), sx - 3.6, 1.8, z, 0x2a3542, ang]);
        parts.push([box(0.24, 2.9, 0.24), sx + 3.6, 1.8, z, 0x2a3542, ang]);
        parts.push([box(2.2, 0.52, 0.55), sx, 0.72, z, 0x996538, ang]);     // timber bench
      });
    });
    const m = new THREE.Mesh(mergeColoredParts(parts), vcolMat);
    m.castShadow = !isPhone;
    stopsGroup.add(m);
  }
  group.add(stopsGroup);

  /* ── 4. Goal 2: Station City Hub (KL Sentral +64, +16) — 2026 Bare Gravel vs 2036 Sunlit TOD ── */
  const station26 = new THREE.Group();
  {
    const parts = [
      [box(34, 0.24, 30), 64, 0.18, 22, 0x9e9a90],            // 2026 dusty bare gravel & surface parking
      [box(12, 4.2, 8), 64, 2.2, 16, 0x8d8980],               // cramped grey 2026 station box
      [box(34, 0.9, 0.3), 64, 0.65, 36.8, 0x5c646d],          // chain-link perimeter fence
      [box(34, 0.9, 0.3), 64, 0.65, 7.2, 0x5c646d],
    ];
    station26.add(new THREE.Mesh(mergeColoredParts(parts), vcolMat));
  }
  const station36 = new THREE.Group();
  {
    const parts = [];
    const gParts = [];
    const cx = 64, cz = 22;
    // Warm sunlit sandstone station plaza
    parts.push([box(36, 0.36, 32), cx, 0.24, cz, 0xe6dac5]);
    // Grand glass-and-teal Station City concourse linking to LRT viaduct
    parts.push([box(18, 6.2, 11), cx, 3.4, cz - 4, 0xf6f0e4]);
    parts.push([box(19.6, 0.75, 12.6), cx, 6.8, cz - 4, 0x0f6e6a]);
    parts.push([box(19.8, 0.35, 12.8), cx, 7.3, cz - 4, 0xc9a24a]);
    gParts.push([box(18.2, 4.4, 11.2), cx, 3.6, cz - 4, 0x97c5da]);
    // 4 Charming stepped Malaysian mixed-use TOD blocks (warm sandstone, terracotta roofs, emerald sky terraces)
    [
      [cx - 12, cz + 9, 8.5, 15, 8.5, 0xf2e6d3, 0xb85838],
      [cx + 12, cz + 9, 9.0, 18, 8.5, 0xe7d9c2, 0x0f6e6a],
      [cx - 13, cz - 10, 8.0, 12, 7.5, 0xdfeae2, 0xc76442],
      [cx + 13, cz - 10, 8.5, 14, 7.5, 0xf4ead8, 0x0047ab],
    ].forEach(([tx, tz, bw, bh, bd, wallHex, trimHex]) => {
      parts.push([box(bw, bh, bd), tx, bh * 0.5 + 0.3, tz, wallHex]);
      parts.push([box(bw + 0.5, 0.85, bd + 0.5), tx, bh + 0.7, tz, trimHex]);
      parts.push([box(bw + 0.4, 0.6, bd + 0.4), tx, 3.6, tz, 0x2d8659]); // green podium planter deck
      gParts.push([box(bw + 0.16, bh * 0.65, bd + 0.16), tx, bh * 0.58, tz, 0x96c4d8]);
    });
    const sm = new THREE.Mesh(mergeColoredParts(parts), vcolMat);
    sm.castShadow = !isPhone;
    sm.receiveShadow = true;
    station36.add(sm, new THREE.Mesh(mergeColoredParts(gParts), glassMat));
  }
  group.add(station26, station36);

  /* ── 5. Goal 3: Section 13 Car Park Near Home (-72, +42) -> Shared Park, Futsal, Wakaf & Pasar Malam ── */
  const shared26 = new THREE.Group();
  {
    const parts = [
      [box(34, 0.24, 28), -72, 0.18, 42, 0x4b5159],           // vast 2026 hot asphalt car park
    ];
    // Rows of parked 2026 cars + white bay stripes
    const pCols = [0xd92332, 0xe8e4dc, 0x3b526b, 0x5c6670, 0xc9a25e];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 6; c++) {
        const px = -83 + c * 4.4;
        const pz = 33 + r * 8.5;
        parts.push([box(2.0, 1.0, 3.6), px, 0.72, pz, pCols[(r * 6 + c) % pCols.length]]);
      }
    }
    shared26.add(new THREE.Mesh(mergeColoredParts(parts), vcolMat));
  }
  const shared36 = new THREE.Group();
  {
    const parts = [];
    const cx = -72, cz = 42;
    // Lush park lawn + warm sandstone winding plaza
    parts.push([box(35, 0.28, 29), cx, 0.20, cz, 0x62a15a]);
    parts.push([box(18, 0.34, 12), cx - 6, 0.24, cz - 4, 0x2e8b57]);       // community futsal turf
    parts.push([box(16.6, 0.38, 0.25), cx - 6, 0.28, cz - 4, 0xf8f6f0]);   // futsal centre line
    parts.push([box(0.25, 1.5, 3.0), cx - 14.5, 1.0, cz - 4, 0xf8f6f0]);   // goals
    parts.push([box(0.25, 1.5, 3.0), cx + 2.5, 1.0, cz - 4, 0xf8f6f0]);
    // Cute Timber Wakaf Pavilion with two-tier Malay bumbung bertingkat roof
    parts.push([box(6.2, 0.55, 5.2), cx + 10, 0.45, cz - 5, 0x9e6a3c]);
    parts.push([box(0.32, 2.8, 0.32), cx + 7.4, 1.8, cz - 7.1, 0x7b4f2b]);
    parts.push([box(0.32, 2.8, 0.32), cx + 12.6, 1.8, cz - 7.1, 0x7b4f2b]);
    parts.push([box(0.32, 2.8, 0.32), cx + 7.4, 1.8, cz - 2.9, 0x7b4f2b]);
    parts.push([box(0.32, 2.8, 0.32), cx + 12.6, 1.8, cz - 2.9, 0x7b4f2b]);
    parts.push([cone(4.6, 1.7, 4), cx + 10, 3.85, cz - 5, 0xb85838, Math.PI * 0.25]);
    parts.push([cone(2.5, 1.2, 4), cx + 10, 4.95, cz - 5, 0xc76442, Math.PI * 0.25]);
    // Cheerful Malaysian Pasar Malam canopy tents along south promenade (STRICT Section 5 palette — zero pink!)
    const tentCols = [0x0e7c59, 0xffb259, 0xd92332, 0x0047ab, 0x0f6e6a];
    for (let t = 0; t < 5; t++) {
      const tx = cx - 12 + t * 6.0;
      const tz = cz + 8.5;
      parts.push([box(3.8, 0.85, 1.4), tx, 0.72, tz, 0xd6cbb8]);           // stall counter
      parts.push([cone(2.8, 1.1, 4), tx, 3.05, tz, tentCols[t % tentCols.length], Math.PI * 0.25]);
      parts.push([box(0.16, 2.4, 0.16), tx - 1.5, 1.4, tz - 1.3, 0x454f5b]);
      parts.push([box(0.16, 2.4, 0.16), tx + 1.5, 1.4, tz + 1.3, 0x454f5b]);
    }
    const pm = new THREE.Mesh(mergeColoredParts(parts), vcolMat);
    pm.castShadow = !isPhone;
    pm.receiveShadow = true;
    shared36.add(pm);
  }
  group.add(shared26, shared36);

  /* ── 6. Safe 30 km/h Raised Zebra Crossings (Subang/PJ school street + Section 13 feeder) ── */
  const crossingGroup = new THREE.Group();
  {
    const parts = [];
    // Raised sandstone tabletop zebra right in front of the Malaysian school padang (-16, +48)
    parts.push([box(9.2, 0.34, 6.2), -16, 0.24, 48, 0xe5dac6]);
    for (let z = 45.6; z <= 50.4; z += 1.2) {
      parts.push([box(7.8, 0.08, 0.55), -16, 0.44, z, 0xfaf8f2]);
    }
    // Red-and-white calming gateway bollards + emerald chicane planters
    parts.push([box(1.4, 0.85, 2.2), -21.2, 0.55, 48, 0x0e7c59]);
    parts.push([box(1.4, 0.85, 2.2), -10.8, 0.55, 48, 0x0e7c59]);
    // Second raised crossing on Section 13 feeder (-68, +14)
    parts.push([box(6.0, 0.34, 8.2), -68, 0.24, 14, 0xe5dac6]);
    for (let x = -70.4; x <= -65.6; x += 1.2) {
      parts.push([box(0.55, 0.08, 6.8), x, 0.44, 14, 0xfaf8f2]);
    }
    crossingGroup.add(new THREE.Mesh(mergeColoredParts(parts), vcolMat));
  }
  group.add(crossingGroup);

  /* ── 7. Greened Federal Highway (1.2m Green Noise Walls + Vine-Draped Planters — highway stays 100% intact!) ── */
  const greenHwyGroup = new THREE.Group();
  {
    const parts = [];
    for (let x = -102; x <= 102; x += 10) {
      const z = highwayZ(x);
      const ang = highwayAngle(x);
      [-1, 1].forEach((side) => {
        const nz = z + side * 11.7;
        parts.push([box(8.8, 0.85, 0.72), x, 0.55, nz, 0xcfc7b8, ang]); // planter coping
        parts.push([box(8.4, 0.95, 0.95), x, 1.25, nz, (Math.abs(x) % 20 === 0) ? 0x1e784b : 0x2e8f59, ang]); // lush shrub barrier
      });
    }
    // Terraced emerald riverbank wetland decks along the Klang River bend!
    for (let z = -72; z <= 72; z += 16) {
      const rx = 24 - z * 0.14 + Math.sin(z * 0.032 + 0.5) * 11;
      parts.push([box(4.2, 0.5, 13.5), rx - 7.8, 0.32, z, 0x4ea358]);
      parts.push([box(4.2, 0.5, 13.5), rx + 7.8, 0.32, z, 0x5cb062]);
    }
    greenHwyGroup.add(new THREE.Mesh(mergeColoredParts(parts), vcolMat));
  }
  group.add(greenHwyGroup);

  /* ── 8. Refurbished Jejantas Footbridges over Federal Highway (2026 Grimy vs 2036 Lifts + Scarlet/Gold Vines) ── */
  const bridge26 = new THREE.Group();
  const bridge36 = new THREE.Group();
  {
    const p26 = [];
    const p36 = [];
    const g36 = [];
    [-26, 16].forEach((bx) => {
      const bz = highwayZ(bx);
      const ang = highwayAngle(bx);
      // 2026: tall, drab grey exposed stairs
      p26.push([box(3.4, 0.8, 25.0), bx, 6.2, bz, 0x7a7e84, ang]);
      p26.push([box(2.2, 6.2, 2.2), bx, 3.1, bz - 12.6, 0x6f7378, ang]);
      p26.push([box(2.2, 6.2, 2.2), bx, 3.1, bz + 12.6, 0x6f7378, ang]);
      // 2036: warm sandstone/timber shaded bridge + step-free glass lift shafts + scarlet/gold bougainvillea (ZERO pink!)
      p36.push([box(3.8, 0.75, 25.4), bx, 5.6, bz, 0xe4d9c5, ang]);
      p36.push([box(4.0, 0.32, 25.8), bx, 8.2, bz, 0x0f6e6a, ang]);   // teal sun/rain canopy
      p36.push([box(4.2, 0.55, 18.0), bx, 5.4, bz, 0x1f7a4c, ang]);   // trailing green planter box
      p36.push([box(4.4, 0.45, 4.2), bx, 5.5, bz - 4, 0xd92332, ang]); // scarlet-red bougainvillea
      p36.push([box(4.4, 0.45, 4.2), bx, 5.5, bz + 4, 0xffb259, ang]); // golden-amber bougainvillea
      // Twin step-free glass lift towers at each end
      p36.push([box(3.0, 8.2, 3.0), bx, 4.1, bz - 13.0, 0xc9a24a, ang]);
      p36.push([box(3.0, 8.2, 3.0), bx, 4.1, bz + 13.0, 0xc9a24a, ang]);
      g36.push([box(2.5, 7.2, 2.5), bx, 4.1, bz - 13.0, 0x9ecae0, ang]);
      g36.push([box(2.5, 7.2, 2.5), bx, 4.1, bz + 13.0, 0x9ecae0, ang]);
    });
    bridge26.add(new THREE.Mesh(mergeColoredParts(p26), vcolMat));
    bridge36.add(new THREE.Mesh(mergeColoredParts(p36), vcolMat), new THREE.Mesh(mergeColoredParts(g36), glassMat));
  }
  group.add(bridge26, bridge36);

  /* ── 9. Decade Build Time-Lapse Layer (2026->2036 Cones + 3 Spinning Yellow Tower Cranes!) ── */
  const timelapseGroup = new THREE.Group();
  timelapseGroup.visible = false;
  group.add(timelapseGroup);

  // Hi-vis shoulder cones (1 InstancedMesh)
  const coneSpots = [];
  for (let x = -90; x <= 90; x += 15) {
    coneSpots.push([x, 0.28, highwayZ(x) - 9.2]);
    coneSpots.push([x + 6, 0.28, highwayZ(x + 6) + 9.2]);
  }
  const coneGeo = cone(0.32, 0.95, 6);
  coneGeo.translate(0, 0.48, 0);
  const coneInst = new THREE.InstancedMesh(coneGeo, new THREE.MeshStandardMaterial({ color: 0xe86c1c, roughness: 0.55 }), coneSpots.length);
  const dummy = new THREE.Object3D();
  coneSpots.forEach(([x, y, z], i) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    coneInst.setMatrixAt(i, dummy.matrix);
  });
  coneInst.instanceMatrix.needsUpdate = true;
  timelapseGroup.add(coneInst);

  // 3 Cute Yellow Malaysian Lattice Tower Cranes (#E8A317) over KL Sentral, Section 13 Park & Mid Valley
  const craneMastGeo = mergeColoredParts([
    [box(3.2, 0.8, 3.2), 0, 0.4, 0, 0xa8aeb5],
    [box(1.3, 22, 1.3), 0, 11.4, 0, 0xe8a317],
    [box(2.2, 2.2, 2.2), 1.2, 20.6, 0, 0xf5f1e8],
  ]);
  const craneJibGeo = mergeColoredParts([
    [box(22, 1.1, 1.1), 7.5, 0.55, 0, 0xe8a317],
    [box(8, 0.95, 1.1), -5.0, 0.45, 0, 0xe8a317],
    [box(2.6, 1.6, 2.2), -7.6, 0.8, 0, 0x8f969e],
    [box(0.8, 0.5, 1.0), 12.5, -0.35, 0, 0x2c3642],
    [box(0.12, 6.0, 0.12), 12.5, -3.4, 0, 0x2c3642],
    [box(0.75, 0.75, 0.5), 12.5, -6.5, 0, 0xd92332],
  ]);
  const cranesGroup = new THREE.Group();
  const cranes = [
    { x: 64, z: 22, rot0: 0.4, speed: 0.24 },
    { x: -72, z: 42, rot0: 2.1, speed: -0.20 },
    { x: 24, z: -12, rot0: -0.9, speed: 0.22 },
  ].map((s) => {
    const rootC = new THREE.Group();
    rootC.position.set(s.x, 0.15, s.z);
    const mast = new THREE.Mesh(craneMastGeo, vcolMat);
    const jib = new THREE.Mesh(craneJibGeo, vcolMat);
    jib.position.y = 22.4;
    jib.rotation.y = s.rot0;
    rootC.add(mast, jib);
    cranesGroup.add(rootC);
    return { root: rootC, jib, rot0: s.rot0, speed: s.speed };
  });
  timelapseGroup.add(cranesGroup);

  /* ── 10. Clean Low-Glare Commute Race Markers (Red 2026 vs Cobalt 2036 — ZERO giant laser beams!) ── */
  const raceGroup = new THREE.Group();
  raceGroup.visible = false;
  group.add(raceGroup);

  const marker26 = new THREE.Mesh(
    mergeColoredParts([
      [cyl(0.22, 0.22, 6.2, 8), 0, 3.1, 0, 0xd92332],
      [new THREE.OctahedronGeometry(2.4, 0), 0, 7.6, 0, 0xd92332],
    ]),
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, emissive: new THREE.Color(0x520b10), emissiveIntensity: 0.35 })
  );
  const marker36 = new THREE.Mesh(
    mergeColoredParts([
      [cyl(0.22, 0.22, 6.6, 8), 0, 3.3, 0, 0x0047ab],
      [new THREE.OctahedronGeometry(2.5, 0), 0, 8.2, 0, 0x0047ab],
      [new THREE.TorusGeometry(3.1, 0.32, 6, 16), 0, 8.2, 0, 0x0e7c59, 0],
    ]),
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, emissive: new THREE.Color(0x002458), emissiveIntensity: 0.38 })
  );
  raceGroup.add(marker26, marker36);

  const raceState = {
    active: false,
    running: false,
    done: false,
    clock: 0,
    xStart: -78,
    xEnd: 78,
    dur26: 12.5,
    dur36: 6.8,
    min26: 40,
    min36: 22,
    onUpdate: null,
    lastEmit: 0,
  };

  function emitRace(p26, p36) {
    if (typeof raceState.onUpdate !== 'function') return;
    raceState.onUpdate({
      running: raceState.running,
      done: raceState.done,
      progress2026: Number(p26.toFixed(3)),
      progress2036: Number(p36.toFixed(3)),
      min2026: raceState.done ? raceState.min26 : Math.round(p26 * raceState.min26),
      min2036: raceState.done ? raceState.min36 : Math.round(p36 * raceState.min36),
      savedMin: Math.max(1, raceState.min26 - raceState.min36),
    });
  }

  function startRace({ fromId = 'section-13', toId = 'kl-sentral', onUpdate } = {}) {
    const a = DISTRICT_VIEWS[fromId] || DISTRICT_VIEWS['section-13'];
    const b = DISTRICT_VIEWS[toId] || DISTRICT_VIEWS['kl-sentral'];
    raceState.xStart = clamp(a.x, -95, 95);
    raceState.xEnd = clamp(b.x, -95, 95);
    if (Math.abs(raceState.xEnd - raceState.xStart) < 28) {
      raceState.xStart = -76;
      raceState.xEnd = 74;
    }
    const spanRatio = clamp(Math.abs(raceState.xEnd - raceState.xStart) / 155, 0.45, 1.1);
    raceState.min26 = Math.max(18, Math.round(40 * spanRatio));
    raceState.min36 = Math.max(10, Math.round(22 * spanRatio));
    raceState.dur26 = lerp(9.0, 13.0, clamp((spanRatio - 0.45) / 0.65, 0, 1));
    raceState.dur36 = raceState.dur26 * (raceState.min36 / raceState.min26);
    raceState.clock = 0;
    raceState.active = true;
    raceState.running = true;
    raceState.done = false;
    raceState.onUpdate = onUpdate || null;
    raceState.lastEmit = 0;
    raceGroup.visible = true;
    emitRace(0, 0);
  }

  function stopRace() {
    raceState.active = false;
    raceState.running = false;
    raceState.done = false;
    raceState.onUpdate = null;
    raceGroup.visible = false;
  }

  /* ── 11. Subtle Persona Route Line (matte ground-hugging ribbon, NO laser glow!) ── */
  let personaMesh = null;
  const personaMat = new THREE.MeshBasicMaterial({ color: 0x0047ab, transparent: true, opacity: 0.72, depthWrite: false });
  const PERSONA_PATHS = {
    'bus-rider':       { col: 0x0047ab, xs: [-78, -32, 16, 64] },
    'moto-rider':      { col: 0xc97816, xs: [-74, -18, 28, 72] },
    'car-driver':      { col: 0xd92332, xs: [-82, -20, 32, 84] },
    cyclist:           { col: 0x0e7c59, xs: [-42, -16, 18, 58] },
    grandmother:       { col: 0x0f6e6a, xs: [-30, -16, -2] },
    'parent-stroller': { col: 0x0e7c59, xs: [-80, -72, -58] },
    'wheelchair-user': { col: 0x0047ab, xs: [-26, 16, 64] },
    schoolchild:       { col: 0xe08618, xs: [-28, -16, -2] },
    shopkeeper:        { col: 0xc9a24a, xs: [-38, -18, 4] },
    'highway-resident':{ col: 0x0e7c59, xs: [-50, -10, 30] },
  };
  function setPersona(personaId) {
    if (personaMesh) {
      group.remove(personaMesh);
      if (personaMesh.geometry) personaMesh.geometry.dispose();
      personaMesh = null;
    }
    const spec = personaId ? PERSONA_PATHS[personaId] : null;
    if (!spec) return;
    personaMat.color.setHex(spec.col);
    const pts = [];
    for (let i = 0; i < spec.xs.length - 1; i++) {
      const a = spec.xs[i], b = spec.xs[i + 1];
      for (let s = 0; s <= 4; s++) {
        const x = lerp(a, b, s / 4);
        const z = (personaId === 'grandmother' || personaId === 'schoolchild') ? 48
          : (personaId === 'parent-stroller' ? 42 : highwayZ(x) + 14.5);
        pts.push([x, 0.55, z]);
      }
    }
    personaMesh = new THREE.Mesh(makeRibbonGeo(pts, 1.35, 0), personaMat);
    personaMesh.renderOrder = 4;
    group.add(personaMesh);
  }

  /* ── 12. Anonymous Civic Pins (1 InstancedMesh draw, max 64 pins) ── */
  const MAX_PINS = 64;
  const pinGeo = mergeColoredParts([
    [cyl(0.24, 0.08, 2.8, 7), 0, 1.4, 0, 0xfaf7f0],
    [new THREE.SphereGeometry(1.15, 10, 8), 0, 3.2, 0, 0xffffff],
  ]);
  const pinInst = new THREE.InstancedMesh(pinGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42 }), MAX_PINS);
  pinInst.count = 0;
  pinInst.visible = false;
  group.add(pinInst);

  function setPins(pins = []) {
    const list = Array.isArray(pins) ? pins.slice(0, MAX_PINS) : [];
    pinInst.count = list.length;
    pinInst.visible = list.length > 0;
    const col = new THREE.Color();
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      dummy.position.set(Number(p.x) || 0, 0.25, Number(p.z) || 0);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pinInst.setMatrixAt(i, dummy.matrix);
      col.setHex(PIN_COLORS[p.category] || PIN_COLORS.crossing);
      pinInst.setColorAt(i, col);
    }
    pinInst.instanceMatrix.needsUpdate = true;
    if (pinInst.instanceColor) pinInst.instanceColor.needsUpdate = true;
  }

  /* ── X-Ray surface ghosting for surface proposals ── */
  const surfaceMats = [vcolMat, busPaintMat, motoPaintMat, bikePaintMat, glassMat];
  let lastXray = -1;
  function setXrayFactor(xT) {
    const k = clamp(xT, 0, 1);
    if (Math.abs(k - lastXray) < 0.004) return;
    lastXray = k;
    const ghost = k > 0.02;
    const op = 1.0 - 0.82 * k;
    for (let i = 0; i < surfaceMats.length; i++) {
      const m = surfaceMats[i];
      if (m.transparent !== ghost) { m.transparent = ghost; m.needsUpdate = true; }
      m.opacity = op;
      m.depthWrite = !ghost;
    }
  }

  /* ── Apply live layer state + year + optional Decade Time-Lapse (2026..2036) ── */
  function applyState({ yearT = 1, layers = DEFAULT_LAYERS, timelapseYear = null, dt = 0, reducedMotion = false } = {}) {
    const tlActive = timelapseYear !== null && timelapseYear !== undefined;
    const y = tlActive ? clamp(Number(timelapseYear), 2026, 2036) : 2026 + yearT * 10;

    // Resolve each proposal factor (0..1)
    const fBus = layers.busLane ? (tlActive ? smooth(2026.2, 2027.7, y) : yearT) : 0;
    const fMoto = layers.motoLane ? (tlActive ? smooth(2026.4, 2027.9, y) : yearT) : 0;
    const fCross = layers.safeCrossing ? (tlActive ? smooth(2026.5, 2028.0, y) : yearT) : 0;
    const fStops = layers.stops ? (tlActive ? smooth(2027.8, 2029.4, y) : yearT) : 0;
    const fBridges = layers.bridges ? (tlActive ? smooth(2028.0, 2029.6, y) : yearT) : 0;
    const fGreen = layers.greenHighway ? (tlActive ? smooth(2028.2, 2029.9, y) : yearT) : 0;
    const fStation = layers.stationCity ? (tlActive ? smooth(2029.8, 2032.5, y) : yearT) : 0;
    const fShared = layers.sharedParks ? (tlActive ? smooth(2030.2, 2032.7, y) : yearT) : 0;
    const fDream = layers.dreamTransit ? (tlActive ? smooth(2032.0, 2035.0, y) : yearT) : 0;
    const canopyScale = tlActive ? (0.38 + 0.62 * smooth(2029.5, 2035.5, y)) : 1;

    busLaneGroup.visible = fBus > 0.04;
    motoLaneGroup.visible = fMoto > 0.04;

    stopsGroup.visible = fStops > 0.04;
    if (stopsGroup.visible) stopsGroup.scale.set(1, Math.max(0.05, fStops), 1);

    crossingGroup.visible = fCross > 0.04;
    if (crossingGroup.visible) crossingGroup.scale.set(1, Math.max(0.05, fCross), 1);

    greenHwyGroup.visible = fGreen > 0.04;
    if (greenHwyGroup.visible) greenHwyGroup.scale.set(1, Math.max(0.05, fGreen), 1);

    station26.visible = fStation < 0.55;
    station36.visible = fStation > 0.12;
    if (station36.visible) station36.scale.set(1, Math.max(0.05, fStation), 1);

    shared26.visible = fShared < 0.55;
    shared36.visible = fShared > 0.12;
    if (shared36.visible) shared36.scale.set(1, Math.max(0.05, fShared), 1);

    bridge26.visible = fBridges < 0.55;
    bridge36.visible = fBridges > 0.12;
    if (bridge36.visible) bridge36.scale.set(1, Math.max(0.05, fBridges), 1);

    // Decade Build cones & yellow rotating cranes
    timelapseGroup.visible = tlActive;
    if (tlActive) {
      const coneK = smooth(2026.05, 2026.5, y) * (1 - smooth(2028.8, 2030.2, y));
      coneInst.visible = coneK > 0.03;
      const craneK = smooth(2029.4, 2030.1, y) * (1 - smooth(2032.8, 2033.6, y));
      cranesGroup.visible = craneK > 0.03;
      if (cranesGroup.visible) {
        for (let i = 0; i < cranes.length; i++) {
          const c = cranes[i];
          c.root.scale.setScalar(Math.max(0.05, craneK));
          if (!reducedMotion) c.jib.rotation.y += c.speed * dt;
          else c.jib.rotation.y = c.rot0;
        }
      }
    }

    // Commute Race update
    if (raceState.active) {
      if (reducedMotion) {
        const x26 = lerp(raceState.xStart, raceState.xEnd, 0.55);
        const x36 = raceState.xEnd;
        marker26.position.set(x26, 0.3, highwayZ(x26) - 4.0);
        marker36.position.set(x36, 0.3, highwayZ(x36) + 7.6);
        if (!raceState.done) {
          raceState.running = false;
          raceState.done = true;
          emitRace(1, 1);
        }
      } else if (raceState.running) {
        raceState.clock += dt;
        const u26 = clamp(raceState.clock / raceState.dur26, 0, 1);
        const u36 = clamp(raceState.clock / raceState.dur36, 0, 1);
        const p26 = clamp(u26 - Math.max(0, Math.sin(u26 * Math.PI * 2.0) * 0.05), 0, 1);
        const p36 = u36;
        const x26 = lerp(raceState.xStart, raceState.xEnd, p26);
        const x36 = lerp(raceState.xStart, raceState.xEnd, p36);
        marker26.position.set(x26, 0.3 + Math.sin(raceState.clock * 4) * 0.25, highwayZ(x26) - 4.0);
        marker36.position.set(x36, 0.3 + Math.sin(raceState.clock * 3) * 0.25, highwayZ(x36) + 7.6);
        marker26.rotation.y += dt * 1.4;
        marker36.rotation.y += dt * 2.2;
        if (u26 >= 1 && u36 >= 1) {
          raceState.running = false;
          raceState.done = true;
          emitRace(1, 1);
        } else {
          const now = performance.now();
          if (now - raceState.lastEmit > 70) {
            raceState.lastEmit = now;
            emitRace(p26, p36);
          }
        }
      }
    }

    return {
      fBus, fMoto, fDream, canopyScale,
      effectiveYear: tlActive ? smooth(2026.2, 2034.5, y) : yearT,
    };
  }

  return {
    group,
    applyState,
    setXrayFactor,
    startRace,
    stopRace,
    setPersona,
    setPins,
  };
}

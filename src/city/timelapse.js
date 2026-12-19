import * as THREE from 'three';
import { X } from './layout.js';
import { bakePlain } from './mergeStatic.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

const PHASES = [
  { maxYear: 2027.99, index: 0, label: '2026–27 · Paint & Enforcement (zero highway closures)' },
  { maxYear: 2029.99, index: 1, label: '2028–29 · Island Shelters, Noise Walls & Lifts' },
  { maxYear: 2032.99, index: 2, label: '2030–32 · Station Cities, Cranes & Saplings' },
  { maxYear: 2036.99, index: 3, label: '2033–36 · Full Canopies, Pasar Malam & Dream Transit' },
];

function phaseFor(year) {
  for (let i = 0; i < PHASES.length; i++) {
    if (year <= PHASES[i].maxYear) return PHASES[i];
  }
  return PHASES[PHASES.length - 1];
}

/**
 * Fallback procedural yellow lattice tower crane (1 baked draw, strictly Section 5 golden-amber #E8A317).
 * Replaced seamlessly when Blender's Construction_Crane GLB arrives via setCraneTemplate(tpl).
 */
function buildFallbackCrane() {
  const list = [];
  const box = (w, h, d, x, y, z, color) => {
    const g = new THREE.BoxGeometry(w, h, d);
    g.translate(x, y, z);
    list.push({ geo: g, color });
  };
  const YELLOW = 0xe8a317;
  const DARK = 0x2d353b;
  const CONC = 0x9ea2a6;
  // Concrete footing & mast
  box(3.4, 0.9, 3.4, 0, 0.45, 0, CONC);
  box(1.35, 22.0, 1.35, 0, 11.4, 0, YELLOW);
  // Operator cab
  box(2.1, 2.2, 2.2, 1.3, 20.6, 0.4, 0xf2f0e8);
  // Slewing top + horizontal jib + counter-jib
  const jibGroup = new THREE.Group();
  jibGroup.name = 'craneJib';
  jibGroup.position.set(0, 22.2, 0);
  const jibList = [];
  const jbox = (w, h, d, x, y, z, color) => {
    const g = new THREE.BoxGeometry(w, h, d);
    g.translate(x, y, z);
    jibList.push({ geo: g, color });
  };
  jbox(1.2, 1.2, 22.0, 0, 0.6, 8.0, YELLOW);       // main jib (+Z)
  jbox(1.2, 1.0, 7.5, 0, 0.5, -4.5, YELLOW);       // counter-jib (-Z)
  jbox(2.2, 1.6, 2.8, 0, 0.8, -7.2, CONC);         // counterweight blocks
  jbox(0.3, 3.2, 0.3, 0, 2.4, 0, YELLOW);          // apex tower
  jbox(0.8, 0.5, 1.2, 0, -0.35, 11.5, DARK);       // trolley
  jbox(0.08, 6.2, 0.08, 0, -3.5, 11.5, DARK);      // hoist cable
  jbox(0.65, 0.7, 0.4, 0, -6.7, 11.5, 0xd92332);   // hook block

  const root = new THREE.Group();
  root.add(bakePlain(list, { roughness: 0.62, receive: false }));
  jibGroup.add(bakePlain(jibList, { roughness: 0.62, receive: false }));
  root.add(jibGroup);
  root.userData.jib = jibGroup;
  return root;
}

/**
 * Live 3D Decade Construction Time-Lapse (2026.0 -> 2036.0) — lean <= 5 draws total.
 * Shows how Klang Valley upgrades in phases without ever shutting down the corridor:
 *  - 2026-27: hi-vis traffic cones & work barriers on shoulders while bus lanes & zebras roll out
 *  - 2028-29: island bus shelters, green noise walls & footbridge lifts rise
 *  - 2030-32: yellow tower cranes spin slowly over Station City, Shared Park & mid-corridor TOD
 *  - 2033-36: cones & cranes clear out as rain-tree canopies reach full maturity & Dream Transit completes
 */
export function createTimelapse(world) {
  const group = new THREE.Group();
  group.name = 'decadeTimelapse';
  group.visible = false;
  world.add(group);

  const dummy = new THREE.Object3D();

  // 1. Hi-vis shoulder cones (1 InstancedMesh draw)
  const coneSpots = [];
  for (let z = 44; z >= -168; z -= 14) {
    if (Math.abs(z + 12) < 9 || Math.abs(z + 96) < 9) continue;
    coneSpots.push([-X.busOuter - 0.3, 0.14, z]);
    coneSpots.push([X.busOuter + 0.3, 0.14, z + 5]);
  }
  const coneGeo = new THREE.ConeGeometry(0.24, 0.78, 6);
  coneGeo.translate(0, 0.39, 0);
  const coneMat = new THREE.MeshStandardMaterial({ color: 0xe86c1c, roughness: 0.55 });
  const coneInst = new THREE.InstancedMesh(coneGeo, coneMat, coneSpots.length);
  coneSpots.forEach(([x, y, z], i) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    coneInst.setMatrixAt(i, dummy.matrix);
  });
  coneInst.instanceMatrix.needsUpdate = true;
  coneInst.frustumCulled = false;
  group.add(coneInst);

  // 2. Red-and-white shoulder work barriers (1 InstancedMesh draw)
  const barrierSpots = [
    [X.walkIn - 0.4, 0.14, 38, 0],
    [-X.walkIn + 0.4, 0.14, 38, 0],
    [X.walkIn - 0.4, 0.14, -26, 0],
    [-X.walkIn + 0.4, 0.14, -26, 0],
    [X.walkIn - 0.4, 0.14, -64, 0],
    [-X.walkIn + 0.4, 0.14, -64, 0],
    [48, 0.14, -108, Math.PI / 2],
    [54, 0.14, -124, Math.PI / 2],
    [-98, 0.14, 34, 0.3],
    [-106, 0.14, 42, -0.2],
  ];
  const barGeo = new THREE.BoxGeometry(0.45, 0.92, 2.8);
  barGeo.translate(0, 0.46, 0);
  const barMat = new THREE.MeshStandardMaterial({ color: 0xd92332, roughness: 0.6 });
  const barInst = new THREE.InstancedMesh(barGeo, barMat, barrierSpots.length);
  barrierSpots.forEach(([x, y, z, ry], i) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    barInst.setMatrixAt(i, dummy.matrix);
  });
  barInst.instanceMatrix.needsUpdate = true;
  barInst.frustumCulled = false;
  group.add(barInst);

  // 3. Yellow construction tower cranes (3 sites: Station City, Shared Park, Mid-Corridor TOD)
  const craneSites = [
    { x: 64, z: -116, rot0: 0.4, speed: 0.22 },
    { x: -108, z: 34, rot0: 2.1, speed: -0.18 },
    { x: 34, z: -48, rot0: -1.1, speed: 0.20 },
  ];
  const cranesGroup = new THREE.Group();
  cranesGroup.visible = false;
  group.add(cranesGroup);
  let craneNodes = [];

  function mountCranes(template) {
    while (cranesGroup.children.length) cranesGroup.remove(cranesGroup.children[0]);
    craneNodes = craneSites.map((s) => {
      const node = template ? template.clone(true) : buildFallbackCrane();
      node.position.set(s.x, 0.1, s.z);
      node.rotation.y = s.rot0;
      cranesGroup.add(node);
      return { node, jib: node.userData.jib || node, baseRot: s.rot0, speed: s.speed };
    });
  }
  mountCranes(null);

  const state = {
    active: false,
    year: 2026,
    phaseIndex: 0,
    phaseLabel: PHASES[0].label,
    factors: {
      morph: 0,
      pretty: 0,
      lane: 0,
      cross: 0,
      stops: 0,
      bridge: 0,
      green: 0,
      jalan: 0,
      station: 0,
      shared: 0,
      under: 0,
      deck: 0,
      connect: 0,
      transit: 0,
      canopyScale: 1,
    },
  };

  let lastEmitYear = -1;
  let lastEmitPhase = -1;
  let lastEmitAt = 0;

  function computeFactors(y) {
    const f = state.factors;
    f.lane = smooth(2026.2, 2027.7, y);
    f.cross = smooth(2026.5, 2027.9, y);
    f.stops = smooth(2027.7, 2029.3, y);
    f.bridge = smooth(2028.0, 2029.6, y);
    f.green = smooth(2028.3, 2029.9, y);
    f.jalan = smooth(2028.4, 2030.2, y);
    f.station = smooth(2029.8, 2032.5, y);
    f.shared = smooth(2030.2, 2032.7, y);
    f.under = smooth(2029.9, 2032.1, y);
    f.deck = smooth(2030.3, 2032.8, y);
    f.connect = smooth(2030.8, 2033.2, y);
    f.transit = smooth(2032.3, 2035.2, y);
    f.morph = smooth(2026.2, 2034.5, y);
    f.pretty = smooth(2026.4, 2034.0, y);
    // Saplings appear small (~0.38x) in 2029-31 and mature into full rain-tree canopies by 2035.6
    f.canopyScale = 0.36 + 0.64 * smooth(2029.5, 2035.5, y);
  }

  function setYear(year) {
    if (year === null || year === undefined || Number.isNaN(Number(year))) {
      state.active = false;
      group.visible = false;
      if (lastEmitYear !== -1) {
        lastEmitYear = -1;
        lastEmitPhase = -1;
        window.dispatchEvent(new CustomEvent('scene:timelapse', { detail: { year: null, phaseIndex: -1, phaseLabel: '' } }));
      }
      return;
    }
    const y = clamp(Number(year), 2026.0, 2036.0);
    state.active = true;
    state.year = y;
    const p = phaseFor(y);
    state.phaseIndex = p.index;
    state.phaseLabel = p.label;
    computeFactors(y);

    const now = performance.now();
    if (p.index !== lastEmitPhase || (Math.abs(y - lastEmitYear) >= 0.15 && now - lastEmitAt > 90)) {
      lastEmitYear = y;
      lastEmitPhase = p.index;
      lastEmitAt = now;
      window.dispatchEvent(new CustomEvent('scene:timelapse', {
        detail: { year: Number(y.toFixed(1)), phaseIndex: p.index, phaseLabel: p.label }
      }));
    }
  }

  function update(dt, reducedMotion) {
    if (!state.active) {
      group.visible = false;
      return;
    }
    group.visible = true;
    const y = state.year;

    // Cones & barriers peak during 2026.2..2028.8 and clear out cleanly by 2030.2
    const coneK = smooth(2026.05, 2026.45, y) * (1 - smooth(2028.6, 2030.0, y));
    coneInst.visible = coneK > 0.02;
    if (coneInst.visible) coneInst.scale.set(1, Math.max(0.05, coneK), 1);

    const barK = smooth(2026.15, 2026.6, y) * (1 - smooth(2031.8, 2033.2, y));
    barInst.visible = barK > 0.02;
    if (barInst.visible) barInst.scale.set(1, Math.max(0.05, barK), 1);

    // Yellow tower cranes rise for 2029.6..2033.4 and rotate calmly while building Station City & Shared Park
    const craneK = smooth(2029.5, 2030.2, y) * (1 - smooth(2032.8, 2033.6, y));
    cranesGroup.visible = craneK > 0.02;
    if (cranesGroup.visible) {
      for (let i = 0; i < craneNodes.length; i++) {
        const c = craneNodes[i];
        c.node.scale.setScalar(Math.max(0.05, craneK));
        if (!reducedMotion) {
          c.jib.rotation.y += c.speed * dt;
        } else {
          c.jib.rotation.y = c.baseRot;
        }
      }
    }
  }

  return {
    group,
    state,
    setYear,
    getState: () => ({ active: state.active, year: state.year, phaseIndex: state.phaseIndex, phaseLabel: state.phaseLabel, factors: state.factors }),
    setCraneTemplate(tpl) {
      if (tpl) mountCranes(tpl);
    },
    update,
  };
}

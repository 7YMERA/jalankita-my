import * as THREE from 'three';

/**
 * Living Klang Valley Map Mode 3D Engine:
 * - Calm, damped free-roam camera (overview dist ~280 <-> street level dist ~22)
 * - 9 independent proposal layers toggled in place
 * - Fairness Persona 3D glowing route ribbon + pulsing traveller marker (2 draws)
 * - Anonymous Community Pins instanced marker set (1 draw)
 * - Analytical zero-overhead y=0 ground raycaster for dropping pins / tapping places
 */

export const DEFAULT_LAYERS = {
  busLane: true,
  motoLane: true,
  stops: true,
  stationCity: true,
  sharedParks: true,
  safeCrossing: true,
  greenHighway: true,
  bridges: true,
  dreamTransit: false,
};

const CAT_COLORS = {
  crossing: 0xd92332,   // Signal Red — broken crossing
  shelter: 0x0047ab,    // RapidKL Cobalt — no bus shelter
  walkway: 0xffb259,    // Golden Sky — blocked kaki lima
  flood: 0x0f6e6a,      // Transit Teal — flooded drain
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

export function createMapEngine(world) {
  const group = new THREE.Group();
  group.name = 'mapEngine';
  world.add(group);

  // Camera state (target vs smoothed current for calm, jolt-free motion)
  const state = {
    active: false,
    blend: 0,
    year: 1,
    layers: { ...DEFAULT_LAYERS },
    target: { x: 0, z: -20, dist: 195, yaw: 0.28, pitch: 0.68 },
    cur: { x: 0, z: -20, dist: 195, yaw: 0.28, pitch: 0.68 },
  };

  // ── 1. Persona 3D Route Ribbon + Beacon (at most 2 draws when a persona is selected) ──
  const personaGroup = new THREE.Group();
  personaGroup.visible = false;
  group.add(personaGroup);

  const routeMat = new THREE.MeshBasicMaterial({
    color: 0x0047ab,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  let routeMesh = null;
  let routePts = [];
  let routeTotal = 0;
  let routeClock = 0;

  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xffb259, toneMapped: false });
  const beaconGeo = new THREE.OctahedronGeometry(1.5, 0);
  const beacon = new THREE.Mesh(beaconGeo, beaconMat);
  beacon.renderOrder = 8;
  personaGroup.add(beacon);

  function setPersonaRoute(points, colorHex = 0x0047ab) {
    if (routeMesh) {
      personaGroup.remove(routeMesh);
      routeMesh.geometry.dispose();
      routeMesh = null;
    }
    if (!points || points.length < 2) {
      routePts = [];
      personaGroup.visible = false;
      return;
    }
    const c = new THREE.Color(colorHex);
    routeMat.color.copy(c).multiplyScalar(1.35);
    beaconMat.color.copy(c).multiplyScalar(1.65);

    // Build an elevated flat glowing ribbon along the 3D route points
    const w = 2.4;
    const pos = [], idx = [];
    routePts = [];
    routeTotal = 0;
    for (let i = 0; i < points.length; i++) {
      const pt = points[i];
      const px = Array.isArray(pt) ? pt[0] : pt.x;
      const py = Array.isArray(pt) ? (pt.length > 2 ? pt[1] : 1.8) : (pt.y || 1.8);
      const pz = Array.isArray(pt) ? (pt.length > 2 ? pt[2] : pt[1]) : pt.z;
      if (i > 0) routeTotal += Math.hypot(px - routePts[i - 1][0], pz - routePts[i - 1][2]);
      routePts.push([px, py, pz, routeTotal]);
    }
    for (let i = 0; i < routePts.length; i++) {
      const a = routePts[Math.max(0, i - 1)], b = routePts[Math.min(routePts.length - 1, i + 1)];
      let dx = b[0] - a[0], dz = b[2] - a[2];
      const L = Math.hypot(dx, dz) || 1;
      dx /= L; dz /= L;
      const nx = -dz * (w * 0.5), nz = dx * (w * 0.5);
      const y = routePts[i][1];
      pos.push(routePts[i][0] + nx, y, routePts[i][2] + nz, routePts[i][0] - nx, y, routePts[i][2] - nz);
      if (i > 0) {
        const k = (i - 1) * 2;
        idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    routeMesh = new THREE.Mesh(g, routeMat);
    routeMesh.renderOrder = 7;
    routeMesh.frustumCulled = false;
    personaGroup.add(routeMesh);
    personaGroup.visible = true;
    routeClock = 0;
  }

  // ── 2. Community Civic Report Pins (1 instanced draw, max 64 pins) ──
  const MAX_PINS = 64;
  const pinGeo = (() => {
    const stalk = new THREE.CylinderGeometry(0.18, 0.08, 4.2, 6);
    stalk.translate(0, 2.1, 0);
    const head = new THREE.OctahedronGeometry(1.15, 0);
    head.translate(0, 4.8, 0);
    // Merge stalk + head into 1 lightweight buffer geometry
    const s = stalk.toNonIndexed(), h = head.toNonIndexed();
    const ps = s.attributes.position.array, ph = h.attributes.position.array;
    const ns = s.attributes.normal.array, nh = h.attributes.normal.array;
    const pos = new Float32Array(ps.length + ph.length);
    const nor = new Float32Array(ns.length + nh.length);
    pos.set(ps, 0); pos.set(ph, ps.length);
    nor.set(ns, 0); nor.set(nh, ns.length);
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    stalk.dispose(); head.dispose(); s.dispose(); h.dispose();
    return out;
  })();
  const pinMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.35,
    metalness: 0.15,
    emissive: 0x332211,
    emissiveIntensity: 0.35,
  });
  const pinMesh = new THREE.InstancedMesh(pinGeo, pinMat, MAX_PINS);
  pinMesh.count = 0;
  pinMesh.visible = false;
  pinMesh.frustumCulled = false;
  pinMesh.setColorAt(0, new THREE.Color(0xffffff));
  group.add(pinMesh);

  const _m4 = new THREE.Matrix4();
  const _col = new THREE.Color();
  function setCommunityPins(pins) {
    if (!Array.isArray(pins) || !pins.length) {
      pinMesh.count = 0;
      pinMesh.visible = false;
      return;
    }
    const n = Math.min(MAX_PINS, pins.length);
    for (let i = 0; i < n; i++) {
      const p = pins[i];
      _m4.makeTranslation(clamp(Number(p.x) || 0, -240, 280), 0.15, clamp(Number(p.z) || 0, -320, 260));
      pinMesh.setMatrixAt(i, _m4);
      const hex = CAT_COLORS[p.category] || CAT_COLORS.crossing;
      pinMesh.setColorAt(i, _col.setHex(hex));
    }
    pinMesh.count = n;
    pinMesh.instanceMatrix.needsUpdate = true;
    if (pinMesh.instanceColor) pinMesh.instanceColor.needsUpdate = true;
    pinMesh.visible = true;
  }

  // ── 3. Analytical Ground Raycast (y = 0 plane, zero scene traversal) ──
  const _raycaster = new THREE.Raycaster();
  const _ndc = new THREE.Vector2();
  const _plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const _hit = new THREE.Vector3();
  function raycastMapGround(camera, ndcX, ndcY) {
    _ndc.set(ndcX, ndcY);
    _raycaster.setFromCamera(_ndc, camera);
    const ok = _raycaster.ray.intersectPlane(_plane, _hit);
    if (!ok) return null;
    return {
      x: Number(clamp(_hit.x, -260, 280).toFixed(2)),
      z: Number(clamp(_hit.z, -340, 260).toFixed(2)),
    };
  }

  // ── 4. Camera & Layer Controls ──
  function applyBounds(t) {
    t.x = clamp(t.x, -220, 260);
    t.z = clamp(t.z, -290, 220);
    t.dist = clamp(t.dist, 20, 310);
    t.pitch = clamp(t.pitch, 0.20, 1.34);
  }

  function setCamera(opts = {}) {
    if (opts.x !== undefined) state.target.x = opts.x;
    if (opts.z !== undefined) state.target.z = opts.z;
    if (opts.dist !== undefined) state.target.dist = opts.dist;
    if (opts.yaw !== undefined) state.target.yaw = opts.yaw;
    if (opts.pitch !== undefined) state.target.pitch = opts.pitch;
    applyBounds(state.target);
    if (opts.instant) Object.assign(state.cur, state.target);
  }

  function getCamera() {
    return {
      x: Number(state.cur.x.toFixed(1)),
      z: Number(state.cur.z.toFixed(1)),
      dist: Number(state.cur.dist.toFixed(1)),
      yaw: Number(state.cur.yaw.toFixed(3)),
      pitch: Number(state.cur.pitch.toFixed(3)),
    };
  }

  function enter(opts = {}) {
    state.active = true;
    if (opts.year !== undefined) state.year = clamp(opts.year, 0, 1);
    if (opts.layers) Object.assign(state.layers, opts.layers);
    const cam = (opts && opts.camera) ? opts.camera : opts;
    setCamera({
      x: cam.x !== undefined ? cam.x : 0,
      z: cam.z !== undefined ? cam.z : -25,
      dist: cam.dist !== undefined ? cam.dist : 210,
      yaw: cam.yaw !== undefined ? cam.yaw : 0.26,
      pitch: cam.pitch !== undefined ? cam.pitch : 0.68,
      instant: !!(cam.instant || opts.instant),
    });
  }

  function exit() {
    state.active = false;
  }

  function setLayers(obj) {
    if (!obj) return;
    Object.keys(DEFAULT_LAYERS).forEach((k) => {
      if (obj[k] !== undefined) state.layers[k] = Boolean(obj[k]);
    });
  }

  function setYear(t) {
    state.year = clamp(Number(t), 0, 1);
  }

  const _pos = new THREE.Vector3();
  const _look = new THREE.Vector3();

  function update(dt, wallDt, reducedMotion, outPos, outLook) {
    const blendRate = reducedMotion ? 1 : 1 - Math.exp(-2.8 * wallDt);
    state.blend = lerp(state.blend, state.active ? 1 : 0, blendRate);

    const camRate = reducedMotion ? 1 : 1 - Math.exp(-5.2 * wallDt);
    state.cur.x = lerp(state.cur.x, state.target.x, camRate);
    state.cur.z = lerp(state.cur.z, state.target.z, camRate);
    state.cur.dist = lerp(state.cur.dist, state.target.dist, camRate);
    state.cur.yaw = lerp(state.cur.yaw, state.target.yaw, camRate);
    state.cur.pitch = lerp(state.cur.pitch, state.target.pitch, camRate);

    // Animate Persona beacon along route
    if (personaGroup.visible && routePts.length >= 2 && routeTotal > 0.1) {
      routeClock = reducedMotion ? routeTotal * 0.45 : (routeClock + dt * 22) % routeTotal;
      let i = 1;
      while (i < routePts.length - 1 && routePts[i][3] < routeClock) i++;
      const a = routePts[i - 1], b = routePts[i];
      const seg = Math.max(0.001, b[3] - a[3]);
      const u = clamp((routeClock - a[3]) / seg, 0, 1);
      beacon.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + 1.8, lerp(a[2], b[2], u));
      if (!reducedMotion) beacon.rotation.y += dt * 2.2;
    }

    if (state.blend > 0.002) {
      const horiz = Math.cos(state.cur.pitch) * state.cur.dist;
      const elev = Math.max(4.5, Math.sin(state.cur.pitch) * state.cur.dist);
      _pos.set(
        state.cur.x + Math.sin(state.cur.yaw) * horiz,
        elev,
        state.cur.z + Math.cos(state.cur.yaw) * horiz
      );
      _look.set(state.cur.x, 1.5, state.cur.z);
      const k = state.blend * state.blend * (3 - 2 * state.blend);
      outPos.lerp(_pos, k);
      outLook.lerp(_look, k);
    }
    return state.blend;
  }

  return {
    state,
    group,
    enter,
    exit,
    setCamera,
    getCamera,
    flyTo: (opts = {}) => setCamera({ ...opts, instant: opts.instant !== undefined ? opts.instant : false }),
    setLayers,
    setYear,
    setPersonaRoute,
    setCommunityPins,
    raycastMapGround,
    update,
  };
}

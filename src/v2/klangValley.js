import * as THREE from 'three';
import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Jalan Kita v2 — Real Klang Valley on a Sunlit Floating Diamond Diorama
 *
 * Visual DNA inspired directly by src/play3d.js: bright, joyful, crisp toy-diorama
 * proportions and matte-satin architectural palette (zero muddy concrete, zero purple/pink,
 * zero tacky end-to-end neon light strips, zero external GLB fetches).
 *
 * Geography runs West (-X) -> East (+X) across a 236m x 236m stratified floating diamond:
 *   1. Section 13, Shah Alam (-102..-46): Blue Mosque, circular stadium park, rumah teres, car park
 *   2. Subang Jaya / SS15 & PJ (-46..+8): Curving Federal Highway + blue gantries, kaki lima shophouses, surau, school taman
 *   3. Old Klang Road & Mid Valley (+8..+50): Winding Klang River bend, commercial cluster, riverbanks
 *   4. KL Sentral / Station City (+50..+84): Elevated LRT viaduct + Dream Transit carved into the front diamond cliff!
 *   5. KLCC Skyline & Titiwangsa Rim (+72..+112): Petronas Twin Towers, Merdeka 118, Exchange 106, Menara KL + hills
 */

export const SLAB_HALF = 118;

/** Curving Federal Highway centreline Z(x) running West (Shah Alam) -> East (KL). */
export function highwayZ(x) {
  return 12 * Math.sin(x * 0.022 + 0.45) - x * 0.14;
}

/** Tangent heading angle (radians around Y, facing +X) along Federal Highway at x. */
export function highwayAngle(x) {
  const dzdx = 12 * 0.022 * Math.cos(x * 0.022 + 0.45) - 0.14;
  return Math.atan2(-dzdx, 1);
}

/** Organic winding Klang River centreline X(z) curving gracefully around Mid Valley bend. */
export function riverX(z) {
  return 24 - z * 0.14 + Math.sin(z * 0.032 + 0.5) * 11;
}

/** Elevated LRT Kelana Jaya viaduct curve Z(x) gliding from PJ across Klang River into KL Sentral & KLCC. */
export function lrtZ(x) {
  return highwayZ(x) + 18 + Math.sin(x * 0.035) * 7;
}

/** Subterranean Dream Transit alignment Z(x) running beneath Subang/PJ -> Mid Valley -> KL Sentral -> KLCC. */
export function subZ(x) {
  return highwayZ(x) + 10 - Math.sin(x * 0.024) * 8;
}

/** Tangent heading angle (radians around Y, facing +X) along the subterranean Dream Transit line. */
export function subAngle(x) {
  const dzdx = (subZ(x + 1.5) - subZ(x - 1.5)) / 3.0;
  return Math.atan2(-dzdx, 1);
}

/** District camera focus targets & bounds for crisp 1-click flights. */
export const DISTRICT_VIEWS = {
  overview:       { x: 0,   y: 4, z: 0,   dist: 245, yaw: 0.785, pitch: 0.62 },
  'section-13':   { x: -72, y: 4, z: 8,   dist: 108, yaw: 0.72,  pitch: 0.56 },
  'subang-pj':    { x: -18, y: 3, z: 12,  dist: 88,  yaw: 0.62,  pitch: 0.48 },
  'midvalley-okr':{ x: 24,  y: 3, z: -8,  dist: 94,  yaw: 0.85,  pitch: 0.52 },
  'kl-sentral':   { x: 64,  y: 3, z: 42,  dist: 106, yaw: 0.42,  pitch: 0.44 },
  'klcc-skyline': { x: 80,  y: 14, z: -48, dist: 120, yaw: 0.88, pitch: 0.42 },
};

/** Helper: merge an array of [rawGeo, ox, oy, oz, hex, rotY?, sx?, sy?, sz?] into 1 vertex-coloured BufferGeometry. */
export function mergeColoredParts(parts) {
  const geos = [];
  const col = new THREE.Color();
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  const e = new THREE.Euler();

  for (let i = 0; i < parts.length; i++) {
    const [rawGeo, ox, oy, oz, hex, rotY = 0, sx = 1, sy = 1, sz = 1] = parts[i];
    const g = rawGeo.index ? rawGeo.toNonIndexed() : rawGeo.clone();
    e.set(0, rotY, 0);
    q.setFromEuler(e);
    p.set(ox, oy, oz);
    s.set(sx, sy, sz);
    m.compose(p, q, s);
    g.applyMatrix4(m);
    if (!g.attributes.normal) g.computeVertexNormals();
    const count = g.attributes.position.count;
    col.setHex(hex);
    const arr = new Float32Array(count * 3);
    for (let k = 0; k < count; k++) {
      arr[k * 3] = col.r;
      arr[k * 3 + 1] = col.g;
      arr[k * 3 + 2] = col.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    if (g.attributes.uv) g.deleteAttribute('uv');
    geos.push(g);
  }
  const merged = BufferGeometryUtils.mergeBufferGeometries(geos, false);
  for (let i = 0; i < geos.length; i++) geos[i].dispose();
  return merged;
}

/** Build a curved flat ribbon along a parametric polyline pts = [[x, y, z], ...] with halfWidth. */
export function makeRibbonGeo(pts, halfWidth, yOffset = 0) {
  const pos = [];
  const norm = [];
  const uv = [];
  const idx = [];
  let dist = 0;
  for (let i = 0; i < pts.length; i++) {
    const cur = pts[i];
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    if (i > 0) dist += Math.hypot(cur[0] - prev[0], cur[2] - prev[2]);
    const dx = next[0] - prev[0];
    const dz = next[2] - prev[2];
    const len = Math.hypot(dx, dz) || 1;
    const nx = -dz / len;
    const nz = dx / len;
    pos.push(cur[0] - nx * halfWidth, cur[1] + yOffset, cur[2] - nz * halfWidth);
    pos.push(cur[0] + nx * halfWidth, cur[1] + yOffset, cur[2] + nz * halfWidth);
    norm.push(0, 1, 0, 0, 1, 0);
    uv.push(0, dist * 0.08, 1, dist * 0.08);
    if (i > 0) {
      const b = (i - 1) * 2;
      idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  return geo;
}

/** Crisp Malaysian overhead highway gantry CanvasTexture (blue #0047AB, strictly zero route 750 or real brands). */
function makeGantryTexture(line1, line2) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const g = c.getContext('2d');
  g.fillStyle = '#0047ab';
  g.fillRect(0, 0, 512, 160);
  g.strokeStyle = '#f8f5ef';
  g.lineWidth = 8;
  g.strokeRect(8, 8, 496, 144);
  g.fillStyle = '#ffffff';
  g.font = '800 44px "Overpass Variable", Arial, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(line1, 256, 60);
  g.fillStyle = '#ffb259';
  g.font = '700 30px "Atkinson Hyperlegible Next Variable", monospace';
  g.fillText(line2, 256, 114);
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

/** Playful sunlit Malaysian heritage shophouse facade texture (inspired directly by src/play3d.js!). */
function makeShophouseTexture(wallHex, shutterHex, signHex, signLabel) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = wallHex;
  g.fillRect(0, 0, 256, 256);

  // Upper floor louvred shutters & warm lit windows
  for (let i = 0; i < 3; i++) {
    const wx = 26 + i * 76;
    g.fillStyle = '#ffdf9e';
    g.fillRect(wx, 32, 48, 66);
    g.strokeStyle = '#fefbf5';
    g.lineWidth = 4;
    g.strokeRect(wx, 32, 48, 66);
    g.fillStyle = shutterHex;
    g.fillRect(wx - 8, 32, 8, 66);
    g.fillRect(wx + 48, 32, 8, 66);
  }
  // Multilingual Malaysian fascia signboard (generic names only, zero brands!)
  g.fillStyle = signHex;
  g.fillRect(14, 118, 228, 32);
  g.fillStyle = '#ffffff';
  g.font = '800 18px "Overpass Variable", Arial, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(signLabel, 128, 134);

  // Five-foot kaki lima arches on ground floor
  g.fillStyle = '#24303e';
  g.fillRect(0, 160, 256, 96);
  for (let i = 0; i < 2; i++) {
    const ax = 20 + i * 118;
    g.fillStyle = '#ffcb74';
    g.fillRect(ax + 12, 180, 76, 76);
    g.fillStyle = wallHex;
    g.fillRect(ax - 20, 158, 26, 98);
  }
  g.fillStyle = wallHex;
  g.fillRect(236, 158, 20, 98);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  return tex;
}

export function createKlangValleyWorld({ isPhone = false } = {}) {
  const root = new THREE.Group();
  root.name = 'klangValleyFloatingDiamond';

  // Shared clean matte-satin stylized materials (strictly Section 5 palette, zero purple/magenta/pink)
  const vcolMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0.04 });
  const vcolCrispMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.46, metalness: 0.24 });
  const vcolUnderMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.36,
    metalness: 0.16,
    emissive: new THREE.Color(0x0f6e6a),
    emissiveIntensity: 0.22,
  });
  const lrtDeckMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.72 });

  const roadMat = new THREE.MeshStandardMaterial({ color: 0x3b434f, roughness: 0.86, metalness: 0.05 });
  const riverMat = new THREE.MeshStandardMaterial({
    color: 0x3a8d99,
    roughness: 0.22,
    metalness: 0.25,
    transparent: true,
    opacity: 0.92,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x9ec8dc,
    roughness: 0.18,
    metalness: 0.48,
    emissive: new THREE.Color(0xffca7a),
    emissiveIntensity: 0.08,
  });
  const underGlassMat = new THREE.MeshStandardMaterial({
    color: 0x8fd6d1,
    roughness: 0.18,
    metalness: 0.32,
    emissive: new THREE.Color(0x52c7bc),
    emissiveIntensity: 0.42,
    transparent: true,
    opacity: 0.84,
  });
  const warmGlowMat = new THREE.MeshBasicMaterial({ color: 0xffd27d, toneMapped: false });
  const gantrySignMats = [];

  /* ── 1. Sculpted Stratified Floating Diamond Terrain Slab (1 merged draw!) ── */
  const slabParts = [];
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const cyl = (rt, rb, h, seg = 8) => new THREE.CylinderGeometry(rt, rb, h, seg);
  const cone = (r, h, seg = 8) => new THREE.ConeGeometry(r, h, seg);

  // Top grass meadow & sandstone bevel rim (236m x 236m)
  slabParts.push([box(236, 0.7, 236), 0, -0.35, 0, 0x7ea55d]);
  // Warm sandstone chamfered architectural border bevel
  slabParts.push([box(240, 0.48, 240), 0, -0.78, 0, 0xe2d6c2]);
  // Terracotta Malaysian laterite soil stratum (tapered inward)
  slabParts.push([box(232, 4.4, 232), 0, -3.2, 0, 0xb96c45]);
  // Deep slate-charcoal bedrock underside stepping cleanly into a floating diamond keel
  slabParts.push([box(218, 5.2, 218), 0, -8.0, 0, 0x344252]);
  slabParts.push([box(188, 4.2, 188), 0, -12.7, 0, 0x263240]);
  slabParts.push([box(144, 3.0, 144), 0, -16.2, 0, 0x1d2733]);

  // Rich ground color zoning patches across the 5 districts (sunlit diorama patchwork — never flat!)
  slabParts.push([box(66, 0.16, 86), -76, 0.04, -36, 0x89b165]);   // Shah Alam leafy Blue Mosque parklands
  slabParts.push([box(56, 0.16, 62), -72, 0.04, 42, 0x769a57]);    // Section 13 residential green
  slabParts.push([box(56, 0.16, 76), -18, 0.06, 46, 0xd8ccb7]);    // Subang/PJ warm sandstone taman grid
  slabParts.push([box(52, 0.16, 54), -18, 0.05, -42, 0x85ab63]);   // PJ north neighbourhood park
  slabParts.push([box(46, 0.16, 66), 66, 0.06, 20, 0xdfd4c0]);     // KL Sentral sandstone urban deck
  slabParts.push([box(54, 0.16, 74), 84, 0.06, -46, 0xd4c8b4]);    // KLCC urban plaza & podium base
  // Bukit Nanas emerald hill for Menara KL
  slabParts.push([cyl(10, 22, 6.5, 9), 62, 3.25, -78, 0x4f8a4b]);
  slabParts.push([cyl(7, 15, 4.2, 9), 62, 7.6, -78, 0x5c9a55]);

  // Layered Titiwangsa Mountain Ridges along the North-East rim of the diamond (cute faceted emerald peaks!)
  const peaks = [
    [-34, -104, 24, 15, 0x4b8756],
    [-8,  -106, 28, 22, 0x3b764d],
    [22,  -104, 32, 26, 0x2d6946],
    [52,  -106, 28, 21, 0x3d7b52],
    [88,  -104, 24, 18, 0x4b885a],
    [104, -84,  22, 16, 0x3c764e],
  ];
  peaks.forEach(([px, pz, r, h, hex], idx) => {
    slabParts.push([cone(r, h, 6), px, h * 0.5, pz, hex, idx * 0.5]);
  });

  // Section 13 circular roundabout stadium park
  slabParts.push([cyl(13, 13.8, 0.35, 16), -68, 0.18, -8, 0xe4d9c6]);
  slabParts.push([cyl(10.5, 10.5, 0.48, 16), -68, 0.24, -8, 0x4fa05a]);

  const slabMesh = new THREE.Mesh(mergeColoredParts(slabParts), vcolMat);
  slabMesh.receiveShadow = true;
  slabMesh.castShadow = !isPhone;
  root.add(slabMesh);

  /* ── 2. Curving Federal Highway (Intact in 2026 & 2036!) + Blue Malaysian Overhead Gantries ── */
  const hwyPts = [];
  for (let x = -115; x <= 115; x += 6) {
    hwyPts.push([x, 0.22, highwayZ(x)]);
  }
  const hwyMesh = new THREE.Mesh(makeRibbonGeo(hwyPts, 9.8, 0), roadMat);
  hwyMesh.receiveShadow = true;
  root.add(hwyMesh);

  // Crisp centre median & white lane dashes along Federal Highway + side taman roads (1 merged draw)
  const roadMarkParts = [];
  for (let x = -112; x <= 112; x += 8) {
    const z = highwayZ(x);
    const ang = highwayAngle(x);
    roadMarkParts.push([box(4.2, 0.16, 0.65), x, 0.28, z, 0xd8d2c6, ang]);
    roadMarkParts.push([box(3.0, 0.06, 0.22), x, 0.26, z - 3.6, 0xf6f3ec, ang]);
    roadMarkParts.push([box(3.0, 0.06, 0.22), x, 0.26, z + 3.6, 0xf6f3ec, ang]);
  }
  // Local taman & feeder streets (Subang/PJ residential street, Section 13 loop, KL Sentral link)
  roadMarkParts.push([box(8.5, 0.18, 66), -16, 0.15, 48, 0x444c58]);   // Subang/PJ taman street
  roadMarkParts.push([box(52, 0.18, 7.5), -68, 0.15, 14, 0x444c58]);   // Section 13 feeder
  roadMarkParts.push([box(8.0, 0.18, 64), 64, 0.15, 42, 0x444c58]);    // KL Sentral station avenue
  roadMarkParts.push([box(54, 0.18, 7.5), 78, 0.15, -36, 0x444c58]);   // KLCC boulevard
  const roadMarkMesh = new THREE.Mesh(mergeColoredParts(roadMarkParts), vcolMat);
  roadMarkMesh.receiveShadow = true;
  root.add(roadMarkMesh);

  // 3 Authentic Blue Malaysian Overhead Highway Gantries ("SHAH ALAM · PJ · KL SENTRAL")
  const gantrySteelParts = [];
  const gantrySpecs = [
    { x: -64, l1: 'SHAH ALAM · S13', l2: 'LEBUHRAYA PERSEKUTUAN' },
    { x: -10, l1: 'PJ · SUBANG JAYA', l2: 'KL SENTRAL →' },
    { x: 46,  l1: 'KL SENTRAL · KLCC', l2: 'LALUAN BAS & LRT' },
  ];
  const gantryGeo = new THREE.PlaneGeometry(15.5, 4.4);
  gantrySpecs.forEach(({ x, l1, l2 }) => {
    const z = highwayZ(x);
    const ang = highwayAngle(x);
    const cos = Math.cos(ang), sin = Math.sin(ang);
    // Left & right gantry pillars + truss beam
    gantrySteelParts.push([box(0.55, 7.4, 0.55), x - sin * 10.6, 3.7, z - cos * 10.6, 0x7c8691, ang]);
    gantrySteelParts.push([box(0.55, 7.4, 0.55), x + sin * 10.6, 3.7, z + cos * 10.6, 0x7c8691, ang]);
    gantrySteelParts.push([box(0.65, 0.65, 21.8), x, 7.1, z, 0x8e98a3, ang]);

    const signMat = new THREE.MeshBasicMaterial({ map: makeGantryTexture(l1, l2), side: THREE.FrontSide });
    gantrySignMats.push(signMat);
    // Two back-to-back FrontSide boards so text reads cleanly & un-mirrored from BOTH Ride-Along Bus (-X->+X) AND Diamond Overview (+X)!
    const boardEast = new THREE.Mesh(gantryGeo, signMat);
    boardEast.position.set(x - cos * 0.22, 6.9, z + sin * 0.22);
    boardEast.rotation.y = ang - Math.PI / 2;
    const boardWest = new THREE.Mesh(gantryGeo, signMat);
    boardWest.position.set(x + cos * 0.22, 6.9, z - sin * 0.22);
    boardWest.rotation.y = ang + Math.PI / 2;
    root.add(boardEast, boardWest);
  });
  root.add(new THREE.Mesh(mergeColoredParts(gantrySteelParts), vcolCrispMat));

  /* ── 3. Winding Klang River + Terraced Riverbanks ── */
  const riverPts = [];
  for (let z = -114; z <= 114; z += 6) {
    riverPts.push([riverX(z), 0.14, z]);
  }
  const riverMesh = new THREE.Mesh(makeRibbonGeo(riverPts, 6.2, 0), riverMat);
  riverMesh.renderOrder = 1;
  root.add(riverMesh);

  // Highway & LRT bridge decks cleanly crossing over Klang River
  const bridgeParts = [];
  const rxHwy = riverX(highwayZ(22));
  bridgeParts.push([box(18, 0.7, 21.6), rxHwy, 0.36, highwayZ(rxHwy), 0xc9c2b6, highwayAngle(rxHwy)]);
  root.add(new THREE.Mesh(mergeColoredParts(bridgeParts), vcolMat));

  /* ── 4. Iconic Malaysian Architecture & Landmarks (Batched for minimal draws!) ── */
  const landmarkParts = [];
  const glassParts = [];

  // 4A. Sultan Salahuddin Abdul Aziz Shah (Shah Alam Blue Mosque) at (-78, 0, -48)
  {
    const mx = -78, mz = -48;
    // White sandstone stepped plinth & courtyard
    landmarkParts.push([box(30, 1.0, 30), mx, 0.5, mz, 0xeae2d2]);
    // Main prayer hall with arched cream facade
    landmarkParts.push([box(21, 7.2, 21), mx, 4.6, mz, 0xf7f3ea]);
    // Silver-sandstone collar drum
    landmarkParts.push([cyl(8.2, 8.6, 3.2, 16), mx, 9.6, mz, 0xd8dfe6]);
    // Iconic Cobalt Blue Dome (#0047AB)
    const domeGeo = new THREE.SphereGeometry(8.1, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56);
    landmarkParts.push([domeGeo, mx, 10.6, mz, 0x0047ab]);
    landmarkParts.push([cone(0.55, 3.2, 6), mx, 19.8, mz, 0xc9a24a]); // brass crescent finial
    // 4 Slender Minarets with cobalt spire caps
    [[-12, -12], [12, -12], [-12, 12], [12, 12]].forEach(([dx, dz]) => {
      landmarkParts.push([cyl(0.95, 1.25, 22, 8), mx + dx, 11.5, mz + dz, 0xf7f3ea]);
      landmarkParts.push([cyl(1.45, 1.45, 0.8, 8), mx + dx, 18.6, mz + dz, 0x0047ab]);
      landmarkParts.push([cone(1.15, 4.2, 8), mx + dx, 24.5, mz + dz, 0x0047ab]);
      landmarkParts.push([cone(0.25, 1.5, 6), mx + dx, 27.2, mz + dz, 0xc9a24a]);
    });
  }

  // 4B. Dignified Neighbourhood Surau in PJ/Subang (-24, 0, -42)
  {
    const sx = -24, sz = -42;
    landmarkParts.push([box(11, 0.5, 10), sx, 0.25, sz, 0xe5dac6]);
    landmarkParts.push([box(8.8, 4.2, 7.8), sx, 2.6, sz, 0xf8f4ec]);
    landmarkParts.push([box(9.8, 0.5, 8.8), sx, 4.9, sz, 0x0f6e6a]);
    landmarkParts.push([new THREE.SphereGeometry(2.6, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), sx, 5.1, sz, 0x0f6e6a]);
    landmarkParts.push([cone(0.25, 1.4, 6), sx, 8.2, sz, 0xc9a24a]);
  }

  // 4C. Malaysian School Padang & Gate beside Subang/PJ 30 km/h taman street (-4, 0, +48)
  {
    const px = -2, pz = 48;
    landmarkParts.push([box(14, 0.16, 20), px + 6, 0.14, pz, 0x4ea358]); // lush green padang
    // School classroom block (cream walls + terracotta roof)
    landmarkParts.push([box(12, 4.8, 5.2), px + 6, 2.5, pz - 12, 0xf5efe2]);
    landmarkParts.push([box(12.8, 0.9, 6.0), px + 6, 5.2, pz - 12, 0xb85838]);
    // Entrance arch pillars facing taman street
    landmarkParts.push([box(0.65, 3.6, 0.65), px - 2.2, 1.8, pz - 2.6, 0x0047ab]);
    landmarkParts.push([box(0.65, 3.6, 0.65), px - 2.2, 1.8, pz + 2.6, 0x0047ab]);
    landmarkParts.push([box(0.8, 0.7, 6.2), px - 2.2, 3.8, pz, 0x0047ab]);
    // Compact padang goalposts
    landmarkParts.push([box(0.18, 1.6, 3.2), px + 11.2, 0.9, pz, 0xf8f6f0]);
  }

  // 4D. Terracotta-Roofed Malaysian Rumah Teres (Section 13 + Subang/PJ Taman)
  const addTerraceRow = (cx, cz, count, rotY = 0) => {
    const houseColors = [0xf5ecdc, 0xebd8be, 0xdfeadf, 0xf2e4cc];
    const roofColors = [0xb85838, 0xc76442, 0xa84d31];
    const cos = Math.cos(rotY), sin = Math.sin(rotY);
    for (let i = 0; i < count; i++) {
      const off = (i - (count - 1) * 0.5) * 5.2;
      const hx = cx + cos * off;
      const hz = cz - sin * off;
      landmarkParts.push([box(4.8, 4.2, 7.6), hx, 2.1, hz, houseColors[i % houseColors.length], rotY]);
      // Front car porch awning
      landmarkParts.push([box(4.8, 0.28, 2.4), hx + sin * 4.6, 2.2, hz + cos * 4.6, 0xd4c8b4, rotY]);
      // Cute pitched terracotta roof prism
      landmarkParts.push([box(5.1, 1.1, 8.2), hx, 4.65, hz, roofColors[i % roofColors.length], rotY]);
      landmarkParts.push([box(4.6, 0.9, 5.2), hx, 5.5, hz, roofColors[(i + 1) % roofColors.length], rotY]);
    }
  };
  // Section 13 rumah teres
  addTerraceRow(-82, 10, 5, 0);
  addTerraceRow(-82, 24, 5, 0);
  addTerraceRow(-48, -32, 4, Math.PI * 0.5);
  // Subang/PJ taman houses beside the 30 km/h crossing street
  addTerraceRow(-30, 44, 5, Math.PI * 0.5);
  addTerraceRow(-30, 74, 4, Math.PI * 0.5);

  // 4E. Mid Valley Riverside Commercial Cluster (+32, 0, -44)
  {
    const vx = 34, vz = -46;
    landmarkParts.push([box(24, 6.2, 18), vx, 3.1, vz, 0xeadfce]);
    landmarkParts.push([box(18, 4.4, 14), vx + 2, 8.4, vz - 1, 0xf2e8d9]);
    landmarkParts.push([box(9, 16, 9), vx - 6, 8.0, vz - 4, 0xdcd0be]);
    glassParts.push([box(9.2, 13, 9.2), vx - 6, 8.5, vz - 4, 0x8bb9d0]);
    landmarkParts.push([box(8, 12, 8), vx + 8, 6.0, vz + 3, 0xe3d6c2]);
    glassParts.push([box(8.2, 9.5, 8.2), vx + 8, 6.4, vz + 3, 0x8bb9d0]);
  }

  // 4F. KL City Centre Iconic Skyline (KLCC Twin Towers, Merdeka 118, Exchange 106, Menara KL)
  // KLCC Petronas Twin Towers (+88, 0, -68)
  {
    const kx = 88, kz = -68;
    landmarkParts.push([box(22, 4.2, 13), kx, 2.1, kz, 0xe5dac6]); // Suria podium
    [-6.2, 6.2].forEach((dx) => {
      glassParts.push([cyl(4.0, 4.6, 20, 8), kx + dx, 14.0, kz, 0xb8d6e6]);
      glassParts.push([cyl(3.2, 3.8, 13, 8), kx + dx, 30.5, kz, 0xc7e0ee]);
      glassParts.push([cyl(2.0, 2.8, 8, 8), kx + dx, 41.0, kz, 0xd8ebf5]);
      landmarkParts.push([cone(1.6, 6.5, 8), kx + dx, 48.2, kz, 0xe6eef4]);
      landmarkParts.push([cyl(0.22, 0.35, 8.5, 6), kx + dx, 55.2, kz, 0xf2f6fa]);
    });
    // Iconic double-deck Skybridge + angled support struts
    landmarkParts.push([box(11.6, 1.4, 2.2), kx, 24.5, kz, 0xe6eef4]);
    landmarkParts.push([box(11.6, 0.5, 1.4), kx, 22.8, kz, 0xc8d8e4]);
  }

  // Merdeka 118 (+74, 0, -34) — faceted crystalline blue-silver silhouette + tall spire
  {
    const mx = 74, mz = -34;
    landmarkParts.push([box(14, 4.5, 14), mx, 2.25, mz, 0xdfd5c5]);
    glassParts.push([cyl(5.2, 7.0, 26, 5), mx, 17.5, mz, 0x7fa9c4, 0.4]);
    glassParts.push([cyl(3.2, 5.0, 18, 5), mx, 39.5, mz, 0x9bc1d8, 0.6]);
    landmarkParts.push([cone(3.1, 10.5, 4), mx, 53.6, mz, 0xc7dde9, 0.25]);
    landmarkParts.push([cyl(0.24, 0.55, 16.5, 6), mx + 0.6, 65.5, mz, 0xf2f6fa]);
  }

  // Exchange 106 / TRX (+96, 0, -18) — stepped crystal shaft + warm brass-lit crown
  {
    const tx = 96, tz = -18;
    landmarkParts.push([box(14, 3.6, 14), tx, 1.8, tz, 0xe2d8c7]);
    glassParts.push([box(9.8, 30, 9.8), tx, 18.6, tz, 0x8db3c9]);
    landmarkParts.push([box(10.1, 0.9, 10.1), tx, 34.0, tz, 0xc9a24a]);
    glassParts.push([cyl(3.6, 5.8, 10.5, 4), tx, 39.6, tz, 0xffe09c, Math.PI * 0.25]);
  }

  // Menara KL (+62, 10, -78) atop Bukit Nanas hill
  {
    const nx = 62, ny = 9.5, nz = -78;
    landmarkParts.push([cyl(1.5, 2.2, 22, 10), nx, ny + 11, nz, 0xf2ede3]);
    landmarkParts.push([cyl(4.4, 3.4, 3.6, 10), nx, ny + 23.5, nz, 0xe8dfd0]);
    glassParts.push([cyl(4.5, 4.5, 1.5, 10), nx, ny + 23.6, nz, 0x7cb0c9]);
    landmarkParts.push([cyl(2.2, 4.0, 2.6, 10), nx, ny + 26.6, nz, 0xc9a24a]);
    landmarkParts.push([cyl(0.26, 0.65, 12, 6), nx, ny + 33.8, nz, 0xd92332]);
  }

  // Supporting KL mid-rise skyline cluster framing KLCC/TRX (cute pastel-sandstone & teal towers)
  [
    [82, -52, 8, 18, 8, 0xeae0cf],
    [102, -46, 9, 22, 8, 0xdde5e8],
    [76, -64, 7, 15, 7, 0xf0e4d2],
    [98, -60, 8, 20, 8, 0xd6e2e6],
    [86, -24, 8, 16, 8, 0xe8dcc8],
    [102, -2, 8, 14, 9, 0xe3d8c6],
  ].forEach(([bx, bz, bw, bh, bd, hex]) => {
    landmarkParts.push([box(bw, bh, bd), bx, bh * 0.5, bz, hex]);
    glassParts.push([box(bw + 0.2, bh * 0.72, bd + 0.2), bx, bh * 0.54, bz, 0x9ac1d6]);
  });

  const landmarkMesh = new THREE.Mesh(mergeColoredParts(landmarkParts), vcolMat);
  landmarkMesh.castShadow = !isPhone;
  landmarkMesh.receiveShadow = true;
  root.add(landmarkMesh);

  const glassMesh = new THREE.Mesh(mergeColoredParts(glassParts), glassMat);
  glassMesh.castShadow = false;
  root.add(glassMesh);

  /* ── 5. Playful Malaysian Kaki Lima Shophouse Rows (Play3D style CanvasTextures!) ── */
  const shopMatA = new THREE.MeshStandardMaterial({ map: makeShophouseTexture('#f3e7d4', '#0e7c59', '#0f6e6a', 'KOPITIAM · 茶室'), roughness: 0.84 });
  const shopMatB = new THREE.MeshStandardMaterial({ map: makeShophouseTexture('#e8d8bd', '#0047ab', '#0047ab', 'KEDAI BUKU · کتاب'), roughness: 0.84 });
  const shopMatC = new THREE.MeshStandardMaterial({ map: makeShophouseTexture('#dce7df', '#b85838', '#d92332', 'RESTORAN · உணவகம்'), roughness: 0.84 });
  const shopRoofParts = [];
  const shopGeo = new THREE.BoxGeometry(14, 6.8, 7.2);

  const shophousePlacements = [
    [-36, highwayZ(-36) - 18, highwayAngle(-36), shopMatA],
    [-18, highwayZ(-18) - 18, highwayAngle(-18), shopMatB],
    [0,   highwayZ(0) - 18,   highwayAngle(0),   shopMatC],
    [-34, highwayZ(-34) + 18, highwayAngle(-34) + Math.PI, shopMatB],
    [-16, highwayZ(-16) + 18, highwayAngle(-16) + Math.PI, shopMatA],
    [4,   highwayZ(4) + 18,   highwayAngle(4) + Math.PI,   shopMatC],
    [48,  highwayZ(48) - 18,  highwayAngle(48),  shopMatA],
    [66,  highwayZ(66) - 18,  highwayAngle(66),  shopMatB],
  ];
  // Group shophouse bodies by material into 3 merged meshes (only 3 draws for ALL shophouses!)
  const shopBuckets = new Map([[shopMatA, []], [shopMatB, []], [shopMatC, []]]);
  const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _e4 = new THREE.Euler(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3(1, 1, 1);
  shophousePlacements.forEach(([sx, sz, ry, mat], idx) => {
    const g = shopGeo.clone();
    _e4.set(0, ry, 0); _q4.setFromEuler(_e4); _p4.set(sx, 3.4, sz);
    _m4.compose(_p4, _q4, _s4);
    g.applyMatrix4(_m4);
    shopBuckets.get(mat).push(g);
    // Cute pitched terracotta roof + mamak striped awning on front
    shopRoofParts.push([box(14.5, 1.0, 7.8), sx, 7.2, sz, idx % 2 ? 0xb85838 : 0xc76442, ry]);
    shopRoofParts.push([box(13.6, 0.75, 5.0), sx, 8.0, sz, 0xa84d31, ry]);
    // Five-foot walkway sandstone apron
    shopRoofParts.push([box(14.8, 0.25, 2.8), sx - Math.sin(ry) * 4.6, 0.14, sz + Math.cos(ry) * 4.6, 0xe2d6c2, ry]);
  });
  shopGeo.dispose();
  shopBuckets.forEach((geos, mat) => {
    if (!geos.length) return;
    const merged = BufferGeometryUtils.mergeBufferGeometries(geos, false);
    geos.forEach((g) => g.dispose());
    const m = new THREE.Mesh(merged, mat);
    m.castShadow = !isPhone;
    m.receiveShadow = true;
    root.add(m);
  });
  const shopRoofMesh = new THREE.Mesh(mergeColoredParts(shopRoofParts), vcolMat);
  shopRoofMesh.castShadow = !isPhone;
  shopRoofMesh.receiveShadow = true;
  root.add(shopRoofMesh);

  /* ── 6. Elevated LRT Kelana Jaya Viaduct (gracefully curving into KL Sentral) ── */
  const lrtParts = [];
  const lrtPts = [];
  for (let x = -54; x <= 96; x += 6) {
    lrtPts.push([x, 7.4, lrtZ(x)]);
  }
  const lrtDeckMesh = new THREE.Mesh(makeRibbonGeo(lrtPts, 2.6, 0), lrtDeckMat);
  lrtDeckMesh.castShadow = !isPhone;
  lrtDeckMesh.receiveShadow = true;
  root.add(lrtDeckMesh);

  for (let x = -48; x <= 92; x += 14) {
    const z = lrtZ(x);
    lrtParts.push([cyl(0.75, 0.95, 7.2, 8), x, 3.6, z, 0xd4cdc1]);
    lrtParts.push([box(1.4, 0.6, 4.6), x, 7.1, z, 0xc7bfb2]);
  }
  root.add(new THREE.Mesh(mergeColoredParts(lrtParts), vcolMat));

  /* ── 7. FULL SUBTERRANEAN DREAM TRANSIT NETWORK (Revealed Live via X-Ray Mode! NO sliced rim!) ── */
  // Whole solid Floating Diamond above; beneath y = -11..-4m runs the real teal & brass underground line!
  const undergroundGroup = new THREE.Group();
  undergroundGroup.name = 'dreamTransitUnderground';
  const underParts = [];
  const underGlowParts = [];
  const underGlassParts = [];

  // Twin curved bored tunnel decks + teal arch ribs from Shah Alam edge (-76) -> Subang/PJ (-22) -> KL Sentral (+60) -> KLCC (+92)
  const trackCurveA = [];
  const trackCurveB = [];
  for (let x = -78; x <= 94; x += 6) {
    const zc = subZ(x);
    const ang = subAngle(x);
    const nx = Math.sin(ang);
    const nz = Math.cos(ang);
    trackCurveA.push(new THREE.Vector3(x - nx * 2.4, -8.8, zc - nz * 2.4));
    trackCurveB.push(new THREE.Vector3(x + nx * 2.4, -8.8, zc + nz * 2.4));
    // Periodic Transit Teal tunnel structural arch rings so X-Ray silhouette reads unmistakably as bored tunnels!
    if (Math.abs(x % 12) < 1) {
      underParts.push([box(1.0, 4.6, 10.2), x, -7.8, zc, 0x0f6e6a, ang]);
      underParts.push([box(1.2, 0.65, 10.6), x, -5.2, zc, 0xc9a24a, ang]);
    }
  }
  const tubeGeoA = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trackCurveA), 36, 1.85, 8, false);
  const tubeGeoB = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trackCurveB), 36, 1.85, 8, false);
  const tunnelTubeMat = new THREE.MeshStandardMaterial({
    color: 0x0f6e6a,
    roughness: 0.42,
    metalness: 0.2,
    emissive: new THREE.Color(0x0b4f4c),
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  });
  const tubeMeshA = new THREE.Mesh(tubeGeoA, tunnelTubeMat);
  const tubeMeshB = new THREE.Mesh(tubeGeoB, tunnelTubeMat);
  tubeMeshA.renderOrder = 6;
  tubeMeshB.renderOrder = 6;
  undergroundGroup.add(tubeMeshA, tubeMeshB);

  // Underground twin trackbed slab ribbon
  const subPts = [];
  for (let x = -78; x <= 94; x += 6) subPts.push([x, -10.4, subZ(x)]);
  const trackBed = new THREE.Mesh(makeRibbonGeo(subPts, 5.2, 0), new THREE.MeshStandardMaterial({ color: 0x1e2c3a, roughness: 0.72 }));
  trackBed.renderOrder = 5;
  undergroundGroup.add(trackBed);

  // 3 Luminous Subterranean Stations (Subang/PJ -22, KL Sentral +60, KLCC +88) with Brass columns, PSDs, Escalators & Step-Free Lift Shafts rising to surface pavilions!
  const underStations = [
    { x: -22, len: 24, name: 'Subang/PJ' },
    { x: 60,  len: 30, name: 'KL Sentral' },
    { x: 88,  len: 22, name: 'KLCC' },
  ];
  underStations.forEach(({ x, len }) => {
    const z = subZ(x);
    const ang = subAngle(x);
    const cos = Math.cos(ang), sin = Math.sin(ang);
    // Warm cream island platform + golden tactile edge strips + teal vault canopy
    underParts.push([box(len, 1.1, 11.4), x, -10.2, z, 0xede3cf, ang]);
    underParts.push([box(len, 0.25, 0.7), x - sin * 4.9, -9.55, z - cos * 4.9, 0xffb259, ang]);
    underParts.push([box(len, 0.25, 0.7), x + sin * 4.9, -9.55, z + cos * 4.9, 0xffb259, ang]);
    underParts.push([box(len + 1.6, 0.9, 12.2), x, -4.4, z, 0x0f6e6a, ang]);
    underParts.push([box(len + 2.0, 0.45, 12.6), x, -3.8, z, 0xc9a24a, ang]);
    // Brass concourse columns along the platform
    for (let dx = -len * 0.36; dx <= len * 0.36 + 0.1; dx += len * 0.24) {
      underParts.push([box(0.65, 5.4, 0.65), x + cos * dx, -7.2, z - sin * dx, 0xc9a24a, ang]);
    }
    // Glowing ceiling light strip + Platform Screen Doors
    underGlowParts.push([box(len - 2.4, 0.35, 1.2), x, -5.0, z, 0xffe09c, ang]);
    underGlassParts.push([box(len - 3.0, 2.5, 0.24), x - sin * 4.2, -8.3, z - cos * 4.2, 0x8fd6d1, ang]);
    underGlassParts.push([box(len - 3.0, 2.5, 0.24), x + sin * 4.2, -8.3, z + cos * 4.2, 0x8fd6d1, ang]);

    // Step-Free Vertical Glass & Brass Lift Shaft rising straight from -10m platform up to a street-level teal pavilion!
    const lx = x + cos * 3.5;
    const lz = z - sin * 3.5;
    underGlassParts.push([box(2.8, 12.6, 2.8), lx, -3.4, lz, 0x8fd6d1, ang]);
    underParts.push([box(0.35, 13.0, 0.35), lx - 1.35, -3.4, lz - 1.35, 0xc9a24a, ang]);
    underParts.push([box(0.35, 13.0, 0.35), lx + 1.35, -3.4, lz + 1.35, 0xc9a24a, ang]);
    // Diagonal brass escalator spine connecting concourse to street level
    underParts.push([box(7.5, 0.9, 2.2), x - cos * 4.5, -4.8, z + sin * 4.5, 0xc9a24a, ang]);
    // Street-level teal & brass Transit Entrance Pavilion (always crisp & opaque above ground too!)
    underParts.push([box(7.6, 0.5, 5.8), lx, 3.1, lz, 0x0f6e6a, ang]);
    underParts.push([box(7.8, 0.28, 6.0), lx, 3.45, lz, 0xc9a24a, ang]);
    underParts.push([box(0.42, 3.0, 0.42), lx - 3.2, 1.6, lz - 2.3, 0xc9a24a, ang]);
    underParts.push([box(0.42, 3.0, 0.42), lx + 3.2, 1.6, lz + 2.3, 0xc9a24a, ang]);
  });

  const underArchMesh = new THREE.Mesh(mergeColoredParts(underParts), vcolUnderMat);
  const underGlowMesh = new THREE.Mesh(mergeColoredParts(underGlowParts), warmGlowMat);
  const underGlassMesh = new THREE.Mesh(mergeColoredParts(underGlassParts), underGlassMat);
  underArchMesh.renderOrder = 7;
  underGlowMesh.renderOrder = 8;
  underGlassMesh.renderOrder = 7;
  undergroundGroup.add(underArchMesh, underGlowMesh, underGlassMesh);
  root.add(undergroundGroup);

  /* ── 8. Cute Instanced Multi-Tier Spreading Pokok Hujan-Hujan Rain Trees (2 draws for whole valley!) ── */
  const treeSpots = [];
  // Permanent background Malaysian greenery (Shah Alam parklands, Titiwangsa foothills, Bukit Nanas, taman verges)
  const addTree = (x, z, s = 1.0, is2036 = false) => {
    if (Math.abs(x) > 110 || Math.abs(z) > 110) return;
    if (Math.abs(z - highwayZ(x)) < 11.5) return; // keep clear of Federal Highway asphalt
    if (Math.abs(x - riverX(z)) < 7.8) return;    // keep clear of river water
    treeSpots.push({ x, z, s, is2036, ry: (x * 0.37 + z * 0.53) % 6.28 });
  };
  // Shah Alam Blue Mosque & Stadium parklands (permanent lush greenery)
  [
    [-98, -74, 1.15], [-92, -52, 1.0], [-56, -64, 1.1], [-52, -44, 0.95],
    [-94, -18, 1.05], [-76, -12, 0.9], [-60, -14, 0.95], [-66, 2, 0.9],
    [-98, 28, 1.05], [-96, 62, 1.15], [-56, 72, 1.0],
    // Bukit Nanas & Titiwangsa foothills
    [48, -82, 1.1], [54, -68, 1.0], [72, -88, 1.15], [32, -86, 1.1],
    [6, -86, 1.05], [-22, -84, 1.0], [-48, -88, 1.1],
    // PJ / Subang taman pockets
    [-36, -54, 0.95], [-10, -56, 1.0], [-42, 58, 0.95], [-6, 74, 1.0],
    // KLCC Park pocket
    [82, -84, 1.1], [96, -80, 1.0], [104, -34, 0.95],
  ].forEach(([x, z, s]) => addTree(x, z, s, false));

  // 2036 Boulevard, Riverbank & Shared Park spreading rain trees (framed cleanly along kaki lima verge, clear of bus lane!)
  for (let x = -96; x <= 96; x += 16) {
    addTree(x, highwayZ(x) - 15.8, 0.92, true);
    addTree(x + 7, highwayZ(x + 7) + 15.8, 0.92, true);
  }
  for (let z = -88; z <= 88; z += 18) {
    addTree(riverX(z) - 9.8, z, 1.0, true);
    addTree(riverX(z) + 9.8, z + 8, 0.95, true);
  }
  // Section 13 Shared Park canopy ring
  [[-86, 42, 1.05], [-58, 42, 1.05], [-72, 28, 1.0], [-72, 56, 1.0], [-84, 54, 0.95], [-60, 54, 0.95]].forEach(([x, z, s]) => addTree(x, z, s, true));

  // Build 1 merged stylized cute rain-tree geometry (trunk + 3 rounded sunlit emerald canopy puffs!)
  const rainTreeGeo = mergeColoredParts([
    [cyl(0.32, 0.55, 3.6, 7), 0, 1.8, 0, 0x6b4b32],
    [new THREE.DodecahedronGeometry(3.2, 1), 0, 4.9, 0, 0x1f754c, 0, 1.25, 0.68, 1.25],
    [new THREE.DodecahedronGeometry(2.3, 1), 1.6, 5.4, 1.0, 0x2f8f5c, 0.5, 1.15, 0.7, 1.15],
    [new THREE.DodecahedronGeometry(2.2, 1), -1.5, 5.2, -0.9, 0x3ba065, 1.1, 1.12, 0.68, 1.12],
  ]);
  const treeInst = new THREE.InstancedMesh(rainTreeGeo, vcolMat, treeSpots.length);
  treeInst.castShadow = !isPhone;
  treeInst.receiveShadow = true;
  root.add(treeInst);

  const tmpDummy = new THREE.Object3D();
  function syncTrees(year36, canopyScale = 1) {
    const k36 = Math.max(0, Math.min(1, year36));
    for (let i = 0; i < treeSpots.length; i++) {
      const t = treeSpots[i];
      const sc = t.is2036 ? t.s * k36 * canopyScale : t.s;
      tmpDummy.position.set(t.x, 0.12, t.z);
      tmpDummy.rotation.set(0, t.ry, 0);
      tmpDummy.scale.setScalar(sc > 0.03 ? sc : 0.0001);
      tmpDummy.updateMatrix();
      treeInst.setMatrixAt(i, tmpDummy.matrix);
    }
    treeInst.instanceMatrix.needsUpdate = true;
  }
  syncTrees(1, 1);

  // Collect surface materials that smoothly shift into crisp architectural X-Ray ghost mode when setXrayFactor(xT > 0)
  const xraySurfaceMats = [
    { mat: vcolMat, baseOp: 1.0, xrayOp: 0.18 },
    { mat: vcolCrispMat, baseOp: 1.0, xrayOp: 0.20 },
    { mat: lrtDeckMat, baseOp: 1.0, xrayOp: 0.22 },
    { mat: roadMat, baseOp: 1.0, xrayOp: 0.22 },
    { mat: riverMat, baseOp: 0.92, xrayOp: 0.24, keepTransparent: true },
    { mat: glassMat, baseOp: 1.0, xrayOp: 0.16 },
    { mat: shopMatA, baseOp: 1.0, xrayOp: 0.18 },
    { mat: shopMatB, baseOp: 1.0, xrayOp: 0.18 },
    { mat: shopMatC, baseOp: 1.0, xrayOp: 0.18 },
    ...gantrySignMats.map((m) => ({ mat: m, baseOp: 1.0, xrayOp: 0.20 })),
  ];
  let lastXray = -1;
  function setXrayFactor(xT) {
    const k = Math.max(0, Math.min(1, xT));
    if (Math.abs(k - lastXray) < 0.004) return;
    lastXray = k;
    const isGhost = k > 0.02;
    for (let i = 0; i < xraySurfaceMats.length; i++) {
      const e = xraySurfaceMats[i];
      const targetOp = e.baseOp + (e.xrayOp - e.baseOp) * k;
      const wantTrans = e.keepTransparent || isGhost;
      if (e.mat.transparent !== wantTrans) {
        e.mat.transparent = wantTrans;
        e.mat.needsUpdate = true;
      }
      e.mat.opacity = targetOp;
      e.mat.depthWrite = !isGhost;
    }
    // Keep underground Dream Transit network brightly lit & crisp right through the translucent surface!
    vcolUnderMat.emissiveIntensity = 0.22 + k * 0.55;
    tunnelTubeMat.opacity = 0.42 + k * 0.30;
  }

  return {
    root,
    roadMat,
    riverMat,
    glassMat,
    vcolMat,
    undergroundGroup,
    syncTrees,
    setXrayFactor,
    setYearMood(yearT, nightK = 0) {
      // River clears from murky grey-green (2026) to fresh tropical teal (2036)
      const r26 = new THREE.Color(0x5d726c);
      const r36 = new THREE.Color(0x2f93a3);
      riverMat.color.copy(r26).lerp(r36, yearT);
      // Warm city windows gently glow at golden hour / night
      glassMat.emissiveIntensity = 0.06 + nightK * 0.62;
    },
  };
}

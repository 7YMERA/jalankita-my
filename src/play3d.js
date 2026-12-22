import * as THREE from 'three';
import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { AnimatedLife } from './builder/animatedLife.js';
import { NightDetails } from './builder/nightDetails.js';
import { loadKit, getKit, ModelSet, VariantSet, GLOW } from './builder/cuteKit.js';
import { buildElements, normalizeElements, makeElementMaterials, stopSwing, stopCentres, tunnelY, zebraZs, TUN, LRT } from './play3d-elements.js';

/**
 * Jalan Kita — Live 3D 36-Metre Malaysian Street Designer (Slice R3-1)
 *
 * Self-contained Three.js 0.128 interactive cross-section diorama:
 *   - Real 36.0 m right-of-way (18.0 m per direction, left-hand Malaysian traffic).
 *   - Dynamically rebuilds car lanes, dedicated cobalt bus lane + island stop,
 *     amber motorbike lane, emerald protected bike track, 1.2 m green noise wall,
 *     shaded kaki lima + spreading rain trees, and flanking heritage shophouses.
 *   - Batched static geometry (1 draw per material) + InstancedMesh animated
 *     vehicles & pedestrians -> ~35-55 draw calls (<120 target), <25k tris,
 *     zero per-frame allocations, prefers-reduced-motion parity, strict Section 5
 *     palette (zero purple/magenta/pink).
 */

export const ROW_TOTAL = 36.0;
export const ROW_HALF = 18.0;
export const MEDIAN_HALF = 0.2;

export const WIDTHS = {
  car: 3.2,
  wall: 0.8,
  bus: 3.5,
  moto: 3.3,
  bike: 1.5 // 1.5 m protected track per side = 3.0 m total corridor bike space
};

export function computeLayout(cfg) {
  const cars = Math.max(1, Math.min(4, Math.round(cfg.cars || 2)));
  const walk = Math.max(1.5, Math.min(6.0, Number(cfg.walk) || 2.3));
  const bus = Boolean(cfg.bus);
  const moto = Boolean(cfg.moto);
  const bike = Boolean(cfg.bike);
  const wall = Boolean(cfg.wall);

  let x = MEDIAN_HALF;
  const carIn = x;
  const carOut = x + cars * WIDTHS.car;
  const carCenters = [];
  for (let i = 0; i < cars; i++) carCenters.push(carIn + (i + 0.5) * WIDTHS.car);
  x = carOut;

  const wallIn = x;
  const wallOut = wall ? x + WIDTHS.wall : x;
  x = wallOut;

  const busIn = x;
  const busOut = bus ? x + WIDTHS.bus : x;
  x = busOut;

  const motoIn = x;
  const motoOut = moto ? x + WIDTHS.moto : x;
  x = motoOut;

  const bikeIn = x;
  const bikeOut = bike ? x + WIDTHS.bike : x;
  x = bikeOut;

  const walkIn = x;
  const walkOut = x + walk;
  x = walkOut;

  const usedHalf = x;
  const usedTotal = Number((usedHalf * 2).toFixed(1));
  const remainingTotal = Number((ROW_TOTAL - usedTotal).toFixed(1));
  const overTotal = Math.max(0, Number((usedTotal - ROW_TOTAL).toFixed(1)));

  return {
    cars, walk, bus, moto, bike, wall,
    carIn, carOut, carCenters,
    wallIn, wallOut, wallC: (wallIn + wallOut) * 0.5,
    busIn, busOut, busC: (busIn + busOut) * 0.5,
    motoIn, motoOut, motoC: (motoIn + motoOut) * 0.5,
    bikeIn, bikeOut, bikeC: (bikeIn + bikeOut) * 0.5,
    walkIn, walkOut, walkC: (walkIn + walkOut) * 0.5,
    roadEdge: bike ? bikeIn : walkIn,
    usedHalf,
    usedTotal,
    remainingTotal,
    overTotal
  };
}

const VIEWS = {
  elevated: { yaw: 0.42, pitch: 0.46, dist: 66, targetY: 1.5, targetZ: -4 },
  street:   { yaw: 0.14, pitch: 0.12, dist: 32, targetY: 2.2, targetZ: -12 },
  top:      { yaw: 0.0,  pitch: 1.24, dist: 62, targetY: 0.0, targetZ: 0 },
  tunnel:   { yaw: 0.55, pitch: 0.5, dist: 30, targetY: 0.2, targetZ: 4 },
  stop:     { yaw: -0.7, pitch: 0.3, dist: 30, targetY: 1.0, targetZ: 30 }
};

function makeRoadTextTexture(text, bgHex, fgHex) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = bgHex;
  g.fillRect(0, 0, 512, 128);
  g.fillStyle = fgHex;
  g.font = '800 58px "Bricolage Grotesque", Arial, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 256, 68);
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

function makeShophouseTexture(wallHex, shutterHex, lit) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = wallHex;
  g.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 3; i++) {
    const wx = 26 + i * 76;
    g.fillStyle = lit ? '#ffdf9e' : '#314459';
    g.fillRect(wx, 34, 48, 66);
    g.strokeStyle = '#fefbf5';
    g.lineWidth = 4;
    g.strokeRect(wx, 34, 48, 66);
    g.fillStyle = shutterHex;
    g.fillRect(wx - 8, 34, 8, 66);
    g.fillRect(wx + 48, 34, 8, 66);
  }
  g.fillStyle = '#0f6e6a';
  g.fillRect(14, 122, 228, 28);
  g.fillStyle = '#f6f1e7';
  g.fillRect(40, 132, 176, 8);

  g.fillStyle = '#1d2734';
  g.fillRect(0, 162, 256, 94);
  for (let i = 0; i < 2; i++) {
    const ax = 20 + i * 118;
    g.fillStyle = lit ? '#ffcb74' : '#536274';
    g.fillRect(ax + 10, 182, 78, 74);
    g.fillStyle = wallHex;
    g.fillRect(ax - 20, 160, 24, 96);
  }
  g.fillStyle = wallHex;
  g.fillRect(236, 160, 20, 96);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  return tex;
}

function makeRainSystem(isPhone) {
  const count = isPhone ? 150 : 320;
  const baseGeo = new THREE.PlaneGeometry(0.06, 2.2);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = baseGeo.index;
  geo.attributes.position = baseGeo.attributes.position;

  const offsets = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    offsets[i * 3 + 0] = (Math.random() - 0.5) * 76;
    offsets[i * 3 + 1] = Math.random() * 28;
    offsets[i * 3 + 2] = (Math.random() - 0.5) * 120;
    phases[i] = Math.random();
  }
  geo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3));
  geo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
  baseGeo.dispose();

  const uniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0 }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
      attribute vec3 aOffset;
      attribute float aPhase;
      uniform float uTime;
      varying float vAlpha;
      void main() {
        float fall = mod(aOffset.y - uTime * (22.0 + aPhase * 8.0), 28.0);
        vec3 p = position;
        p.x += position.y * 0.14;
        vec3 worldPos = vec3(aOffset.x, fall + 1.0, aOffset.z) + p;
        vAlpha = smoothstep(0.0, 3.0, fall) * smoothstep(28.0, 22.0, fall);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(worldPos, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      varying float vAlpha;
      void main() {
        gl_FragColor = vec4(0.84, 0.90, 0.96, vAlpha * uOpacity * 0.52);
      }
    `
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.visible = false;
  return { mesh, uniforms };
}

/** Merge multiple offset geometries into one vertex-coloured geometry (1 draw call). */
function mergeColoredParts(parts) {
  const geos = parts.map(([rawGeo, ox, oy, oz, hex]) => {
    const g = rawGeo.index ? rawGeo.toNonIndexed() : rawGeo.clone();
    g.translate(ox, oy, oz);
    if (!g.attributes.normal) g.computeVertexNormals();
    const count = g.attributes.position.count;
    const col = new THREE.Color(hex);
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = col.r;
      arr[i * 3 + 1] = col.g;
      arr[i * 3 + 2] = col.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    if (g.attributes.uv) g.deleteAttribute('uv');
    return g;
  });
  const merged = BufferGeometryUtils.mergeBufferGeometries(geos, false);
  geos.forEach((g) => g.dispose());
  return merged;
}

export function createStreetStudio3D(canvas, initialConfig, opts = {}) {
  if (!canvas) return null;
  const host = canvas.parentElement;
  const getSize = () => {
    const w = host ? host.clientWidth : 0;
    const h = host ? host.clientHeight : 0;
    return { w: w > 20 ? w : window.innerWidth, h: h > 20 ? h : window.innerHeight };
  };
  const captureWheel = opts.captureWheel !== false;
  let wheelArmed = false;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
  } catch (_) {
    return null;
  }

  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = reducedQuery.matches;
  if (reducedQuery.addEventListener) {
    reducedQuery.addEventListener('change', (e) => { reducedMotion = e.matches; });
  }

  const isPhone = getSize().w <= 820;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isPhone ? 1.0 : 1.5));
  renderer.setSize(getSize().w, getSize().h, false);
  renderer.shadowMap.enabled = !isPhone;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();

  // Strictly Section 5 warm tropical daylight & slate-blue rain storm (ZERO purple/pink)
  const SUN_SKY = new THREE.Color(0xc8e0f2);
  const RAIN_SKY = new THREE.Color(0x6c7f93);
  const SUN_LIGHT = new THREE.Color(0xffe7c2);
  const RAIN_LIGHT = new THREE.Color(0xb8c8d8);
  const TOD = {
    morning: { sky: 0xe9dcc6, sun: 0xffd6a0, sunI: 1.25, hemiI: 0.82, pos: [-46, 30, 36], night: 0 },
    noon:    { sky: 0xc8e0f2, sun: 0xffe7c2, sunI: 1.65, hemiI: 0.92, pos: [42, 62, 34], night: 0 },
    golden:  { sky: 0xf5d9b5, sun: 0xffb259, sunI: 1.45, hemiI: 0.74, pos: [58, 20, 18], night: 0 },
    night:   { sky: 0x0d1b2e, sun: 0x9db8dc, sunI: 0.42, hemiI: 0.62, pos: [30, 50, 20], night: 1 }
  };
  const todCur = { sky: new THREE.Color(TOD.noon.sky), sun: new THREE.Color(TOD.noon.sun), sunI: 1.65, hemiI: 0.92, pos: new THREE.Vector3(42, 62, 34), night: 0 };
  const todTgt = { sky: new THREE.Color(), sun: new THREE.Color(), sunI: 0, hemiI: 0, pos: new THREE.Vector3(), night: 0 };
  function setTodTarget(key) {
    const t = TOD[key] || TOD.noon;
    todTgt.sky.setHex(t.sky); todTgt.sun.setHex(t.sun);
    todTgt.sunI = t.sunI; todTgt.hemiI = t.hemiI; todTgt.pos.set(t.pos[0], t.pos[1], t.pos[2]); todTgt.night = t.night;
  }
  function stepTod(k) {
    todCur.sky.lerp(todTgt.sky, k); todCur.sun.lerp(todTgt.sun, k); todCur.pos.lerp(todTgt.pos, k);
    todCur.sunI += (todTgt.sunI - todCur.sunI) * k;
    todCur.hemiI += (todTgt.hemiI - todCur.hemiI) * k;
    todCur.night += (todTgt.night - todCur.night) * k;
  }
  function todSettled() {
    return Math.abs(todCur.sunI - todTgt.sunI) < 0.004 && Math.abs(todCur.night - todTgt.night) < 0.004 && todCur.sky.getHex() === todTgt.sky.getHex();
  }
  const tmpColor = new THREE.Color();
  const tmpDummy = new THREE.Object3D();

  scene.background = SUN_SKY.clone();
  scene.fog = new THREE.FogExp2(SUN_SKY.getHex(), 0.0052);

  const camera = new THREE.PerspectiveCamera(44, getSize().w / getSize().h, 0.5, 450);

  const hemi = new THREE.HemisphereLight(0xd9ebff, 0x998162, 0.92);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(SUN_LIGHT.getHex(), 1.65);
  sun.position.set(42, 62, 34);
  if (!isPhone) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 180;
    sun.shadow.camera.left = -52;
    sun.shadow.camera.right = 52;
    sun.shadow.camera.top = 56;
    sun.shadow.camera.bottom = -56;
    sun.shadow.bias = -0.0005;
  }
  scene.add(sun);

  const groundMat = new THREE.MeshStandardMaterial({ color: 0x7b985f, roughness: 0.94, metalness: 0.0 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.08;
  ground.receiveShadow = true;
  scene.add(ground);

  const mats = {
    asphalt: new THREE.MeshStandardMaterial({ color: 0x353c46, roughness: 0.88, metalness: 0.05 }),
    busLane: new THREE.MeshStandardMaterial({ color: 0x0047ab, roughness: 0.72, metalness: 0.06 }),
    motoLane: new THREE.MeshStandardMaterial({ color: 0xb9680e, roughness: 0.78, metalness: 0.04 }),
    bikeLane: new THREE.MeshStandardMaterial({ color: 0x0e7c59, roughness: 0.76, metalness: 0.04 }),
    sandstone: new THREE.MeshStandardMaterial({ color: 0xd6cbb8, roughness: 0.88, metalness: 0.02 }),
    crampedWalk: new THREE.MeshStandardMaterial({ color: 0x87837b, roughness: 0.92, metalness: 0.02 }),
    kerb: new THREE.MeshStandardMaterial({ color: 0xd8d3c9, roughness: 0.84 }),
    paintWhite: new THREE.MeshBasicMaterial({ color: 0xf6f3ec }),
    wallBase: new THREE.MeshStandardMaterial({ color: 0xc9c2b6, roughness: 0.86 }),
    foliageA: new THREE.MeshStandardMaterial({ color: 0x1c6b48, roughness: 0.85 }),
    foliageB: new THREE.MeshStandardMaterial({ color: 0x2d8659, roughness: 0.84 }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x61442c, roughness: 0.92 }),
    timber: new THREE.MeshStandardMaterial({ color: 0x8a5b34, roughness: 0.82 }),
    metalDark: new THREE.MeshStandardMaterial({ color: 0x27303c, roughness: 0.55, metalness: 0.35 }),
    shelterRoof: new THREE.MeshStandardMaterial({ color: 0x0f6e6a, roughness: 0.48, metalness: 0.2 }),
    amberGlow: new THREE.MeshBasicMaterial({ color: 0xffb259 }),
    redAlert: new THREE.MeshBasicMaterial({ color: 0xd92332 }),
    drainWater: new THREE.MeshStandardMaterial({ color: 0x2d5a66, roughness: 0.25, metalness: 0.25 }),
    puddle: new THREE.MeshStandardMaterial({ color: 0x23303d, roughness: 0.08, metalness: 0.55, transparent: true, opacity: 0.0 }),
    shophouseRoof: new THREE.MeshStandardMaterial({ color: 0xa64e32, roughness: 0.82 }),
    shophouseA: new THREE.MeshStandardMaterial({ map: makeShophouseTexture('#efe4d1', '#0e7c59', true), roughness: 0.86 }),
    shophouseB: new THREE.MeshStandardMaterial({ map: makeShophouseTexture('#e2d2b5', '#0047ab', true), roughness: 0.86 }),
    shophouseDim: new THREE.MeshStandardMaterial({ map: makeShophouseTexture('#98968f', '#464d57', false), roughness: 0.92 }),
    busText: new THREE.MeshBasicMaterial({ map: makeRoadTextTexture('BAS SAHAJA', '#0047ab', '#ffffff') }),
    motoText: new THREE.MeshBasicMaterial({ map: makeRoadTextTexture('MOTOSIKAL 50', '#b9680e', '#ffffff') }),
    actorVCol: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.48, metalness: 0.16 }),
    carBody: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0.22 }),
    carCab: new THREE.MeshStandardMaterial({ color: 0x263445, roughness: 0.24, metalness: 0.3 }),
    umbrellaMat: new THREE.MeshStandardMaterial({ color: 0x0047ab, roughness: 0.65 })
  };
  const elMats = makeElementMaterials();
  let curE = { stops: 0, tunnel: false, zebra: 0, bridge: false, bikepark: false };

  // Pre-merged instanced actor geometries (each actor class = 1 or 2 draw calls total!)
  const unitGeo = {
    carBody: new THREE.BoxGeometry(1.75, 0.72, 4.1).translate(0, 0.56, 0),
    carCab: new THREE.BoxGeometry(1.52, 0.56, 2.1).translate(0, 1.15, -0.15),
    bus: mergeColoredParts([
      [new THREE.BoxGeometry(2.45, 2.55, 10.6), 0, 1.5, 0, 0xf7f4ed],
      [new THREE.BoxGeometry(2.5, 0.44, 10.64), 0, 0.72, 0, 0x0047ab],
      [new THREE.BoxGeometry(2.49, 0.82, 8.8), 0, 1.92, 0, 0x1d3550]
    ]),
    moto: mergeColoredParts([
      [new THREE.BoxGeometry(0.65, 0.85, 1.85), 0, 0.52, 0, 0x222933],
      [new THREE.BoxGeometry(0.45, 0.72, 0.45), 0, 1.24, -0.1, 0xd98218]
    ]),
    bike: mergeColoredParts([
      [new THREE.BoxGeometry(0.42, 0.88, 1.55), 0, 0.52, 0, 0x0e7c59],
      [new THREE.BoxGeometry(0.42, 0.7, 0.42), 0, 1.28, -0.05, 0xf2ede2]
    ]),
    ped: mergeColoredParts([
      [new THREE.CylinderGeometry(0.2, 0.24, 1.15, 7), 0, 0.62, 0, 0x0047ab],
      [new THREE.SphereGeometry(0.18, 7, 6), 0, 1.38, 0, 0xc99368]
    ]),
    umbrella: new THREE.ConeGeometry(0.62, 0.24, 8).translate(0, 1.72, 0),
    treeTrunk: new THREE.CylinderGeometry(0.28, 0.42, 3.6, 7),
    treeCrownA: new THREE.DodecahedronGeometry(3.2, 1),
    treeCrownB: new THREE.DodecahedronGeometry(2.3, 1),
    bollard: new THREE.CylinderGeometry(0.08, 0.09, 0.75, 6),
    bench: new THREE.BoxGeometry(0.55, 0.48, 2.1)
  };

  const CAR_PALETTE = [0xd92332, 0xe8e4dc, 0x3b4d63, 0xc7a25e, 0x2a5f6b, 0x525d69].map((h) => new THREE.Color(h));

  const streetGroup = new THREE.Group();
  const life = new AnimatedLife();
  const night = new NightDetails();
  const actorsGroup = new THREE.Group();
  scene.add(streetGroup, actorsGroup);

  const rainSys = makeRainSystem(isPhone);
  scene.add(rainSys.mesh);

  const LENGTH = 156;
  const HALF_LEN = LENGTH / 2;

  const dynamicDisposables = [];
  const actors = {
    cars: [],
    buses: [],
    motos: [],
    bikes: [],
    peds: [],
    lrt: [],
    inst: { carBody: null, lrt: null, carCab: null, bus: null, moto: null, bike: null, ped: null, umbrella: null }
  };

  let currentCfg = { cars: 2, bus: true, moto: true, bike: true, walk: 2.3, wall: true, rain: false, ...initialConfig };
  let currentLayout = computeLayout(currentCfg);
  let rainTarget = currentCfg.rain ? 1 : 0;
  let rainNow = rainTarget;
  let hazeTarget = currentCfg.haze ? 1 : 0;
  let hazeNow = hazeTarget;
  const HAZE_SKY = new THREE.Color(0xd8cdb4);
  setTodTarget(currentCfg.tod);
  stepTod(1);
  let lampMesh = null;
  let lampGlow = null;
  let lampMats = [];
  let kitRequested = false;

  function clearGroup(group) {
    while (group.children.length) group.remove(group.children[0]);
  }

  function syncActorMatrices() {
    const { inst } = actors;
    if (inst.carBody && inst.carCab) {
      for (let i = 0; i < actors.cars.length; i++) {
        const a = actors.cars[i];
        tmpDummy.position.set(a.x, 0.04, a.z);
        tmpDummy.rotation.set(0, a.dir < 0 ? Math.PI : 0, 0);
        tmpDummy.scale.set(1, 1, 1);
        tmpDummy.updateMatrix();
        inst.carBody.setMatrixAt(i, tmpDummy.matrix);
        inst.carCab.setMatrixAt(i, tmpDummy.matrix);
      }
      inst.carBody.instanceMatrix.needsUpdate = true;
      inst.carCab.instanceMatrix.needsUpdate = true;
    }
    if (inst.lrt) {
      for (let i = 0; i < actors.lrt.length; i++) {
        const a = actors.lrt[i];
        tmpDummy.position.set(a.x, LRT.y + 0.05, LRT.z + (a.dir > 0 ? -1.5 : 1.5));
        tmpDummy.rotation.set(0, a.dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0);
        tmpDummy.scale.set(1, 1, 1);
        tmpDummy.updateMatrix();
        inst.lrt.setMatrixAt(i, tmpDummy.matrix);
      }
      inst.lrt.instanceMatrix.needsUpdate = true;
    }
    if (inst.bus) {
      for (let i = 0; i < actors.buses.length; i++) {
        const a = actors.buses[i];
        tmpDummy.position.set(a.x, 0.04, a.z);
        tmpDummy.rotation.set(0, a.dir < 0 ? Math.PI : 0, 0);
        tmpDummy.scale.set(1, 1, 1);
        tmpDummy.updateMatrix();
        inst.bus.setMatrixAt(i, tmpDummy.matrix);
      }
      inst.bus.instanceMatrix.needsUpdate = true;
    }
    if (inst.moto) {
      for (let i = 0; i < actors.motos.length; i++) {
        const a = actors.motos[i];
        tmpDummy.position.set(a.x + (a.lane ? a.sd * stopSwing(a.z, curE.stops, a.sd) : 0), 0.04 + (a.lane && curE.tunnel ? tunnelY(a.z) : 0), a.z);
        tmpDummy.rotation.set(0, a.dir < 0 ? Math.PI : 0, 0);
        tmpDummy.scale.set(1, 1, 1);
        tmpDummy.updateMatrix();
        inst.moto.setMatrixAt(i, tmpDummy.matrix);
      }
      inst.moto.instanceMatrix.needsUpdate = true;
    }
    if (inst.bike) {
      for (let i = 0; i < actors.bikes.length; i++) {
        const a = actors.bikes[i];
        tmpDummy.position.set(a.x + a.sd * stopSwing(a.z, curE.stops, a.sd), 0.08 + (stopSwing(a.z, curE.stops, a.sd) > 0.3 ? 0.17 : 0), a.z);
        tmpDummy.rotation.set(0, a.dir < 0 ? Math.PI : 0, 0);
        tmpDummy.scale.set(1, 1, 1);
        tmpDummy.updateMatrix();
        inst.bike.setMatrixAt(i, tmpDummy.matrix);
      }
      inst.bike.instanceMatrix.needsUpdate = true;
    }
    if (inst.ped && inst.umbrella) {
      for (let i = 0; i < actors.peds.length; i++) {
        const a = actors.peds[i];
        tmpDummy.position.set(a.x, 0.2, a.z);
        tmpDummy.rotation.set(0, a.dir < 0 ? Math.PI : 0, 0);
        tmpDummy.scale.set(1, 1, 1);
        tmpDummy.updateMatrix();
        inst.ped.setMatrixAt(i, tmpDummy.matrix);
        inst.umbrella.setMatrixAt(i, tmpDummy.matrix);
      }
      inst.ped.instanceMatrix.needsUpdate = true;
      inst.umbrella.instanceMatrix.needsUpdate = true;
    }
  }

  function rebuildStreet(cfg) {
    currentCfg = { ...currentCfg, ...cfg };
    const L = computeLayout(currentCfg);
    currentLayout = L;
    rainTarget = currentCfg.rain ? 1 : 0;
    setTodTarget(currentCfg.tod);
    hazeTarget = currentCfg.haze ? 1 : 0;
    if (reducedMotion) { stepTod(1); hazeNow = hazeTarget; }

    curE = normalizeElements(currentCfg, L);
    GLOW.length = 0;
    {
      // ground with a hole over the tunnel trench so the ramps are visible
      const shape = new THREE.Shape();
      shape.moveTo(-260, -260); shape.lineTo(260, -260); shape.lineTo(260, 260); shape.lineTo(-260, 260); shape.lineTo(-260, -260);
      if (curE.tunnel) {
        for (const sd of [-1, 1]) {
          const x0 = Math.min(sd * L.motoIn, sd * L.motoOut);
          const x1 = Math.max(sd * L.motoIn, sd * L.motoOut);
          const hole = new THREE.Path();
          hole.moveTo(x0, -TUN.end); hole.lineTo(x0, TUN.end); hole.lineTo(x1, TUN.end); hole.lineTo(x1, -TUN.end); hole.lineTo(x0, -TUN.end);
          shape.holes.push(hole);
        }
      }
      const gg = new THREE.ShapeGeometry(shape);
      ground.geometry.dispose();
      ground.geometry = gg;
    }

    clearGroup(streetGroup);
    clearGroup(actorsGroup);
    while (dynamicDisposables.length) dynamicDisposables.pop().dispose();
    actors.cars.length = 0;
    actors.buses.length = 0;
    actors.motos.length = 0;
    actors.bikes.length = 0;
    actors.peds.length = 0;
    actors.lrt.length = 0;
    actors.busLane = L.bus;
    actors.inst = { carBody: null, carCab: null, bus: null, moto: null, bike: null, ped: null, umbrella: null };

    // Per-material static box batcher -> collapses ~150 boxes into ~18 merged draw calls!
    const buckets = new Map();
    const pushBox = (w, h, d, x, y, z, mat, shadow = false) => {
      let b = buckets.get(mat);
      if (!b) { b = { mat, shadow: false, geos: [] }; buckets.set(mat, b); }
      if (shadow) b.shadow = true;
      const g = new THREE.BoxGeometry(w, h, d);
      g.translate(x, y, z);
      b.geos.push(g);
    };

    const addGeo = (g, mat, shadow = false) => {
      let b = buckets.get(mat);
      if (!b) { b = { mat, shadow: false, geos: [] }; buckets.set(mat, b); }
      if (shadow) b.shadow = true;
      b.geos.push(g);
    };

    // Base asphalt slab (split around the motorbike tunnel trench when present)
    if (curE.tunnel) {
      const te = TUN.end;
      const tail = HALF_LEN - te;
      pushBox(L.roadEdge * 2, 0.14, tail, 0, -0.02, -(te + tail / 2), mats.asphalt, false);
      pushBox(L.roadEdge * 2, 0.14, tail, 0, -0.02, te + tail / 2, mats.asphalt, false);
      const pieces = [[-L.roadEdge, -L.motoOut], [-L.motoIn, L.motoIn], [L.motoOut, L.roadEdge]];
      for (const [a, b] of pieces) {
        if (b - a > 0.02) pushBox(b - a, 0.14, te * 2, (a + b) / 2, -0.02, 0, mats.asphalt, false);
      }
    } else {
      pushBox(L.roadEdge * 2, 0.14, LENGTH, 0, -0.02, 0, mats.asphalt, false);
    }

    // 36.0 m Right-of-Way boundary markers on the foreground cut edge
    const rowLineMat = L.overTotal > 0 ? mats.redAlert : mats.amberGlow;
    pushBox(ROW_TOTAL, 0.08, 0.35, 0, 0.08, HALF_LEN - 0.25, rowLineMat, false);
    pushBox(0.28, 1.2, 0.28, -ROW_HALF, 0.6, HALF_LEN - 0.25, rowLineMat, false);
    pushBox(0.28, 1.2, 0.28, ROW_HALF, 0.6, HALF_LEN - 0.25, rowLineMat, false);

    // Central median kerb + shrubs
    pushBox(MEDIAN_HALF * 2, 0.26, LENGTH, 0, 0.12, 0, mats.kerb, false);
    if (L.cars <= 2 && L.walk >= 2.0) {
      for (let z = -64; z <= 64; z += 16) {
        pushBox(0.32, 0.42, 4.2, 0, 0.42, z, mats.foliageB, false);
      }
    }

    // Wet rain puddles along kerb/car edge
    for (const sd of [-1, 1]) {
      for (let z = -54; z <= 54; z += 27) {
        pushBox(1.9, 0.02, 5.2, sd * (L.carOut - 1.1), 0.065, z, mats.puddle, false);
      }
    }

    const treePositions = [];
    const kitShops = [];
    const stallZs = [];
    const bollardPositions = [];
    const benchPositions = [];

    for (const sd of [-1, 1]) {
      for (let c = 1; c < L.cars; c++) {
        const dx = sd * (L.carIn + c * WIDTHS.car);
        for (let z = -68; z <= 68; z += 8) {
          pushBox(0.14, 0.02, 3.6, dx, 0.06, z, mats.paintWhite, false);
        }
      }

      if (L.wall) {
        pushBox(WIDTHS.wall * 0.82, 0.72, LENGTH - 6, sd * L.wallC, 0.38, 0, mats.wallBase, true);
        pushBox(WIDTHS.wall * 0.72, 0.62, LENGTH - 8, sd * L.wallC, 0.96, 0, mats.foliageA, true);
        for (let z = -66; z <= 66; z += 12) {
          pushBox(WIDTHS.wall * 0.94, 0.36, 3.2, sd * L.wallC, 1.26, z, mats.foliageB, false);
        }
      }

      if (L.bus) {
        pushBox(WIDTHS.bus - 0.12, 0.03, LENGTH, sd * L.busC, 0.06, 0, mats.busLane, false);
        const textPlane = new THREE.PlaneGeometry(WIDTHS.bus * 0.84, 5.2);
        dynamicDisposables.push(textPlane);
        const tm = new THREE.Mesh(textPlane, mats.busText);
        tm.rotation.x = -Math.PI / 2;
        tm.rotation.z = sd < 0 ? 0 : Math.PI;
        tm.position.set(sd * L.busC, 0.085, sd < 0 ? 12 : -12);
        streetGroup.add(tm);

        const stopZ = sd < 0 ? -8 : 14;
        if (curE.stops === 0) {
        const stopX = sd * (L.walkIn + Math.min(1.1, L.walk * 0.45));
        pushBox(1.8, 0.16, 11.5, stopX, 3.1, stopZ, mats.shelterRoof, true);
        pushBox(0.14, 3.0, 0.14, stopX, 1.55, stopZ - 4.5, mats.metalDark, false);
        pushBox(0.14, 3.0, 0.14, stopX, 1.55, stopZ + 4.5, mats.metalDark, false);
        pushBox(0.12, 0.55, 2.2, stopX - sd * 0.72, 2.45, stopZ, mats.amberGlow, false);
        pushBox(0.08, 0.92, 8.6, sd * (L.walkIn + 0.12), 0.56, stopZ, mats.metalDark, false);
        }
      }

      if (L.moto) {
        if (curE.tunnel) {
          const tl = HALF_LEN - TUN.end;
          pushBox(WIDTHS.moto - 0.12, 0.03, tl, sd * L.motoC, 0.06, -(TUN.end + tl / 2), mats.motoLane, false);
          pushBox(WIDTHS.moto - 0.12, 0.03, tl, sd * L.motoC, 0.06, TUN.end + tl / 2, mats.motoLane, false);
        } else {
          pushBox(WIDTHS.moto - 0.12, 0.03, LENGTH, sd * L.motoC, 0.06, 0, mats.motoLane, false);
        }
        const mPlane = new THREE.PlaneGeometry(WIDTHS.moto * 0.82, 4.8);
        dynamicDisposables.push(mPlane);
        const mm = new THREE.Mesh(mPlane, mats.motoText);
        mm.rotation.x = -Math.PI / 2;
        mm.rotation.z = sd < 0 ? 0 : Math.PI;
        mm.position.set(sd * L.motoC, 0.085, curE.tunnel ? (sd < 0 ? -33 : 33) : (sd < 0 ? -24 : 24));
        streetGroup.add(mm);
        for (let z = -66; z <= 66; z += 11) {
          if (curE.tunnel && Math.abs(z) < TUN.end + 1) continue;
          bollardPositions.push([sd * (L.motoIn + 0.05), 0.42, z]);
        }
      }

      if (L.bike) {
        pushBox(WIDTHS.bike - 0.08, 0.06, LENGTH, sd * L.bikeC, 0.08, 0, mats.bikeLane, false);
        pushBox(0.22, 0.18, LENGTH, sd * (L.bikeIn + 0.05), 0.12, 0, mats.kerb, false);
        for (let z = -66; z <= 66; z += 9) {
          pushBox(0.09, 0.02, 2.6, sd * L.bikeC, 0.12, z, mats.paintWhite, false);
        }
      }

      const generousWalk = L.walk >= 2.0;
      pushBox(L.walk, 0.22, LENGTH, sd * L.walkC, 0.1, 0, generousWalk ? mats.sandstone : mats.crampedWalk, false);
      pushBox(0.24, 0.26, LENGTH, sd * (L.walkIn + 0.1), 0.12, 0, mats.kerb, false);
      if (!generousWalk) {
        pushBox(0.45, 0.05, LENGTH, sd * (L.walkOut - 0.25), 0.19, 0, mats.drainWater, false);
      } else {
        pushBox(0.24, 0.02, LENGTH, sd * (L.walkIn + 0.45), 0.22, 0, mats.amberGlow, false);
        const treeX = sd * (L.walkIn + Math.min(L.walk * 0.48, 2.2));
        for (let z = -56; z <= 56; z += 22) {
          if (L.bus && Math.abs(z - (sd < 0 ? -8 : 14)) < 9) continue;
          treePositions.push([treeX, 0.2, z]);
          if (L.walk >= 2.2) benchPositions.push([sd * (L.walkOut - 0.65), 0.44, z + 6]);
        }
      }

      const shopDepth = 9.0;
      const shopX = sd * (Math.max(ROW_HALF, L.usedHalf) + shopDepth * 0.5 + 0.6);
      const shuttered = L.overTotal > 0.1 || (L.cars >= 4 && !L.bus && L.walk < 1.8);
      const KS = getKit();
      for (let row = 0; row < 5; row++) {
        const rz = -56 + row * 28;
        if (curE.tunnel && rz === 0) continue; // the cross street runs here
        if (KS && KS.shophouse_row) {
          const fx = sd * (Math.max(ROW_HALF, L.usedHalf) + 0.6 + 3.9);
          for (const off of [-6.4, 6.4]) {
            if (sd > 0 && row === 0 && KS.surau) continue; // surau stands here
            kitShops.push({ x: fx, z: rz + off, sd, dim: shuttered });
          }
          continue;
        }
        const mat = shuttered ? mats.shophouseDim : (row % 2 === 0 ? mats.shophouseA : mats.shophouseB);
        pushBox(shopDepth, 9.2, 24.5, shopX, 4.6, rz, mat, true);
        pushBox(shopDepth + 0.8, 1.3, 25.0, shopX, 9.85, rz, mats.shophouseRoof, false);
        if (!shuttered && L.walk >= 2.0) {
          pushBox(2.2, 0.18, 24.5, shopX - sd * (shopDepth * 0.5 + 0.9), 3.3, rz, mats.shophouseRoof, false);
        }
      }
    }

    buildElements({ L, E: curE, add: pushBox, addGeo, mats, em: elMats, useKitBridge: Boolean(getKit() && getKit().footbridge), useKitZebra: Boolean(getKit() && getKit().raised_zebra) });

    // Flush merged static buckets (1 draw per material!)
    buckets.forEach((b) => {
      const merged = b.geos.length > 1 ? BufferGeometryUtils.mergeBufferGeometries(b.geos, false) : b.geos[0];
      b.geos.forEach((g) => { if (g !== merged) g.dispose(); });
      if (!merged) return;
      dynamicDisposables.push(merged);
      const mesh = new THREE.Mesh(merged, b.mat);
      mesh.receiveShadow = true;
      mesh.castShadow = b.shadow && !isPhone;
      streetGroup.add(mesh);
    });

    // Cute Malaysian kit: shophouse rows, street life, landmarks, skyline
    {
      const KK = getKit();
      const addSet = (set) => { streetGroup.add(set.group); return set; };
      const place = (set, i, x, z, ry, sc = 1, y = 0) => {
        tmpDummy.position.set(x, y, z); tmpDummy.rotation.set(0, ry, 0); tmpDummy.scale.set(sc, sc, sc); tmpDummy.updateMatrix();
        set.setMatrixAt(i, tmpDummy.matrix);
      };
      if (KK && KK.shophouse_row && kitShops.length) {
        const lit = kitShops.filter((k) => !k.dim);
        const dim = kitShops.filter((k) => k.dim);
        [[lit, false], [dim, true]].forEach(([arr, tint]) => {
          if (!arr.length) return;
          const set = addSet(new ModelSet(KK.shophouse_row.parts, arr.length, { shadow: !isPhone, tint: tint ? 0.55 : 0 }));
          arr.forEach((k, i) => place(set, i, k.x, k.z, k.sd < 0 ? Math.PI / 2 : -Math.PI / 2));
          set.instanceMatrix.needsUpdate = true;
        });
      }
      const edgeX = Math.max(ROW_HALF, L.usedHalf);
      // Mamak stalls and wakaf appear when the kaki lima is wide enough to hold them
      if (KK && KK.mamak_stall && L.walk >= 3.2) {
        const spots = [[-1, -30], [-1, 12], [1, -40], [1, 28]];
        const set = addSet(new ModelSet(KK.mamak_stall.parts, spots.length, { shadow: !isPhone }));
        spots.forEach(([sd, z], i) => place(set, i, sd * (L.walkOut - 1.5), z, sd < 0 ? Math.PI / 2 : -Math.PI / 2, 0.62, 0.2));
        set.instanceMatrix.needsUpdate = true;
        stallZs.push(...spots);
      }
      life.populate(scene, { L, length: LENGTH, stallSpots: stallZs.slice(), phone: isPhone, shops: kitShops });
      night.populate(scene, { shops: kitShops, phone: isPhone });
      if (KK && KK.wakaf && L.walk >= 4.4) {
        const spots = [[-1, -8], [1, -8]];
        const set = addSet(new ModelSet(KK.wakaf.parts, spots.length, { shadow: !isPhone }));
        spots.forEach(([sd, z], i) => place(set, i, sd * (L.walkOut - 1.6), z, 0, 0.7, 0.2));
        set.instanceMatrix.needsUpdate = true;
        stallZs.push(...spots);
      }
      if (KK && KK.footbridge && curE.bridge) {
        const set = addSet(new ModelSet(KK.footbridge.parts, 1, { shadow: !isPhone }));
        place(set, 0, 0, -22, 0, 1, 0);
        tmpDummy.scale.set((edgeX * 2 + 2) / 27.4, 1, 1.5); tmpDummy.position.set(0, 0, -22); tmpDummy.rotation.set(0, 0, 0); tmpDummy.updateMatrix();
        set.setMatrixAt(0, tmpDummy.matrix);
        set.instanceMatrix.needsUpdate = true;
      }
      if (KK && KK.raised_zebra && curE.zebra > 0) {
        const zz = zebraZs(curE.zebra);
        const set = addSet(new ModelSet(KK.raised_zebra.parts, zz.length, { shadow: false }));
        zz.forEach((z, i) => {
          tmpDummy.scale.set((edgeX * 2) / 12.98, 0.4, 1); tmpDummy.position.set(0, 0, z); tmpDummy.rotation.set(0, 0, 0); tmpDummy.updateMatrix();
          set.setMatrixAt(i, tmpDummy.matrix);
        });
        set.instanceMatrix.needsUpdate = true;
      }
      if (KK && KK.station && curE.lrt) {
        const set = addSet(new ModelSet(KK.station.parts, 1, { shadow: !isPhone }));
        place(set, 0, edgeX + 0.6 + 6.5, LRT.z + 1, -Math.PI / 2, 1.0);
        set.instanceMatrix.needsUpdate = true;
      }
      // Surau landmark replaces one shophouse block, tower skyline behind the rows
      if (KK && KK.surau) {
        const set = addSet(new ModelSet(KK.surau.parts, 1, { shadow: !isPhone }));
        place(set, 0, edgeX + 0.6 + 5.2, -56, -Math.PI / 2, 1.5);
        set.instanceMatrix.needsUpdate = true;
      }
      if (KK && KK.tower_block) {
        const spots = [];
        for (const sd of [-1, 1]) {
          [[-66, 0], [-30, 1], [8, 0], [44, 1], [80, 0]].forEach(([z, far], k) => spots.push([sd, edgeX + 24 + far * 16 + (k % 2) * 4, z, 1.1 + ((k + (sd > 0 ? 1 : 0)) % 3) * 0.35]));
        }
        const set = addSet(new ModelSet(KK.tower_block.parts, spots.length, { shadow: false }));
        spots.forEach(([sd, ax, z, sc], i) => place(set, i, sd * ax, z, sd < 0 ? Math.PI / 2 : -Math.PI / 2, sc));
        set.instanceMatrix.needsUpdate = true;
      }
    }

    // Instanced Rain Trees (3 draws total)
    if (getKit() && getKit().rain_tree && getKit().coconut_palm && treePositions.length) {
      const KT = getKit();
      const pts = treePositions.filter(([, , tz]) => !stallZs.some(([, sz]) => Math.abs(sz - tz) < 6));
      const nA = pts.filter((_, i) => i % 2 === 0).length;
      const nB = pts.length - nA;
      const sa = nA ? new ModelSet(KT.rain_tree.parts, nA, { shadow: !isPhone }) : null;
      const sb = nB ? new ModelSet(KT.coconut_palm.parts, nB, { shadow: !isPhone }) : null;
      let ia = 0; let ib = 0;
      pts.forEach(([tx, , tz], i) => {
        const set = i % 2 === 0 ? sa : sb;
        const sc = i % 2 === 0 ? 0.5 + (i % 3) * 0.05 : 0.62 + (i % 3) * 0.06;
        tmpDummy.position.set(tx, 0.2, tz); tmpDummy.rotation.set(0, i * 1.3, 0); tmpDummy.scale.set(sc, sc, sc); tmpDummy.updateMatrix();
        set.setMatrixAt(i % 2 === 0 ? ia++ : ib++, tmpDummy.matrix);
      });
      [sa, sb].forEach((st) => { if (st) { st.instanceMatrix.needsUpdate = true; streetGroup.add(st.group); } });
    } else if (treePositions.length) {
      const trunks = new THREE.InstancedMesh(unitGeo.treeTrunk, mats.trunk, treePositions.length);
      const crownsA = new THREE.InstancedMesh(unitGeo.treeCrownA, mats.foliageA, treePositions.length);
      const crownsB = new THREE.InstancedMesh(unitGeo.treeCrownB, mats.foliageB, treePositions.length);
      crownsA.castShadow = !isPhone;
      treePositions.forEach(([tx, ty, tz], i) => {
        const scale = 0.88 + (i % 3) * 0.11;
        tmpDummy.position.set(tx, ty + 1.8, tz);
        tmpDummy.scale.set(scale, scale, scale);
        tmpDummy.rotation.set(0, i * 1.1, 0);
        tmpDummy.updateMatrix();
        trunks.setMatrixAt(i, tmpDummy.matrix);

        tmpDummy.position.set(tx, ty + 4.8 * scale, tz);
        tmpDummy.scale.set(scale * 1.18, scale * 0.62, scale * 1.18);
        tmpDummy.updateMatrix();
        crownsA.setMatrixAt(i, tmpDummy.matrix);

        tmpDummy.position.set(tx + (i % 2 ? 1.1 : -1.1), ty + 5.5 * scale, tz + 0.6);
        tmpDummy.scale.set(scale * 0.95, scale * 0.56, scale * 0.95);
        tmpDummy.updateMatrix();
        crownsB.setMatrixAt(i, tmpDummy.matrix);
      });
      trunks.instanceMatrix.needsUpdate = true;
      crownsA.instanceMatrix.needsUpdate = true;
      crownsB.instanceMatrix.needsUpdate = true;
      streetGroup.add(trunks, crownsA, crownsB);
    }

    if (bollardPositions.length) {
      const bm = new THREE.InstancedMesh(unitGeo.bollard, mats.paintWhite, bollardPositions.length);
      tmpDummy.rotation.set(0, 0, 0);
      tmpDummy.scale.set(1, 1, 1);
      bollardPositions.forEach(([bx, by, bz], i) => {
        tmpDummy.position.set(bx, by, bz);
        tmpDummy.updateMatrix();
        bm.setMatrixAt(i, tmpDummy.matrix);
      });
      bm.instanceMatrix.needsUpdate = true;
      streetGroup.add(bm);
    }

    if (benchPositions.length) {
      const bm = new THREE.InstancedMesh(unitGeo.bench, mats.timber, benchPositions.length);
      tmpDummy.rotation.set(0, 0, 0);
      tmpDummy.scale.set(1, 1, 1);
      benchPositions.forEach(([bx, by, bz], i) => {
        tmpDummy.position.set(bx, by, bz);
        tmpDummy.updateMatrix();
        bm.setMatrixAt(i, tmpDummy.matrix);
      });
      bm.instanceMatrix.needsUpdate = true;
      streetGroup.add(bm);
    }

    // Build instanced animated actors (only 7 draw calls total for ALL cars, buses, motos, bikes & pedestrians!)
    const congested = !L.bus && L.cars >= 3;
    const carsPerLane = congested ? 8 : 5;
    for (const sd of [-1, 1]) {
      const dir = sd < 0 ? -1 : 1;
      L.carCenters.forEach((cx, laneIdx) => {
        for (let k = 0; k < carsPerLane; k++) {
          actors.cars.push({
            x: sd * cx,
            z: -HALF_LEN + 10 + (k / carsPerLane) * (LENGTH - 12) + laneIdx * 3.1,
            dir,
            baseSpeed: congested ? 2.4 + (laneIdx % 2) * 0.6 : 9.2 + laneIdx * 1.1,
            phase: k * 0.7 + laneIdx
          });
        }
      });

      const busCount = L.bus ? 3 : 1;
      const busX = L.bus ? sd * L.busC : sd * L.carCenters[L.carCenters.length - 1];
      for (let b = 0; b < busCount; b++) {
        actors.buses.push({
          x: busX,
          z: -52 + b * 48 + (sd > 0 ? 18 : 0),
          dir,
          sd,
          dwell: 0,
          lastStop: null,
          speed: L.bus ? 16.5 : (congested ? 2.4 : 8.0)
        });
      }

      const motoCount = L.moto ? 5 : 3;
      const motoX = L.moto ? sd * L.motoC : sd * (L.carOut - 0.55);
      for (let m = 0; m < motoCount; m++) {
        actors.motos.push({
          x: motoX,
          baseX: motoX,
          z: -60 + m * 28 + (sd > 0 ? 11 : 0),
          dir,
          speed: L.moto ? 13.5 : 5.4,
          weave: !L.moto,
          lane: L.moto,
          sd,
          phase: m * 1.4
        });
      }

      if (L.bike) {
        for (let c = 0; c < 4; c++) {
          actors.bikes.push({
            x: sd * L.bikeC,
            z: -58 + c * 34 + (sd > 0 ? 9 : 0),
            dir,
            sd,
            speed: 5.8 + (c % 2) * 0.9
          });
        }
      }

      const pedCount = L.walk >= 2.2 ? 7 : 3;
      for (let p = 0; p < pedCount; p++) {
        actors.peds.push({
          x: sd * (L.walkIn + Math.min(L.walk - 0.45, 0.55 + (p % 3) * (L.walk * 0.24))),
          z: -54 + p * 18,
          dir: p % 2 === 0 ? 1 : -1,
          speed: 1.35 + (p % 3) * 0.22
        });
      }
    }

    const K = getKit();
    const putSet = (set) => { actorsGroup.add(set.group); return set; };
    if (K && K.lrt && curE.lrt) {
      actors.lrt.push({ x: -62, dir: 1, speed: LRT.speed }, { x: 62, dir: -1, speed: LRT.speed });
      actors.inst.lrt = putSet(new ModelSet(K.lrt.parts, actors.lrt.length, { shadow: !isPhone }));
    }
    if (K && K.cars && actors.cars.length) {
      actors.inst.carBody = putSet(new VariantSet(K.cars.variants, actors.cars.length, { shadow: !isPhone }));
      actors.inst.carCab = { setMatrixAt() {}, instanceMatrix: { set needsUpdate(v) {} } };
    } else if (actors.cars.length) {
      const carBody = new THREE.InstancedMesh(unitGeo.carBody, mats.carBody, actors.cars.length);
      const carCab = new THREE.InstancedMesh(unitGeo.carCab, mats.carCab, actors.cars.length);
      carBody.castShadow = !isPhone;
      for (let i = 0; i < actors.cars.length; i++) {
        carBody.setColorAt(i, CAR_PALETTE[i % CAR_PALETTE.length]);
      }
      if (carBody.instanceColor) carBody.instanceColor.needsUpdate = true;
      actors.inst.carBody = carBody;
      actors.inst.carCab = carCab;
      actorsGroup.add(carBody, carCab);
    }
    if (K && K.bus && actors.buses.length) {
      actors.inst.bus = putSet(new ModelSet(K.bus.parts, actors.buses.length, { shadow: !isPhone }));
    } else if (actors.buses.length) {
      const bm = new THREE.InstancedMesh(unitGeo.bus, mats.actorVCol, actors.buses.length);
      bm.castShadow = !isPhone;
      actors.inst.bus = bm;
      actorsGroup.add(bm);
    }
    if (K && K.moto_rider && actors.motos.length) {
      actors.inst.moto = putSet(new ModelSet(K.moto_rider.parts, actors.motos.length));
    } else if (actors.motos.length) {
      const mm = new THREE.InstancedMesh(unitGeo.moto, mats.actorVCol, actors.motos.length);
      actors.inst.moto = mm;
      actorsGroup.add(mm);
    }
    if (K && K.cyclist && actors.bikes.length) {
      actors.inst.bike = putSet(new ModelSet(K.cyclist.parts, actors.bikes.length));
    } else if (actors.bikes.length) {
      const km = new THREE.InstancedMesh(unitGeo.bike, mats.actorVCol, actors.bikes.length);
      actors.inst.bike = km;
      actorsGroup.add(km);
    }
    if (K && K.people && actors.peds.length) {
      const um = new THREE.InstancedMesh(unitGeo.umbrella, mats.umbrellaMat, actors.peds.length);
      um.visible = false;
      actors.inst.ped = putSet(new VariantSet(K.people.variants, actors.peds.length));
      actors.inst.umbrella = um;
      actorsGroup.add(um);
    } else if (actors.peds.length) {
      const pm = new THREE.InstancedMesh(unitGeo.ped, mats.actorVCol, actors.peds.length);
      const um = new THREE.InstancedMesh(unitGeo.umbrella, mats.umbrellaMat, actors.peds.length);
      um.visible = false;
      actors.inst.ped = pm;
      actors.inst.umbrella = um;
      actorsGroup.add(pm, um);
    }

    // Street lamps (lit at night only): one instanced post + one glow head per 15 m, both kerbs
    {
      const zs = [];
      for (let z = -84; z <= 84; z += 15) zs.push(z);
      const n = zs.length * 2;
      const postGeo = new THREE.CylinderGeometry(0.07, 0.09, 5.2, 6);
      const headGeo = new THREE.BoxGeometry(0.9, 0.14, 0.4);
      const glowGeo = new THREE.CircleGeometry(4.2, 20);
      glowGeo.rotateX(-Math.PI / 2);
      dynamicDisposables.push(postGeo, headGeo, glowGeo);
      const glowMat = new THREE.MeshBasicMaterial({ color: 0xffb259, transparent: true, opacity: 0, depthWrite: false });
      dynamicDisposables.push(glowMat);
      const useKitLamp = Boolean(K && K.lamp_post);
      const posts = useKitLamp ? new ModelSet(K.lamp_post.parts, n) : new THREE.InstancedMesh(postGeo, mats.metalDark, n);
      lampMesh = useKitLamp ? { visible: true } : new THREE.InstancedMesh(headGeo, mats.amberGlow, n);
      lampMats = useKitLamp ? posts.meshes.map((m) => m.material).filter((m) => /lamp/i.test(m.name || '')) : [];
      lampGlow = new THREE.InstancedMesh(glowGeo, glowMat, n);
      let i = 0;
      for (const side of [-1, 1]) {
        for (const z of zs) {
          const x = side * (L.walkOut - 0.5);
          tmpDummy.rotation.set(0, 0, 0); tmpDummy.scale.set(1, 1, 1);
          if (useKitLamp) { tmpDummy.rotation.set(0, side > 0 ? Math.PI : 0, 0); tmpDummy.position.set(x, 0, z); tmpDummy.updateMatrix(); posts.setMatrixAt(i, tmpDummy.matrix); tmpDummy.rotation.set(0, 0, 0); }
          else {
          tmpDummy.position.set(x, 2.6, z); tmpDummy.updateMatrix(); posts.setMatrixAt(i, tmpDummy.matrix);
          tmpDummy.position.set(x - side * 0.4, 5.25, z); tmpDummy.updateMatrix(); lampMesh.setMatrixAt(i, tmpDummy.matrix);
          }
          tmpDummy.position.set(x - side * 0.4, 0.07, z); tmpDummy.updateMatrix(); lampGlow.setMatrixAt(i, tmpDummy.matrix);
          i++;
        }
      }
      lampGlow.renderOrder = 2;
      if (useKitLamp) actorsGroup.add(posts.group, lampGlow); else actorsGroup.add(posts, lampMesh, lampGlow);
    }

    // Festive season: strings of lanterns across the street plus lights along the kerb
    {
      const FEST = {
        raya: { cols: [0x0e7c59, 0xffd36b, 0xffffff, 0x2fb585], ground: 0xffa53a, shape: 'ketupat' },
        cny: { cols: [0xd92332, 0xff4a3a, 0xffc94a], ground: 0xff3b30, shape: 'lantern' },
        deepavali: { cols: [0xff9a1f, 0xffc23a, 0xffe08a, 0xe8590c], ground: 0xffb259, shape: 'diya' },
      };
      const F = FEST[cfg.festive];
      if (F) {
        const xa = L.walkOut - 0.5;
        const perLine = 9;
        const zsF = [];
        for (let z = -84; z <= 84; z += 15) zsF.push(z);
        const nHang = zsF.length * perLine;
        const hangGeo = F.shape === 'ketupat' ? new THREE.OctahedronGeometry(0.34, 0)
          : F.shape === 'diya' ? new THREE.SphereGeometry(0.26, 8, 6) : new THREE.SphereGeometry(0.36, 10, 8);
        const hangMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const hang = new THREE.InstancedMesh(hangGeo, hangMat, nHang);
        const col = new THREE.Color();
        let k = 0;
        for (const z of zsF) {
          for (let j = 0; j < perLine; j++) {
            const t = (j + 0.5) / perLine;
            const x = -xa + t * 2 * xa;
            const sag = 1 - Math.pow(2 * t - 1, 2);
            tmpDummy.rotation.set(0, 0, 0);
            tmpDummy.scale.set(1, F.shape === 'lantern' ? 1.25 : 1, 1);
            tmpDummy.position.set(x, 5.6 - 0.55 * sag, z);
            tmpDummy.updateMatrix();
            hang.setMatrixAt(k, tmpDummy.matrix);
            col.setHex(F.cols[(k + j) % F.cols.length]);
            hang.setColorAt(k, col);
            k++;
          }
        }
        hang.instanceMatrix.needsUpdate = true;
        if (hang.instanceColor) hang.instanceColor.needsUpdate = true;
        // kerb lights (pelita / diyas / red lamps) every 3 m on both footpaths
        const gz = [];
        for (let z = -84; z <= 84; z += 3) gz.push(z);
        const gGeo = new THREE.SphereGeometry(0.13, 6, 5);
        const gMat = new THREE.MeshBasicMaterial({ color: F.ground });
        const gl = new THREE.InstancedMesh(gGeo, gMat, gz.length * 2);
        let g = 0;
        for (const side of [-1, 1]) for (const z of gz) {
          tmpDummy.scale.set(1, 1, 1); tmpDummy.position.set(side * (L.walkOut - 0.25), 0.16, z);
          tmpDummy.updateMatrix(); gl.setMatrixAt(g++, tmpDummy.matrix);
        }
        gl.instanceMatrix.needsUpdate = true;
        dynamicDisposables.push(hangGeo, hangMat, gGeo, gMat);
        actorsGroup.add(hang, gl);
        // Deepavali kolam: concentric rings on the footpath
        if (cfg.festive === 'deepavali' && L.walk >= 2.4) {
          const rings = [[0.9, 0xffffff], [0.65, 0xff9a1f], [0.4, 0xffe08a], [0.18, 0xd92332]];
          for (const side of [-1, 1]) for (const z of [-30, 6, 42]) for (const [r, c] of rings) {
            const rg = new THREE.CircleGeometry(r, 24); rg.rotateX(-Math.PI / 2);
            const rm = new THREE.MeshBasicMaterial({ color: c });
            const m = new THREE.Mesh(rg, rm);
            m.position.set(side * (L.walkIn + L.walk / 2), 0.1 + (1 - r) * 0.02, z);
            actorsGroup.add(m); dynamicDisposables.push(rg, rm);
          }
        }
      }
    }

    syncActorMatrices();
    applyAtmosphere(rainTarget);
  }

  function applyAtmosphere(r) {
    tmpColor.copy(todCur.sky).lerp(RAIN_SKY, r * (1 - todCur.night * 0.6)).lerp(HAZE_SKY, hazeNow * 0.78 * (1 - todCur.night * 0.7));
    scene.background.copy(tmpColor);
    scene.fog.color.copy(tmpColor);
    scene.fog.density = 0.0052 + r * 0.0044 + hazeNow * 0.0125;

    tmpColor.copy(todCur.sun).lerp(RAIN_LIGHT, r * (1 - todCur.night));
    sun.color.copy(tmpColor);
    sun.position.copy(todCur.pos);
    sun.intensity = (todCur.sunI - r * 0.72 * (todCur.sunI / 1.65)) * (1 - hazeNow * 0.38);
    hemi.intensity = todCur.hemiI - r * 0.24 * (todCur.hemiI / 0.92);
    groundMat.color.setHex(0x7b985f).multiplyScalar(1 - todCur.night * 0.5);
    if (lampGlow) lampGlow.material.opacity = todCur.night * 0.32;
    if (lampMesh && lampMesh.isMesh) lampMesh.visible = todCur.night > 0.05;
    for (const gm of GLOW) { gm.emissive.setHex(0xffd89a); gm.emissiveIntensity = todCur.night * 0.85; }
    for (const lm of lampMats) { if (lm.emissive) { lm.emissive.copy(lm.color); lm.emissiveIntensity = todCur.night * 1.4; } }
    if (lampGlow) lampGlow.visible = todCur.night > 0.05;

    mats.asphalt.roughness = 0.88 - r * 0.62;
    mats.asphalt.metalness = 0.05 + r * 0.28;
    mats.puddle.opacity = r * 0.68;

    rainSys.uniforms.uOpacity.value = reducedMotion ? 0 : r;
    rainSys.mesh.visible = !reducedMotion && r > 0.04;

    if (actors.inst.umbrella) {
      actors.inst.umbrella.visible = r > 0.35 && currentLayout.walk < 2.6;
    }
  }

  const cam = {
    yaw: VIEWS.elevated.yaw,
    pitch: VIEWS.elevated.pitch,
    dist: VIEWS.elevated.dist,
    targetY: VIEWS.elevated.targetY,
    targetZ: VIEWS.elevated.targetZ,
    tYaw: VIEWS.elevated.yaw,
    tPitch: VIEWS.elevated.pitch,
    tDist: VIEWS.elevated.dist,
    tY: VIEWS.elevated.targetY,
    tZ: VIEWS.elevated.targetZ
  };

  let ride = null; // 'bus' | 'moto'
  const rideLook = new THREE.Vector3();
  const rideTo = new THREE.Vector3();
  function rideActor() {
    if (ride === 'bus') return actors.buses.find((a) => a.dir > 0) || actors.buses[0];
    return actors.motos.find((a) => a.lane && a.dir > 0) || actors.motos.find((a) => a.dir > 0) || actors.motos[0];
  }
  function updateRide(damp) {
    const a = rideActor();
    if (!a) return false;
    const x = a.x + (a.lane ? a.sd * stopSwing(a.z, curE.stops, a.sd) : 0);
    const y = (a.lane && curE.tunnel ? tunnelY(a.z) : 0);
    const back = ride === 'bus' ? 16 : 6.5;
    const up = ride === 'bus' ? 6.2 : 2.7;
    rideTo.set(x - a.dir * 0.0 + (ride === 'bus' ? -2.2 * Math.sign(x) : 0), y + up, a.z - a.dir * back);
    camera.position.lerp(rideTo, Math.min(1, damp * 1.4));
    rideLook.set(x, y + 1.4, a.z + a.dir * 14);
    camera.lookAt(rideLook);
    return true;
  }

  function updateCamera(damp) {
    if (ride && updateRide(damp)) return;
    cam.yaw += (cam.tYaw - cam.yaw) * damp;
    cam.pitch += (cam.tPitch - cam.pitch) * damp;
    cam.dist += (cam.tDist - cam.dist) * damp;
    cam.targetY += (cam.tY - cam.targetY) * damp;
    cam.targetZ += (cam.tZ - cam.targetZ) * damp;

    const cp = Math.cos(cam.pitch);
    const sp = Math.sin(cam.pitch);
    const cx = Math.sin(cam.yaw) * cp * cam.dist;
    const cy = Math.max(1.8, cam.targetY + sp * cam.dist);
    const cz = cam.targetZ + Math.cos(cam.yaw) * cp * cam.dist;
    camera.position.set(cx, cy, cz);
    camera.lookAt(0, cam.targetY, cam.targetZ);
  }

  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  // Two fingers pinch to zoom; one finger orbits.
  const touches = new Map();
  let pinchD = 0;
  const pinchDist = () => { const [a, b] = [...touches.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    if (e.pointerType === 'touch') { touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (touches.size === 2) { pinchD = pinchDist(); dragging = false; } }
    if (touches.size < 2) { dragging = true; lastX = e.clientX; lastY = e.clientY; }
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  });
  canvas.addEventListener('pointermove', (e) => {
    if (touches.has(e.pointerId)) {
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size === 2) { const d = pinchDist(); cam.tDist = Math.max(24, Math.min(82, cam.tDist - (d - pinchD) * 0.12)); pinchD = d; return; }
    }
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    cam.tYaw = Math.max(-1.45, Math.min(1.45, cam.tYaw - dx * 0.0055));
    cam.tPitch = Math.max(0.09, Math.min(1.32, cam.tPitch + dy * 0.0045));
  });
  const endDrag = (e) => { touches.delete(e.pointerId); dragging = false; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('pointerenter', () => { if (!captureWheel) wheelArmed = false; });
  canvas.addEventListener('pointerleave', () => { if (!captureWheel) wheelArmed = false; });
  canvas.addEventListener('pointerdown', () => { wheelArmed = true; });
  canvas.addEventListener('wheel', (e) => {
    if (!captureWheel && !wheelArmed && !e.ctrlKey && !e.metaKey) return; // let the page scroll
    e.preventDefault();
    cam.tDist = Math.max(24, Math.min(82, cam.tDist + e.deltaY * 0.03));
  }, { passive: false });

  function onResize() {
    const { w, h } = getSize();
    camera.aspect = w / Math.max(1, h);
    camera.fov = w <= 720 ? 54 : 44;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w <= 820 ? 1.0 : 1.5));
    renderer.setSize(w, h, false);
    if (reducedMotion) renderer.render(scene, camera);
  }
  window.addEventListener('resize', onResize);
  let ro = null;
  if (host && typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(() => onResize()); ro.observe(host); }
  onResize();

  rebuildStreet(currentCfg);
  updateCamera(1);
  let loaderPill = null;
  if (host) {
    host.setAttribute('data-loading', '1');
    loaderPill = document.createElement('div');
    loaderPill.className = 'studio-loader';
    loaderPill.setAttribute('role', 'status');
    loaderPill.setAttribute('aria-live', 'polite');
    loaderPill.innerHTML = '<span class="studio-loader__txt">Loading 3D street\u2026 0%</span><span class="studio-loader__track"><i class="studio-loader__bar"></i></span>';
    host.appendChild(loaderPill);
  }
  let kitFrac = 0, extraDone = 0;
  const setLoader = () => {
    if (!loaderPill) return;
    const pct = Math.min(99, Math.round((kitFrac * 0.78 + (extraDone / 2) * 0.22) * 100));
    const txt = loaderPill.querySelector('.studio-loader__txt');
    const bar = loaderPill.querySelector('.studio-loader__bar');
    if (txt) txt.textContent = `Loading 3D street\u2026 ${pct}%`;
    if (bar) bar.style.width = `${pct}%`;
  };
  Promise.all([
    loadKit((p) => { kitFrac = p; setLoader(); }),
    life.load().finally(() => { extraDone++; setLoader(); }),
    night.load().finally(() => { extraDone++; setLoader(); }),
  ]).then(() => {
    if (disposed) return;
    rebuildStreet(currentCfg);
    if (reducedMotion) { updateCamera(1); renderer.render(scene, camera); }
  }).catch(() => {}).finally(() => {
    if (host) host.removeAttribute('data-loading');
    if (loaderPill) loaderPill.remove();
  });

  let disposed = false;
  let raf = 0;
  let elapsed = 0;
  let lastTs = performance.now();

  function wrapVal(z, dz) {
    let nz = z + dz;
    if (nz > HALF_LEN) nz -= LENGTH;
    else if (nz < -HALF_LEN) nz += LENGTH;
    return nz;
  }

  function stepActors(dt) {
    if (reducedMotion) return;
    for (let i = 0; i < actors.cars.length; i++) {
      const a = actors.cars[i];
      const pulse = a.baseSpeed < 4 ? (0.45 + 0.55 * Math.max(0, Math.sin(elapsed * 1.4 + a.phase))) : 1.0;
      a.z = wrapVal(a.z, a.dir * a.baseSpeed * pulse * dt);
    }
    for (let i = 0; i < actors.lrt.length; i++) {
      const a = actors.lrt[i];
      a.x += a.dir * a.speed * dt;
      if (a.x > 82) a.x = -82;
      else if (a.x < -82) a.x = 82;
    }
    for (let i = 0; i < actors.buses.length; i++) {
      const a = actors.buses[i];
      let f = 1;
      if (curE.stops && actors.busLane) {
        if (a.dwell > 0) { a.dwell -= dt; continue; }
        for (const zc of stopCentres(curE.stops, a.sd)) {
          const d = Math.abs(a.z - zc);
          if (d < 12) f = Math.min(f, Math.max(0.2, d / 12));
          if (d < 1.4 && a.lastStop !== zc) { a.dwell = 2.4; a.lastStop = zc; }
          else if (d > 4 && a.lastStop === zc) a.lastStop = null;
        }
      }
      a.z = wrapVal(a.z, a.dir * a.speed * f * dt);
    }
    for (let i = 0; i < actors.motos.length; i++) {
      const a = actors.motos[i];
      a.z = wrapVal(a.z, a.dir * a.speed * dt);
      if (a.weave) a.x = a.baseX + Math.sin(elapsed * 2.2 + a.phase) * 0.35;
    }
    for (let i = 0; i < actors.bikes.length; i++) {
      const a = actors.bikes[i];
      a.z = wrapVal(a.z, a.dir * a.speed * dt);
    }
    for (let i = 0; i < actors.peds.length; i++) {
      const a = actors.peds[i];
      a.z = wrapVal(a.z, a.dir * a.speed * dt);
    }
    syncActorMatrices();
  }

  function frame(ts) {
    raf = 0;
    if (document.hidden) return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    elapsed += dt;

    let atmo = false;
    if (Math.abs(rainTarget - rainNow) > 0.004) {
      rainNow += (rainTarget - rainNow) * (reducedMotion ? 1 : Math.min(1, dt * 4.5));
      atmo = true;
    }
    if (Math.abs(hazeTarget - hazeNow) > 0.004) { hazeNow += (hazeTarget - hazeNow) * Math.min(1, dt * 2.5); atmo = true; }
    if (!todSettled()) { stepTod(reducedMotion ? 1 : Math.min(1, dt * 3.2)); atmo = true; }
    if (atmo) applyAtmosphere(rainNow);
    if (rainSys.mesh.visible) rainSys.uniforms.uTime.value = elapsed;

    stepActors(dt);
    life.update(dt);
    updateCamera(reducedMotion ? 1 : Math.min(1, dt * 6.5));
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }

  function startLoop() {
    if (raf || document.hidden || !onScreen || forcedOff) return;
    lastTs = performance.now();
    raf = requestAnimationFrame(frame);
  }

  let onScreen = true;
  let forcedOff = false;
  const stopLoop = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };
  const onVis = () => {
    if (document.hidden || !onScreen || forcedOff) stopLoop();
    else startLoop();
  };
  document.addEventListener('visibilitychange', onVis);
  let io = null;
  if (typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver((ents) => {
      onScreen = ents[ents.length - 1].isIntersecting;
      onVis();
    }, { threshold: 0.02 });
    io.observe(canvas);
  }

  startLoop();

  const api = {
    setActive(on) { forcedOff = !on; onVis(); },
    destroy() {
      disposed = true;
      stopLoop();
      forcedOff = true;
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', onResize);
      if (io) io.disconnect();
      if (ro) ro.disconnect();
      renderer.dispose();
      if (window.__play3d === api) delete window.__play3d;
    },
    setConfig(cfg) {
      rebuildStreet(cfg);
      if (reducedMotion) {
        updateCamera(1);
        renderer.render(scene, camera);
      }
    },
    setView(name) {
      ride = name === 'ride-bus' ? 'bus' : name === 'ride-moto' ? 'moto' : null;
      if (ride) { if (reducedMotion) { updateRide(1); renderer.render(scene, camera); } return; }
      const v = VIEWS[name] || VIEWS.elevated;
      cam.tYaw = v.yaw;
      cam.tPitch = v.pitch;
      cam.tDist = v.dist;
      cam.tY = v.targetY;
      cam.tZ = v.targetZ;
      if (reducedMotion) {
        updateCamera(1);
        renderer.render(scene, camera);
      }
    },
    getLayout() {
      return { ...currentLayout };
    },
    renderNow() {
      updateCamera(1);
      renderer.render(scene, camera);
      return canvas;
    },
    getPerf() {
      return {
        calls: renderer.info.render.calls,
        tris: renderer.info.render.triangles
      };
    }
  };

  window.__play3d = api;
  return api;
}

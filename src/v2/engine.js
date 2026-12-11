import * as THREE from 'three';
import { createKlangValleyWorld, DISTRICT_VIEWS } from './klangValley.js';
import { createMalaysianFleet } from './fleet.js';
import { createProposals, DEFAULT_LAYERS } from './proposals.js';
import { createWeatherSystem } from './weather.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Jalan Kita v2 — Clean-Slate Floating Diamond Klang Valley Three.js 0.128 Engine
 *
 * Signature hero view: Whole solid chamfered Floating Diamond Klang Valley island
 * rendered in bright, joyful toy-diorama craft (src/play3d.js visual DNA), with:
 *   - Instant <0.5s boot (0 external GLB fetches!)
 *   - Live Underground X-Ray Mode (`setXray(boolean)`) revealing subterranean Dream Transit
 *   - Live 3D Dual-Pass `setScissor` Split-Screen Wipe (`setSplitWipe(ratio | null)`, <180 calls!)
 *   - Smooth damped pan/zoom/orbit + 5 real-district flights + Ride-Along Bus POV
 *   - All 9 live proposals, Decade Build (2026->2036), Commute Race, 10 Personas & Civic Pins
 *   - ~65-85 draw calls normal (<110 budget), ~125-150 calls in Split-Wipe (<180 budget)
 */
export function createKlangValleyEngine(canvas) {
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true, // crisp live captureFrame() / Postcard exports
    });
  } catch {
    return null;
  }

  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = reducedQuery.matches;
  const onReducedChange = (e) => { reducedMotion = e.matches; };
  if (reducedQuery.addEventListener) reducedQuery.addEventListener('change', onReducedChange);

  const isPhone = window.innerWidth <= 820;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isPhone ? 1.0 : 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = !isPhone;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe6e1d7);
  scene.fog = new THREE.FogExp2(0xe6e1d7, 0.0014);

  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 1.0, 1200);

  const hemiLight = new THREE.HemisphereLight(0xdceeff, 0x9b8262, 0.96);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffe9c7, 1.72);
  sunLight.position.set(76, 118, 66);
  if (!isPhone) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 380;
    sunLight.shadow.camera.left = -145;
    sunLight.shadow.camera.right = 145;
    sunLight.shadow.camera.top = 145;
    sunLight.shadow.camera.bottom = -145;
    sunLight.shadow.bias = -0.0005;
  }
  scene.add(sunLight);

  // Build world, fleet, proposals & weather
  const world = new THREE.Group();
  scene.add(world);

  const valley = createKlangValleyWorld({ isPhone });
  world.add(valley.root);

  const fleet = createMalaysianFleet(world, { isPhone });
  const proposals = createProposals(world, { isPhone });
  const weather = createWeatherSystem(scene, world, { hemiLight, sunLight, roadMat: valley.roadMat, isPhone });

  // Camera state (signature 45-degree Floating Diamond isometric default!)
  const DIAMOND_DEFAULT = { ...DISTRICT_VIEWS.overview };
  const camTarget = { ...DIAMOND_DEFAULT };
  const camCur = { ...DIAMOND_DEFAULT };

  let viewMode = 'diamond';     // 'diamond' | 'street' | 'ride-bus' | 'skyline'
  let yearTarget = 1.0;         // 0 = 2026, 1 = 2036
  let yearNow = 1.0;
  let xrayTarget = 0.0;         // 0 = solid diamond, 1 = translucent surface X-Ray revealing underground Dream Transit
  let xrayNow = 0.0;
  let splitWipeRatio = null;    // null or 0.05..0.95
  let timelapseYear = null;     // null or 2026..2036
  let layers = { ...DEFAULT_LAYERS };
  let paused = false;
  let tabHidden = document.hidden;
  let contextLost = false;
  let disposed = false;

  const tmpPos = new THREE.Vector3();
  const tmpLook = new THREE.Vector3();
  const busPos = new THREE.Vector3();
  const busLook = new THREE.Vector3();

  // Analytical y = 0 ground raycast for anonymous civic pins
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hitPt = new THREE.Vector3();

  function applyCamBounds(c) {
    c.x = clamp(c.x, -108, 108);
    c.z = clamp(c.z, -108, 108);
    c.y = clamp(c.y, 0, 26);
    c.dist = clamp(c.dist, 34, 340);
    c.pitch = clamp(c.pitch, 0.22, 1.32);
  }

  function setView(mode) {
    viewMode = mode || 'diamond';
    if (viewMode === 'diamond') {
      Object.assign(camTarget, DIAMOND_DEFAULT);
    } else if (viewMode === 'street') {
      Object.assign(camTarget, { x: -12, y: 3, z: 8, dist: 58, yaw: 0.56, pitch: 0.34 });
    } else if (viewMode === 'skyline') {
      Object.assign(camTarget, DISTRICT_VIEWS['klcc-skyline']);
    }
    applyCamBounds(camTarget);
  }

  function flyToDistrict(id, opts = {}) {
    viewMode = 'diamond';
    const preset = DISTRICT_VIEWS[id] || DIAMOND_DEFAULT;
    Object.assign(camTarget, preset);
    applyCamBounds(camTarget);
    if (opts && opts.instant) Object.assign(camCur, camTarget);
  }

  function flyToPose(pose, opts = {}) {
    if (!pose) return;
    viewMode = 'diamond';
    const base = pose.districtId ? (DISTRICT_VIEWS[pose.districtId] || DIAMOND_DEFAULT) : DIAMOND_DEFAULT;
    camTarget.x = pose.x !== undefined ? Number(pose.x) : base.x;
    camTarget.y = pose.y !== undefined ? Number(pose.y) : base.y;
    camTarget.z = pose.z !== undefined ? Number(pose.z) : base.z;
    camTarget.dist = pose.dist !== undefined ? Number(pose.dist) : base.dist;
    camTarget.yaw = pose.yaw !== undefined ? Number(pose.yaw) : base.yaw;
    camTarget.pitch = pose.pitch !== undefined ? Number(pose.pitch) : base.pitch;
    applyCamBounds(camTarget);
    if (opts && opts.instant) Object.assign(camCur, camTarget);
  }

  function resetDiamondView() {
    setView('diamond');
  }

  function setCameraDelta({ panX = 0, panZ = 0, zoomDelta = 0, yawDelta = 0, pitchDelta = 0 } = {}) {
    if (viewMode === 'ride-bus') viewMode = 'diamond';
    // Pan in camera-aligned ground plane (calm, intuitive isometric feel)
    const cy = Math.cos(camTarget.yaw);
    const sy = Math.sin(camTarget.yaw);
    const panScale = camTarget.dist * 0.0022;
    camTarget.x += (cy * panX + sy * panZ) * panScale;
    camTarget.z += (-sy * panX + cy * panZ) * panScale;
    camTarget.dist += zoomDelta;
    camTarget.yaw += yawDelta;
    camTarget.pitch += pitchDelta;
    applyCamBounds(camTarget);
  }

  function setYear(t) {
    yearTarget = clamp(Number(t), 0, 1);
    if (timelapseYear !== null) timelapseYear = null;
  }

  function setLayers(obj) {
    if (!obj) return;
    Object.keys(DEFAULT_LAYERS).forEach((k) => {
      if (obj[k] !== undefined) layers[k] = Boolean(obj[k]);
    });
  }

  function setXray(on) {
    xrayTarget = on ? 1 : 0;
  }

  function setSplitWipe(ratio) {
    splitWipeRatio = (ratio === null || ratio === undefined) ? null : clamp(Number(ratio), 0.05, 0.95);
  }

  function setTimeOfDay(mode) {
    weather.setTimeOfDay(mode);
  }

  function setRain(on) {
    weather.setRain(Boolean(on));
  }

  function setTimelapseYear(year) {
    if (year === null || year === undefined || Number.isNaN(Number(year))) {
      timelapseYear = null;
      return;
    }
    timelapseYear = clamp(Number(year), 2026, 2036);
  }

  function startRace(opts) {
    // Frame the Federal Highway corridor cleanly so both Red & Cobalt markers stay in full view
    viewMode = 'diamond';
    Object.assign(camTarget, { x: 0, y: 4, z: 4, dist: 215, yaw: 0.72, pitch: 0.60 });
    proposals.startRace(opts);
  }

  function stopRace() {
    proposals.stopRace();
  }

  function setPersona(personaId) {
    proposals.setPersona(personaId);
  }

  function setPins(pins) {
    proposals.setPins(pins);
  }

  function pickGround(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    if (!raycaster.ray.intersectPlane(groundPlane, hitPt)) return null;
    if (Math.abs(hitPt.x) > 114 || Math.abs(hitPt.z) > 114) return null;
    return { x: Number(hitPt.x.toFixed(1)), z: Number(hitPt.z.toFixed(1)) };
  }

  function getPerf() {
    return {
      calls: renderer.info.render.calls,
      tris: renderer.info.render.triangles,
      geos: renderer.info.memory.geometries,
      tex: renderer.info.memory.textures,
    };
  }

  function setPaused(on) {
    paused = Boolean(on);
    syncLoop();
  }

  function renderFrame(dt) {
    const damp = reducedMotion ? 1 : (1 - Math.exp(-5.5 * dt));
    yearNow = lerp(yearNow, yearTarget, damp);
    xrayNow = lerp(xrayNow, xrayTarget, damp);

    // Update camera pose
    if (viewMode === 'ride-bus') {
      fleet.getHeroBusPose(busPos, busLook);
      camera.position.lerp(busPos, reducedMotion ? 1 : Math.min(1, dt * 6.5));
      tmpLook.lerp(busLook, reducedMotion ? 1 : Math.min(1, dt * 6.5));
      camera.lookAt(tmpLook);
    } else {
      camCur.x = lerp(camCur.x, camTarget.x, damp);
      camCur.y = lerp(camCur.y, camTarget.y, damp);
      camCur.z = lerp(camCur.z, camTarget.z, damp);
      camCur.dist = lerp(camCur.dist, camTarget.dist, damp);
      camCur.yaw = lerp(camCur.yaw, camTarget.yaw, damp);
      camCur.pitch = lerp(camCur.pitch, camTarget.pitch, damp);

      // Gentle portrait boost on narrow 390px phones so the whole Floating Diamond fits cleanly!
      const portraitExtra = camera.aspect < 0.85 ? (0.85 - camera.aspect) * 95 : 0;
      const effDist = camCur.dist + portraitExtra;
      const horiz = Math.cos(camCur.pitch) * effDist;
      const elev = Math.max(5.5, Math.sin(camCur.pitch) * effDist);
      tmpPos.set(
        camCur.x + Math.sin(camCur.yaw) * horiz,
        camCur.y + elev,
        camCur.z + Math.cos(camCur.yaw) * horiz
      );
      tmpLook.set(camCur.x, camCur.y, camCur.z);
      camera.position.copy(tmpPos);
      camera.lookAt(tmpLook);
    }

    // Apply proposals, timelapse, fleet, trees, underground Dream Transit & X-Ray ghosting
    const pState = proposals.applyState({ yearT: yearNow, layers, timelapseYear, dt, reducedMotion });
    const wState = weather.update(dt, { yearT: pState.effectiveYear, reducedMotion });
    valley.syncTrees(pState.effectiveYear, pState.canopyScale);
    valley.setYearMood(pState.effectiveYear, wState.nightNow);
    valley.undergroundGroup.visible = pState.fDream > 0.05 || xrayNow > 0.05;
    valley.setXrayFactor(xrayNow);
    proposals.setXrayFactor(xrayNow);
    fleet.setXrayFactor(xrayNow);
    fleet.update(dt, {
      yearT: pState.effectiveYear,
      busLaneOn: layers.busLane,
      motoLaneOn: layers.motoLane,
      dreamTransitOn: layers.dreamTransit || xrayNow > 0.1,
      rainFactor: wState.rainNow,
      reducedMotion,
    });

    // Dual-Pass Live 3D Split-Screen Wipe (2026 left | 2036 right, reusing cached shadow map -> <160 calls!)
    if (splitWipeRatio !== null) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const splitPx = Math.max(1, Math.min(w - 1, Math.round(w * splitWipeRatio)));
      const prevShadowAuto = renderer.shadowMap.autoUpdate;

      renderer.info.autoReset = false;
      renderer.info.reset();
      renderer.shadowMap.autoUpdate = false;
      renderer.setScissorTest(true);
      renderer.setViewport(0, 0, w, h);

      // Left pass: 2026 Today
      valley.undergroundGroup.visible = false;
      proposals.applyState({ yearT: 0, layers, timelapseYear: null, dt: 0, reducedMotion: true });
      valley.syncTrees(0, 1);
      valley.setYearMood(0, wState.nightNow);
      fleet.update(0, { yearT: 0, busLaneOn: false, motoLaneOn: false, dreamTransitOn: false, rainFactor: wState.rainNow, reducedMotion: true });
      weather.update(0, { yearT: 0, instant: true });
      renderer.setScissor(0, 0, splitPx, h);
      renderer.render(scene, camera);

      // Right pass: 2036 Jalan Kita
      valley.undergroundGroup.visible = layers.dreamTransit || xrayNow > 0.05;
      proposals.applyState({ yearT: 1, layers, timelapseYear: null, dt: 0, reducedMotion: true });
      valley.syncTrees(1, 1);
      valley.setYearMood(1, wState.nightNow);
      fleet.update(0, { yearT: 1, busLaneOn: layers.busLane, motoLaneOn: layers.motoLane, dreamTransitOn: layers.dreamTransit, rainFactor: wState.rainNow, reducedMotion: true });
      weather.update(0, { yearT: 1, instant: true });
      renderer.setScissor(splitPx, 0, w - splitPx, h);
      renderer.render(scene, camera);

      renderer.setScissorTest(false);
      renderer.shadowMap.autoUpdate = prevShadowAuto;
      return;
    }

    renderer.info.autoReset = true;
    renderer.render(scene, camera);
  }

  function captureFrame() {
    renderFrame(0);
    return canvas.toDataURL('image/png');
  }

  // RAF lifecycle with clean pause/visibility/context-loss handling
  let rafId = 0;
  let lastNow = performance.now();

  function tick(now) {
    rafId = 0;
    if (disposed || paused || tabHidden || contextLost) return;
    const dt = Math.max(0, Math.min((now - lastNow) / 1000, 0.05));
    lastNow = now;
    renderFrame(dt);
    rafId = requestAnimationFrame(tick);
  }

  function syncLoop() {
    const active = !disposed && !paused && !tabHidden && !contextLost;
    canvas.dataset.animationActive = String(active);
    if (active && !rafId) {
      lastNow = performance.now();
      rafId = requestAnimationFrame(tick);
    } else if (!active && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  const onResize = () => {
    const phoneNow = window.innerWidth <= 820;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phoneNow ? 1.0 : 1.5));
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  const onVisibility = () => { tabHidden = document.hidden; syncLoop(); };
  const onContextLost = (e) => { e.preventDefault(); contextLost = true; syncLoop(); };
  const onContextRestored = () => { contextLost = false; syncLoop(); };

  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', onVisibility);
  canvas.addEventListener('webglcontextlost', onContextLost);
  canvas.addEventListener('webglcontextrestored', onContextRestored);

  function dispose() {
    disposed = true;
    syncLoop();
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibility);
    canvas.removeEventListener('webglcontextlost', onContextLost);
    canvas.removeEventListener('webglcontextrestored', onContextRestored);
    if (reducedQuery.removeEventListener) reducedQuery.removeEventListener('change', onReducedChange);
    renderer.dispose();
  }

  const api = {
    setView,
    flyToDistrict,
    flyToPose,
    setCameraDelta,
    resetDiamondView,
    setYear,
    getYear: () => yearTarget,
    setLayers,
    getLayers: () => ({ ...layers }),
    setXray,
    getXray: () => xrayTarget > 0.5,
    setSplitWipe,
    setTimeOfDay,
    setRain,
    setTimelapseYear,
    startRace,
    stopRace,
    setPersona,
    setPins,
    pickGround,
    captureFrame,
    getPerf,
    setPaused,
    dispose,
  };

  window.JalanKitaV2 = api;
  window.__perf = getPerf;

  // Render frame 1 immediately so screenshot & initial paint are crisp right away
  renderFrame(0);
  syncLoop();
  return api;
}

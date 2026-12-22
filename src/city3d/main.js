import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { loadLibrary, Stamper, splitAssetX, styleLibrary } from './assets.js';
import { makeMaterials, U, bakedGlass } from './materials.js';
import { buildGround, C } from './ground.js';
import { makeProcAssets } from './proc.js';
import { populate, SPOTS } from './districts.js';
import { SHOP_ROWS } from './neon.js';
import { buildFestival } from './festival.js';
import { buildMarket } from './market.js';
import { Traffic, phaseAt } from './traffic.js';
import { Environment, MOODS } from './env.js';
import { Mesher } from './mesher.js';
import { XS, ZS, XHW, ZHW, GRID, WORLD, blocks, districtAt, zoneAt, BLVD, STATIONS } from './layout.js';
import { sharedAmbience } from '../ambience/engine.js';
import { mountSoundPanel } from '../ambience/panel.js';
import { buildSignage } from './signage.js';
import { Fireworks, Lightning } from './fx.js';
import { buildAnimated } from './animated.js';
import { initStory } from './story.js';
import { buildNeon, neonMats } from './neon.js';
import { buildEveryday } from './everyday.js';
import { buildRiver } from './river.js';
import { Drive } from './drive.js';
import { buildStats } from './stats.js';
import { buildIdeas } from './ideas.js';
import { createTimelapse } from './timelapse.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const coarse = matchMedia('(pointer:coarse)').matches;
const lite = coarse || innerWidth <= 820 || params.has('lite');
// frame-cost limits: chunks farther than this are not drawn at all (the fog has swallowed them), shadows only near the camera
const LOD_DIST = lite ? 170 : 400, FAR_CULL = lite ? 520 : 1100, SHADOW_DIST = lite ? 110 : 150, SMALL_DIST = lite ? 200 : 320;
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, powerPreference: 'high-performance', preserveDrawingBuffer: params.has('shot') });
let dprMax = Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 1.75), dpr = dprMax;
// Low battery (under 20% and not charging): render at a lower resolution to save power. Browsers without the Battery API skip this.
if (navigator.getBattery) navigator.getBattery().then((bt) => {
  const save = () => { const low = !bt.charging && bt.level < 0.2; const cap = low ? Math.min(1, dprMax) : Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 1.75); if (Math.abs(cap - dprMax) < 0.01) return; dprMax = cap; dpr = Math.min(dpr, dprMax); renderer.setPixelRatio(dpr); if (typeof composer !== 'undefined' && composer) composer.setPixelRatio(dpr); resize(); };
  bt.addEventListener('levelchange', save); bt.addEventListener('chargingchange', save); save();
}).catch(() => {});
renderer.setPixelRatio(dpr);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, 1, 0.5, 4200);

// ---------------------------------------------------------------- post: bloom + grade
const grade = { uniforms: { tDiffuse: { value: null }, uExp: { value: 1 }, uVig: { value: 0.28 }, uGold: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `varying vec2 vUv; uniform sampler2D tDiffuse; uniform float uExp, uVig, uGold;
  vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0); }
  void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb * uExp; c = aces(c);
    float l = dot(c, vec3(0.299,0.587,0.114)); c = mix(vec3(l), c, 1.22); // a touch of saturation
    c = pow(c, vec3(1.0/2.2));
    vec2 q = vUv - 0.5; c *= 1.0 - uVig * dot(q,q) * 2.2;
    gl_FragColor = vec4(c, 1.0); }` };
let composer, bloom, gradePass;
function makeComposer() {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const rt = new THREE.WebGLMultisampleRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, format: THREE.RGBAFormat });
  if (lite) rt.samples = 0;
  composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  bloom = new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), 0.4, 0.7, 1.0); composer.addPass(bloom);
  gradePass = new ShaderPass(grade); composer.addPass(gradePass);
}
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  if (composer) { composer.setSize(w, h); bloom.setSize(w / 2, h / 2); }
}

// ---------------------------------------------------------------- boot
const setBar = (p, msg) => { $('bar').style.width = Math.round(p * 100) + '%'; if (msg) $('loadmsg').textContent = msg; };
let lib, S, env, traffic, mats, dist, cute = true;
const emissiveMats = [], glassMats = [];
const WINDOW = new THREE.Color('#5E8FC4');
let market, nightOn = false, festival, weekendOn = false, rain, signals, fireworks, lightning, animated, river, drv, story, neon, everyday;
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

async function boot() {
  setBar(0.02, 'Loading the asset library');
  cute = params.get('style') !== 'detailed';
  const raw = await loadLibrary((p) => setBar(0.05 + p * 0.6), cute);
  lib = styleLibrary(raw, cute);
  lib.Cute_Bus_Stop = raw.Cute_Bus_Stop; lib.Cute_Footbridge = raw.Cute_Footbridge;
  setBar(0.7, 'Laying out streets and districts');
  await new Promise((r) => setTimeout(r, 30));
  mats = makeMaterials();
  const proc = makeProcAssets(mats);
  const tw = splitAssetX(lib.KL_Skyline_Towers);
  buildGround(scene, mats);
  S = new Stamper(scene, 200);
  dist = populate(lib, proc, S, mats, tw);
  fireworks = new Fireworks(scene, lite ? 8 : 14); lightning = new Lightning(scene);
  try { animated = await buildAnimated(scene, REDUCED, lite, { masjid: SPOTS.masjid, pasar: SPOTS.pasar, park: SPOTS.park, shops: SHOP_ROWS, school: SPOTS.school }); } catch (e) { console.warn('animated', e); }
  if (!lite) { try { everyday = await buildEveryday(scene, REDUCED, lite, SPOTS); } catch (e) { console.warn('everyday', e); } }
  try { festival = await buildFestival(scene, SHOP_ROWS, SPOTS.masjid, REDUCED, lite); } catch (e) { console.warn('festival', e); }
  try { market = buildMarket(scene, SPOTS.pasar, REDUCED, lite); } catch (e) { console.warn('market', e); }
  river = buildRiver(scene, REDUCED);
  if (animated?.bike) drv = new Drive(scene, $('hud'), animated.bike, lib.Bus || raw.Cute_Bus);
  try { buildSignage(scene); } catch (e) { console.warn('signage', e); }
  const solidMesh = new THREE.Mesh(dist.solid.toGeometry(), mats.solid); solidMesh.castShadow = true; solidMesh.receiveShadow = true; scene.add(solidMesh);
  const waterMat = new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0xffffff, shininess: 120, transparent: true, opacity: 0.92 });
  const waterMesh = new THREE.Mesh(dist.water.toGeometry(), waterMat); waterMesh.receiveShadow = true; scene.add(waterMesh);
  // lamp light pools
  const gg = dist.glow.toGeometry(); const uv = gg.attributes.uv; for (let q = 0; q < uv.count; q += 4) { uv.setXY(q, 0, 0); uv.setXY(q + 1, 1, 0); uv.setXY(q + 2, 1, 1); uv.setXY(q + 3, 0, 1); }
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g2 = cv.getContext('2d'); const gr = g2.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 128, 128);
  mats.lampGlow.map = new THREE.CanvasTexture(cv); const glowMesh = new THREE.Mesh(gg, mats.lampGlow); glowMesh.renderOrder = 5; scene.add(glowMesh);
  setBar(0.8, 'Instancing the city');
  S.build();
  buildDistantHills();
  signals = buildSignals();
  traffic = new Traffic(scene, lib, lite ? 0.55 : 1);
  ideas = buildIdeas(scene, dist, traffic, animated);
  tlapse = createTimelapse({ ideas, cam, stats, setMode, el: $('tl-year'), onEnd: () => $('b-timelapse').classList.remove('on') });
  env = new Environment(scene, renderer); env.still = REDUCED;
  env.sun.shadow.mapSize.set(lite ? 1024 : 2048, lite ? 1024 : 2048);
  for (const a of Object.values(lib)) for (const p of a.parts) for (const m of Array.isArray(p.material) ? p.material : [p.material]) if (m.userData.emissive && !emissiveMats.includes(m)) emissiveMats.push(m);
  for (const a of Object.values(lib)) for (const p of a.parts) for (const m of Array.isArray(p.material) ? p.material : [p.material]) if (/glass/i.test(m.name) && !glassMats.includes(m)) glassMats.push(m);
  for (const m of emissiveMats) m.userData.base = m.emissiveIntensity || 1;
  buildRain();
  makeComposer(); resize(); addEventListener('resize', resize);
  drawMiniBase();
  setBar(1, 'Ready');
  animated?.setMoment?.(env.mood);
  everyday?.setMoment?.(env.mood);
  const q = params.get('mood'); if (q && MOODS.includes(q)) setMood(q, true);
  const fq = params.get('fest'); if (fq && FEST.includes(fq) && fq !== 'off' && festival) { festival.set(fq); $('b-fest').classList.add('on'); $('b-fest').textContent = 'Festival: ' + FEST_NAME[fq]; $('b-fest').setAttribute('aria-pressed', 'true'); }
  $('loading').classList.add('done');
  // Shop signs, laundry (and everyday extras on lite) stream in after the city is already showing, so slow phones reach the street sooner.
  if (lite) buildEveryday(scene, REDUCED, lite, SPOTS).then((ev) => { everyday = ev; everyday?.setMoment?.(mood); }).catch((e) => console.warn('everyday', e));
  buildNeon(scene, REDUCED, lite).then((n) => { neon = n; }).catch((e) => console.warn('neon', e));
  window.CITY = { get drv() { return drv; }, get tl() { return tlapse; }, ready: true, spots: SPOTS, rows: SHOP_ROWS, get festival() { return festival; }, camera, cam, setPose, setMood, frame, stats: dist.stats, S, traffic, env, renderer, scene, paused: false, amb, updateSound, setMode: (m) => setMode(m) };
  story = initStory({ scene, cam, lib, S, mats, setMode, setMood, env, traffic, amb }); window.CITY.story = story; // Story mode: follow a person through the city
  if (params.has('shot')) window.CITY.paused = true;
  if (!motion) setPose([22, 5, 270], [0, 9, 120], 'fly');
  requestAnimationFrame(loop);
}

function buildDistantHills() {
  const m = new Mesher(); const colA = C('#4C8A63'), colB = C('#3C7A66');
  for (let k = 0; k < 34; k++) { const a = k / 34 * Math.PI * 2 + (k % 3) * 0.05, R = 1500 + (k % 5) * 180; const h = 90 + ((k * 53) % 90); m.frustum(Math.cos(a) * R, -2, Math.sin(a) * R, 330 + (k % 4) * 60, 260 + (k % 3) * 70, 40, 30, h, k % 2 ? colA : colB); }
  const hills = new THREE.Mesh(m.toGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true })); hills.frustumCulled = false; scene.add(hills);
}

function buildSignals() {
  const pole = new Mesher(); const lens = { zR: new Mesher(), zG: new Mesher(), xR: new Mesher(), xG: new Mesher() };
  const head = (x, z, faceX, faceZ, grp) => {
    pole.cyl(x, 0.2, z, 0.1, 0.08, 3.4, C('#3A4650'), 6); pole.box(x - 0.22, 3.0, z - 0.22, x + 0.22, 4.1, z + 0.22, C('#20272E'));
    const fx = x + faceX * 0.23, fz = z + faceZ * 0.23, wx = faceX ? 0.02 : 0.11, wz = faceZ ? 0.02 : 0.11;
    lens[grp + 'R'].box(fx - wx, 3.75, fz - wz, fx + wx, 4.0, fz + wz, C('#FF3B30')); lens[grp + 'G'].box(fx - wx, 3.1, fz - wz, fx + wx, 3.35, fz + wz, C('#3DFF8A'));
  };
  for (let i = 1; i < XS.length - 1; i++) for (let k = 1; k < ZS.length - 1; k++) {
    const x = XS[i], z = ZS[k], hx = XHW[i], hz = ZHW[k], bl = i === 4;
    head(bl ? 10.4 : x + hx + 0.5, z - hz - 1.5, 0, -1, 'z'); head(bl ? -10.4 : x - hx - 0.5, z + hz + 1.5, 0, 1, 'z');
    head(x - hx - 1.5, z - hz - 0.5, -1, 0, 'x'); head(x + hx + 1.5, z + hz + 0.5, 1, 0, 'x');
  }
  const pm = new THREE.Mesh(pole.toGeometry(), mats.solid); pm.castShadow = true; scene.add(pm);
  const mk = (m) => { const o = new THREE.Mesh(m.toGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })); o.material.color.setScalar(2.0); scene.add(o); return o; };
  return { zR: mk(lens.zR), zG: mk(lens.zG), xR: mk(lens.xR), xG: mk(lens.xG) };
}

function buildRain() {
  const N = lite ? 2500 : 6000; const pos = new Float32Array(N * 2 * 3), end = new Float32Array(N * 2);
  for (let k = 0; k < N; k++) { const x = Math.random() * 70, y = Math.random() * 40, z = Math.random() * 70; for (let e = 0; e < 2; e++) { pos.set([x, y, z], (k * 2 + e) * 3); end[k * 2 + e] = e; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aEnd', new THREE.BufferAttribute(end, 1));
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: { value: 0 }, uWet: { value: 0 }, uCam: { value: new THREE.Vector3() } },
    vertexShader: `attribute float aEnd; uniform float uTime; uniform vec3 uCam; varying float vA;
    void main(){ vec3 p = position; p.y = mod(p.y - uTime * 22.0, 40.0); vec3 w = vec3(mod(p.x - uCam.x + 35.0, 70.0) - 35.0, p.y - 6.0, mod(p.z - uCam.z + 35.0, 70.0) - 35.0) + uCam;
      w += vec3(0.07, 0.8, 0.03) * aEnd * 0.9; vA = 1.0 - aEnd * 0.6; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: 'uniform float uWet; varying float vA; void main(){ gl_FragColor = vec4(0.82, 0.9, 1.0, 0.38 * uWet * vA); }' });
  rain = new THREE.LineSegments(g, mat); rain.frustumCulled = false; rain.visible = false; scene.add(rain);
}

// ---------------------------------------------------------------- camera system
// reduced motion: no auto tour, traffic and weather start still; the dock button turns them on
const reduceMq = matchMedia('(prefers-reduced-motion: reduce)');
let motion = !reduceMq.matches, simTime = 0;
const cam = { mode: 'tour', pos: new THREE.Vector3(120, 90, 480), yaw: Math.PI, pitch: -0.3, tourT: 0, mrt: 0, goal: null };
const KEYS = new Set(); let drag = null, stick = { x: 0, y: 0 }, speedMul = 1;
const TOUR = [
  [[140, 100, 470], [0, 12, 260]], [[40, 26, 340], [0, 9, 190]], [[6, 12.5, 230], [0, 9, 80]], [[34, 8, 150], [0, 9, 40]],
  [[-30, 3.2, 3], [-190, 7, 1]], [[-120, 3.4, 1.5], [-240, 6, 0]], [[-175, 26, -60], [-140, 6, -140]], [[-120, 34, -170], [-30, 40, -250]],
  [[-60, 30, -300], [0, 60, -240]], [[10, 12, -220], [0, 8, -80]], [[15, 3.5, -125], [8.4, 1, -118]], [[70, 40, -120], [60, 4, 40]], [[88, 11, 104], [66, 5, 30]],
  [[130, 7, 240], [200, 5, 320]], [[-30, 18, 280], [-65, 2, 330]],
];
const tourPos = new THREE.CatmullRomCurve3(TOUR.map((k) => new THREE.Vector3(...k[0])), true, 'centripetal');
const tourLook = new THREE.CatmullRomCurve3(TOUR.map((k) => new THREE.Vector3(...k[1])), true, 'centripetal');
const TOUR_SEC = 15;
const forward = (yaw, pitch, out) => out.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
function setPose(pos, look, mode) {
  cam.pos.set(...pos); const f = new THREE.Vector3(...look).sub(cam.pos).normalize(); cam.yaw = Math.atan2(-f.x, -f.z); cam.pitch = Math.asin(f.y); if (mode) setMode(mode);
}
const JUMPS = { blvd: [[22, 5, 270], [0, 9, 120], 'fly'], heritage: [[-47, 2.4, 1.6], [-190, 6, 1.6], 'walk'], market: [[66, 2.4, 104], [66, 4, 30], 'walk'], towers: [[-65, 14, -100], [-65, 70, -300], 'fly'], kampung: [[-210, 2.4, 262], [-210, 4, 330], 'walk'], lake: [[-65, 12, 250], [-65, 0, 330], 'fly'] };
const colliders = () => dist.colliders;
function setMode(m) {
  cam.mode = m; if (m !== 'drive' && drv?.active) drv.stop();
  for (const [id, mm] of [['b-tour', 'tour'], ['b-walk', 'walk'], ['b-fly', 'fly'], ['b-mrt', 'mrt']]) $(id).classList.toggle('on', mm === m);
  if (m === 'walk') cam.pos.y = Math.min(cam.pos.y, 40);
  $('hint').classList.toggle('hide', m === 'tour' || m === 'mrt');
  if (m === 'drive' && !coarse) { $('hint').textContent = 'W throttle · S brake · A D steer · Shift boost'; $('hint').classList.remove('hide'); }
  $('stick').classList.toggle('active', m === 'walk' || m === 'fly' || m === 'drive');
  document.body.classList.toggle('driving', m === 'drive'); touchBoost = false; touchBrake = false; if (m !== 'drive' && tilt.on) setTilt(false);
  if (m === 'drive' && coarse) { $('hint').textContent = 'Stick: push up to go, down to brake, sideways to steer · hold Brake to stop, then reverse · hold Boost to sprint'; $('hint').classList.remove('hide'); setTimeout(() => $('hint').classList.add('hide'), 7000); }
}
// Touch controls for the driving games: boost (hold), exit, and play again after a delivery run
let touchBoost = false, touchBrake = false;
// Tilt to steer: phone tilt (left/right) steers while the stick only needs to go up or down. Needs a tap to grant motion access on iPhone.
const tilt = { on: false, v: 0 };
function onTilt(e) { const ang = (screen.orientation?.angle ?? 0); const g = ang === 90 ? -e.beta : ang === 270 || ang === -90 ? e.beta : e.gamma; tilt.v = Math.max(-1, Math.min(1, (g || 0) / 28)); if (Math.abs(tilt.v) < 0.08) tilt.v = 0; }
async function setTilt(on) {
  const btn = $('dr-tilt');
  if (on) {
    if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) { try { if ((await DeviceOrientationEvent.requestPermission()) !== 'granted') { btn.textContent = 'Tilt: not allowed'; return; } } catch { btn.textContent = 'Tilt: not allowed'; return; } }
    addEventListener('deviceorientation', onTilt); tilt.on = true; btn.textContent = 'Tilt: on'; btn.classList.add('on');
  } else { removeEventListener('deviceorientation', onTilt); tilt.on = false; tilt.v = 0; btn.textContent = 'Tilt: off'; btn.classList.remove('on'); }
}
$('dr-tilt').onclick = () => setTilt(!tilt.on);
{ const brake = $('dr-brake'); const on = (e) => { touchBrake = true; brake.classList.add('held'); e.preventDefault(); }, off = () => { touchBrake = false; brake.classList.remove('held'); };
  brake.addEventListener('pointerdown', on); brake.addEventListener('pointerup', off); brake.addEventListener('pointercancel', off); brake.addEventListener('pointerleave', off); }
{ const boost = $('dr-boost'), exit = $('dr-exit'), again = $('dr-again');
  const on = (e) => { touchBoost = true; boost.classList.add('held'); e.preventDefault(); }, off = () => { touchBoost = false; boost.classList.remove('held'); };
  boost.addEventListener('pointerdown', on); boost.addEventListener('pointerup', off); boost.addEventListener('pointercancel', off); boost.addEventListener('pointerleave', off);
  exit.onclick = () => setMode('fly');
  again.onclick = () => { if (drv?.kind === 'courier') drv.start('courier'); }; }
let mood = 'golden';
function setMood(m, instant) {
  mood = m; env.set(m, instant); animated?.setMoment?.(m); everyday?.setMoment?.(m);
  for (const k of MOODS) { const el = $('m-' + k); el.classList.toggle('on', k === m); el.setAttribute('aria-pressed', String(k === m)); }
}
// reduced motion: no tour, no auto cycle, no lightning flashes, gentler rain
if (REDUCED) { setTimeout(() => { setMode('fly'); }, 0); for (const id of ['b-cycle', 'b-fire']) { $(id).disabled = true; $(id).title = 'Off because reduced motion is on'; } }
for (const k of MOODS) $('m-' + k).onclick = () => setMood(k);
$('b-tour').onclick = () => setMode('tour');
const bMotion = $('b-motion');
function syncMotion() { bMotion.textContent = motion ? 'Motion: on' : 'Motion: off'; bMotion.setAttribute('aria-pressed', String(motion)); }
bMotion.onclick = () => { motion = !motion; syncMotion(); };
syncMotion();
$('b-walk').onclick = () => { setMode('walk'); };
$('b-fly').onclick = () => { setMode('fly'); if (cam.pos.y < 12) cam.pos.y = 24; };
$('b-mrt').onclick = () => setMode('mrt');
// take the wheel: W/S throttle and brake, A/D steer, camera chases the motorbike
for (const [id, kind] of [['b-drive', 'moto'], ['b-bus', 'bus'], ['b-courier', 'courier']]) $(id).onclick = () => { if (!drv) return; drv.start(kind); setMode('drive'); };
addEventListener('keydown', (e) => { if (e.code === 'KeyR' && cam.mode === 'drive' && drv?.kind === 'courier') drv.start('courier'); });

// day-night cycle: morning, golden hour, night, back to morning, easing through the environment
const CYCLE = ['dawn', 'morning', 'golden', 'night']; let cycleOn = false, cycleT = 0, cycleI = 2;
$('b-cycle').onclick = () => { cycleOn = !cycleOn; cycleT = 0; $('b-cycle').textContent = 'Day-night: ' + (cycleOn ? 'on' : 'off'); $('b-cycle').classList.toggle('on', cycleOn); $('b-cycle').setAttribute('aria-pressed', String(cycleOn)); cycleI = Math.max(0, CYCLE.indexOf(env.mood)); };
// photo mode: hides the interface; Space or the button saves a PNG, Esc or P leaves
let shoot = false;
function photo(on) { document.body.classList.toggle('photo', on); }
$('b-photo').onclick = () => photo(true);
let ideas = null;
let tlapse = null;
const stats = buildStats((on) => { if (ideas && !tlapse?.running) for (const k in on) ideas.set(k, on[k]); });
$('b-timelapse').onclick = () => { if (!tlapse) return; if (tlapse.running) { tlapse.stop(true); $('b-timelapse').setAttribute('aria-pressed', 'false'); return; } $('b-timelapse').classList.add('on'); $('b-timelapse').setAttribute('aria-pressed', 'true'); tlapse.start(REDUCED); if (REDUCED) { $('b-timelapse').classList.remove('on'); $('b-timelapse').setAttribute('aria-pressed', 'false'); } };
$('tl-year').onclick = () => { tlapse?.stop(true); $('b-timelapse').setAttribute('aria-pressed', 'false'); };
addEventListener('keydown', (e) => { if (e.code === 'Escape') { tlapse?.stop(true); $('b-timelapse').setAttribute('aria-pressed', 'false'); } });
$('b-stats').onclick = () => { const o = stats.toggle(); $('b-stats').classList.toggle('on', o); $('b-stats').setAttribute('aria-pressed', String(o)); };
const FEST = ['off', 'raya', 'cny', 'deepavali'], FEST_NAME = { off: 'off', raya: 'Hari Raya', cny: 'Chinese New Year', deepavali: 'Deepavali' };
$('b-fest').onclick = () => { if (!festival) return; const n = FEST[(FEST.indexOf(festival.current) + 1) % FEST.length]; festival.set(n); $('b-fest').classList.toggle('on', n !== 'off'); $('b-fest').textContent = 'Festival: ' + FEST_NAME[n]; $('b-fest').setAttribute('aria-pressed', String(n !== 'off')); };
$('b-weekend').onclick = () => { const on = !weekendOn; weekendOn = on; traffic.setWeekend(on); animated?.setWeekend?.(on); $('b-weekend').classList.toggle('on', on); $('b-weekend').textContent = 'Weekend: ' + (on ? 'on' : 'off'); $('b-weekend').setAttribute('aria-pressed', String(on)); };
$('b-fire').onclick = () => { const on = !fireworks.on; fireworks.set(on); $('b-fire').classList.toggle('on', on); $('b-fire').textContent = 'Fireworks: ' + (on ? 'on' : 'off'); $('b-fire').setAttribute('aria-pressed', String(on)); if (on) setMood('night'); };
$('photo-snap').onclick = () => { shoot = true; };
$('photo-exit').onclick = () => photo(false);
addEventListener('keydown', (e) => { if (e.code === 'KeyP') photo(!document.body.classList.contains('photo')); if (e.code === 'Escape') photo(false); });
// one unified Ambience switch (shared with the other pages); off until the visitor taps
const amb = sharedAmbience();
mountSoundPanel($('sound-slot'), amb);
amb.onChange(() => updateSound());
function updateSound() {
  if (!amb.on || !env) return;
  let trainDist = 1e9; for (const tr of traffic.trains) trainDist = Math.min(trainDist, Math.hypot(tr.x - cam.pos.x, tr.s - cam.pos.z, 8.7 - cam.pos.y));
  const z = zoneAt(cam.pos.x, cam.pos.z), cabin = cam.mode === 'mrt';
  amb.setScene({ tod: mood === 'rain' || mood === 'storm' ? 'noon' : mood, rain: env.cur.wet || 0, zone: cabin ? 'blvd' : z.zone, station: z.station && cam.pos.y < 30, lrt: trainDist < 120, cabin, altitude: Math.min(1, Math.max(0, (cam.pos.y - 8) / 160)) });
}
$('b-style').onclick = () => { const u = new URL(location.href); u.searchParams.set('style', params.get('style') === 'detailed' ? 'cute' : 'detailed'); location.href = u; };
$('b-style').textContent = params.get('style') === 'detailed' ? 'Style: detailed' : 'Style: cute';
document.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => { const j = JUMPS[b.dataset.go]; setPose(j[0], j[1], j[2]); });

addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey) return; KEYS.add(e.code); if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyQ', 'KeyE', 'Space'].includes(e.code)) { if (cam.mode === 'tour' || cam.mode === 'mrt') setMode('fly'); e.preventDefault(); } });
addEventListener('keyup', (e) => KEYS.delete(e.code));
// Pinch with two fingers to move forward and back (fly and walk)
const fingers = new Map(); let pinchPrev = 0;
const pinchNow = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') { fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (fingers.size === 2) { pinchPrev = pinchNow(); if (drag && !drag.stick) drag = null; if (cam.mode === 'tour') setMode('fly'); return; } }
  canvas.setPointerCapture(e.pointerId);
  const inStick = e.pointerType === 'touch' && e.clientX < innerWidth * 0.42 && e.clientY > innerHeight * 0.5 && (cam.mode === 'walk' || cam.mode === 'fly' || cam.mode === 'drive');
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, stick: inStick, sx: e.clientX, sy: e.clientY };
  if (cam.mode === 'tour' && !inStick) { /* first drag takes the wheel */ setMode('fly'); if (cam.pos.y < 6) cam.pos.y = 6; }
});
canvas.addEventListener('pointermove', (e) => {
  if (fingers.has(e.pointerId)) { fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (fingers.size === 2 && (!drag || !drag.stick) && (cam.mode === 'fly' || cam.mode === 'walk')) { const d = pinchNow(); forward(cam.yaw, cam.mode === 'walk' ? 0 : cam.pitch, _f); cam.pos.addScaledVector(_f, (d - pinchPrev) * 0.35 * speedMul); pinchPrev = d; return; } }
  if (!drag || drag.id !== e.pointerId) return;
  if (drag.stick) { const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy, m = Math.min(1, Math.hypot(dx, dy) / 55); const a = Math.atan2(dy, dx); stick.x = Math.cos(a) * m; stick.y = Math.sin(a) * m; $('stick').firstElementChild.style.transform = `translate(${stick.x * 34}px,${stick.y * 34}px)`; return; }
  cam.yaw -= (e.clientX - drag.x) * 0.0042; cam.pitch = THREE.MathUtils.clamp(cam.pitch - (e.clientY - drag.y) * 0.0042, -1.45, 1.45); drag.x = e.clientX; drag.y = e.clientY;
});
const endDrag = (e) => { fingers.delete(e.pointerId); if (drag && drag.id === e.pointerId) { if (drag.stick) { stick = { x: 0, y: 0 }; $('stick').firstElementChild.style.transform = ''; } drag = null; } };
canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('wheel', (e) => { speedMul = THREE.MathUtils.clamp(speedMul * (e.deltaY < 0 ? 1.15 : 0.87), 0.3, 6); e.preventDefault(); }, { passive: false });

const _tmp = new THREE.Vector3(), _f = new THREE.Vector3(), _r = new THREE.Vector3(), _mv = new THREE.Vector3(), _look = new THREE.Vector3();
function blocked(x, z, y) { for (const [x0, x1, z0, z1, h] of colliders()) if (x > x0 - 0.7 && x < x1 + 0.7 && z > z0 - 0.7 && z < z1 + 0.7 && y < h) return true; return false; }
function updateCamera(dt) {
  if (cam.mode === 'story') story.update(dt);
  else if (cam.mode === 'tour') {
    cam.tourT += dt / (TOUR_SEC * TOUR.length); const u = cam.tourT % 1;
    tourPos.getPoint(u, cam.pos); tourLook.getPoint(u, _look);
    _f.copy(_look).sub(cam.pos).normalize(); const ty = Math.atan2(-_f.x, -_f.z), tp = Math.asin(_f.y);
    let dy = ty - cam.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); cam.yaw += dy * Math.min(1, dt * 3); cam.pitch += (tp - cam.pitch) * Math.min(1, dt * 3);
  } else if (cam.mode === 'drive' && drv) {
    const o = drv.vehicle();
    const r = drv.update(dt, { up: KEYS.has('KeyW') || KEYS.has('ArrowUp') || stick.y < -0.3, down: KEYS.has('KeyS') || KEYS.has('ArrowDown') || stick.y > 0.3 || touchBrake, steer: (KEYS.has('KeyA') || KEYS.has('ArrowLeft') ? 1 : 0) - (KEYS.has('KeyD') || KEYS.has('ArrowRight') ? 1 : 0) - (tilt.on ? -tilt.v : stick.x), boost: KEYS.has('ShiftLeft') || touchBoost }, blocked);
    cam.pos.lerp(_tmp.set(o.position.x - r.fx * r.back, r.height, o.position.z - r.fz * r.back), Math.min(1, dt * 6));
    _f.set(o.position.x + r.fx * 6 - cam.pos.x, 1.6 - cam.pos.y, o.position.z + r.fz * 6 - cam.pos.z).normalize(); cam.yaw = Math.atan2(-_f.x, -_f.z); cam.pitch = Math.asin(_f.y);
  } else if (cam.mode === 'mrt') {
    const c = traffic.cab(0); cam.pos.lerp(c.pos, Math.min(1, dt * 12)); _f.copy(c.look).sub(c.pos).normalize(); const ty = Math.atan2(-_f.x, -_f.z);
    let dy = ty - cam.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); cam.yaw += dy * Math.min(1, dt * 4); cam.pitch += (-0.04 - cam.pitch) * Math.min(1, dt * 4);
  } else {
    const run = KEYS.has('ShiftLeft') || KEYS.has('ShiftRight');
    const sp = (cam.mode === 'walk' ? (run ? 11 : 4.6) : (run ? 110 : 34)) * speedMul;
    let fx = (KEYS.has('KeyW') || KEYS.has('ArrowUp') ? 1 : 0) - (KEYS.has('KeyS') || KEYS.has('ArrowDown') ? 1 : 0) - stick.y;
    let rx = (KEYS.has('KeyD') || KEYS.has('ArrowRight') ? 1 : 0) - (KEYS.has('KeyA') || KEYS.has('ArrowLeft') ? 1 : 0) + stick.x;
    let up = (KEYS.has('KeyE') || KEYS.has('Space') ? 1 : 0) - (KEYS.has('KeyQ') ? 1 : 0);
    forward(cam.yaw, cam.mode === 'walk' ? 0 : cam.pitch, _f); _r.set(Math.cos(cam.yaw), 0, -Math.sin(cam.yaw));
    _mv.set(0, 0, 0).addScaledVector(_f, fx).addScaledVector(_r, rx); if (_mv.lengthSq() > 1) _mv.normalize();
    const nx = cam.pos.x + _mv.x * sp * dt, nz = cam.pos.z + _mv.z * sp * dt;
    if (cam.mode === 'walk') { cam.pos.y += (2.0 - cam.pos.y) * Math.min(1, dt * 6); if (!blocked(nx, cam.pos.z, cam.pos.y)) cam.pos.x = nx; if (!blocked(cam.pos.x, nz, cam.pos.y)) cam.pos.z = nz; }
    else { cam.pos.y += (_mv.y * sp + up * sp * 0.7) * dt; if (!blocked(nx, cam.pos.z, cam.pos.y)) cam.pos.x = nx; if (!blocked(cam.pos.x, nz, cam.pos.y)) cam.pos.z = nz; cam.pos.y = THREE.MathUtils.clamp(cam.pos.y, 1.6, 700); }
    cam.pos.x = THREE.MathUtils.clamp(cam.pos.x, -520, 520); cam.pos.z = THREE.MathUtils.clamp(cam.pos.z, -540, 540);
  }
  camera.position.copy(cam.pos); forward(cam.yaw, cam.pitch, _f); camera.lookAt(cam.pos.x + _f.x, cam.pos.y + _f.y, cam.pos.z + _f.z);
}

// ---------------------------------------------------------------- minimap
const mini = $('mini'), mctx = mini.getContext('2d'); let miniBase;
const mx = (x) => (x - WORLD.minX + 10) / (WORLD.maxX - WORLD.minX + 20) * mini.width, mz = (z) => (z - WORLD.minZ + 10) / (WORLD.maxZ - WORLD.minZ + 20) * mini.height;
function drawMiniBase() {
  miniBase = document.createElement('canvas'); miniBase.width = mini.width; miniBase.height = mini.height; const g = miniBase.getContext('2d');
  g.fillStyle = '#35404a'; g.fillRect(0, 0, mini.width, mini.height);
  const col = { C: '#6FA6D8', T: '#E6A23A', S: '#D9A66A', W: '#D9553B', M: '#1F8A8A', P: '#6FA84A', H: '#FFB259', R: '#C9C2B0', E: '#C7B38E', K: '#8FB866', L: '#2B8EA0' };
  for (const b of blocks()) { g.fillStyle = col[b.type]; g.fillRect(mx(b.x0), mz(b.z0), mx(b.x1) - mx(b.x0), mz(b.z1) - mz(b.z0)); }
  g.fillStyle = '#E8F0FF'; g.fillRect(mx(-1.5), 0, mx(1.5) - mx(-1.5), mini.height); // viaduct
  g.fillStyle = '#FFFFFF'; for (const z of STATIONS) g.fillRect(mx(-5), mz(z - 8), mx(5) - mx(-5), mz(z + 8) - mz(z - 8));
}
function drawMini() {
  mctx.drawImage(miniBase, 0, 0);
  const x = mx(cam.pos.x), z = mz(cam.pos.z); mctx.save(); mctx.translate(x, z); mctx.rotate(-cam.yaw + Math.PI);
  mctx.fillStyle = 'rgba(255,255,255,.35)'; mctx.beginPath(); mctx.moveTo(0, 0); mctx.arc(0, 0, 40, -Math.PI / 2 - 0.55, -Math.PI / 2 + 0.55); mctx.closePath(); mctx.fill();
  mctx.restore(); mctx.fillStyle = '#D92332'; mctx.strokeStyle = '#fff'; mctx.lineWidth = 2.5; mctx.beginPath(); mctx.arc(x, z, 5.5, 0, 7); mctx.fill(); mctx.stroke();
}
mini.addEventListener('pointerdown', (e) => { const r = mini.getBoundingClientRect(); const u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height; const x = u * (WORLD.maxX - WORLD.minX + 20) + WORLD.minX - 10, z = v * (WORLD.maxZ - WORLD.minZ + 20) + WORLD.minZ - 10; if (cam.mode === 'tour' || cam.mode === 'mrt') setMode('fly'); cam.pos.set(x, cam.mode === 'walk' ? 2 : Math.max(cam.pos.y, 30), z); e.stopPropagation(); });

// ---------------------------------------------------------------- loop
const clock = new THREE.Clock(); let acc = 0, lastDistrict = '', frustum = new THREE.Frustum(), pv = new THREE.Matrix4(), t0 = 0, fcount = 0;
function frame(dt) {
  tlapse?.update(dt);
  updateCamera(dt);
  camera.updateMatrixWorld(); pv.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); frustum.setFromProjectionMatrix(pv);
  const phase = phaseAt(traffic.t);
  const sdt = motion ? dt : 0; simTime += sdt;
  traffic.update(sdt, phase, cam.pos);
  signals.zR.visible = phase !== 'z'; signals.zG.visible = phase === 'z'; signals.xR.visible = phase !== 'x'; signals.xG.visible = phase === 'x';
  env.update(sdt, simTime, camera.position);
  for (const m of emissiveMats) m.emissiveIntensity = m.userData.base * (0.35 + U.emit.value * 2.0);
  for (const m of neonMats) m.emissiveIntensity = m.userData.base * (0.15 + U.emit.value * 1.7);
  bakedGlass.opacity = 0.86 - 0.34 * Math.min(1, env.cur.emit); // shopfront glass turns clearer at night so the lit interiors show
  for (const m of glassMats) { m.emissive.copy(WINDOW).multiplyScalar(U.emit.value * 0.55); }
  mats.lampGlow.opacity = 0.05 + env.cur.lamp * 0.85;
  mats.asphalt.roughness = 0.92 - U.wet.value * 0.5; mats.paving.roughness = 0.85 - U.wet.value * 0.4;
  rain.visible = env.cur.wet > 0.02; rain.material.uniforms.uWet.value = env.cur.wet; rain.material.uniforms.uTime.value = simTime; rain.material.uniforms.uCam.value.copy(cam.pos);
  // manual culling for instanced chunks (distance keeps shadow casters behind the camera)
  const cp = camera.position;
  for (const m of S.meshes) {
    const s = m.userData.sphere, d = s.center.distanceTo(cp), base = m.userData.far ? m.userData.pair : m, th = LOD_DIST + (base.userData.jit || 0); // heavy parts swap to box stand-ins beyond LOD_DIST, spread +-60 m per chunk so there is no visible ring
    let st = base.userData.st || false; if (!st && d > th + 18) st = true; else if (st && d < th - 18) st = false; base.userData.st = st; const isFar = st;
    let vis = (frustum.intersectsSphere(s) || d < s.radius + 140) && d < s.radius + FAR_CULL;
    if (m.userData.far) vis = vis && isFar; else if (m.userData.farMesh) vis = vis && !isFar; else if (m.userData.hideFar) vis = vis && d < LOD_DIST + 160;
    if (base.userData.small) vis = vis && d < SMALL_DIST;
    m.visible = vis; m.castShadow = m.userData.casts !== false && d < s.radius + SHADOW_DIST;
  } // shadow map only covers the area around the camera
  bloom.strength = env.cur.bloom; gradePass.uniforms.uExp.value = env.cur.exp + lightning.flash * 2.2;
  if (cycleOn) { cycleT += dt; if (cycleT > 28) { cycleT = 0; cycleI = (cycleI + 1) % CYCLE.length; setMood(CYCLE[cycleI]); } }
  animated?.update(dt, cam.pos); neon?.update(dt, cam.pos); everyday?.update(dt, cam.pos); festival?.update(dt, cam.pos); market?.update(dt, cam.pos, U.emit.value); { const nt = U.emit.value > 0.5; if (nt !== nightOn) { nightOn = nt; animated?.setNight?.(nt); } } river?.update(dt, clock.elapsedTime); fireworks.update(dt, cam.pos); lightning.update(dt, env.mood === 'storm' && !REDUCED, cam.pos);
  composer.render(); if (window.CITY?.paused) drawMini();
  if (shoot) { shoot = false; const a = document.createElement('a'); a.download = 'kota-kita.png'; a.href = renderer.domElement.toDataURL('image/png'); a.click(); }
}
// Phones: if frames stay slow for a second, render at a lower resolution (and recover when they speed up).
let slowMs = 0, slowN = 0;
function adaptDpr(dt) {
  if (!lite || document.hidden) return;
  slowMs += dt; slowN++;
  if (slowMs < 1.2) return;
  const avg = slowMs / slowN; slowMs = 0; slowN = 0;
  const next = avg > 0.036 ? Math.max(0.6, dpr - 0.15) : avg < 0.022 ? Math.min(dprMax, dpr + 0.1) : dpr;
  if (Math.abs(next - dpr) < 0.01) return;
  dpr = next; renderer.setPixelRatio(dpr); if (composer) composer.setPixelRatio(dpr); resize();
}
// Browsers stop animation frames while the tab is hidden; on return, drop the time that passed so traffic and the camera do not jump.
document.addEventListener('visibilitychange', () => { if (!document.hidden) clock.getDelta(); });
function loop() {
  if (!window.CITY.paused) { const dt = Math.min(clock.getDelta(), 0.1); frame(dt); fcount++; adaptDpr(dt);
    t0 += dt; if (t0 > 0.3) { t0 = 0; drawMini(); $('dr-again').hidden = !(drv?.active && drv.kind === 'courier' && drv.over); const d = districtAt(cam.pos.x, cam.pos.z); if (d !== lastDistrict) { lastDistrict = d; $('district').textContent = d; } updateSound(); } }
  requestAnimationFrame(loop);
}
if (coarse) $('hint').textContent = 'Drag to look · use the stick to move';
setTimeout(() => $('hint').classList.add('hide'), 12000);
boot().catch((e) => { console.error(e); $('loadmsg').textContent = 'Could not start 3D: ' + e.message; });

// Keep the city's models after the first visit (see sw.js) so a return trip skips the multi-MB download.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}), { once: true });
}

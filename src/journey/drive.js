import * as THREE from 'three';
import { createWorld, EDGE } from './world.js';
import { mountSoundButton, sound } from '../sound.js';
import { createStreet, STREET } from './street.js';

/*
 * Drive my bus: the ride's world from behind the wheel. One pedal, one big decision.
 * In 2026 the bus can't pass the car in front. Give it its own lane and 2036 rolls out down the road.
 * The trip stands for 18 km: 40 minutes in the jam (measured), about 22 with a lane (the owner's projection).
 */
const $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FROM = -218, TO = 120, KM = 18, JAM = 40, LANE = 22, clamp = (v) => Math.max(0, Math.min(1, v));
const HALTS = [[-194, 'Kaki lima'], [-98, 'Home street'], [2, 'Main road'], [48, 'The station']].map(([x, name]) => ({ x, name, n: 5, state: '' }));
const q = new URLSearchParams(location.search);

let on = false, over = false, held = false, latched = false, x = FROM, v = 0, z = -9.1, lane = false, front = STREET.x0 - 30, min = 0, inLane = 0, aboard = 0, stuck = 0, sayT = 0, clock = 0;
const dots = HALTS.map((h) => { const s = document.createElement('span'); s.style.left = `${(h.x - FROM) / (TO - FROM) * 100}%`; document.querySelector('.track').append(s); return s; });
const say = (t, s = 3.5) => { $('say').textContent = t; sayT = s; };

/* ── pedal: hold it, or tap once to keep going ── */
let downAt = 0;
const pedal = () => { const d = held || latched; $('go').classList.toggle('down', d); $('go').setAttribute('aria-pressed', String(d)); $('go').textContent = latched ? 'Stop' : 'Go'; };
const press = () => { if (!on || held) return; held = true; downAt = clock; if (latched) { latched = false; downAt = -1e9; } pedal(); };
const release = () => { if (!held) return; held = false; if (clock - downAt < .26) latched = true; pedal(); };
for (const el of [$('go'), $('cv')]) { el.addEventListener('pointerdown', (e) => { if (!on) return; el.setPointerCapture(e.pointerId); press(); }); for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, release); el.addEventListener('contextmenu', (e) => e.preventDefault()); }
const drives = (e) => ['ArrowUp', 'w', 'W'].includes(e.key) || ([' ', 'Enter'].includes(e.key) && (document.activeElement === $('go') || document.activeElement === document.body));
addEventListener('keydown', (e) => { if (on && drives(e)) { e.preventDefault(); if (!e.repeat) press(); } }); addEventListener('keyup', (e) => { if (drives(e)) release(); }); addEventListener('blur', release);

function begin() {
  sound.mood({ band: 0, jam: .9, day: 0, night: 0 }); x = FROM; v = 0; z = -9.1; lane = false; front = STREET.x0 - 30; min = inLane = aboard = stuck = 0; over = false; held = latched = false; on = true;
  HALTS.forEach((h, i) => { h.state = ''; h.at = 0; dots[i].className = ''; });
  document.body.classList.remove('then'); $('year').textContent = '2026'; $('card').hidden = true; $('pedals').hidden = false; $('lane').hidden = false; $('lane').classList.remove('nudge'); pedal(); $('go').focus({ preventScroll: true });
  say('Hold Go. First stop is just ahead.');
}
function own() {
  if (!on || lane) return;
  sound.cue('lane'); sound.mood({ band: 1, jam: 0, day: 1, night: 0 }); lane = true; inLane = x; front = calm ? EDGE.x1 + 30 : x - 34; $('lane').hidden = true; $('go').focus({ preventScroll: true }); document.body.classList.add('then'); $('year').textContent = '2036';
  say('Now nobody’s in your way. Go!');
}
function finish() {
  sound.cue('arrive');
  on = false; over = true; held = latched = false; $('pedals').hidden = true; $('say').textContent = '';
  const m = Math.round(min), missed = HALTS.filter((h) => h.state === 'missed').length * 5;
  $('title').textContent = `KL in ${m} minute${m === 1 ? '' : 's'}`;
  $('text').textContent = !lane ? 'You sat in the jam the whole way, like I do. Try it again, and press the yellow button this time.' : `The jam takes ${JAM}. With a lane the whole way I’d expect about ${LANE}. Same road, same bus. The cars keep their lanes too.`;
  $('tip').textContent = (aboard ? `${aboard} people came with you.` : 'You didn’t pick anyone up. Bold.') + (missed ? ` ${missed} are still at the stop.` : '') + ` The ${JAM} is my real trip. The ${LANE} is my estimate.`;
  $('start').textContent = 'Drive again'; $('card').hidden = false; $('start').focus({ preventScroll: true });
}
mountSoundButton(document.querySelector('.plate')); sound.mood({ band: 0, jam: .9, day: 0, night: 0 });
$('start').onclick = begin; $('lane').onclick = own; $('start').disabled = true; $('start').textContent = 'Loading the street';

/* ── scene ── */
let R; try { R = new THREE.WebGLRenderer({ canvas: $('cv'), antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (_) { $('start').textContent = 'This needs 3D graphics'; }
if (R) start();

async function start() {
  const small = Math.min(innerWidth, innerHeight) < 600;
  R.outputEncoding = THREE.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.localClippingEnabled = true; R.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(46, 1, 1, 900), sun = new THREE.DirectionalLight(0xfff0d6, .74);
  scene.add(new THREE.HemisphereLight(0xf2f7ff, 0xc9b48c, .62), sun, sun.target); scene.fog = new THREE.Fog(new THREE.Color('#cfe6f3').convertSRGBToLinear(), 150, 420);
  sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .1; Object.assign(sun.shadow.camera, { left: -75, right: 75, bottom: -75, top: 75, near: 10, far: 420 });
  const world = await createWorld(scene, true, EDGE.x0 - STREET.x0, (add, who) => {
    // people at each stop walk to the door when the bus pulls in
    for (const h of HALTS) for (let i = 0; i < h.n; i++) add(who[i % 6], h.x - 5 + i * 1.7, -15 - (i % 2) * .8, { y: .2, move: (t, it) => {
      const k = h.state === 'got' ? clamp((clock - h.at - i * .22) / .7) : 0; it.z = -15 - (i % 2) * .8 + k * 3.4; it.r = k ? 0 : (i % 3 - 1) * .5; it.edge = k < .8 ? 1 : 1 - (k - .8) / .2;
    } });
  });
  const street = createStreet(scene); street.layout(false);
  const jam = world.items.filter((i) => i.year === 26 && i.z === -9.1), yellow = new THREE.MeshBasicMaterial({ color: 0xffc02e, fog: false }), box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  const gate = box(.8, 1.2, 70, yellow); scene.add(gate);
  const marks = HALTS.map((h) => { const g = new THREE.Group(); for (const [w, d, a, b] of [[17, .5, 0, -1.9], [17, .5, 0, 1.9], [.5, 4.2, -8.5, 0], [.5, 4.2, 8.5, 0]]) { const m = box(w, .1, d, yellow); m.position.set(a, .2, b); g.add(m); } const c = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2.6, 4).rotateX(Math.PI), yellow); g.add(c); g.position.set(h.x - 6, 0, -9.5); g.userData.c = c; scene.add(g); return g; });

  let w = 1, h = 1, last = 0, orbit = 0, prev = 0, sum = 0, n = 0, slow = 0; const eye = new THREE.Vector3(), look = new THREE.Vector3();
  const size = () => { w = innerWidth; h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 58 : 46; cam.updateProjectionMatrix(); };
  size(); addEventListener('resize', size);

  function step(dt) {
    if (lane) { if (front < EDGE.x1 + 30) front += dt * (50 + Math.max(0, front - x) * 1.1); z += (-9.8 - z) * (1 - Math.exp(-dt * 2)); }
    const go = on && (held || latched); let max = lane ? 15 : 7;
    if (!lane) { let gap = 1e9; for (const c of jam) if (c.x > x + 1.5) gap = Math.min(gap, c.x - x - (c.shape === 'bus' ? 6.3 : 2.3)); max = Math.min(max, Math.max(0, (gap - 2) * 1.3)); if (go && v < 3.6 && x > FROM + 12) stuck += dt; }
    const want = go ? max : 0; v += Math.max(-(v > want && go ? 14 : 11) * dt, Math.min((lane ? 7 : 4) * dt, want - v)); v = Math.max(0, v);
    if (over) v = 0;
    const d = v * dt; x += d; if (on) min += d / (TO - FROM) * (lane ? LANE : JAM);
    HALTS.forEach((s, i) => {
      if (s.state || !on) return;
      if (Math.abs(x - s.x) < 7.5 && v < .4 && !go) { s.state = 'got'; s.at = clock; aboard += s.n; sound.cue('board'); dots[i].className = 'got'; say(`${s.name}: ${s.n} people get on.`); }
      else if (x > s.x + 9) { s.state = 'missed'; dots[i].className = 'missed'; say(`${s.name}: you drove past ${s.n} people!`); }
    });
    if (stuck > 7 && !lane) { stuck = -14; $('lane').classList.add('nudge'); say('Stuck behind the same car? Press the yellow button.', 5); }
    if (on && x >= TO) finish();
  }
  function frame(now) {
    if (manual) return; requestAnimationFrame(frame); if (document.hidden) { last = prev = now; return; }
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    if (slow < 2 && prev) { sum += now - prev; if (++n === 60) { if (sum / n > 32) { slow++; if (slow === 1) R.setPixelRatio(1); else sun.castShadow = false; size(); } sum = n = 0; } } prev = now;
    advance(dt); draw();
  }
  let manual = false;
  function advance(dt) {
    clock += dt; step(dt); if (sayT > 0 && (sayT -= dt) <= 0) $('say').textContent = '';
    world.setBus(x, z); world.move((on || !calm) ? clock * 1.6 : 0);
    orbit += ((on ? 0 : 1) - orbit) * (calm ? 1 : 1 - Math.exp(-dt * 2.4));
  }
  function draw() {
    world.setFront(front); street.setFront(front);
    gate.position.set(front, .7, -4); gate.visible = lane && front < EDGE.x1;
    marks.forEach((m, i) => { m.visible = !HALTS[i].state; m.userData.c.position.y = 7.4 + (calm ? 0 : Math.sin(clock * 3) * .4); m.userData.c.rotation.y = calm ? 0 : clock; });
    // behind the bus while you drive, beside it before and after
    const tall = w < h, back = (tall ? 27 : 23) + v * .25;
    eye.set(x - 6.6 - back * (1 - orbit) + 24 * orbit, (tall ? 13 : 10.5) * (1 - orbit) + 9 * orbit, z + 4 * (1 - orbit) + (tall ? 36 : 27) * orbit); look.set(x + 12 * (1 - orbit) - (tall ? 4 : 12) * orbit, 2.4 + (tall ? -3 : 2.6) * orbit, z + 1 - 4 * orbit); const over = Math.max(0, 1 - Math.abs(eye.x - 19.5) / 26); eye.y += 9 * over * over * (3 - 2 * over) * (1 - orbit); // clear the footbridge roof
    cam.position.copy(eye); cam.lookAt(look);
    sun.target.position.set(x + 25, 0, -8); sun.position.set(x + 25 - 95, 165, 98);
    world.cull(cam); R.render(scene, cam);
    $('min').textContent = Math.round(min); $('aboard').textContent = aboard; $('dot').style.left = `${clamp((x - FROM) / (TO - FROM)) * 100}%`;
  }
  world.setBus(x, z); world.setFront(front); requestAnimationFrame(frame); await world.ready;
  $('start').disabled = false; $('start').textContent = 'Start driving'; document.body.dataset.ready = '';
  // for tests: jump to a place, or run the game forward by hand
  window.DRIVE = { tick: (s, see = true) => { manual = true; for (let i = 0; i < s * 30; i++) advance(1 / 30); if (see) draw(); }, at: (to) => { x = to; }, get state() { return { x, v, min, aboard, lane, on, over }; } };
  if (q.has('go')) begin();
}

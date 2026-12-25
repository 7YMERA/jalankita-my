import * as THREE from 'three';
import { createBus } from './transit/models.js';
import { createBusLaneStop } from './transit/street.js';
import { createShophouseRow, createRainTree, createCar } from './transit/city.js';

/**
 * "What if the bus just came?" One second = one minute. People turn up at the stop, board the next bus,
 * or run out of patience and leave by car. Built only from the transit kit.
 */
const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LOOP = 45, PER_MIN = 40 / 60, SEATS = 40, MAXP = 60;
let every = 30, clock = 0, nextBus = 30, nextPerson = 1, on = 0, off = 0, playing = !calm;
const people = [], buses = [], cars = [];

/* ── scene ── */
const cv = $('bz-cv');
let R = null, S, cam, crowd, heads;
const COLORS = [0x0047ab, 0xd92332, 0x0e7c59, 0xffb259, 0xf4f7f8, 0x0f6e6a];
try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); } catch (_) { cv.style.display = 'none'; }
const busPool = [], carPool = [];
if (R) {
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  S = new THREE.Scene(); S.background = new THREE.Color(0xcfe5f7); S.fog = new THREE.Fog(0xcfe5f7, 70, 210);
  S.add(new THREE.HemisphereLight(0xdcebf7, 0x9a9484, 0.62));
  const sun = new THREE.DirectionalLight(0xfff0d8, 0.72); sun.position.set(-14, 22, 16); S.add(sun);
  cam = new THREE.PerspectiveCamera(34, 1, 0.5, 400);
  const flat = (w, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color: c, roughness: 1 })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); S.add(m); };
  flat(600, 300, 0xb9cfae, 0, -0.35, 0); 
  const street = createBusLaneStop({ length: 180 }); S.add(street);
  const shops = createShophouseRow({ units: 14, seed: 3 }), low = createShophouseRow({ units: 14, seed: 11, floors: 2 });
  [[-79, low], [0, shops], [79, low.clone()]].forEach(([x, o]) => { o.position.set(x, 0, -24); S.add(o); });
  const tree = createRainTree({ h: 6, r: 4 });
  for (let x = -80; x <= 80; x += 20) if (Math.abs(x) > 5) { const t = tree.clone(); t.position.set(x + 6, 0, -11.5); S.add(t); }
  const bus = createBus(); for (let i = 0; i < 6; i++) { const b = bus.clone(); b.visible = false; S.add(b); busPool.push(b); }
  for (let i = 0; i < 24; i++) { const c = createCar(i); c.visible = false; S.add(c); carPool.push(c); }
  const m = () => new THREE.MeshStandardMaterial({ roughness: 0.8 });
  const body = new THREE.CylinderGeometry(0.2, 0.26, 1.25, 10); body.translate(0, 0.62, 0);
  const head = new THREE.SphereGeometry(0.19, 12, 10); head.translate(0, 1.45, 0);
  crowd = new THREE.InstancedMesh(body, m(), MAXP); heads = new THREE.InstancedMesh(head, m(), MAXP);
  for (let i = 0; i < MAXP; i++) { crowd.setColorAt(i, new THREE.Color(0xffffff)); heads.setColorAt(i, new THREE.Color([0x8a5a3c, 0xc68a5e, 0x5f3d28][i % 3])); }
  crowd.frustumCulled = heads.frustumCulled = false; S.add(crowd, heads);
}
function size() {
  if (!R) return; const w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
  R.setSize(w, h, false); cam.aspect = w / h; const wide = w > 720;
  cam.fov = wide ? 34 : 40; cam.position.set(wide ? -15 : -9, wide ? 9.5 : 9, wide ? 31 : 26); cam.lookAt(wide ? -1 : 0, wide ? 2.6 : 1.8, 0); cam.updateProjectionMatrix(); draw();
}

/* ── the little simulation ── */
// standing places: under the shelter first, then along the island, then rows on the promenade
const SPOT = [];
for (let i = 0; i < 20; i++) SPOT.push([-5 + (i % 10) * 1.05, 0.3, i < 10 ? 1.05 : 0.2]);
for (let i = 0; i < 40; i++) SPOT.push([-9 + (i % 14) * 1.2, 0, -8.2 - Math.floor(i / 14) * 0.95]);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const freeSpot = () => { const used = new Set(people.map((p) => p.s)); for (let i = 0; i < SPOT.length; i++) if (!used.has(i)) return i; return -1; };

function step(dt) {
  clock += dt; nextBus -= dt; nextPerson -= dt;
  while (nextPerson <= 0) {
    nextPerson += -Math.log(1 - rnd() * 0.98) / PER_MIN;
    const s = freeSpot(); if (s >= 0) people.push({ s, t: 0, patience: 12 + rnd() * 13, c: COLORS[Math.floor(rnd() * COLORS.length)], in: 0 });
  }
  if (nextBus <= 0) { nextBus += every; buses.push({ x: -70, stop: 0, done: false }); }
  const boarding = buses.find((b) => b.stop > 0 && !b.done);
  for (let i = people.length - 1; i >= 0; i--) {
    const p = people[i]; p.t += dt; p.in = Math.min(1, p.in + dt * 2);
    if (!boarding && p.t > p.patience) { people.splice(i, 1); off++; cars.push({ x: -80 - rnd() * 14, lane: off % 2 }); }
  }
  for (const b of buses) {
    if (!b.done && b.x >= -1) {
      b.stop += dt;
      if (b.stop > 0.5) { const n = Math.min(SEATS, people.length); people.splice(0, n); on += n; b.done = true; }
    } else { const slow = !b.done ? Math.max(0.16, Math.min(1, (0 - b.x) / 22)) : Math.min(1, 0.2 + (b.x + 1) / 20); b.x += 46 * slow * dt; }
  }
  while (buses.length && buses[0].x > 95) buses.shift();
  // cars slow down as the lane fills: the jam people make by giving up
  const v = 26 / (1 + cars.length * 0.16); cars.forEach((c) => { c.x += v * dt; });
  for (let i = cars.length - 1; i >= 0; i--) if (cars[i].x > 95) cars.splice(i, 1);
}
const M = new THREE.Matrix4(), C = new THREE.Color();
function draw() {
  if (!R) return;
  busPool.forEach((o, i) => { const b = buses[i]; o.visible = !!b; if (b) o.position.set(b.x, 0, 4.2); });
  const last = [1e9, 1e9];
  carPool.forEach((o, i) => { const c = cars[i]; o.visible = !!c; if (c) { const x = Math.min(c.x, last[c.lane] - 5.6); last[c.lane] = x; c.x = x; o.position.set(x, 0, c.lane ? 11.4 : 8.2); } });
  for (let i = 0; i < MAXP; i++) {
    const p = people[i];
    if (!p) M.makeScale(0, 0, 0); else { const [x, y, z] = SPOT[p.s]; M.makeScale(1, p.in, 1); M.setPosition(x, y, z); C.set(p.c); crowd.setColorAt(i, C); }
    crowd.setMatrixAt(i, M); heads.setMatrixAt(i, M);
  }
  crowd.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = true; crowd.instanceColor.needsUpdate = true;
  R.render(S, cam);
}

/* ── words and numbers ── */
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : w === 'bus' ? 'es' : 's'}`;
function count() { $('n-on').textContent = on; $('n-off').textContent = off; }
function words() {
  const w = every / 2;
  $('bz-out').textContent = plural(every, 'minute'); $('bz-every').setAttribute('aria-valuetext', plural(every, 'minute'));
  $('n-wait').textContent = `${Number.isInteger(w) ? w : w.toFixed(1)} min`; $('n-bus').textContent = plural(Math.ceil(LOOP / every), 'bus');
  $('bz-say').textContent = every <= 7 ? 'You stop checking the timetable. You just go.' : every <= 12 ? 'Miss one and it is fine. Another is close behind.' : every <= 24 ? 'You plan your day around it, and some people do not bother.' : 'Miss it once and you are opening a ride-hailing app.';
  document.querySelectorAll('[data-every]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.every === every)));
}
function set(v) {
  every = v; nextBus = Math.min(nextBus, v); on = off = 0;
  words(); if (!playing) preview(); count();
}
// paused or reduced motion: jump to a settled moment instead of moving
function preview() { people.length = buses.length = cars.length = 0; on = off = 0; nextBus = every; nextPerson = 0; seed = 7; const T = every * Math.ceil(60 / every) + 2.1; for (let t = 0; t < T; t += 0.1) step(0.1); draw(); count(); }
$('bz-every').addEventListener('input', (e) => set(+e.target.value));
document.querySelectorAll('[data-every]').forEach((b) => b.addEventListener('click', () => { $('bz-every').value = b.dataset.every; set(+b.dataset.every); }));
const btn = $('bz-play'); const label = () => { btn.textContent = playing ? 'Pause' : 'Play'; btn.setAttribute('aria-pressed', String(!playing)); };
btn.addEventListener('click', () => { playing = !playing; label(); if (playing) { last = performance.now(); requestAnimationFrame(loop); } });

let last = performance.now(), seen = true, acc = 0;
new IntersectionObserver((e) => { seen = e[0].isIntersecting; }).observe(document.querySelector('.bz-stage'));
function loop(now) {
  if (!playing) return;
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (seen && !document.hidden) { step(dt); draw(); acc += dt; if (acc > 0.25) { acc = 0; count(); } }
  requestAnimationFrame(loop);
}
addEventListener('resize', size);
size(); words(); label(); count();
for (let t = 0; t < 14; t += 0.1) step(0.1); draw(); count();
if (playing) requestAnimationFrame(loop); else preview();

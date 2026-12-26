import * as THREE from 'three';
import { mountSoundButton, sound } from '../sound.js';
import { createBus } from './bus.js';
import { at, miniMap, S0, S1 } from './route.js';
import { carColour, createTown, END, LANE, STOPS, ZEBRAS } from './town.js';

/*
 * Drive my bus. Go, stop, open the doors, let people tap in and get off, and carry them to KL.
 * In 2026 the bus is stuck with the cars. Give it its own lane and 2036 rolls out down the road.
 * The trip stands for 18 km from home to work: 60 to 90 minutes today (75 in the middle), about 40 with a lane (a projection).
 */
const $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, q = new URLSearchParams(location.search);
const FROM = 16, JAM = 75, OWN = 40, NOSE = 6.1, REACH = 7.5, clamp = (v) => Math.max(0, Math.min(1, v)), TOTAL = STOPS.reduce((n, h) => n + h.on, 0);
const VIEWS = ['out', 'in', 'seat'], NAMES = { out: 'Outside', in: 'Inside', seat: 'Driver' };
const halts = STOPS.map((h) => ({ ...h, state: '' })), map = miniMap(150, 74), dots = halts.map(() => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); s.setAttribute('r', 4.4); return s; });
$('road').setAttribute('d', map.d); halts.forEach((h, i) => { const [x, y] = map.point(h.s); dots[i].setAttribute('cx', x); dots[i].setAttribute('cy', y); $('stops').append(dots[i]); });

let on = false, over = false, held = false, latched = false, s = FROM, v = 0, lat = LANE.bus, want = LANE.bus, lane = false, front = S0 - 50, min = 0, stuck = 0, sayT = 0, clock = 0, view = 'out', doors = '', open = 0, tapped = 0, carried = 0, near = null, bus, town;
const say = (t, secs = 3.5) => { $('say').textContent = t; sayT = secs; }, aboard = () => (bus ? bus.people.filter((p) => p.state === 'sit' || p.state === 'on').length : 0);

/* ── controls: one big button that goes, stops and opens the doors ── */
let downAt = 0, mode = '';
function pedal() {
  const d = held || latched, m = doors ? 'busy' : near ? 'doors' : latched ? 'stop' : 'go'; $('go').classList.toggle('down', d); $('go').setAttribute('aria-pressed', String(d));
  if (m !== mode) { mode = m; $('go').textContent = { busy: 'Doors open', doors: 'Open doors', stop: 'Stop', go: 'Go' }[m]; $('go').dataset.mode = m; }
}
const press = () => { if (!on || held || doors) return; if (near) return openDoors(); held = true; downAt = clock; if (latched) { latched = false; downAt = -1e9; } pedal(); };
const release = () => { if (!held) return; held = false; if (clock - downAt < .26) latched = true; pedal(); };
$('go').addEventListener('pointerdown', (e) => { if (!on) return; $('go').setPointerCapture(e.pointerId); press(); }); for (const t of ['pointerup', 'pointercancel']) $('go').addEventListener(t, release); $('go').addEventListener('contextmenu', (e) => e.preventDefault());
const drives = (e) => ['ArrowUp', 'w', 'W'].includes(e.key) || ([' ', 'Enter'].includes(e.key) && (document.activeElement === $('go') || document.activeElement === document.body));
addEventListener('keydown', (e) => { if (!on || e.ctrlKey || e.metaKey || e.altKey) return; if (drives(e)) { e.preventDefault(); if (!e.repeat) press(); } else if (!e.repeat) { if (['ArrowLeft', 'a', 'A'].includes(e.key)) steer(1); else if (['ArrowRight', 'd', 'D'].includes(e.key)) steer(-1); else if (['v', 'V'].includes(e.key)) look(); else if (['h', 'H'].includes(e.key)) horn(); } });
addEventListener('keyup', (e) => { if (drives(e)) release(); }); addEventListener('blur', release);
function steer(d) { if (!on || lane || doors) return; want = d > 0 ? LANE.bus : LANE.car; $('left').setAttribute('aria-pressed', String(d > 0)); $('right').setAttribute('aria-pressed', String(d < 0)); if (d < 0) say('Fast lane. It isn’t. Come back left for the stops.'); }
function look(to) { view = to ?? VIEWS[(VIEWS.indexOf(view) + 1) % VIEWS.length]; $('view-name').textContent = NAMES[view]; $('view').setAttribute('aria-label', `Change the view. Now: ${NAMES[view]}`); snap = true; }
function horn() { if (!on) return; sound.cue('horn'); say(lane ? 'Nobody’s in your way. That was just for fun.' : 'You honk. Nobody moves. There’s nowhere to go.', 3); }
$('left').onclick = () => steer(1); $('right').onclick = () => steer(-1); $('view').onclick = () => look(); $('horn').onclick = horn; $('lane').onclick = own;

function begin() {
  s = FROM; v = 0; lat = want = LANE.bus; lane = false; front = S0 - 50; min = stuck = tapped = carried = open = 0; doors = ''; near = null; over = false; held = latched = false; on = true; sound.mood({ band: 0, jam: .9, day: 0, night: 0 });
  bus.clear(); town.setFront(front); halts.forEach((h, i) => { h.state = ''; dots[i].setAttribute('class', ''); }); queue(); fill(); crossers.forEach((c) => { c.t = -1; });
  document.body.classList.remove('then'); $('year').textContent = '2026'; $('card').hidden = true; for (const k of ['pedals', 'tools', 'lane', 'steer']) $(k).hidden = false; $('lane').classList.remove('nudge'); $('left').setAttribute('aria-pressed', 'true'); $('right').setAttribute('aria-pressed', 'false'); snap = true;
  pedal(); $('go').focus({ preventScroll: true }); say('Hold Go, or tap it once. Let go at the yellow box.', 5);
}
function own() {
  if (!on || lane) return;
  sound.cue('lane'); sound.mood({ band: 1, jam: 0, day: 1, night: 0 }); lane = true; want = LANE.bus; front = calm ? S1 + 60 : s - 34; if (calm) town.setFront(front); const f = document.activeElement; $('lane').hidden = $('steer').hidden = true; if (!f || !f.getClientRects().length) $('go').focus({ preventScroll: true }); document.body.classList.add('then'); $('year').textContent = '2036';
  say('Your own lane. Nobody’s in your way. Go!');
}
function finish() {
  sound.cue('arrive'); on = false; over = true; held = latched = false; for (const k of ['pedals', 'tools']) $(k).hidden = true; $('say').textContent = '';
  const m = Math.round(min), left = TOTAL - tapped; $('title').textContent = `To KL in ${m} minutes`;
  $('text').textContent = !lane ? 'You sat in the jam the whole way, like I do. Try it again, and press the yellow button this time.' : 'It takes me 60 to 90 minutes today. With a lane the whole way I’d expect about 40. Same road, same buildings, same bus.';
  $('tip').textContent = (tapped ? `${tapped} people rode with you${left ? `, and ${left} are still at their stop.` : '. You didn’t leave anyone behind.'}` : 'You didn’t pick anyone up. Bold.') + ' 60 to 90 is my real trip. The 40 is my estimate.';
  $('start').textContent = 'Drive again'; $('card').hidden = false; $('start').focus({ preventScroll: true });
}
mountSoundButton($('plate')); sound.mood({ band: 0, jam: .9, day: 0, night: 0 }); $('start').onclick = begin; $('start').disabled = true; $('start').textContent = 'Building the town';

/* ── people ── */
const P = {};
/** everyone waiting at the stops, with a stop they want */
function queue() { let n = 0; halts.forEach((h, i) => { h.line = []; for (let k = 0; k < h.on; k++, n++) { const p = bus.person(n); at(h.s + 4.5 - k * 1.5, 10 + (k % 2) * .5, P); p.m.position.set(P.x, .16, P.z); p.m.rotation.y = P.h + Math.PI / 2 + (k % 3 - 1) * .4; p.from = i; h.line.push(p); } }); }
function openDoors() {
  const h = near; near = null; held = latched = false; doors = 'open'; h.state = 'got'; dots[halts.indexOf(h)].setAttribute('class', 'got'); sound.cue('door'); $('go').disabled = false; pedal();
  const last = h.s === END, riders = bus.people.filter((p) => p.state === 'sit'), off = last ? riders : riders.slice(0, h.off); let left = off.length, gap = .5;
  const done = () => { if (--left <= 0 && doors) wait(.5, shut); }, shut = () => { doors = 'shut'; sound.cue('door'); wait(.6, () => { doors = ''; pedal(); if (last) finish(); }); };
  left += h.line.length; carried += off.length; say(off.length && h.line.length ? `${h.name}. ${off.length} off, ${h.line.length} on.` : last ? 'Last stop. Everybody off for the train.' : `${h.name}. ${h.line.length} people getting on.`, 4);
  off.forEach((p, i) => wait(gap + i * (last ? .45 : .75), () => { const w = [[at(h.s - 2.5 - (i % 3), 11.2 + (i % 2) * .9, P).x, .16, P.z], [at(h.s - 16 - i * 1.4, 11.6 + (i % 2), P).x, .16, P.z]]; bus.alight(p, w, done); })); gap += off.length ? .4 : 0;
  h.line.forEach((p, i) => wait(gap + .3 + i * 1.05, () => { if (p.state === 'wait') bus.board(p, () => { tapped++; sound.cue('tap'); say(`Beep! ${tapped} tapped in.`, 1.6); }, done); }));
  if (!left) wait(1, shut);
}
let timers = []; const wait = (secs, f) => timers.push([clock + secs, f]);
/** people at the zebras: they walk out as you come up, once there's a crossing worth the name */
const crossers = ZEBRAS.map((z) => ({ z, t: -1, m: [] }));

/* ── traffic ── */
let cars = [];
function fill() {
  cars = []; const add = (to, dir, gap, jitter, year, speed) => { for (let x = s - 90; x < s + 250; x += gap + Math.random() * jitter) if (Math.abs(x - s) > 14 || dir < 0 || to !== LANE.bus) cars.push({ S: x, lane: to, lat: to, dir, year, speed: speed * (.9 + Math.random() * .2), v: 0, c: carColour(), y: .06, x: 0, z: 0, r: 0, k: 1 }); };
  add(LANE.bus, 1, 9, 2.5, 26, 3.4); add(LANE.car, 1, 9, 2.5, 26, 3.8); add(-LANE.car, -1, 9, 3, 26, 3.6); add(-LANE.bus, -1, 9, 3, 26, 3.2); add(LANE.car, 1, 30, 22, 36, 9.5); add(-LANE.car, -1, 30, 22, 36, 9.5);
}
function traffic(dt) {
  const groups = {}; for (const c of cars) (groups[`${c.lane}|${c.year}`] ??= []).push(c);
  for (const k in groups) {
    const g = groups[k], d = g[0].dir, era = g[0].year; g.sort((a, b) => (b.S - a.S) * d); const mine = d > 0 && (Math.abs(lat - g[0].lane) < 2.9 || Math.abs(want - g[0].lane) < 1);
    g.forEach((c, i) => {
      // the jam breathes: it creeps, stops, and creeps again
      let to = era === 26 ? c.speed * Math.max(0, .55 + .75 * Math.sin(clock * .42 + c.S * .028 * d)) : c.speed, room = 1e9; if (i) room = (g[i - 1].S - c.S) * d - 5.2;
      if (mine && c.S < s) room = Math.min(room, s - NOSE - c.S - 4.4); if (era === 36) for (const z of crossers) if (z.t >= 0 && z.t < 1) { const r = (z.z - c.S) * d - 6; if (r > 0) room = Math.min(room, r); }
      to = Math.min(to, Math.max(0, (room - 1.6) * 1.1)); c.v += Math.max(-9 * dt, Math.min(3 * dt, to - c.v)); c.S += c.v * d * dt;
    });
    const lo = Math.min(...g.map((c) => c.S)), hi = Math.max(...g.map((c) => c.S)), gap = era === 26 ? 10 : 34; for (const c of g) { if (c.S < s - 95) c.S = Math.max(hi, s + 150) + gap; else if (c.S > s + 270) c.S = Math.min(lo, s - 60) - gap; }
  }
  for (const c of cars) { at(c.S, c.lat, c); c.r = c.h + (c.dir < 0 ? Math.PI : 0); const there = c.year === 26 ? c.S > front : c.S < front, hit = Math.abs(c.S - s) < 8.6 && Math.abs(c.lat - lat) < 2.3; c.k = there && !hit && c.S > S0 + 4 && c.S < S1 - 4 ? 1 : 0; }
}

/* ── the bus ── */
function step(dt) {
  for (const t of timers.splice(0)) t[0] <= clock ? t[1]() : timers.push(t);
  open += ((doors === 'open' ? 1 : 0) - open) * (1 - Math.exp(-dt * 9)); bus.setOpen(open < .01 ? 0 : open);
  if (lane && front < S1 + 60) { front += dt * (54 + Math.max(0, front - s) * .8); town.setFront(front); }
  // change lanes when there's room
  if (Math.abs(want - lat) > .02) { const room = lane || !cars.some((c) => c.k && c.dir > 0 && c.lane === want && c.S > s - 9.5 && c.S < s + 11); if (room || Math.abs(want - lat) < 1.6) { const k = Math.min(1, v / 3) * 1.7 * dt; lat += Math.sign(want - lat) * Math.min(Math.abs(want - lat), lane ? Math.max(k, .8 * dt) : k); } }
  const go = on && !doors && (held || latched); let max = lane ? 17 : 7.5;
  let gap = 1e9; for (const c of cars) if (c.k && c.dir > 0 && c.S > s && Math.abs(c.lat - lat) < 2.4) gap = Math.min(gap, c.S - s - NOSE - 2.3); max = Math.min(max, Math.max(0, (gap - 1.4) * 1.3)); if (go && !lane && v < 3.4 && s > 100) stuck += dt;
  const brake = (d) => { max = Math.min(max, d <= .4 ? 0 : Math.sqrt(2 * 4.5 * d)); }; brake(END + 1 - s);
  for (const c of crossers) { const d = c.z - 4.2 - NOSE - s; if (lane && c.t < 0 && d > 0 && d < 46 && c.z < front) { c.t = 0; say('People are crossing. You wait, they walk.', 4); } if (c.t >= 0 && c.t < 1) { c.t += dt / 9; if (d > -1) brake(Math.max(0, d)); } }
  const to = go ? max : 0; v = Math.max(0, v + Math.max(-(go ? 11 : 9) * dt, Math.min((lane ? 5.5 : 3.5) * dt, to - v))); if (over || doors) v = 0;
  const d = v * dt; s += d; if (on) min += d / (END - FROM) * (lane ? OWN : JAM);
  // stops
  let here = null; halts.forEach((h, i) => {
    if (h.state || !on) return;
    if (Math.abs(s - h.s) < REACH && v < .35 && !go && lat > 5) here = h; else if (s > h.s + REACH + 2) { h.state = 'missed'; dots[i].setAttribute('class', 'missed'); say(lat < 5 ? `${h.name}: wrong lane. ${h.on} people watch you go.` : `${h.name}: you drove past ${h.on} people!`); }
    if (!h.rung && h.off && s > h.s - 60 && s < h.s && aboard()) { h.rung = true; sound.cue('bell'); say('Ting! Someone wants to get off.', 2.6); }
  });
  if (here !== near) { near = here; pedal(); if (near) say(`${near.name}. Open the doors.`, 6); }
  if (stuck > 6 && !lane) { stuck = -14; $('lane').classList.add('nudge'); say('Still stuck? Press the yellow button.', 5); }
}

/* ── the scene ── */
let snap = true, R; try { R = new THREE.WebGLRenderer({ canvas: $('cv'), antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (_) { $('start').textContent = 'This needs 3D graphics'; }
if (R) start();

async function start() {
  const small = Math.min(innerWidth, innerHeight) < 600, far = small ? 230 : 330;
  R.outputEncoding = THREE.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, .5, 900), sun = new THREE.DirectionalLight(0xfff0d6, .74); scene.add(new THREE.HemisphereLight(0xf2f7ff, 0xc9b48c, .62), sun, sun.target); scene.fog = new THREE.Fog(new THREE.Color('#cfe6f3').convertSRGBToLinear(), 110, far + 40);
  sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .1; Object.assign(sun.shadow.camera, { left: -70, right: 70, bottom: -70, top: 70, near: 10, far: 420 });
  town = await createTown(scene, true); await town.ready; bus = createBus(scene, town, true);
  const walkers = crossers.map((c) => { c.m = [0, 1, 2].map((i) => { const m = new THREE.Mesh(town.geo[['Ped_Parent_Stroller', 'Ped_Student', 'Ped_Grandmother'][i]], town.mat); m.castShadow = true; scene.add(m); return m; }); return c; });
  const yellow = new THREE.MeshBasicMaterial({ color: 0xffc02e, fog: false }), block = (w, h, d) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), yellow), gate = block(60, 1.2, .8); scene.add(gate);
  const marks = halts.map((h) => { const g = new THREE.Group(); for (const [w, d, a, b] of [[.4, 17, -1.75, 0], [.4, 17, 1.75, 0], [3.9, .4, 0, -8.5], [3.9, .4, 0, 8.5]]) { const m = block(w, .06, d); m.position.set(a, .2, b); g.add(m); } const c = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2.2, 4).rotateX(Math.PI), yellow); g.add(c); at(h.s, LANE.bus, P); g.position.set(P.x, 0, P.z); g.rotation.y = P.h; g.userData.c = c; scene.add(g); return g; });
  queue(); fill();

  let w = 1, h = 1, last = 0, prev = 0, sum = 0, n = 0, slow = 0, close = 0, intro = 1, manual = false; const eye = new THREE.Vector3(), aim = new THREE.Vector3(), e2 = new THREE.Vector3(), a2 = new THREE.Vector3(), l = new THREE.Vector3(), E = {}, A = {};
  const size = () => { w = innerWidth; h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }; size(); addEventListener('resize', size);
  const local = (v3, x, y, z) => bus.g.localToWorld(v3.set(x, y, z));

  function place(dt) {
    at(s, lat, P); bus.g.position.set(P.x, .06, P.z); bus.g.rotation.y = P.h; bus.g.updateMatrixWorld();
    const inn = on && view !== 'out', tall = w < h, k = calm ? 1 : 1 - Math.exp(-dt * 3.4); close += ((doors ? 1 : 0) - close) * k; intro += ((on ? 0 : 1) - intro) * (calm ? 1 : 1 - Math.exp(-dt * 2.4)); if (snap) { close = doors ? 1 : 0; snap = false; } bus.inside(inn);
    const near2 = inn ? .08 : .6, fov = inn ? (tall ? 82 : 62) : tall ? 60 : 48; if (cam.near !== near2 || cam.fov !== fov) { cam.near = near2; cam.fov = fov; cam.updateProjectionMatrix(); }
    if (inn) { // locked to the bus, turning to the door when it opens
      if (view === 'in') { local(eye, .02, 1.98, -2.8); local(aim, .08, 1.5, 6); local(e2, -.42, 1.98, 1.5); local(a2, .62, 1.35, 4.9); } else { local(eye, -.6, 1.94, 4.3); local(aim, -.3, .3, 16); local(e2, -.72, 2.02, 3.95); local(a2, .85, 1.25, 4.9); }
      eye.lerp(e2, close); aim.lerp(a2, close);
    } else {
      const back = (tall ? 24 : 21) + v * .22; at(s - back, lat * .8, E); at(s + 15, lat * .7, A); eye.set(E.x, tall ? 11.5 : 9.2, E.z); aim.set(A.x, 1.6, A.z);
      local(e2, 8.4, tall ? 5.4 : 4.4, tall ? 17 : 14); local(a2, 1.4, tall ? .7 : 1.3, 2.4); eye.lerp(e2, close); aim.lerp(a2, close); local(e2, tall ? -17 : -13, tall ? 10 : 6.5, tall ? 25 : 19); local(a2, tall ? 1 : 5, tall ? -1.5 : 2, tall ? 0 : 2); eye.lerp(e2, intro); aim.lerp(a2, intro);
    }
    cam.position.copy(eye); cam.lookAt(aim);
  }
  function advance(dt) {
    clock += dt; step(dt); if (sayT > 0 && (sayT -= dt) <= 0) $('say').textContent = ''; town.move(on || !calm ? clock : 0); traffic(dt); bus.step(dt, clock, on && view !== 'out'); place(dt);
    walkers.forEach((c) => c.m.forEach((m, i) => { const t = clamp(c.t < 0 ? 0 : (c.t * 1.25 - i * .09)); at(c.z - 1 + i, 10 - 20 * t, E); m.position.set(E.x, .22 + (t && t < 1 && !calm ? Math.abs(Math.sin(clock * 6 + i)) * .05 : 0), E.z); m.rotation.y = E.h - Math.PI / 2; m.visible = c.z < front || i < 2; }));
  }
  function draw() {
    at(front, 0, E); gate.position.set(E.x, .7, E.z); gate.rotation.y = E.h; gate.visible = lane && front < S1 - 5;
    marks.forEach((m, i) => { m.visible = !halts[i].state && Math.abs(halts[i].s - s) < 220; m.userData.c.position.y = 6.4 + (calm ? 0 : Math.sin(clock * 3) * .4); m.userData.c.rotation.y = calm ? 0 : clock; m.userData.c.visible = !on || view === 'out'; });
    at(s + 22, 0, E); sun.target.position.set(E.x, 0, E.z); sun.position.set(E.x - 80, 165, E.z + 98); town.draw(cam, s, cars, far, small ? 42 : 70); R.render(scene, cam);
    $('min').textContent = Math.round(min); $('aboard').textContent = aboard(); const [x, y] = map.point(Math.min(s, END)); $('me').setAttribute('cx', x); $('me').setAttribute('cy', y);
  }
  function frame(now) {
    if (manual) return; requestAnimationFrame(frame); if (document.hidden) { last = prev = now; return; } const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    if (slow < 2 && prev) { sum += now - prev; if (++n === 60) { if (sum / n > 32) { slow++; if (slow === 1) R.setPixelRatio(1); else sun.castShadow = false; size(); } sum = n = 0; } } prev = now; advance(dt); draw();
  }
  town.setFront(front); $('start').disabled = false; $('start').textContent = 'Start driving'; requestAnimationFrame(frame); document.body.dataset.ready = '';
  // for tests and recordings: jump to a place, or run the game forward by hand
  window.DRIVE = { tick: (secs, see = true) => { manual = true; for (let i = 0; i < Math.round(secs * 30); i++) advance(1 / 30); if (see) draw(); }, at: (to) => { s = to; fill(); snap = true; }, look, own, press, release, get tris() { return R.info.render.triangles; }, get state() { return { s, v, lat, min, aboard: aboard(), tapped, carried, lane, on, over, doors, near: near?.name, view }; } };
  if (q.has('go')) begin();
}

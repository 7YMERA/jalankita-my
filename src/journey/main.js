import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { STOPS, OLD } from './stops.js';
import { createWorld, EDGE } from './world.js';
import { mountSoundButton, sound } from '../sound.js';

const $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)');
const q = new URLSearchParams(location.search);
let stop = STOPS.find((s) => s.id === (q.get('stop') ?? OLD[q.get('district')])) ?? STOPS[0], year = q.get('year') === '2036' ? 2036 : 2026;

/* ── words ── */
const pins = STOPS.filter((s) => s.pin).map((s) => { const b = document.createElement('button'); b.className = 'pin'; b.type = 'button'; b.tabIndex = -1; b.textContent = s.pin; b.onclick = () => go(s); $('pins').append(b); return [s, b]; });
const nav = STOPS.map((s) => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = s.name; if (s.pin) b.setAttribute('aria-label', `${s.name}: ${s.pin}`); b.onclick = () => go(s); li.append(b); $('stops').append(li); return b; });
function words() {
  $('title').textContent = stop.title; $('text').textContent = year === 2026 ? stop.now : stop.then;
  $('flip').textContent = year === 2026 ? 'See it in 2036' : 'Back to 2026';
  $('more').href = stop.link[0]; $('more').textContent = stop.link[1];
  STOPS.forEach((s, i) => nav[i].setAttribute('aria-current', String(s === stop)));
  document.querySelectorAll('[data-year]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.year === year)));
  sound.mood(year === 2026 ? { band: 0, jam: .8, day: 0, night: 0 } : { band: 1, jam: 0, day: 1, night: 0 });
  history.replaceState(null, '', `?stop=${stop.id}&year=${year}`);
}
let onGo = () => {}, onYear = () => {};
function go(s) { stop = s; words(); onGo(); }
function setYear(y) { if (y === year) return; year = y; words(); onYear(); }
$('flip').onclick = () => setYear(year === 2026 ? 2036 : 2026);
document.querySelectorAll('[data-year]').forEach((b) => { b.onclick = () => setYear(+b.dataset.year); });
addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d || e.altKey || e.metaKey || e.ctrlKey) return; go(STOPS[(STOPS.indexOf(stop) + d + STOPS.length) % STOPS.length]); if (document.activeElement?.closest('#stops')) nav[STOPS.indexOf(stop)].focus(); });
mountSoundButton(document.querySelector('.year'));
words();

/* ── scene ── */
const cv = $('cv'); let R;
try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (_) { cv.hidden = true; }
if (R) start();

async function start() {
  const small = Math.min(innerWidth, innerHeight) < 600;
  R.outputEncoding = THREE.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 2));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 4, 1400);
  scene.add(new THREE.HemisphereLight(0xf2f7ff, 0xc9b48c, .62));
  const sun = new THREE.DirectionalLight(0xfff0d6, .72); sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .12; scene.add(sun, sun.target);
  const world = await createWorld(scene, true);

  const ctl = new OrbitControls(cam, cv); Object.assign(ctl, { enableDamping: !calm.matches, dampingFactor: .08, minDistance: 34, maxDistance: 620, minPolarAngle: .35, maxPolarAngle: 1.34, screenSpacePanning: false, rotateSpeed: .55, zoomSpeed: .7 });
  const tall = () => innerWidth < 760 || innerHeight > innerWidth;
  let fly = null, morph = null, y = year === 2036 ? 1 : 0, clock = 0, last = 0, prev = 0, sum = 0, n = 0, slow = 0, dirty = true;
  const view = (s) => {
    const o = tall() ? { ...s, d: s.d * 1.7, el: s.el + 5, ...s.tall } : s, a = o.az * Math.PI / 180, e = o.el * Math.PI / 180;
    const t = new THREE.Vector3(o.x, 2, o.z);
    return { t, p: new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(o.d).add(t) };
  };
  const snap = () => { const v = view(stop); ctl.target.copy(v.t); cam.position.copy(v.p); fly = null; dirty = true; };
  const ease = (k) => (k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
  onGo = () => { if (calm.matches) return snap(); const v = view(stop); fly = { t0: ctl.target.clone(), p0: cam.position.clone(), ...v, k: 0, lift: Math.min(70, ctl.target.distanceTo(v.t) * .3) }; };
  onYear = () => { const to = year === 2036 ? 1 : 0; if (calm.matches) { y = to; world.setYear(y, stop.x); dirty = true; } else morph = { from: y, to, x: stop.x, len: stop.id === 'all' ? 3.4 : 2.6, k: 0 }; };
  ctl.addEventListener('start', () => { fly = null; }); ctl.addEventListener('change', () => { dirty = true; });

  // keep the subject clear of the card: shift the picture right on wide screens, up on tall ones
  function size() {
    const bar = document.querySelector('.line').offsetHeight, w = innerWidth, h = Math.max(200, innerHeight - bar);
    R.setSize(w, h, false); cam.aspect = w / h;
    document.documentElement.style.setProperty('--bar', `${bar}px`);
    const c = $('card').getBoundingClientRect();
    if (tall()) cam.setViewOffset(w, h, 0, (h - c.top - 66) / 2, w, h); else cam.setViewOffset(w, h, -(c.right * .42), -22, w, h);
    cam.updateProjectionMatrix(); dirty = true;
  }
  const p3 = new THREE.Vector3();
  function placePins() {
    const show = cam.position.distanceTo(ctl.target) > 190, top = $('card').getBoundingClientRect(), used = [];
    for (const [s, b] of pins) {
      p3.set(s.x, { city: 40, power: 34, station: 24, home: 16 }[s.id] ?? 14, s.id === 'road' ? 0 : s.z - 6).project(cam);
      const w = b.offsetWidth, h = b.offsetHeight, x = (p3.x + 1) / 2 * innerWidth - w / 2; let yy = (1 - p3.y) / 2 * cv.clientHeight - h - 22;
      for (const u of used) if (x < u.x + u.w + 6 && x + w + 6 > u.x && Math.abs(yy - u.y) < h + 6) yy = u.y - h - 8;
      const off = x < 6 || x + w > innerWidth - 6 || yy < 64 || (x < top.right && x + w > top.left && yy + h > top.top && yy < top.bottom);
      b.hidden = !show || off; if (show && !off) used.push({ x, y: yy, w });
      b.style.transform = `translate(${x.toFixed(1)}px, ${yy.toFixed(1)}px)`;
    }
  }
  function light() {
    const d = Math.min(210, cam.position.distanceTo(ctl.target) * .72), c = sun.shadow.camera;
    sun.target.position.copy(ctl.target); sun.position.copy(ctl.target).add(p3.set(-.55, 1, .62).multiplyScalar(190));
    if (Math.abs(c.right - d) > 2) { c.left = c.bottom = -d; c.right = c.top = d; c.near = 10; c.far = 520; c.updateProjectionMatrix(); }
  }
  function frame(now) {
    requestAnimationFrame(frame); if (document.hidden) { last = now; return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (fly) { fly.k = Math.min(1, fly.k + dt / 1.7); const e = ease(fly.k); ctl.target.lerpVectors(fly.t0, fly.t, e); cam.position.lerpVectors(fly.p0, fly.p, e); cam.position.y += Math.sin(Math.PI * e) * fly.lift; if (fly.k === 1) fly = null; dirty = true; }
    if (morph) { morph.k = Math.min(1, morph.k + dt / morph.len); y = morph.from + (morph.to - morph.from) * morph.k; world.setYear(y, morph.x); if (morph.k === 1) morph = null; dirty = true; }
    if (!calm.matches) { clock += dt; world.move(clock); dirty = true; }
    ctl.target.x = Math.max(EDGE.x0, Math.min(EDGE.x1, ctl.target.x)); ctl.target.z = Math.max(EDGE.z0 - 50, Math.min(EDGE.z1, ctl.target.z)); ctl.target.y = 2;
    ctl.update();
    // slow machine: fewer pixels first, then no shadows
    if (slow < 3 && document.body.dataset.ready !== undefined && !fly) { sum += now - prev; if (++n === 50) { if (sum / n > 30) { slow++; if (slow === 1) R.setPixelRatio(1); else { R.shadowMap.autoUpdate = false; sun.castShadow = false; } size(); } sum = n = 0; } } prev = now;
    if (dirty) { dirty = false; light(); world.cull(cam); R.render(scene, cam); placePins(); }
  }
  world.move(0); world.setYear(y, stop.x); size(); snap(); addEventListener('resize', () => { size(); snap(); });
  world.ready.then(() => { world.setYear(y, stop.x); dirty = true; document.body.dataset.ready = ''; });
  requestAnimationFrame(frame);
  new ResizeObserver(size).observe($('card'));
  window.MAP = { cam, ctl, world, R, scene };
}

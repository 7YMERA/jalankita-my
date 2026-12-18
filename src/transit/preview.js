import * as THREE from 'three';
import { icon, ICON_NAMES, lineBadge, stopMarker, routeStrip, arrivalBoard, tripChips, LINES } from './index.js';
import { createBus, createTrain, createTrack, createBusStop, createStation } from './models.js';

const $ = (s) => document.querySelector(s);
$('#icons').innerHTML = ICON_NAMES.map((n) => `<div>${icon(n, { size: 40 })}${n}</div>`).join('');
$('#badges').innerHTML = Object.keys(LINES).map((k) => lineBadge(k, { size: 'lg' })).join('');
$('#hero-badges').innerHTML = ['750', 'BRT', 'LRT', 'MRT'].map((k) => lineBadge(k)).join('');
$('#pins').innerHTML = stopMarker('bus', { label: 'Section 13', line: '750' }) + stopMarker('rail', { label: 'Stesen LRT' }) + stopMarker('hub', { label: 'KL Sentral', active: true }) + stopMarker('you', { label: 'You', line: 'BRT' });
$('#trip').innerHTML = tripChips([{ mode: 'walk', min: 4 }, { mode: 'bus', min: 14 }, { mode: 'train', min: 18 }, { mode: 'bike', min: 6 }]);
$('#route').innerHTML = routeStrip('750', [{ name: 'Section 13' }, { name: 'Stadium Shah Alam' }, { name: 'Subang Jaya', hub: true }, { name: 'Bangsar' }, { name: 'KL Sentral', hub: true }], { at: 2 });
$('#board').innerHTML = arrivalBoard('Section 13', [{ line: '750', to: 'KL Sentral', min: 1 }, { line: 'BRT', to: 'Subang Jaya', min: 4 }, { line: 'T1', to: 'Shah Alam LRT', min: 11 }]);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const still = new URLSearchParams(location.search).has('still');

function stage(canvas, { fov = 32, bg = null } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xcfe2f5, 0x9a9484, 0.7));
  const sun = new THREE.DirectionalLight(0xfff0d8, 0.85); sun.position.set(-14, 22, 16); scene.add(sun);
  const cam = new THREE.PerspectiveCamera(fov, 1, 0.1, 400);
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  size(); addEventListener('resize', size);
  return { r, scene, cam, size };
}

const defs = {
  stop: () => createBusStop({ name: 'Section 13' }),
  bus: () => createBus(),
  train: () => createTrain({ cars: 2 }),
  station: () => createStation(),
};
const dist = { stop: 17, bus: 20, train: 38, station: 44 };
const live = [];
document.querySelectorAll('canvas[data-model]').forEach((c) => {
  const k = c.dataset.model; const s = stage(c);
  const m = defs[k](); s.scene.add(m);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshStandardMaterial({ color: 0xb9c7cf, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; s.scene.add(ground);
  const o = { s, m, k, a: still ? 0.5 : Math.random() * 6, on: true };
  live.push(o);
  new IntersectionObserver((e) => { o.on = e[0].isIntersecting; }).observe(c);
});
function frame(o, t) {
  const a = o.a + (reduce || still ? 0 : t * 0.0004);
  const d = dist[o.k]; o.s.cam.position.set(Math.cos(a) * d, d * 0.42, Math.sin(a) * d); o.s.cam.lookAt(0, o.k === 'station' ? 3 : 1.4, 0);
  o.s.r.render(o.s.scene, o.s.cam);
}

/* hero street: bus lane + island stop + bus, viaduct with LRT beyond */
const hero = stage($('#hero'), { fov: 30 });
const H = hero.scene; H.fog = new THREE.Fog(0xe4eff9, 90, 240);
const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 30), new THREE.MeshStandardMaterial({ color: 0x3d484e, roughness: 1 })); road.rotation.x = -Math.PI / 2; road.position.z = 6; H.add(road);
const lane = new THREE.Mesh(new THREE.PlaneGeometry(400, 4.2), new THREE.MeshStandardMaterial({ color: 0x0047AB, roughness: 0.8 })); lane.rotation.x = -Math.PI / 2; lane.position.set(0, 0.02, 5.2); H.add(lane);
const grass = new THREE.Mesh(new THREE.PlaneGeometry(400, 200), new THREE.MeshStandardMaterial({ color: 0xa9c79a, roughness: 1 })); grass.rotation.x = -Math.PI / 2; grass.position.set(0, -0.05, -70); H.add(grass);
const stop = createBusStop({ name: 'Section 13' }); stop.position.set(6, 0, 0.4); H.add(stop);
const bus = createBus(); bus.position.set(-8, 0, 5.2); H.add(bus);
const bus2 = createBus({ line: 'BRT', dest: 'SUBANG' }); bus2.position.set(-52, 0, 5.2); bus2.scale.setScalar(1); H.add(bus2);
const track = createTrack({ length: 300 }); track.position.set(0, 9, -26); H.add(track);
const viaduct = new THREE.Mesh(new THREE.BoxGeometry(300, 1.4, 5), new THREE.MeshStandardMaterial({ color: 0xcfd6da, roughness: 1 })); viaduct.position.set(0, 8.2, -26); H.add(viaduct);
for (let x = -140; x <= 140; x += 24) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.2, 8, 14), viaduct.material); p.position.set(x, 4, -26); H.add(p); }
const train = createTrain({ cars: 3 }); train.position.set(20, 9, -26); H.add(train);
const station = createStation(); station.position.set(46, 0, -16); station.rotation.y = 0; H.add(station);
hero.cam.position.set(-10, 10, 50); hero.cam.lookAt(2, 3.2, -2);
const off = () => { const w = $('#hero').clientWidth, h = $('#hero').clientHeight; hero.cam.setViewOffset(w, h, w > 820 ? -w * 0.16 : 0, 0, w, h); }; off(); addEventListener('resize', () => { hero.size(); off(); });

let t0 = performance.now();
function loop(now) {
  const t = now - t0;
  live.forEach((o) => o.on && frame(o, t));
  const k = still || reduce ? 0.3 : (t / 1000);
  bus.position.x = -16 + ((k * 3) % 80) * (still || reduce ? 0 : 1) + (still ? 0 : 0);
  bus2.position.x = -52 + ((k * 3) % 80);
  train.position.x = -60 + ((k * 9) % 180) + (still || reduce ? 80 : 0);
  hero.r.render(H, hero.cam);
  if (!still && !reduce) requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

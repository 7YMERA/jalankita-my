import * as THREE from 'three';
import { lineBadge } from './index.js';
import { buildCity } from './city.js';

document.getElementById('b').innerHTML = ['BUS', 'BRT', 'LRT', 'MRT'].map((k) => lineBadge(k)).join(' ');
const canvas = document.getElementById('c');
const r = new THREE.WebGLRenderer({ canvas, antialias: true });
r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xcfe5f7); scene.fog = new THREE.Fog(0xcfe5f7, 90, 330);
const hemi = new THREE.HemisphereLight(0xcfe2f5, 0x9a9484, 0.7), sun = new THREE.DirectionalLight(0xfff0d8, 0.85); sun.position.set(-14, 22, 16);
scene.add(hemi, sun);
const city = buildCity({ modules: 6 }); city.lights.push(hemi, sun); scene.add(city.group);
const cam = new THREE.PerspectiveCamera(46, 1, 0.5, 600);
const size = () => { r.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = innerWidth < 700 ? 62 : 46; cam.updateProjectionMatrix(); };
size(); addEventListener('resize', size);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, still = location.search.includes('still');
let paused = reduce || still, mood = 'day', camX = 60, last = performance.now();
const qs = new URLSearchParams(location.search); if (qs.get('mood') === 'golden') { mood = 'golden'; city.setMood(mood, scene); }
const bm = document.getElementById('mood'), bp = document.getElementById('pause');
bm.onclick = () => { mood = mood === 'day' ? 'golden' : 'day'; city.setMood(mood, scene); bm.setAttribute('aria-pressed', mood === 'golden'); };
bp.onclick = () => { paused = !paused; bp.textContent = paused ? 'Play' : 'Pause'; bp.setAttribute('aria-pressed', paused); };
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!paused) { camX = (camX + dt * 5) % (city.length - 120); city.update(dt); }
  const x = 40 + camX;
  cam.position.set(x - 12, 9.5, 30); cam.lookAt(x + 22, 4, -6);
  r.render(scene, cam);
  if (!still) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

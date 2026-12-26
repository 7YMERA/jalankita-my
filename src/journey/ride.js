import * as THREE from 'three';
import { STOPS } from './stops.js';
import { createWorld, EDGE } from './world.js';
import { createStreet, STREET } from './street.js';

/*
 * The home page ride. It opens on a street of letters (street.js), then goes from home to KL through the same world as /3d/map.
 * Your bus pulls the yellow line along.
 * A yellow line crosses the map as you go. Everything behind it is 2036, everything ahead is still 2026.
 * Morning at home, evening by the time you reach the power plant.
 */
const by = Object.fromEntries(STOPS.map((s) => [s.id, s]));
const over = { ...by.all, d: 385 };
// len: share of the scroll. line: where the yellow line starts and ends while you're there.
export const LEGS = [
  { id: 'start', from: { x: STREET.mid, y: 19.5, z: -14, d: 128, az: 0, el: 9, tall: { d: 222, y: 39 } }, view: { x: -141, y: 7, z: -14, d: 66, az: 30, el: 14, tall: { x: -143, y: 1, d: 135, az: 24 } }, len: 1.9, line: [-199, -137], tallLine: [-192, -137] },
  { id: 'home', view: { ...by.home, d: 74, el: 36 }, len: 1.15, line: [-136, -74] },
  { id: 'carpark', view: { ...by.carpark, d: 84, el: 33 }, len: 1.15, line: [-74, -25] },
  { id: 'road', view: { ...by.road, d: 66, el: 22 }, len: 1.15, line: [-25, 27] },
  { id: 'station', view: { ...by.station, d: 100, el: 25 }, len: 1.15, line: [27, 88] },
  { id: 'city', view: { ...by.city, d: 80, el: 27 }, len: 1.15, line: [88, 158] },
  { id: 'power', view: { ...by.power, d: 135, el: 21 }, len: 1.15, line: [158, 230] },
  { id: 'end', view: { ...over, az: 14, el: 30 }, len: 1, line: [230, 230] },
];
const TOTAL = LEGS.reduce((a, l) => a + l.len, 0);
const clamp = (v) => Math.max(0, Math.min(1, v)), mix = (a, b, k) => a + (b - a) * k, ease = (k) => k * k * (3 - 2 * k);
const FLY = .42; // part of each leg spent getting there

/** Which leg, how far the camera has flown, and how far the change has spread. */
export function at(p) {
  let t = clamp(p) * TOTAL, i = 0;
  while (i < LEGS.length - 1 && t > LEGS[i].len) t -= LEGS[i++].len;
  const k = clamp(t / LEGS[i].len);
  return i ? { i, fly: ease(clamp(k / FLY)), done: clamp((k - FLY * .8) / .5) } : { i, fly: ease(clamp((k - .12) / .6)), done: clamp((k - .08) / .84) };
}
/** Scroll position (0 to 1) where a leg is best seen. */
export const seat = (i) => (LEGS.slice(0, i).reduce((a, l) => a + l.len, 0) + LEGS[i].len * (i ? (i === LEGS.length - 1 ? .8 : .46) : 0)) / TOTAL;

// colours of the day: sky top, sky bottom, sun, ambient, sun strength, ambient strength, sun height
const DAY = [
  { at: 0, top: '#8fcbee', low: '#e9f4fa', sun: '#fff0d6', amb: '#f2f7ff', s: .72, a: .62, h: 1 },
  { at: .52, top: '#7cc0ea', low: '#eef5f4', sun: '#fff3df', amb: '#f2f7ff', s: .74, a: .62, h: 1.1 },
  { at: .72, top: '#f0a65e', low: '#fde3b4', sun: '#ffb45e', amb: '#ffe4c4', s: .86, a: .54, h: .55 },
  { at: .87, top: '#1c2f57', low: '#e08a63', sun: '#ff9a5c', amb: '#8fa6dd', s: .4, a: .56, h: .4 },
  { at: 1, top: '#0f1e3d', low: '#4a5f97', sun: '#a9bcf5', amb: '#90a5e0', s: .34, a: .6, h: .8 },
];

export async function startRide({ canvas, section, onTick }) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const small = Math.min(innerWidth, innerHeight) < 600 || matchMedia('(pointer: coarse)').matches;
  R.outputEncoding = THREE.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.autoUpdate = false; R.shadowMap.type = THREE.PCFSoftShadowMap; R.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 4, 1400), amb = new THREE.HemisphereLight(0xffffff, 0xc9b48c, .6), sun = new THREE.DirectionalLight(0xffffff, .7);
  sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .12; scene.add(amb, sun, sun.target);
  R.localClippingEnabled = true;
  const world = await createWorld(scene, true, EDGE.x0 - STREET.x0), street = createStreet(scene);

  // the line between the two years
  const gate = new THREE.Mesh(new THREE.BoxGeometry(.7, 1.1, EDGE.z1 - EDGE.z0 + 5), new THREE.MeshBasicMaterial({ color: 0xffc02e }));
  gate.position.set(0, .7, (EDGE.z0 + EDGE.z1) / 2); scene.add(gate);
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(EDGE.z1 - EDGE.z0 + 5, 26).rotateY(Math.PI / 2).translate(0, 13, 0), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { a: { value: .34 } }, vertexShader: 'varying float h; void main(){ h = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying float h; uniform float a; void main(){ gl_FragColor = vec4(1., .74, .16, a * pow(1. - h, 2.2)); }' }));
  gate.add(veil);

  // street lamps that come on in the evening
  const posts = []; for (let x = EDGE.x0 + 6; x < EDGE.x1; x += 14) for (const s of [-1, 1]) posts.push([s < 0 && [-126.5, -98, 126, 158].some((r) => Math.abs(x - r) < 6) ? x + 8 : x, s * 19.2]); // keep clear of side streets
  const pole = new THREE.InstancedMesh(new THREE.CylinderGeometry(.09, .12, 5.4, 6).translate(0, 2.7, 0), new THREE.MeshLambertMaterial({ color: 0x4a5560 }), posts.length);
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xfff6dd }), lamp = new THREE.InstancedMesh(new THREE.SphereGeometry(.42, 10, 8), lampMat, posts.length);
  const poolMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { on: { value: 0 } },
    vertexShader: 'varying vec2 v; void main(){ v = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 v; uniform float on; void main(){ float d = 1. - smoothstep(0., .5, length(v)); gl_FragColor = vec4(1., .7, .32, 1.) * d * d * on * .55; }' });
  const pool = new THREE.InstancedMesh(new THREE.PlaneGeometry(15, 15).rotateX(-Math.PI / 2), poolMat, posts.length), M = new THREE.Matrix4();
  posts.forEach(([x, z], i) => { pole.setMatrixAt(i, M.makeTranslation(x, 0, z)); lamp.setMatrixAt(i, M.makeTranslation(x, 5.5, z)); pool.setMatrixAt(i, M.makeTranslation(x, .34, z)); });
  for (const m of [pole, lamp, pool]) { m.frustumCulled = false; scene.add(m); }

  const tall = () => innerWidth < 760 || innerHeight > innerWidth;
  const view = (v) => ({ y: 3, ...v, ...(tall() ? v.tall ?? { d: v.d * 1.8, el: v.el + 7 } : {}) });
  let w = 1, h = 1, open = 0, shift = -1, p = 0, want = 0, front = 1e9, live = false, dead = false, raf = 0, last = 0, clock = 0, yaw = 0, yawTo = 0, tilt = 0, drag = null, leg = -1, sum = 0, n = 0, slow = 0, prev = 0;
  const size = () => {
    w = canvas.clientWidth; h = canvas.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h;
    street.layout(tall()); aim(Math.max(0, shift)); if (front !== 1e9) { world.cull(cam); R.render(scene, cam); }
  };
  // the letters sit in the middle of the screen, the stops sit beside their road sign
  const aim = (k) => { shift = k; if (tall()) cam.setViewOffset(w, h, 0, h * .07 * k, w, h); else cam.setViewOffset(w, h, -w * .13 * k, -h * .02 * k, w, h); cam.updateProjectionMatrix(); };
  // measured against the stage, not the window: phone toolbars come and go
  const read = () => { const r = section.getBoundingClientRect(); want = clamp(-r.top / (r.height - canvas.clientHeight)); };
  const A = new THREE.Color(), B = new THREE.Color(), hex = (a, b, k) => A.set(a).lerp(B.set(b), k);
  const v3 = new THREE.Vector3(); let sky = '', tick = 0;
  function light(tgt, dist) {
    let i = 0; while (i < DAY.length - 2 && p > DAY[i + 1].at) i++;
    const a = DAY[i], b = DAY[i + 1], k = ease(clamp((p - a.at) / (b.at - a.at)));
    // only touch the page when the colour really moved: every change repaints the sky
    const top = hex(a.top, b.top, k).getHexString(), low = hex(a.low, b.low, k).getHexString();
    if (top + low !== sky) { sky = top + low; section.style.setProperty('--sky-top', `#${top}`); section.style.setProperty('--sky-low', `#${low}`); }
    sun.color.copy(hex(a.sun, b.sun, k)).convertSRGBToLinear(); amb.color.copy(hex(a.amb, b.amb, k)).convertSRGBToLinear(); sun.intensity = mix(a.s, b.s, k); amb.intensity = mix(a.a, b.a, k);
    const on = clamp((p - .74) / .1); poolMat.uniforms.on.value = on; lampMat.color.set(on > .4 ? 0xffe09a : 0xf4f5f5);
    sun.target.position.copy(tgt); sun.position.copy(tgt).add(v3.set(-.55, mix(a.h, b.h, k), .62).multiplyScalar(190));
    const d = Math.min(210, dist * .72), c = sun.shadow.camera; if (Math.abs(c.right - d) > 2) { c.left = c.bottom = -d; c.right = c.top = d; c.near = 10; c.far = 560; c.updateProjectionMatrix(); }
  }
  const tgt = new THREE.Vector3();
  function frame(now) {
    raf = 0; if (dead || !live) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; clock += dt;
    p += (want - p) * (1 - Math.exp(-dt * 7)); if (Math.abs(want - p) < 1e-5) p = want;
    // slow machine: fewer pixels first, then no shadows (before drawing, because a resize clears the canvas)
    if (slow < 2 && prev) { sum += now - prev; if (++n === 40) { if (sum / n > 24) { slow++; if (slow === 1) R.setPixelRatio(1); else { sun.castShadow = false; } size(); } sum = n = 0; } } prev = now;
    const s = at(p), l = LEGS[s.i], to = view(l.view), from = view(s.i ? LEGS[s.i - 1].view : l.from), k = s.fly;
    const mid = s.i ? 1 : k; if (Math.abs(mid - shift) > .001) aim(mid);
    if (!drag) yawTo *= Math.exp(-dt * (s.i === LEGS.length - 1 ? .25 : 1.2)); yaw += (yawTo - yaw) * (1 - Math.exp(-dt * 9));
    if (!s.i) to.x = Math.max(from.x - 8, front) - 4; // stay with the bus
    const hop = Math.sin(Math.PI * k) * (s.i === 1 ? 90 : s.i > 1 && s.i < LEGS.length - 1 ? 26 : 0);
    const az = (mix(from.az, to.az, k) + yaw + tilt * 3) * Math.PI / 180, el = mix(from.el, to.el, k) * Math.PI / 180, d = Math.exp(mix(Math.log(from.d), Math.log(to.d), k)) + hop;
    tgt.set(mix(from.x, to.x, k), mix(from.y, to.y, k), mix(from.z, to.z, k));
    cam.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(d).add(tgt); cam.lookAt(tgt);
    const line = (tall() && l.tallLine) || l.line; let f = mix(line[0], line[1], s.done);
    // the bus drives in from the left when the page opens
    if (open < 1) { open = s.i ? 1 : Math.min(1, open + dt / 2.6); f = Math.min(f, mix(STREET.x0, f, 1 - (1 - open) ** 3)); }
    if (f !== front) { front = f; world.setFront(f); street.setFront(f); }
    const wide = clamp((f - EDGE.x0) / 30 + 1); gate.position.x = f; veil.material.uniforms.a.value = mix(.1, .34, wide); gate.visible = f > STREET.x0 + 1 && f < EDGE.x1 + 2;
    world.move(clock); light(tgt, d); world.cull(cam);
    R.shadowMap.needsUpdate = !small || slow > 0 && tick % 3 === 0 || !slow && tick % 2 === 0; tick++; // phones redraw the shadows every other frame
    R.render(scene, cam);
    v3.set(f, 1, s.i ? tgt.z + (tall() ? -8 : 14) : 5).project(cam);
    onTick({ i: s.i, done: s.done, away: s.i > 0 || s.fly > .12, p, line: gate.visible && v3.z < 1 && (s.i || !tall()) ? [(v3.x + 1) / 2 * w, (1 - v3.y) / 2 * h] : null, changed: s.i !== leg }); leg = s.i;
  }
  const wake = (on) => { live = on; prev = 0; if (on && !raf && !dead) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const io = new IntersectionObserver(([e]) => wake(e.isIntersecting)); io.observe(section);
  const ro = new ResizeObserver(() => { size(); read(); }); ro.observe(canvas);
  // drag sideways to look round; up and down still scrolls the page
  const down = (e) => { drag = { x: e.clientX, y: yawTo }; canvas.setPointerCapture(e.pointerId); };
  const move = (e) => { if (drag) yawTo = Math.max(-75, Math.min(75, drag.y - (e.clientX - drag.x) * .22)); else if (e.pointerType === 'mouse') tilt = e.clientX / innerWidth - .5; };
  const up = () => { drag = null; };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  addEventListener('scroll', read, { passive: true });
  size(); read(); p = want; await world.ready;
  return () => { dead = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener('scroll', read); canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up); scene.traverse((o) => { o.geometry?.dispose(); }); R.dispose(); };
}

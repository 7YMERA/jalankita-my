import * as THREE from 'three';

// 2026 -> 2036 time-lapse: the camera glides over the city while the plan ideas build themselves, one after another.
const smooth = (t) => t * t * (3 - 2 * t);
const KEYS = [ // [from, pos, look]
  [0, [70, 75, 160], [22, 0, 30]], [4.2, [44, 42, -105], [34, 3, -140]], [8.2, [140, 24, 292], [140, 2, 232]],
  [11.4, [135, 38, 100], [100, 0, 45]], [14.6, [0, 165, 420], [0, 0, 90]], [18, [0, 165, 420], [0, 0, 90]],
];
const STEPS = [ // idea, start, end (seconds)
  ['lane', 0.6, 3.6], ['bike', 1.4, 4.2], ['shade', 4.6, 7.6], ['mrt', 6.2, 6.8], ['park', 8.6, 11.6], ['pasar', 11.8, 14.6],
];
export const DURATION = 18;
export function createTimelapse({ ideas, cam, stats, setMode, el, onEnd }) {
  const tl = { running: false, t: 0 };
  const p = new THREE.Vector3(), l = new THREE.Vector3();
  const pose = (t) => {
    let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
    const [t0, p0, l0] = KEYS[i], [t1, p1, l1] = KEYS[i + 1]; const u = smooth(Math.min(1, Math.max(0, (t - t0) / (t1 - t0))));
    p.fromArray(p0).lerp(new THREE.Vector3().fromArray(p1), u); l.fromArray(l0).lerp(new THREE.Vector3().fromArray(l1), u);
  };
  const apply = (ids, v) => { for (const id of ids) { stats.setAll(id, v); } };
  tl.start = (reduced) => {
    for (const id of Object.keys(ideas.state)) { ideas.set(id, false); stats.setAll(id, false); }
    stats.refresh(); if (stats.el.hidden) stats.toggle();
    if (reduced) { for (const id of Object.keys(ideas.state)) { ideas.set(id, true); stats.setAll(id, true); } stats.refresh(); return; }
    setMode('fly'); tl.running = true; tl.t = 0; el.hidden = false; document.body.classList.add('timelapse');
  };
  tl.stop = (finishAll = false) => {
    if (!tl.running) return; tl.running = false; el.hidden = true; document.body.classList.remove('timelapse');
    if (finishAll) for (const id of Object.keys(ideas.state)) { ideas.set(id, true); stats.setAll(id, true); }
    stats.refresh(); onEnd?.();
  };
  tl.update = (dt) => {
    if (!tl.running) return;
    tl.t += dt; const t = tl.t;
    for (const [id, a, b] of STEPS) { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); ideas.anim(id, u); stats.setAll(id, u >= 0.5); }
    stats.refresh();
    pose(t); cam.pos.copy(p); const f = l.clone().sub(p).normalize(); cam.yaw = Math.atan2(-f.x, -f.z); cam.pitch = Math.asin(f.y);
    el.innerHTML = Math.round(2026 + Math.min(1, t / 15) * 10) + '<small>tap or press Esc to skip</small>';
    if (t >= DURATION) tl.stop(true);
  };
  return tl;
}

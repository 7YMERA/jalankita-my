import * as THREE from 'three';

/*
 * The road Drive my bus runs on: one winding line from home to KL. Everything in the town is placed by
 * s (metres along the road) and lat (metres to the left of its middle, which is the side we drive on).
 */
const POINTS = [[-90, 6], [0, 0], [110, 0], [178, -34], [196, -110], [190, -190], [232, -262], [320, -286], [404, -250], [440, -170], [428, -84], [462, -6], [548, 26], [640, 6], [694, -62], [700, -150], [748, -222], [840, -244], [980, -236]];
const curve = new THREE.CatmullRomCurve3(POINTS.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
curve.arcLengthDivisions = 3000;
const STEP = 1, total = curve.getLength(), N = Math.floor(total / STEP), PX = [], PZ = [], H = [];
for (let i = 0; i <= N; i++) { const u = i * STEP / total, p = curve.getPointAt(u), t = curve.getTangentAt(u); PX.push(p.x); PZ.push(p.z); H.push(Math.atan2(t.x, t.z)); }
for (let i = 1; i <= N; i++) while (H[i] - H[i - 1] > Math.PI) H[i] -= 2 * Math.PI; // no jumps
for (let i = 1; i <= N; i++) while (H[i] - H[i - 1] < -Math.PI) H[i] += 2 * Math.PI;

const LEAD = 90; // s = 0 is this far in, so there's road behind the first bus
export const S0 = -LEAD, S1 = total - LEAD;
/** Position and heading at s. h is the turn that points a model's +z down the road; its +x is then the left. */
export function at(s, lat = 0, out = {}) {
  const f = Math.max(0, Math.min(N - 1.001, s + LEAD)), i = Math.floor(f), k = f - i, h = H[i] + (H[i + 1] - H[i]) * k;
  out.h = h; out.x = PX[i] + (PX[i + 1] - PX[i]) * k + Math.cos(h) * lat; out.z = PZ[i] + (PZ[i + 1] - PZ[i]) * k - Math.sin(h) * lat;
  return out;
}
/** Distance from a point to the middle of the road. */
export function clear(x, z) { let d = 1e9; for (let i = 0; i <= N; i += 3) d = Math.min(d, (PX[i] - x) ** 2 + (PZ[i] - z) ** 2); return Math.sqrt(d); }
/** The route as an SVG path that fits a w by h box, and a function that finds a point on it. */
export function miniMap(w, h, pad = 9) {
  const x0 = Math.min(...PX), x1 = Math.max(...PX), z0 = Math.min(...PZ), z1 = Math.max(...PZ), k = Math.min((w - 2 * pad) / (x1 - x0), (h - 2 * pad) / (z1 - z0));
  const fit = (x, z) => [pad + (x - x0) * k, h / 2 + (z - (z0 + z1) / 2) * k];
  let d = ''; for (let i = 0; i <= N; i += 10) d += `${i ? 'L' : 'M'}${fit(PX[i], PZ[i]).map((v) => v.toFixed(1)).join(' ')}`;
  return { d, point: (s) => { const p = at(s); return fit(p.x, p.z); } };
}

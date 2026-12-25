import * as THREE from 'three';
import { PAL, LINES } from './palette.js';
import { Parts, extrudeCentered, rrShape, labelTexture, plane, materials, createBus, createBusStop, createTrack } from './models.js';

/**
 * Street pieces for the transit kit. Same rules as models.js: metres, +X is the direction of travel,
 * y = 0 is the road surface, few draw calls. Lateral axis is Z (positive towards the car lanes).
 */

const smooth = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const decal = (text, w, h, bg, fg, px) => {
  const t = labelTexture((c, W, H) => {
    c.clearRect(0, 0, W, H); c.fillStyle = fg; c.font = `800 ${px}px "Atkinson Hyperlegible Next Variable", ui-monospace, monospace`;
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H / 2);
  }, 512, 128);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; return m;
};

/* ---------- Motorbike with rider (about 2 m, faces +X) ---------- */

export function createMotorbike({ rider = true, body = 'red', helmet = 'white' } = {}) {
  const P = new Parts();
  [0.72, -0.72].forEach((x) => {
    P.add(new THREE.TorusGeometry(0.29, 0.075, 8, 22), 'tyre', x, 0.36, 0);
    P.wheel(0.17, 0.06, 'steel', x, 0.36, 0);
  });
  P.rod([0.72, 0.36, 0], [0.5, 0.98, 0], 0.03, 'steel');                  // fork
  P.box(0.06, 0.06, 0.74, 'steel', 0.46, 1.04, 0);                         // handlebar
  P.rbox(0.28, 0.2, 0.28, 0.07, 'lamp', 0.58, 0.9, 0);                     // headlight
  P.rbox(0.96, 0.34, 0.3, 0.1, body, 0.05, 0.66, 0);                       // engine cover / tank
  P.rbox(0.54, 0.22, 0.3, 0.08, body, 0.28, 0.88, 0);
  P.rbox(0.72, 0.11, 0.34, 0.05, 'dark', -0.28, 0.86, 0);                  // seat
  P.rbox(0.5, 0.1, 0.28, 0.04, body, -0.72, 0.62, 0, 0, 0, 0.22);          // rear fender
  P.box(0.05, 0.08, 0.2, 'tail', -0.97, 0.7, 0);
  P.rod([-0.55, 0.3, 0.17], [-0.95, 0.46, 0.17], 0.04, 'steel');           // exhaust
  P.rod([-0.72, 0.36, 0], [0.0, 0.5, 0], 0.035, 'steel');                  // swing arm
  if (rider) {
    P.add(new THREE.SphereGeometry(0.22, 12, 9), 'jacket', -0.05, 1.5, 0);                          // shoulders
    P.add(new THREE.CylinderGeometry(0.2, 0.18, 0.62, 14), 'jacket', -0.14, 1.26, 0, 0, 0, -0.3);    // torso
    P.add(new THREE.SphereGeometry(0.19, 12, 9), 'jacket', -0.26, 1.0, 0);                          // hips
    P.rbox(0.46, 0.4, 0.46, 0.05, 'cobalt', -0.52, 1.28, 0); P.box(0.4, 0.05, 0.4, 'white', -0.52, 1.5, 0);  // delivery box
    P.box(0.14, 0.05, 0.34, 'gold', -0.28, 1.5, 0);
    P.add(new THREE.SphereGeometry(0.17, 14, 10), helmet, -0.03, 1.72, 0);                          // helmet
    P.box(0.1, 0.1, 0.24, 'glass', 0.1, 1.7, 0);                                                    // visor
    [-0.17, 0.17].forEach((z) => {
      P.rod([-0.08, 1.5, z * 1.25], [0.2, 1.3, z * 1.9], 0.05, 'jacket'); P.rod([0.2, 1.3, z * 1.9], [0.44, 1.06, z * 1.6], 0.045, 'jacket'); P.add(new THREE.SphereGeometry(0.05, 8, 6), 'tyre', 0.44, 1.06, z * 1.6);                          // arms
      P.rod([-0.18, 1.0, z], [0.18, 0.86, z * 1.05], 0.075, 'cobaltDeep');                          // thigh
      P.rod([0.2, 0.84, z * 1.4], [0.08, 0.42, z * 1.45], 0.062, 'cobaltDeep'); P.rbox(0.24, 0.07, 0.11, 0.03, 'dark', 0.14, 0.36, z * 1.45);
    });
  }
  const g = P.build(); g.userData.kit = { kind: 'motorbike', length: 2 }; return g;
}

/* ---------- Cyclist (about 1.8 m, faces +X) ---------- */

export function createCyclist({ rider = true, frame = 'emerald' } = {}) {
  const P = new Parts();
  [0.55, -0.55].forEach((x) => { P.add(new THREE.TorusGeometry(0.33, 0.02, 6, 26), 'tyre', x, 0.35, 0); P.add(new THREE.TorusGeometry(0.31, 0.006, 4, 18), 'steel', x, 0.35, 0); });
  const rear = [-0.55, 0.35, 0], bb = [-0.02, 0.32, 0], seat = [-0.3, 0.88, 0], head = [0.36, 0.86, 0], front = [0.55, 0.35, 0];
  P.rod(rear, bb, 0.018, frame); P.rod(rear, seat, 0.018, frame); P.rod(bb, seat, 0.02, frame); P.rod(bb, head, 0.022, frame); P.rod(seat, head, 0.02, frame);
  P.rod(head, front, 0.018, 'steel'); P.box(0.04, 0.04, 0.5, 'steel', 0.34, 0.97, 0); P.rbox(0.24, 0.05, 0.12, 0.02, 'dark', -0.34, 0.92, 0);
  P.rbox(0.4, 0.04, 0.3, 0.02, frame, -0.56, 0.68, 0);                                                  // rear rack
  if (rider) {
    P.add(new THREE.CylinderGeometry(0.17, 0.15, 0.58, 14), 'cobalt', -0.12, 1.28, 0, 0, 0, -0.55); P.add(new THREE.SphereGeometry(0.2, 10, 8), 'cobalt', 0.05, 1.5, 0); P.rbox(0.28, 0.3, 0.3, 0.07, 'gold', -0.3, 1.34, 0, 0, 0, -0.55);
    P.add(new THREE.SphereGeometry(0.15, 12, 9), 'white', 0.12, 1.66, 0);
    P.box(0.09, 0.04, 0.2, 'gold', 0.2, 1.7, 0);
    [-0.17, 0.17].forEach((z, i) => {
      P.rod([0.0, 1.4, z * 1.1], [0.34, 1.0, z * 1.1], 0.04, 'cobalt');
      const pedal = i ? [0.12, 0.22, z] : [-0.14, 0.4, z];
      P.rod([-0.3, 0.94, z * 0.7], [pedal[0] * 0.5 - 0.02, 0.62, z], 0.07, 'cobaltDeep'); P.rod([pedal[0] * 0.5 - 0.02, 0.62, z], pedal, 0.055, 'cobaltDeep');
    });
  }
  const g = P.build(); g.userData.kit = { kind: 'cyclist', length: 1.8 }; return g;
}

/* ---------- Street with island bus stop, bus lane and swinging motorbike lane ---------- */

export function createBusLaneStop({ length = 90, line = 'BUS', name = 'Section 13' } = {}) {
  const P = new Parts(); const h = length / 2;
  P.box(length, 0.2, 7, 'asphalt', 0, -0.1, 9.9);                                // two car lanes (z 6.4..13.4)
  P.box(length, 0.2, 3.8, 'cobalt', 0, -0.1, 4.2);                               // bus lane (z 2.3..6.1)
  P.box(length, 0.2, 2.0, 'cobalt', 0, -0.1, 1.9, 0, 0, 0);                      // bay widening under island zone
  P.box(length, 0.2, 5.4, 'asphalt', 0, -0.1, 0);                                // base under moto lane and island
  P.box(length, 0.2, 9, 'sand', 0, -0.1, -8.5);                                  // promenade
  P.box(length, 0.13, 0.4, 'concrete', 0, 0.06, 6.25);                           // kerb: bus | cars
  // motorbike lane, swings out around the island
  const pts = [];
  for (let x = -h; x <= h; x += 1.5) pts.push([x, -5.4 * (smooth((x + 24) / 12) - smooth((x - 12) / 12))]);
  P.ribbon(pts, 3.4, 0.015, 'laneGold');
  P.ribbon(pts.map(([x, z]) => [x, z + 1.8]), 0.12, 0.03, 'white'); P.ribbon(pts.map(([x, z]) => [x, z - 1.8]), 0.12, 0.03, 'white');
  // low kerb + bollards on the bus side of the moto lane
  P.box(length - 30, 0.14, 0.35, 'concrete', 0, 0.07, 2.1 - 0.0);
  for (let x = -h + 4; x < h; x += 5) if (Math.abs(x) > 7) P.add(new THREE.CylinderGeometry(0.07, 0.07, 0.75, 8), 'cobalt', x, 0.4, 2.1);
  // raised zebra across the moto lane to the island
  P.box(3.6, 0.1, 9.2, 'concrete', 4.5, 0.0, -3.3);
  for (let i = 0; i < 9; i++) P.box(3.0, 0.012, 0.5, 'white', 4.5, 0.07, -7.4 + i * 0.95);
  // island with the shelter
  const g = P.build();
  const stop = createBusStop({ line, name }); stop.position.set(0, 0, 0.2); g.add(stop);
  // decals
  [-34, 30].forEach((x) => { const d = decal('BAS SAHAJA', 7.2, 1.8, '', '#ffffff', 66); d.position.set(x, 0.03, 4.2); d.rotation.set(-Math.PI / 2, 0, 0); g.add(d); });
  const dm = decal('MOTOSIKAL 50', 7.2, 1.6, '', '#7a4a00', 60); dm.position.set(-34, 0.03, 0); dm.rotation.set(-Math.PI / 2, 0, 0); g.add(dm);
  g.userData.kit = { kind: 'busLaneStop', length, laneZ: { bus: 4.2, moto: (x) => pts.length ? -5.4 * (smooth((x + 24) / 12) - smooth((x - 12) / 12)) : 0 } };
  return g;
}

/* ---------- Motorbike underpass (open ramps, covered middle; runs along X, deck on top) ---------- */

export function createMotoUnderpass({ ramp = 36, covered = 26, depth = 3.5, width = 4.5, cutaway = false } = {}) {
  const P = new Parts(); const half = covered / 2, L = ramp * 2 + covered;
  const prof = (x) => { const a = Math.abs(x); return a <= half ? depth : depth * (1 - Math.min(1, (a - half) / ramp)); };
  const xs = []; for (let i = 0; i <= 24; i++) xs.push(-L / 2 + (L * i) / 24);
  xs.splice(xs.length, 0); const pts = [-L / 2, -half, half, L / 2];
  const floorShape = new THREE.Shape(); floorShape.moveTo(-L / 2, 0);
  pts.forEach((x) => floorShape.lineTo(x, -prof(x))); floorShape.lineTo(L / 2, -prof(L / 2) - 0.4);
  floorShape.lineTo(half, -depth - 0.4); floorShape.lineTo(-half, -depth - 0.4); floorShape.lineTo(-L / 2, -0.4); floorShape.lineTo(-L / 2, 0);
  P.add(extrudeCentered(floorShape, width + 0.6, 0), 'asphalt', 0, 0, 0);
  const wallShape = new THREE.Shape(); wallShape.moveTo(-L / 2, 0); pts.forEach((x) => wallShape.lineTo(x, -prof(x)));
  wallShape.lineTo(L / 2, 0); wallShape.lineTo(-L / 2, 0);
  [-1, 1].forEach((s) => {
    const w = extrudeCentered(wallShape, 0.5, 0); w.translate(0, 0, s * (width / 2 + 0.55));
    P.add(w, 'white', 0, 0, 0);
    P.box(L, 0.18, 0.7, 'concrete', 0, 0.09, s * (width / 2 + 0.55));                                     // coping
  });
  // road paint, lane edges follow the ramp (approximate with segments)
  for (let i = 0; i < 12; i++) { const x0 = -L / 2 + (L * i) / 12, x1 = -L / 2 + (L * (i + 1)) / 12, xm = (x0 + x1) / 2, a = Math.atan2(-(prof(x1) - prof(x0)), x1 - x0); [-1, 1].forEach((s) => P.box(Math.hypot(x1 - x0, prof(x1) - prof(x0)), 0.02, 0.12, 'white', xm, -prof(xm) + 0.02, s * (width / 2 - 0.25), 0, 0, a)); }
  // cover slab with ground on top, headroom 3.2 under the slab
  if (!cutaway) P.box(covered, 0.35, width + 3.0, 'concrete', 0, -0.17, 0);
  else { P.box(covered, 0.35, 0.3, 'concrete', 0, -0.17, width / 2 + 0.8); P.box(covered, 0.35, 0.3, 'concrete', 0, -0.17, -width / 2 - 0.8); for (let x = -half; x <= half; x += 4.3) P.box(0.3, 0.35, width + 3.0, 'concrete', x, -0.17, 0); }
  [-half, half].forEach((x) => { P.box(0.5, 0.7, width + 2.4, 'white', x, -0.35, 0); P.box(0.52, 0.12, width + 1.2, 'gold', x, -0.78, 0); P.box(0.3, 0.9, 0.1, 'red', x + (x < 0 ? -0.1 : 0.1), -0.2, width / 2 + 1.0); });
  P.box(covered, 1.0, 0.18, 'cobalt', 0, -1.35, width / 2 + 0.28); P.box(covered, 1.0, 0.18, 'cobalt', 0, -1.35, -width / 2 - 0.28);   // cobalt band
  for (let x = -half + 2; x < half; x += 4) { P.box(1.6, 0.06, 0.18, 'lamp', x, -0.38, 0.0); P.box(0.04, 0.5, 0.04, 'steel', x, -0.1, 0); }
  P.box(covered, 0.05, 0.14, 'lamp', 0, -0.4, width / 2 - 0.2); P.box(covered, 0.05, 0.14, 'lamp', 0, -0.4, -width / 2 + 0.2); // LED strips
  // portal planters and warning chevrons
  [-half - 0.2, half + 0.2].forEach((x) => [-1, 1].forEach((s) => {
    P.rbox(1.6, 0.7, 1.2, 0.1, 'sand', x, 0.35, s * (width / 2 + 1.3)); P.add(new THREE.SphereGeometry(0.62, 12, 8), 'hedge', x, 1.0, s * (width / 2 + 1.3));
  }));
  // sloped railings on the open ramps
  [-1, 1].forEach((rs) => [-1, 1].forEach((s) => {
    const x0 = rs * (half + 1.5), x1 = rs * (half + ramp - 3);
    P.rod([x0, 1.0, s * (width / 2 + 0.55)], [x1, 1.0, s * (width / 2 + 0.55)], 0.04, 'steel');
    for (let i = 0; i <= 8; i++) { const x = x0 + ((x1 - x0) * i) / 8; P.box(0.05, 1.0, 0.05, 'steel', x, 0.5, s * (width / 2 + 0.55)); }
  }));
  // pad (ground) beside the structure over the covered span, with a raised zebra on top
  P.box(L, 0.1, 6, 'sand', 0, -0.05, width / 2 + 4.0); P.box(L, 0.1, 6, 'sand', 0, -0.05, -width / 2 - 4.0);
  const g = P.build();
  g.userData.kit = { kind: 'motoUnderpass', length: L, depthAt: prof };
  return g;
}

/* ---------- Protected bike lane, one run (along X; lane z 0, footway behind at -Z) ---------- */

export function createBikeLane({ length = 60, curved = false } = {}) {
  const P = new Parts();
  P.box(length, 0.2, 3.0, 'emerald', 0, -0.1, 0);                                 // two-way lane
  P.box(length, 0.012, 0.1, 'white', 0, 0.006, 0);                                // centre line
  P.box(length, 0.2, 3.4, 'sand', 0, -0.1, -3.9, 0, 0, 0);                        // footway
  P.box(length, 0.012, 0.5, 'gold', 0, 0.012, -2.2);                              // tactile strip
  P.box(length, 0.16, 0.3, 'concrete', 0, 0.02, 1.7);                             // kerb
  P.box(length, 0.2, 1.2, 'hedge', 0, 0.0, 2.5);                                  // hedge buffer
  P.rbox(length, 0.5, 1.0, 0.2, 'hedge', 0, 0.2, 2.5);
  P.box(length, 0.2, 6.0, 'asphalt', 0, -0.1, 6.0);                               // road
  for (let x = -length / 2 + 2; x < length / 2; x += 18) {                        // bike symbol + arrows (flat decals)
    P.add(new THREE.TorusGeometry(0.28, 0.035, 4, 16), 'white', x - 0.45, 0.014, -0.75, -Math.PI / 2, 0, 0);
    P.add(new THREE.TorusGeometry(0.28, 0.035, 4, 16), 'white', x + 0.45, 0.014, -0.75, -Math.PI / 2, 0, 0);
    P.box(0.9, 0.012, 0.05, 'white', x, 0.014, -0.75); P.rod([x - 0.45, 0.014, -0.75], [x - 0.1, 0.014, -1.1], 0.025, 'white');
    P.box(1.4, 0.012, 0.12, 'white', x + 4, 0.014, 0.75); P.add(new THREE.ConeGeometry(0.28, 0.5, 3), 'white', x + 4.8, 0.014, 0.75, 0, 0, -Math.PI / 2);
  }
  for (let x = -length / 2 + 4; x < length / 2; x += 9) {                         // trees in the footway, hoops
    P.add(new THREE.CylinderGeometry(0.09, 0.12, 2.6, 8), 'timber', x, 1.3, -4.9); P.add(new THREE.SphereGeometry(1.1, 12, 9), 'leaf', x, 3.1, -4.9);
    P.box(1.1, 0.04, 1.1, 'steel', x, 0.02, -4.9);
  }
  for (let x = -length / 2 + 8; x < length / 2; x += 18) P.add(new THREE.TorusGeometry(0.34, 0.03, 6, 14, Math.PI), 'steel', x, 0.36, -2.8, 0, Math.PI / 2, 0);
  for (let x = -length / 2 + 1; x < length / 2; x += 3) P.box(0.1, 0.6, 0.1, 'white', x, 0.3, 1.55);   // flexi-posts
  const g = P.build(); g.userData.kit = { kind: 'bikeLane', length }; return g;
}

/* ---------- Viaduct (double track, piers, catenary) and station set ---------- */

export function createViaduct({ spans = 4, span = 24, line = 'LRT', deckY = 8 } = {}) {
  const P = new Parts(); const L = spans * span;
  P.rbox(L, 1.3, 9, 0.2, 'concrete', 0, deckY - 0.65, 0);
  P.box(L, 0.3, 0.45, 'white', 0, deckY + 0.15, 4.35); P.box(L, 0.3, 0.45, 'white', 0, deckY + 0.15, -4.35);
  P.box(L, 0.18, 0.1, line, 0, deckY - 0.3, 4.52); P.box(L, 0.18, 0.1, line, 0, deckY - 0.3, -4.52);
  for (let i = 0; i <= spans; i++) {
    const x = -L / 2 + i * span;
    P.add(new THREE.CylinderGeometry(0.9, 1.15, deckY - 1.2, 18), 'concrete', x, (deckY - 1.2) / 2, 0);
    P.rbox(2.4, 1.0, 8.4, 0.25, 'concrete', x, deckY - 1.7, 0);
    P.box(0.14, 1.3, 9.04, 'dark', x - 0.0, deckY - 0.65, 0);
  }
  for (let i = 0; i < spans * 6; i++) P.box(0.05, 1.31, 9.02, 'dark', -L / 2 + (i + 0.5) * (span / 6), deckY - 0.65, 0);
  const g = P.build();
  [1.75, -1.75].forEach((z) => { const t = createTrack({ length: L, ballast: false }); t.position.set(0, deckY + 0.0, z); g.add(t); });
  const P2 = new Parts();                                                      // overhead line masts
  for (let i = 0; i <= spans; i++) { const x = -L / 2 + i * span; P2.box(0.22, 6.2, 0.22, 'steel', x, deckY + 3.1, 4.0); P2.box(0.14, 0.14, 8, 'steel', x, deckY + 6.0, 0.4); }
  P2.rod([-L / 2, deckY + 5.4, 1.75], [L / 2, deckY + 5.4, 1.75], 0.025, 'dark'); P2.rod([-L / 2, deckY + 5.4, -1.75], [L / 2, deckY + 5.4, -1.75], 0.025, 'dark');
  g.add(P2.build());
  g.userData.kit = { kind: 'viaduct', length: L, deckY, trackZ: [1.75, -1.75] };
  return g;
}

export function createViaductStation({ name = 'Stesen Section 13', line = 'LRT', deckY = 8, length = 48 } = {}) {
  const v = createViaduct({ spans: 2, span: length / 2, line, deckY });
  // widen look: island platform between the tracks
  const P = new Parts();
  P.rbox(length - 6, 0.5, 2.6, 0.08, 'white', 0, deckY + 0.25, 0); P.box(length - 6, 0.014, 0.4, 'gold', 0, deckY + 0.51, 1.1); P.box(length - 6, 0.014, 0.4, 'gold', 0, deckY + 0.51, -1.1);
  for (let x = -9; x <= length / 2 - 5; x += 8) { P.box(0.14, 3.6, 0.14, 'steel', x, deckY + 2.3, 0.9); P.box(0.14, 3.6, 0.14, 'steel', x, deckY + 2.3, -0.9); }
  const CL = length / 2 + 11 - 2, CX = (-11 + length / 2 - 2) / 2;
  const roof = new THREE.CylinderGeometry(3.4, 3.4, CL, 32, 1, true, Math.PI / 2 - 0.62, 1.24); roof.rotateZ(Math.PI / 2);
  P.add(roof, 'canopy', CX, deckY + 0.6, 0);
  P.box(CL, 0.14, 0.18, line, CX, deckY + 4.0, 2.1); P.box(CL, 0.14, 0.18, line, CX, deckY + 4.0, -2.1);
  for (let x = -6; x < length / 2 - 6; x += 10) { P.box(2.2, 0.08, 0.5, 'timber', x, deckY + 1.0, 0.0); P.box(0.4, 1.0, 0.08, 'glassClear', x + 3.2, deckY + 1.0, 0.4); }
  // ground concourse: glass hall with white heritage arches, lift and stair tower
  P.rbox(12, 4.2, 9, 0.2, 'white', 0, 2.1, 9);
  for (let i = 0; i < 4; i++) { const cx = -4.2 + i * 2.8; P.box(1.9, 2.9, 0.1, 'glass', cx, 1.5, 13.55); P.add(new THREE.CylinderGeometry(0.95, 0.95, 0.12, 20, 1, false, 0, Math.PI), 'glass', cx, 2.95, 13.55, Math.PI / 2, 0, Math.PI); }
  P.box(12.6, 0.35, 9.6, line, 0, 4.4, 9);
  // access tower: switchback stairs, glass lift, enclosed gantry over the tracks, short stair down to the platform
  const top = deckY + 4.2, steps = 18, rise = 0.17, run = 0.27, tx = -22;
  for (let f = 0; f < 4; f++) {
    const dir = f % 2 ? -1 : 1, z = f % 2 ? 6.4 : 8.0, y0 = f * steps * rise, x0 = dir > 0 ? tx - 3.2 : tx + 3.2;
    for (let i = 0; i < steps; i++) P.box(run, 0.08, 1.2, 'steel', x0 + dir * (i + 0.5) * run, y0 + (i + 1) * rise - 0.04, z);
    P.box(steps * run, 0.1, 0.12, 'concrete', x0 + dir * steps * run / 2, y0 + steps * rise / 2, z - 0.6, 0, 0, dir * Math.atan2(steps * rise, steps * run));
    P.box(steps * run, 0.1, 0.12, 'concrete', x0 + dir * steps * run / 2, y0 + steps * rise / 2, z + 0.6, 0, 0, dir * Math.atan2(steps * rise, steps * run));
    [-0.62, 0.62].forEach((o) => P.rod([x0, y0 + 1.0, z + o], [x0 + dir * steps * run, y0 + steps * rise + 1.0, z + o], 0.03, 'gold'));
    P.box(2.6, 0.18, 2.8, 'concrete', dir > 0 ? tx + 3.2 + 0.2 : tx - 3.2 - 0.2, (f + 1) * steps * rise - 0.05, 7.2);   // landing
  }
  [-1, 1].forEach((a) => [5.4, 9.2].forEach((zz) => P.box(0.14, top + 0.6, 0.14, 'steel', tx + a * 4.6, (top + 0.6) / 2, zz)));
  P.box(10, 0.16, 0.16, line, tx, top + 0.5, 5.4); P.box(10, 0.16, 0.16, line, tx, top + 0.5, 9.2);
  // lift
  P.box(2.2, top + 0.6, 2.2, 'glassClear', tx, (top + 0.6) / 2, 11.0);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => P.box(0.12, top + 0.8, 0.12, 'steel', tx + a * 1.1, (top + 0.8) / 2, 11.0 + b * 1.1));
  P.rbox(1.6, 2.2, 1.6, 0.1, 'white', tx, 1.2, 11.0); P.box(1.2, 1.6, 0.06, 'glass', tx, 1.2, 10.18);
  P.box(2.5, 0.2, 2.5, line, tx, top + 0.7, 11.0);
  // gantry: floor, glass walls, roof, from the lift/tower across to the platform
  P.box(2.6, 0.2, 11.4, 'steel', tx, top - 0.1, 4.8); P.box(0.08, 2.4, 11.4, 'glassClear', tx - 1.3, top + 1.2, 4.8); P.box(0.08, 2.4, 11.4, 'glassClear', tx + 1.3, top + 1.2, 4.8);
  P.rbox(3.0, 0.2, 11.8, 0.08, 'white', tx, top + 2.5, 4.8); P.box(3.0, 0.1, 11.8, line, tx, top + 2.62, 4.8);
  // short stair from the gantry down to the platform, inside the canopy gap
  const n = 22, r2 = (top - 0.1 - (deckY + 0.5)) / n;
  for (let i = 0; i < n; i++) P.box(0.27, 0.08, 1.5, 'steel', tx + 1.6 + (i + 0.5) * 0.27, top - 0.1 - (i + 1) * r2 + 0.04, 0);
  [-0.8, 0.8].forEach((o) => P.rod([tx + 1.6, top + 0.9, o], [tx + 1.6 + n * 0.27, deckY + 1.5, o], 0.03, 'gold'));
  const g = v; g.add(P.build());
  const sign = labelTexture((c, w, h) => { c.fillStyle = PAL.cobaltDeep; c.fillRect(0, 0, w, h); c.fillStyle = LINES[line].color; c.fillRect(0, 0, 120, h); c.fillStyle = '#fff'; c.font = '800 54px "Atkinson Hyperlegible Next Variable", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(LINES[line].label, 60, h / 2 + 3); c.textAlign = 'left'; c.font = '700 44px "Atkinson Hyperlegible Next Variable", system-ui, sans-serif'; c.fillText(name, 142, h / 2 + 3); }, 1024, 128);
  const CXS = (-11 + length / 2 - 2) / 2;
  const s = plane(8, 1.0, sign); s.position.set(0, 4.85, 13.62); g.add(s);
  const s2 = plane(6, 0.75, sign); s2.position.set(CXS, deckY + 3.55, 2.2); g.add(s2);
  const s3 = plane(6, 0.75, sign); s3.position.set(CXS, deckY + 3.55, -2.2); s3.rotation.y = Math.PI; g.add(s3);
  g.userData.kit = { kind: 'viaductStation', line, length, deckY };
  return g;
}

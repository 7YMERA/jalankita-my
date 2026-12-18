import * as THREE from 'three';
import { lrtZ, subZ, makeRibbonGeo } from './klangValley.js';

/**
 * Animated transit lines: light pulses streaming along the elevated LRT and the
 * underground Dream Transit alignment, plus breathing station beacons.
 * One texture per line, scrolled in update(); no per-frame allocation.
 */
function dashTexture(color) {
  const c = document.createElement('canvas');
  c.width = 16; c.height = 128;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 16, 128);
  g.fillStyle = color;
  g.globalAlpha = 0.3;
  g.fillRect(3, 0, 10, 128);                 // faint always-on track
  g.globalAlpha = 1;
  const grad = g.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(0.5, color);
  grad.addColorStop(0.75, color);
  grad.addColorStop(0.8, '#ffffff');
  grad.addColorStop(0.84, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 16, 128);                 // streaming pulse
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 2;
  return tex;
}

export function createTransitLines({ world, undergroundGroup, isPhone = false }) {
  const group = new THREE.Group();
  group.name = 'animatedTransitLines';
  world.add(group);

  const lines = [];
  function addLine(pts, color, parent, speed, halfWidth) {
    const tex = dashTexture(color);
    const mat = new THREE.MeshBasicMaterial({
      map: tex, transparent: true, depthWrite: false, opacity: 0.95,
      toneMapped: false,
    });
    const mesh = new THREE.Mesh(makeRibbonGeo(pts, halfWidth, 0), mat);
    mesh.renderOrder = 9;
    mesh.frustumCulled = false;
    parent.add(mesh);
    lines.push({ tex, speed, mat });
    return mesh;
  }

  const lrtPts = [];
  for (let x = -54; x <= 96; x += 3) lrtPts.push([x, 7.82, lrtZ(x)]);
  addLine(lrtPts, '#e0202f', group, 1.1, 0.95);

  const subPts = [];
  for (let x = -78; x <= 94; x += 3) subPts.push([x, -9.9, subZ(x)]);
  addLine(subPts, '#12b5a8', undergroundGroup || group, -1.3, 1.0);

  // Breathing station beacons
  const ringGeo = new THREE.RingGeometry(1.6, 2.2, 32).rotateX(-Math.PI / 2);
  const beacons = [];
  const stations = [
    [-54, 7.9, lrtZ(-54), 0xd92332], [0, 7.9, lrtZ(0), 0xd92332], [46, 7.9, lrtZ(46), 0xd92332], [96, 7.9, lrtZ(96), 0xd92332],
    [-78, -9.8, subZ(-78), 0x0f9a93], [-10, -9.8, subZ(-10), 0x0f9a93], [46, -9.8, subZ(46), 0x0f9a93], [94, -9.8, subZ(94), 0x0f9a93],
  ];
  stations.forEach(([x, y, z, col], i) => {
    const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, depthWrite: false, toneMapped: false });
    const m = new THREE.Mesh(ringGeo, mat);
    m.position.set(x, y, z);
    m.renderOrder = 9;
    (y < 0 && undergroundGroup ? undergroundGroup : group).add(m);
    beacons.push({ m, mat, phase: i * 0.7 });
  });

  let t = 0;
  function update(dt, { reducedMotion = false } = {}) {
    if (reducedMotion) dt = 0;
    t += dt;
    for (const l of lines) l.tex.offset.y = (l.tex.offset.y + dt * l.speed) % 1;
    for (const b of beacons) {
      const k = (Math.sin(t * 1.8 + b.phase) + 1) / 2;
      const s = 1 + k * 0.9;
      b.m.scale.set(s, 1, s);
      b.mat.opacity = 0.85 - k * 0.7;
    }
  }
  update(0);
  return { group, update };
}

import * as THREE from 'three';

/**
 * Night-market life for each pasar malam block: steam and smoke rising from the grills and carts, a flickering string of
 * warm bulbs over the stalls. Two Points objects in total, updated on the CPU, only for blocks near the camera.
 */
export function buildMarket(scene, pasar, reduced = false, lite = false) {
  if (!pasar.length) return null;
  const spr = document.createElement('canvas'); spr.width = spr.height = 64;
  { const g = spr.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
  const tex = new THREE.CanvasTexture(spr);
  // sources: x, z, y, kind (0 steam, 1 grill smoke)
  const src = [];
  for (const b of pasar) for (const [x, z, k] of [[b.cx - 6, b.z1 - 7, 1], [b.cx + 6, b.z1 - 7, 1], [b.cx, b.z1 - 8, 0], [b.x0 + 12, b.z1 - 9, 0], [b.x1 - 12, b.z1 - 9, 0], [b.cx - 24, b.z1 - 9, 1], [b.cx + 24, b.z1 - 9, 1]]) src.push({ x, z, k, b });
  const PER = lite ? 6 : 10, n = src.length * PER;
  const pos = new Float32Array(n * 3), seed = new Float32Array(n);
  for (let i = 0; i < n; i++) seed[i] = Math.random();
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const steam = new THREE.Points(geo, new THREE.PointsMaterial({ map: tex, size: 1.6, transparent: true, opacity: 0.32, depthWrite: false, color: 0xe8e4dc, sizeAttenuation: true }));
  steam.frustumCulled = false; scene.add(steam);
  // bulbs: along the bunting line of each block
  const bulbs = []; for (const b of pasar) for (let x = b.x0 + 4; x < b.x1 - 4; x += 2.5) bulbs.push([x, 5.75, b.cz - 20.85]);
  const bpos = new Float32Array(bulbs.length * 3), bcol = new Float32Array(bulbs.length * 3);
  bulbs.forEach((p, i) => bpos.set(p, i * 3));
  const bgeo = new THREE.BufferGeometry(); bgeo.setAttribute('position', new THREE.BufferAttribute(bpos, 3)); bgeo.setAttribute('color', new THREE.BufferAttribute(bcol, 3));
  const glow = new THREE.Points(bgeo, new THREE.PointsMaterial({ map: tex, size: 16, transparent: true, vertexColors: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: false }));
  glow.frustumCulled = false; scene.add(glow);
  let t = 0;
  return {
    update(dt, cam, emit) {
      t += reduced ? 0 : dt;
      const R2 = (lite ? 120 : 200) ** 2;
      steam.material.opacity = 0.2 + 0.22 * emit;
      for (let s = 0; s < src.length; s++) {
        const o = src[s], near = (o.x - cam.x) ** 2 + (o.z - cam.z) ** 2 < R2;
        for (let j = 0; j < PER; j++) {
          const i = s * PER + j;
          if (!near) { pos[i * 3 + 1] = -50; continue; }
          const u = ((t * (o.k ? 0.45 : 0.3)) + seed[i]) % 1; // 0..1 life
          pos[i * 3] = o.x + Math.sin(seed[i] * 40 + u * 4) * (0.25 + u * 0.7) + u * 0.6;
          pos[i * 3 + 1] = 1.7 + u * (o.k ? 3.2 : 2.4);
          pos[i * 3 + 2] = o.z + Math.cos(seed[i] * 31 + u * 3) * (0.25 + u * 0.6);
        }
      }
      geo.attributes.position.needsUpdate = true;
      // bulb flicker, visible when the lights are on
      const on = Math.min(1, emit * 1.3);
      for (let i = 0; i < bulbs.length; i++) {
        const f = on * (0.72 + 0.28 * Math.sin(t * (6 + (i % 5)) + i * 1.7) * Math.sin(t * 2.3 + i)) * (i % 23 === 7 ? 0.6 + 0.4 * Math.sin(t * 17 + i) : 1);
        bcol[i * 3] = 1.0 * f; bcol[i * 3 + 1] = 0.78 * f; bcol[i * 3 + 2] = 0.38 * f;
      }
      bgeo.attributes.color.needsUpdate = true;
    },
  };
}

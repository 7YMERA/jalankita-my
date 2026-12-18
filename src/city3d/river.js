import * as THREE from 'three';

// A river along the north edge with moored banks and boats that cruise up and down it.
const RZ = -410, RW = 38;
export function buildRiver(scene, reduced) {
  const g = new THREE.Group(); g.name = 'river';
  const water = new THREE.Mesh(new THREE.PlaneGeometry(1600, RW), new THREE.MeshPhongMaterial({ color: 0x1B64A8, specular: 0x6688aa, shininess: 60, transparent: true, opacity: 0.96 }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, 0.22, RZ); water.receiveShadow = true; g.add(water);
  const bankMat = new THREE.MeshLambertMaterial({ color: 0xD6CBB8 });
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(1600, 0.9, 3), bankMat); b.position.set(0, 0.35, RZ + s * (RW / 2 + 1.5)); b.receiveShadow = true; g.add(b); }
  const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
  const boat = (hull, roof, len = 9) => {
    const b = new THREE.Group();
    const h = new THREE.Mesh(new THREE.BoxGeometry(len, 1.3, 3), mat(hull)); h.position.y = 0.9; b.add(h);
    const bow = new THREE.Mesh(new THREE.ConeGeometry(1.7, 3, 4), mat(hull)); bow.rotation.z = -Math.PI / 2; bow.rotation.y = Math.PI / 4; bow.position.set(len / 2 + 1.2, 0.9, 0); b.add(bow);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(len * 0.45, 1.6, 2.4), mat('#F4F1E8')); cab.position.set(-0.5, 2.3, 0); b.add(cab);
    const rf = new THREE.Mesh(new THREE.BoxGeometry(len * 0.52, 0.3, 2.9), mat(roof)); rf.position.set(-0.5, 3.25, 0); b.add(rf);
    b.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return b;
  };
  const boats = [];
  [['#D92332', '#0047AB'], ['#0E7C59', '#FFB259'], ['#0047AB', '#D92332'], ['#FFB259', '#0E7C59'], ['#D92332', '#F4F1E8']].forEach(([h, r], i) => {
    const b = boat(h, r, 8 + (i % 3) * 2); const dir = i % 2 ? -1 : 1; const lane = (i % 2 ? 1 : -1) * 7;
    b.userData = { dir, speed: 5 + i * 1.3, lane, x: -600 + i * 250 }; b.rotation.y = dir > 0 ? 0 : Math.PI; g.add(b); boats.push(b);
  });
  scene.add(g);
  return { update(dt, t) { for (const b of boats) { const u = b.userData; if (!reduced) { u.x += u.dir * u.speed * dt; if (u.x > 640) u.x = -640; if (u.x < -640) u.x = 640; } b.position.set(u.x, 0.18 + Math.sin(t * 1.3 + u.speed) * 0.06, RZ + u.lane); } } };
}

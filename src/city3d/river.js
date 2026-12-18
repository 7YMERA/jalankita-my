import * as THREE from 'three';

// A river along the north edge with moored banks and boats that cruise up and down it.
const RZ = -410, RW = 38;
export function buildRiver(scene, reduced) {
  const g = new THREE.Group(); g.name = 'river';
  const water = new THREE.Mesh(new THREE.PlaneGeometry(1600, RW), new THREE.MeshPhongMaterial({ color: 0x1B64A8, specular: 0x6688aa, shininess: 60, transparent: true, opacity: 0.96 }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, 0.22, RZ); water.receiveShadow = true; g.add(water);
  const bankMat = new THREE.MeshLambertMaterial({ color: 0xD6CBB8 });
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(1600, 0.9, 3), bankMat); b.position.set(0, 0.35, RZ + s * (RW / 2 + 1.5)); b.receiveShadow = true; g.add(b); }
  // riverside promenade on the city bank, with lamps, benches and trees
  for (const sx of [-1, 1]) { const prom = new THREE.Mesh(new THREE.BoxGeometry(662, 0.3, 14), new THREE.MeshLambertMaterial({ color: 0xD6CBB8 })); prom.position.set(sx * 369, 0.2, RZ + RW / 2 + 12); prom.receiveShadow = true; g.add(prom); }
  const appr = new THREE.Mesh(new THREE.BoxGeometry(76, 0.3, 30), new THREE.MeshLambertMaterial({ color: 0x4B5563 })); appr.position.set(0, 0.17, -370.5); appr.receiveShadow = true; g.add(appr);
  const N = 56, pz = RZ + RW / 2 + 6.5;
  const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.16, 5, 6), new THREE.MeshLambertMaterial({ color: 0x4B5563 }), N);
  const heads = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.35, 0.9), new THREE.MeshBasicMaterial({ color: 0xFFE29A }), N);
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 0.4, 4, 6), new THREE.MeshLambertMaterial({ color: 0x8A5A33 }), N);
  const crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.6, 0), new THREE.MeshLambertMaterial({ color: 0x3FA34D }), N);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < N; i++) { const x = -660 + i * 24; m4.makeTranslation(x, 2.7, pz); poles.setMatrixAt(i, m4); m4.makeTranslation(x, 5.3, pz); heads.setMatrixAt(i, m4); m4.makeTranslation(x + 12, 2.2, pz + 3.5); trunks.setMatrixAt(i, m4); m4.makeTranslation(x + 12, 5.6, pz + 3.5); crowns.setMatrixAt(i, m4); }
  for (const m of [poles, heads, trunks, crowns]) { m.castShadow = m === crowns || m === trunks; g.add(m); }
  // bridges: the great boulevard continues over the river, and two narrow city bridges
  const deckMat = new THREE.MeshLambertMaterial({ color: 0x4B5563 }), pave = new THREE.MeshLambertMaterial({ color: 0xD6CBB8 }), rail = new THREE.MeshLambertMaterial({ color: 0x0047AB }), pier = new THREE.MeshLambertMaterial({ color: 0xE8E2D2 });
  const bridge = (x, w) => {
    const L = RW + 12, b = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.BoxGeometry(w, 1.1, L), deckMat); deck.position.set(0, -0.2, 0); deck.receiveShadow = true; b.add(deck);
    for (const s of [-1, 1]) {
      const walk = new THREE.Mesh(new THREE.BoxGeometry(3, 0.4, L), pave); walk.position.set(s * (w / 2 - 1.5), 0.5, 0); b.add(walk);
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.1, L), rail); r.position.set(s * (w / 2 - 0.2), 1.1, 0); r.castShadow = true; b.add(r);
    }
    for (const dz of [-RW / 4, RW / 4]) { const p = new THREE.Mesh(new THREE.BoxGeometry(w - 2, 2.2, 2.4), pier); p.position.set(0, -1.5, dz); b.add(p); }
    b.position.set(x, 0.55, RZ); g.add(b);
  };
  bridge(0, 76); bridge(-190, 18); bridge(190, 18);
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

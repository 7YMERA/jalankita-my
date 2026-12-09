import * as THREE from 'three';
import { X, CORRIDOR } from './layout.js';

/**
 * Malaysian street-life & atmospheric micro-details (lean instanced budget: <= 6 draws).
 *
 * - 2026 hostile cues:
 *   1) Sheltering motorbike riders huddled under elevated concrete viaduct piers during
 *      the 4:30 p.m. downpour (a signature Malaysian visual!).
 *   2) Subtle sunlit midday heat-shimmer sheet over hot 2026 asphalt (vanishes in rain,
 *      night, or 2036 tree shade).
 * - 2036 lived-in dusk/night warmth:
 *   3) Tapered Malaysian promenade & park streetlamps with warm tungsten (#FFB259) globes
 *      and soft warm ground pools that illuminate at Maghrib/night (strictly zero purple/pink).
 * - Klang River monsoon drain apron (natural perch for the Monitor Lizard Easter egg).
 */
export function createStreetLife() {
  const group = new THREE.Group();
  group.name = 'malaysianStreetLife';

  const g26 = new THREE.Group();
  const g36 = new THREE.Group();
  const gShelter = new THREE.Group();
  group.add(g26, g36, gShelter);

  const dummy = new THREE.Object3D();

  /* ── 1. 2036 Streetlamps: poles + warm #FFB259 globes + soft warm light pools ── */
  const lampSpots = [];
  // Main corridor promenade (east kaki lima + west edge)
  for (let z = CORRIDOR.zMin + 14; z <= CORRIDOR.zMax - 14; z += 22) {
    if (Math.abs(z - 12) < 9 || Math.abs(z + 65) < 9) continue; // skip crossings
    lampSpots.push([X.walkC - 1.5, 0.16, z, 0]);
    lampSpots.push([-(X.busC + 3.2), 0.16, z + 11, Math.PI]);
  }
  // Shared park & river promenade warm lanterns
  for (let z = -110; z <= 60; z += 28) {
    lampSpots.push([-58, 0.14, z, 0]);
  }
  [
    [-34, 0.14, 18], [-18, 0.14, 24], [24, 0.14, 22], [38, 0.14, -12],
    [-26, 0.14, -42], [28, 0.14, -56], [42, 0.14, 42]
  ].forEach(([x, y, z]) => lampSpots.push([x, y, z, 0]));

  const lampCount = lampSpots.length;
  const poleGeo = new THREE.CylinderGeometry(0.08, 0.13, 5.2, 6);
  poleGeo.translate(0, 2.6, 0);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x2d353b, roughness: 0.65, metalness: 0.35 });
  const poleInst = new THREE.InstancedMesh(poleGeo, poleMat, lampCount);
  poleInst.castShadow = false;
  poleInst.receiveShadow = false;

  const globeGeo = new THREE.SphereGeometry(0.32, 8, 6);
  const globeMat = new THREE.MeshBasicMaterial({
    color: 0xffc67a,
    transparent: true,
    opacity: 0.35,
    toneMapped: false
  });
  const globeInst = new THREE.InstancedMesh(globeGeo, globeMat, lampCount);

  const poolGeo = new THREE.CircleGeometry(3.6, 12);
  poolGeo.rotateX(-Math.PI / 2);
  const poolMat = new THREE.MeshBasicMaterial({
    color: 0xffb259,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false
  });
  const poolInst = new THREE.InstancedMesh(poolGeo, poolMat, lampCount);

  lampSpots.forEach(([x, y, z, ry], i) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    poleInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, y + 5.25, z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    globeInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, y + 0.05, z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    poolInst.setMatrixAt(i, dummy.matrix);
  });
  poleInst.instanceMatrix.needsUpdate = true;
  globeInst.instanceMatrix.needsUpdate = true;
  poolInst.instanceMatrix.needsUpdate = true;
  g36.add(poleInst, globeInst, poolInst);

  /* ── 2. 2026 Sheltering Motorbike Riders under viaduct piers during downpour ── */
  // Malaysian everyday scene: riders pull under elevated concrete flyover piers when 4:30 p.m. rain hits.
  const shelterSpots = [];
  const pierZs = [-48, -18, 22, 54];
  pierZs.forEach((pz, pi) => {
    const px = pi % 2 === 0 ? -9.5 : 13.6;
    for (let k = 0; k < 4; k++) {
      const ox = (k - 1.5) * 0.95;
      const oz = ((k % 2) - 0.5) * 1.3;
      shelterSpots.push([px + ox, 0.16, pz + oz, (k * 0.45 - 0.6)]);
    }
  });
  const sCount = shelterSpots.length;
  // Compact parked kapchai silhouette + rain-poncho rider figure (2 instanced draws total)
  const bikeGeo = new THREE.BoxGeometry(0.55, 0.72, 1.75);
  bikeGeo.translate(0, 0.36, 0);
  const bikeMat = new THREE.MeshStandardMaterial({ color: 0x262c34, roughness: 0.72, metalness: 0.25 });
  const bikeInst = new THREE.InstancedMesh(bikeGeo, bikeMat, sCount);

  const ponchoGeo = new THREE.ConeGeometry(0.36, 1.25, 6);
  ponchoGeo.translate(0, 0.88, -0.1);
  const ponchoMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 });
  const ponchoInst = new THREE.InstancedMesh(ponchoGeo, ponchoMat, sCount);
  const PONCHO_COLORS = [0x0047ab, 0xd92332, 0x0e7c59, 0xd4a438, 0x1c6b68];
  const col = new THREE.Color();

  shelterSpots.forEach(([x, y, z, ry], i) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    bikeInst.setMatrixAt(i, dummy.matrix);
    ponchoInst.setMatrixAt(i, dummy.matrix);
    col.setHex(PONCHO_COLORS[i % PONCHO_COLORS.length]);
    ponchoInst.setColorAt(i, col);
  });
  bikeInst.instanceMatrix.needsUpdate = true;
  ponchoInst.instanceMatrix.needsUpdate = true;
  if (ponchoInst.instanceColor) ponchoInst.instanceColor.needsUpdate = true;
  gShelter.add(bikeInst, ponchoInst);
  gShelter.visible = false;

  /* ── 3. 2026 Midday Asphalt Heat Shimmer (1 draw, fades in rain/night/2036 shade) ── */
  const heatMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        float w1 = sin(vUv.y * 42.0 - uTime * 3.4 + sin(vUv.x * 16.0) * 1.4);
        float w2 = sin(vUv.y * 23.0 - uTime * 2.1 - vUv.x * 9.0);
        float band = smoothstep(0.25, 0.95, 0.5 + 0.3 * w1 + 0.2 * w2);
        float edgeX = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
        float edgeY = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
        float a = band * edgeX * edgeY * uOpacity;
        if (a < 0.004) discard;
        // Warm sunlit tropical asphalt haze (strictly zero purple/pink)
        gl_FragColor = vec4(1.0, 0.89, 0.72, a);
      }
    `
  });
  const heatGeo = new THREE.PlaneGeometry(24, 180);
  heatGeo.rotateX(-Math.PI / 2);
  const heatMesh = new THREE.Mesh(heatGeo, heatMat);
  heatMesh.position.set(0, 0.32, 0);
  heatMesh.renderOrder = 2;
  g26.add(heatMesh);

  /* ── 4. Klang River Monsoon Drain Apron (perch for Monitor Lizard Easter egg) ── */
  const drainApron = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.45, 11.0),
    new THREE.MeshStandardMaterial({ color: 0x8f8a7d, roughness: 0.92 })
  );
  drainApron.position.set(-83.5, -2.52, -68);
  drainApron.receiveShadow = true;
  group.add(drainApron);

  let phoneLight = false;
  function setPhoneLight(on) {
    phoneLight = !!on;
    if (phoneLight) {
      poolInst.visible = false;
      heatMesh.visible = false;
    }
  }

  function update(dt, { yearT = 0, rainFactor = 0, nightK = 0, reducedMotion = false } = {}) {
    // 2036 streetlamps grow in smoothly with 2036 corridor transformation
    const k36 = Math.max(0, Math.min(1, (yearT - 0.15) / 0.55));
    g36.visible = k36 > 0.02;
    if (g36.visible) {
      g36.scale.set(1, 0.05 + 0.95 * k36, 1);
      const glow = Math.max(0, Math.min(1, nightK));
      globeMat.opacity = 0.28 + glow * 0.72;
      globeMat.color.setHex(glow > 0.35 ? 0xffb259 : 0xffe4b8);
      poolInst.visible = !phoneLight && glow > 0.14;
      poolMat.opacity = glow * 0.24 * k36;
    }

    // 2026 sheltering riders appear when rain is falling & 2026 jam is active
    const showShelter = rainFactor > 0.24 && yearT < 0.72;
    gShelter.visible = showShelter;
    if (showShelter) {
      const s = Math.min(1, (rainFactor - 0.24) / 0.35) * Math.min(1, (0.72 - yearT) / 0.25);
      gShelter.scale.setScalar(0.35 + 0.65 * s);
    }

    // 2026 midday asphalt heat shimmer (only hot dry 2026 day)
    const heatK = !phoneLight ? Math.max(0, (1 - yearT * 1.45) * (1 - rainFactor * 2.0) * (1 - nightK * 1.8)) : 0;
    heatMesh.visible = heatK > 0.02;
    if (heatMesh.visible) {
      if (!reducedMotion) heatMat.uniforms.uTime.value += dt;
      heatMat.uniforms.uOpacity.value = heatK * 0.12;
    }
  }

  return { group, g26, g36, gShelter, setPhoneLight, update };
}

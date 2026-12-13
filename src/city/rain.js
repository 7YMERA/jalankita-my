import * as THREE from 'three';

/**
 * Klang Valley 4:30 p.m. tropical downpour ("Hujan"):
 * ONE single InstancedMesh (400 angled streaks desktop, 160 phone), fully GPU-animated
 * in a camera-relative wrapping volume with zero per-frame JS allocations.
 * Under prefers-reduced-motion, streaks hide cleanly (static overcast + wet sheen remain).
 * Palette strictly silver-slate blue (#d6e5f5) — zero purple/magenta/pink.
 */
export function createRain({ phone = false } = {}) {
  const count = phone ? 160 : 400;
  const baseGeo = new THREE.PlaneGeometry(0.038, 1.0);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = baseGeo.index;
  geo.attributes.position = baseGeo.attributes.position;
  geo.attributes.uv = baseGeo.attributes.uv;
  geo.instanceCount = count;

  const offsets = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 3);
  // Deterministic PRNG so rain distribution is even and reproducible
  let s = 1337;
  const rand = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

  const BOX_XZ = 52.0;
  const BOX_Y = 28.0;
  for (let i = 0; i < count; i++) {
    offsets[i * 3] = (rand() - 0.5) * BOX_XZ;
    offsets[i * 3 + 1] = rand() * BOX_Y;
    offsets[i * 3 + 2] = (rand() - 0.5) * BOX_XZ;
    seeds[i * 3] = 24.0 + rand() * 11.0;        // downward fall speed (m/s)
    seeds[i * 3 + 1] = rand();                  // horizontal phase
    seeds[i * 3 + 2] = 1.15 + rand() * 0.75;    // streak length (m)
  }
  geo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3));
  geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 3));

  const uniforms = {
    uTime: { value: 0 },
    uCamPos: { value: new THREE.Vector3() },
    uIntensity: { value: 0 },
    uBox: { value: new THREE.Vector3(BOX_XZ, BOX_Y, BOX_XZ) },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false,
    vertexShader: `
      attribute vec3 aOffset;
      attribute vec3 aSeed;
      uniform float uTime;
      uniform vec3 uCamPos;
      uniform vec3 uBox;
      varying vec2 vUv;
      varying float vFade;
      void main() {
        vUv = uv;
        vec3 rel;
        rel.x = mod(aOffset.x - uCamPos.x + uBox.x * 0.5, uBox.x) - uBox.x * 0.5;
        rel.z = mod(aOffset.z - uCamPos.z + uBox.z * 0.5, uBox.z) - uBox.z * 0.5;
        float fallY = mod(aOffset.y - uTime * aSeed.x, uBox.y);
        rel.y = fallY - 4.0;
        // Klang Valley tropical squall slant (~8 deg)
        vec3 slant = normalize(vec3(-0.14, 1.0, 0.05));
        vec3 worldCenter = vec3(uCamPos.x + rel.x + (fallY - 12.0) * -0.14, max(0.2, uCamPos.y - 10.0 + fallY), uCamPos.z + rel.z);
        vec3 toCam = normalize(uCamPos - worldCenter);
        vec3 right = normalize(cross(toCam, slant));
        vec3 worldPos = worldCenter + right * position.x + slant * (position.y * aSeed.z);
        float dist = length(worldCenter - uCamPos);
        vFade = smoothstep(2.0, 5.5, dist) * (1.0 - smoothstep(19.0, 26.5, dist)) * smoothstep(0.1, 1.8, worldCenter.y);
        gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uIntensity;
      varying vec2 vUv;
      varying float vFade;
      void main() {
        float core = 1.0 - abs(vUv.x - 0.5) * 2.0;
        float tip = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
        float alpha = core * tip * vFade * uIntensity * 0.44;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(0.84, 0.90, 0.96, alpha);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  mesh.visible = false;

  let t = 0;
  function update(camPos, dt, intensity, reducedMotion) {
    const k = Math.max(0, Math.min(1, intensity));
    if (reducedMotion || k <= 0.015) {
      mesh.visible = false;
      uniforms.uIntensity.value = 0;
      return;
    }
    mesh.visible = true;
    t = (t + dt) % 1000;
    uniforms.uTime.value = t;
    uniforms.uCamPos.value.copy(camPos);
    uniforms.uIntensity.value = k;
  }

  return { mesh, update };
}

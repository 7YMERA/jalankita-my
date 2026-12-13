import * as THREE from 'three';
import { highwayZ } from './klangValley.js';

/**
 * Jalan Kita v2 — Bright Toy-Diorama Lighting, Time-of-Day & 4:30 p.m. Hujan Weather
 *
 * Visual DNA matching src/play3d.js:
 *   - Airy, sunlit warm daylight sky & horizon mist (Morning / Midday / Golden / Night)
 *   - STRICTLY ZERO purple, magenta, or pink anywhere!
 *   - ZERO tacky end-to-end neon strips — only subtle cozy local warm streetlamp globes (#FFB259) at Golden/Night!
 *   - 1-draw 4:30 p.m. Hujan rain streaks + 1-draw reflective rain puddles + sheltering 2026 riders under highway piers!
 */

const TOD_PALETTES = {
  morning: {
    bg: 0xbfdcf2,         // v3: the street studio's clear blue sky
    fog: 0xc8e0f2,
    sunCol: 0xffe4bc,
    sunInt: 1.3,
    sunPos: [-85, 86, 68],
    hemiSky: 0xd9ebff,
    hemiGnd: 0x8f7556,
    hemiInt: 0.62,
    nightK: 0.0,
  },
  midday: {
    bg: 0xb4d6f0,         // v3: bright midday blue
    fog: 0xc2def2,
    sunCol: 0xffecd0,
    sunInt: 1.4,
    sunPos: [76, 118, 66],
    hemiSky: 0xdceeff,
    hemiGnd: 0x9b8262,
    hemiInt: 0.66,
    nightK: 0.0,
  },
  golden: {
    bg: 0xf1d5b0,         // warm Malaysian Maghrib honey-amber (ZERO pink/magenta!)
    fog: 0xf0cfa5,
    sunCol: 0xffb259,
    sunInt: 1.48,
    sunPos: [128, 44, 52],
    hemiSky: 0xffdca8,
    hemiGnd: 0x876440,
    hemiInt: 0.88,
    nightK: 0.42,
  },
  night: {
    bg: 0x0d1b2e,         // crisp deep cobalt-navy storybook night (ZERO purple!)
    fog: 0x102238,
    sunCol: 0xffc67c,
    sunInt: 0.82,
    sunPos: [74, 72, 62],
    hemiSky: 0x3b5f87,
    hemiGnd: 0x5c4324,
    hemiInt: 0.68,
    nightK: 1.0,
  },
};

const RAIN_BG = new THREE.Color(0x9fb2c2);
const RAIN_SUN = new THREE.Color(0xcbd8e3);
const DUST_2026 = new THREE.Color(0xd8cfc0);

export function createWeatherSystem(scene, world, { hemiLight, sunLight, roadMat, isPhone = false }) {
  const group = new THREE.Group();
  group.name = 'klangValleyWeather';
  world.add(group);

  /* ── 1. Cozy Local Warm Streetlamp Globes ONLY at Golden Hour / Night (1 InstancedMesh draw, NO neon strips!) ── */
  const lampSpots = [];
  for (let x = -88; x <= 88; x += 22) {
    lampSpots.push([x, 4.4, highwayZ(x) - 14.8]);
    lampSpots.push([x + 11, 4.4, highwayZ(x + 11) + 14.8]);
  }
  // Section 13 Shared Park & KL Sentral plaza warm lanterns
  [[-78, 3.8, 42], [-66, 3.8, 42], [-72, 3.8, 50], [56, 4.2, 22], [72, 4.2, 22], [64, 4.2, 30]].forEach((p) => lampSpots.push(p));

  const lampGeo = new THREE.SphereGeometry(0.45, 7, 5);
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xffc778, transparent: true, opacity: 0, toneMapped: false });
  const lampInst = new THREE.InstancedMesh(lampGeo, lampMat, lampSpots.length);
  const dummy = new THREE.Object3D();
  lampSpots.forEach(([x, y, z], i) => {
    dummy.position.set(x, y, z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    lampInst.setMatrixAt(i, dummy.matrix);
  });
  lampInst.instanceMatrix.needsUpdate = true;
  lampInst.visible = false;
  group.add(lampInst);

  /* ── 2. 1-Draw 4:30 p.m. Hujan Rain Streaks (matching src/play3d.js!) ── */
  const count = isPhone ? 180 : 380;
  const baseGeo = new THREE.PlaneGeometry(0.11, 4.4);
  const rainGeo = new THREE.InstancedBufferGeometry();
  rainGeo.index = baseGeo.index;
  rainGeo.attributes.position = baseGeo.attributes.position;
  const offsets = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    offsets[i * 3 + 0] = (Math.random() - 0.5) * 230;
    offsets[i * 3 + 1] = Math.random() * 58;
    offsets[i * 3 + 2] = (Math.random() - 0.5) * 230;
    phases[i] = Math.random();
  }
  rainGeo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3));
  rainGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
  baseGeo.dispose();

  const rainUniforms = { uTime: { value: 0 }, uOpacity: { value: 0 } };
  const rainMat = new THREE.ShaderMaterial({
    uniforms: rainUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
      attribute vec3 aOffset;
      attribute float aPhase;
      uniform float uTime;
      varying float vAlpha;
      void main() {
        float fall = mod(aOffset.y - uTime * (34.0 + aPhase * 12.0), 58.0);
        vec3 p = position;
        p.x += position.y * 0.14;
        vec3 wp = vec3(aOffset.x, fall + 1.0, aOffset.z) + p;
        vAlpha = smoothstep(0.0, 5.0, fall) * smoothstep(58.0, 46.0, fall);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(wp, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      varying float vAlpha;
      void main() {
        gl_FragColor = vec4(0.84, 0.90, 0.96, vAlpha * uOpacity * 0.52);
      }
    `,
  });
  const rainMesh = new THREE.Mesh(rainGeo, rainMat);
  rainMesh.frustumCulled = false;
  rainMesh.visible = false;
  group.add(rainMesh);

  /* ── 3. Reflective Rain Puddles (1 InstancedMesh draw, hidden when dry!) ── */
  const puddleSpots = [];
  for (let x = -80; x <= 80; x += 24) {
    puddleSpots.push([x, 0.29, highwayZ(x) + 8.4, 3.6, 2.2]);
    puddleSpots.push([x + 10, 0.29, highwayZ(x + 10) - 8.4, 3.2, 2.0]);
  }
  const puddleGeo = new THREE.CircleGeometry(1, 10);
  puddleGeo.rotateX(-Math.PI / 2);
  const puddleMat = new THREE.MeshStandardMaterial({
    color: 0x628096,
    roughness: 0.08,
    metalness: 0.52,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const puddleInst = new THREE.InstancedMesh(puddleGeo, puddleMat, puddleSpots.length);
  puddleSpots.forEach(([x, y, z, sx, sz], i) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, i * 0.5, 0);
    dummy.scale.set(sx, 1, sz);
    dummy.updateMatrix();
    puddleInst.setMatrixAt(i, dummy.matrix);
  });
  puddleInst.instanceMatrix.needsUpdate = true;
  puddleInst.visible = false;
  group.add(puddleInst);

  let todKey = 'midday';
  let rainTarget = 0;
  let rainNow = 0;
  let nightNow = 0;

  const targetBg = new THREE.Color(TOD_PALETTES.midday.bg);
  const targetSun = new THREE.Color(TOD_PALETTES.midday.sunCol);
  const targetHemiSky = new THREE.Color(TOD_PALETTES.midday.hemiSky);
  const targetHemiGnd = new THREE.Color(TOD_PALETTES.midday.hemiGnd);
  const targetSunPos = new THREE.Vector3(...TOD_PALETTES.midday.sunPos);
  const baseRoadCol = roadMat.color.clone();

  function setTimeOfDay(key) {
    if (TOD_PALETTES[key]) todKey = key;
  }

  function setRain(on) {
    rainTarget = on ? 1 : 0;
  }

  function update(dt, { yearT = 1, reducedMotion = false, instant = false } = {}) {
    const rate = (reducedMotion || instant) ? 1 : Math.min(1, dt * 4.2);
    const pal = TOD_PALETTES[todKey] || TOD_PALETTES.midday;

    rainNow += (rainTarget - rainNow) * rate;
    nightNow += (pal.nightK - nightNow) * rate;

    // 2026 adds only a light warm dusty haze — still crisp and readable, never muddy!
    const dustK = (1 - yearT) * (1 - nightNow) * (1 - rainNow * 0.6) * 0.28;
    targetBg.setHex(pal.bg).lerp(DUST_2026, dustK).lerp(RAIN_BG, rainNow * 0.65);
    scene.background.lerp(targetBg, rate);
    scene.fog.color.copy(scene.background);
    scene.fog.density = 0.0008 + rainNow * 0.0016 + dustK * 0.0010; // v3: less haze, crisper colour

    targetSun.setHex(pal.sunCol).lerp(RAIN_SUN, rainNow * 0.7);
    sunLight.color.lerp(targetSun, rate);
    sunLight.intensity += (pal.sunInt * (1 - rainNow * 0.42) - sunLight.intensity) * rate;

    targetSunPos.set(pal.sunPos[0], pal.sunPos[1], pal.sunPos[2]);
    sunLight.position.lerp(targetSunPos, rate);

    targetHemiSky.setHex(pal.hemiSky).lerp(RAIN_BG, rainNow * 0.5);
    targetHemiGnd.setHex(pal.hemiGnd);
    hemiLight.color.lerp(targetHemiSky, rate);
    hemiLight.groundColor.lerp(targetHemiGnd, rate);
    hemiLight.intensity += (pal.hemiInt - hemiLight.intensity) * rate;

    // Wet asphalt sheen & reflective puddles when Hujan rain falls
    roadMat.roughness = 0.86 - rainNow * 0.64;
    const wetDarken = 1.0 - rainNow * 0.25;
    roadMat.color.setRGB(baseRoadCol.r * wetDarken, baseRoadCol.g * wetDarken, baseRoadCol.b * wetDarken);

    rainMesh.visible = rainNow > 0.02;
    if (rainMesh.visible) {
      if (!reducedMotion) rainUniforms.uTime.value += dt;
      rainUniforms.uOpacity.value = rainNow;
    }

    puddleInst.visible = rainNow > 0.06;
    if (puddleInst.visible) {
      puddleMat.opacity = rainNow * 0.56;
    }

    // Subtle local streetlamps at Golden Hour / Night (brighter in 2036!)
    const lampK = nightNow * (0.28 + 0.72 * yearT);
    lampInst.visible = lampK > 0.06;
    if (lampInst.visible) lampMat.opacity = Math.min(0.95, lampK);

    return { rainNow, nightNow };
  }

  update(0, { yearT: 1, instant: true });

  return {
    setTimeOfDay,
    setRain,
    update,
    getState: () => ({ tod: todKey, rain: rainTarget > 0.5, rainNow, nightNow }),
  };
}

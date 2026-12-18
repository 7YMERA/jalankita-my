import * as THREE from 'three';
import { loadTex } from './ground.js';

// Shared uniforms the time-of-day system drives
export const U = { emit: { value: 0.0 }, wet: { value: 0 } };

function withEmit(mat) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uEmit = U.emit;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float emit;\nattribute vec2 pbr;\nvarying float vEmit;\nvarying vec2 vPbr;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvEmit = emit; vPbr = pbr;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vEmit;\nvarying vec2 vPbr;\nuniform float uEmit;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor * vEmit * (0.25 + uEmit * 2.2);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nroughnessFactor = vPbr.x; metalnessFactor = vPbr.y;');
  };
  return mat;
}
/** one shared material for every baked asset: colour, emission, roughness and metalness live in vertex attributes */
export const bakedMaterial = withEmit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 }));
export const bakedGlass = withEmit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.86, depthWrite: false }));

export function makeMaterials() {
  const asphaltC = loadTex('asphalt/color.webp', 1), asphaltN = loadTex('asphalt/normal.webp', 1, false);
  const pavingC = loadTex('paving/color.webp', 1), pavingN = loadTex('paving/normal.webp', 1, false);
  const grassC = loadTex('grass/color.webp', 1), grassN = loadTex('grass/normal.webp', 1, false);
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const asphalt = std({ map: asphaltC, normalMap: asphaltN, normalScale: new THREE.Vector2(0.35, 0.35), color: 0xc4c4cc, roughness: 0.92, metalness: 0 });
  const paving = std({ map: pavingC, vertexColors: true, roughness: 0.9 });
  const grass = std({ map: grassC, vertexColors: true, roughness: 1 });
  const grassFar = std({ map: grassC.clone(), color: 0x8aa070, roughness: 1 });
  grassFar.map.repeat.set(900, 900); grassFar.map.needsUpdate = true;
  const solid = bakedMaterial;
  const paint = std({ vertexColors: true, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const lampGlow = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  return { asphalt, paving, grass, grassFar, solid, paint, lampGlow };
}

import * as THREE from 'three';

/**
 * Real surface textures (ambientCG, CC0; see assets/textures/CREDITS.md). Loaded lazily: until a set arrives
 * every material keeps today's flat colour. Maps are placed in WORLD space (planar on top faces, a side
 * projection on walls) so flat boxes, stretched road slabs and instanced piers all get the same tile size.
 * On phones only the colour map is used.
 */
/** Which maps each set ships (ambientCG, CC0). Sets not listed have all three. */
const MAPS = { grass: ['color', 'normal'], plaster: ['color', 'normal'], roof: ['color', 'normal'], wood: ['color'], stone: ['color'] };

export function createSurfaces({ phone, maxAnisotropy = 4 }) {
  const loader = new THREE.TextureLoader();
  const sets = {};          // name -> { map, normalMap, roughnessMap } once loaded
  const pending = {};       // name -> [{ mat, done }]
  const started = {};

  function tex(base, kind) {
    let triedFallback = false;
    const t = loader.load(
      base + kind + '.webp',
      () => flush(),
      undefined,
      () => {
        if (triedFallback) return;
        triedFallback = true;
        loader.load(base + kind + '.jpg', (fb) => {
          t.image = fb.image;
          t.needsUpdate = true;
          flush();
        }, undefined, () => {});
      }
    );
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = phone ? 2 : Math.min(8, maxAnisotropy);
    return t;
  }
  const state = {};
  const wetList = [];       // tracked road/paving materials whose roughness & sheen respond to rain wetness
  let wetApplied = -1;
  function start(name) {
    if (started[name]) return;
    started[name] = true;
    const base = `./assets/textures/${name}/`;
    const has = MAPS[name] || ['color', 'normal', 'rough'];
    state[name] = {
      map: tex(base, 'color'),
      normalMap: phone || !has.includes('normal') ? null : tex(base, 'normal'),
      roughnessMap: phone || !has.includes('rough') ? null : tex(base, 'rough')
    };
  }
  const ready = (t) => !t || (t.image && t.image.width > 0);
  function flush() {
    Object.keys(state).forEach((name) => {
      const s = state[name];
      if (sets[name] || !ready(s.map) || !ready(s.normalMap) || !ready(s.roughnessMap)) return;
      sets[name] = s;
      (pending[name] || []).forEach(({ mat, done }) => apply(mat, s, done));
      pending[name] = [];
    });
  }
  function apply(mat, s, done) {
    mat.map = s.map;
    if (s.normalMap) mat.normalMap = s.normalMap;
    if (s.roughnessMap) mat.roughnessMap = s.roughnessMap;
    mat.needsUpdate = true;
    if (done) done(mat);
  }

  /** Chains onto any existing onBeforeCompile: maps use world-space UVs, one tile per `metres`. */
  function bindWorldUV(mat, metres) {
    const prev = mat.onBeforeCompile;
    const prevKey = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
    mat.onBeforeCompile = (shader, r) => {
      if (prev) prev(shader, r);
      shader.vertexShader = shader.vertexShader.replace(
        '#include <uv_vertex>',
        `#ifdef USE_UV
          vec4 wuvP = modelMatrix * vec4( position, 1.0 );
          vec3 wuvN = normalize( mat3( modelMatrix ) * normal );
          vec2 wuv = abs( wuvN.y ) > 0.6 ? wuvP.xz : ( abs( wuvN.x ) > abs( wuvN.z ) ? wuvP.zy : wuvP.xy );
          vUv = wuv / ${metres.toFixed(2)};
        #endif`
      );
    };
    mat.customProgramCacheKey = () => `${prevKey}|wuv${metres}`;
  }

  return {
    /** Use a texture set on a material (flat colour until it loads). */
    use(name, mat, metres, done) {
      bindWorldUV(mat, metres);
      start(name);
      if (sets[name]) apply(mat, sets[name], done);
      else (pending[name] = pending[name] || []).push({ mat, done });
    },
    /** Track a road/paving material so rain lowers its roughness and deepens its wet sheen (zero shader recompile). */
    trackWet(mat, { dryRough = mat.roughness, wetRough = 0.26, darken = 0.26 } = {}) {
      if (!mat) return mat;
      wetList.push({ mat, dryRough, wetRough, darken, baseCol: mat.color ? mat.color.clone() : null });
      return mat;
    },
    /** Smoothly update wet sheen across all tracked road surfaces (`w` in 0..1). */
    setWetness(w) {
      const k = Math.max(0, Math.min(1, w));
      if (Math.abs(k - wetApplied) < 0.005) return;
      wetApplied = k;
      for (let i = 0; i < wetList.length; i++) {
        const e = wetList[i];
        e.mat.roughness = e.dryRough + (e.wetRough - e.dryRough) * k;
        if (e.mat.envMapIntensity !== undefined) e.mat.envMapIntensity = 1.0 + k * 0.75;
        if (e.baseCol && e.mat.color) {
          const mul = 1.0 - e.darken * k;
          e.mat.color.setRGB(e.baseCol.r * mul, e.baseCol.g * mul, e.baseCol.b * mul);
        }
      }
    }
  };
}

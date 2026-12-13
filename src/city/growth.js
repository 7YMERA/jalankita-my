/**
 * Shared 4-beat architectural growth & stage-envelope choreography for Jalan Kita.
 * Pure math, zero per-frame allocations: makes 2036 grow in one calm authored sequence
 * (ground markings -> vertical structures -> shade/trees wave -> people/traffic)
 * rather than swapping with hard boolean pops.
 */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

export function smooth(a, b, x) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

export function easeOutCubic(t) {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

export function easeOutQuint(t) {
  const u = 1 - clamp01(t);
  return 1 - u * u * u * u * u;
}

const _beats = { mark: 0, build: 0, shade: 0, life: 0, old: 1 };

/**
 * Computes the 4 architectural growth beats for factor `f` in [0..1].
 * Returns a reused object (read immediately, do not store the reference).
 * Under `instant` (prefers-reduced-motion), snaps cleanly to 0 or 1.
 */
export function beats(f, instant = false) {
  const k = instant ? (f >= 0.5 ? 1 : 0) : clamp01(f);
  _beats.mark = smooth(0.0, 0.28, k);
  _beats.build = easeOutCubic(clamp01((k - 0.16) / 0.42));
  _beats.shade = smooth(0.42, 0.80, k);
  _beats.life = smooth(0.66, 0.96, k);
  _beats.old = 1 - smooth(0.05, 0.42, k);
  return _beats;
}

/**
 * Directional z-wave growth for repeated roadside elements (trees, planters, canopies).
 * `zNorm` is 0..1 along the corridor; elements unfurl sequentially instead of popping together.
 */
export function wave(f, zNorm, start = 0.24, end = 0.78, spread = 0.18) {
  const s0 = start + clamp01(zNorm) * spread;
  const s1 = Math.min(1, end + clamp01(zNorm) * spread * 0.5);
  return easeOutCubic(clamp01((f - s0) / Math.max(0.05, s1 - s0)));
}

/**
 * Smooth trapezoid camera envelope for goal stages (0 at stage edges, 1 across the middle).
 * Replaces binary `t > 0.04 && t < 0.96 ? 1 : 0` camera switches so entry/exit never snaps.
 */
export function stageEnvelope(t, edge = 0.12) {
  if (t <= 0 || t >= 1) return 0;
  return smooth(0, edge, t) * (1 - smooth(1 - edge, 1, t));
}

/**
 * Smooth vertical settle crossfade between a 2026 group and a 2036 group.
 * Keeps the double-draw overlap narrow (`overlap` default 0.14) to stay under the draw-call budget.
 */
export function crossFadeY(obj26, obj36, f, { mid = 0.46, overlap = 0.14, dip = 0.45, instant = false, baseY26 = 0, baseY36 = 0 } = {}) {
  const half = overlap * 0.5;
  if (instant) {
    const is36 = f >= mid;
    if (obj26) { obj26.visible = !is36; obj26.position.y = baseY26; obj26.scale.y = 1; }
    if (obj36) { obj36.visible = is36; obj36.position.y = baseY36; obj36.scale.y = 1; }
    return is36;
  }
  const k26 = 1 - smooth(mid - half * 1.4, mid + half, f);
  const k36 = easeOutCubic(clamp01((f - (mid - half)) / (half * 2.4)));
  if (obj26) {
    obj26.visible = k26 > 0.02;
    if (obj26.visible) {
      obj26.scale.y = Math.max(0.001, k26);
      obj26.position.y = baseY26 - (1 - k26) * dip;
    }
  }
  if (obj36) {
    obj36.visible = k36 > 0.02;
    if (obj36.visible) {
      obj36.scale.y = Math.max(0.001, k36);
      obj36.position.y = baseY36 - (1 - k36) * dip;
    }
  }
  return f >= mid;
}

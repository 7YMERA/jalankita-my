// Landing-page ambience that costs nothing until the first Sound tap.
// Same API as the shared engine; state set before the engine exists is replayed once it loads.
const Ctx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function lazyAmbience() {
  let real = null, loading = null;
  const q = { music: true, prayer: false, volume: 0.8, scene: {}, duck: 1 };
  const listeners = new Set();
  const calm = reducedMotion();
  if (calm) q.music = false;
  const emit = () => listeners.forEach((f) => f(api));

  function load() {
    return loading || (loading = import('./engine.js').then(({ sharedAmbience }) => {
      real = sharedAmbience();
      real.setMusic(q.music); real.setPrayer(q.prayer); real.setVolume(q.volume); real.duck(q.duck); real.setScene(q.scene);
      real.onChange(() => emit());
      return real;
    }));
  }
  // The builder or city may already have created the shared engine on this page: adopt it.
  const api = {
    get supported() { return !!Ctx; },
    get on() { return real ? real.on : false; },
    get music() { return real ? real.music : q.music; },
    get prayer() { return real ? real.prayer : q.prayer; },
    get volume() { return real ? real.volume : q.volume; },
    get calm() { return calm; },
    cue(n) { if (real) real.cue(n); },
    setEnabled(v) { if (real) real.setEnabled(v); else if (v) load().then((r) => r.setEnabled(true)); },
    toggle() { api.setEnabled(!api.on); },
    setMusic(v) { q.music = !!v; if (real) real.setMusic(v); else emit(); },
    setPrayer(v) { q.prayer = !!v; if (real) real.setPrayer(v); else emit(); },
    setVolume(v) { q.volume = v; if (real) real.setVolume(v); else emit(); },
    duck(g) { q.duck = g; if (real) real.duck(g); },
    setScene(s) { q.scene = Object.assign({}, q.scene, s); if (real) real.setScene(s); },
    onChange(f) { listeners.add(f); return () => listeners.delete(f); },
    destroy() { if (real) real.destroy(); },
  };
  return api;
}

// Street Studio ambience: opt-in procedural Web Audio (no files). Rain hiss, traffic hum
// (louder with more car lanes), cicadas by day, crickets at night, a passing LRT rumble.
// Starts only after the visitor taps the Sound button (browser autoplay rules).
import { byId } from './builder/dom.js';

export function createSound() {
  const btn = byId('btn-sound');
  let ctx = null, on = false, nodes = null, lastState = null, lrtTimer = 0;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (btn && !Ctx) btn.hidden = true;

  function noiseBuf(c) {
    const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  function layer(c, buf, type, freq, q) {
    const s = c.createBufferSource(); s.buffer = buf; s.loop = true;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q || 0.7;
    const g = c.createGain(); g.gain.value = 0;
    s.connect(f); f.connect(g); g.connect(c.destination); s.start();
    return { g, f };
  }
  function build() {
    ctx = new Ctx();
    const buf = noiseBuf(ctx);
    nodes = {
      rain: layer(ctx, buf, 'highpass', 2200),
      traffic: layer(ctx, buf, 'lowpass', 380),
      bugs: layer(ctx, buf, 'bandpass', 5200, 9),
    };
  }
  function ramp(param, v) { param.setTargetAtTime(v, ctx.currentTime, 0.6); }
  function apply(s) {
    if (!ctx || !on || !s) return;
    const lanes = Number(s.lanes || 2);
    const night = s.tod === 'night';
    ramp(nodes.rain.g.gain, s.rain ? 0.09 : 0);
    ramp(nodes.traffic.g.gain, Math.min(0.2, 0.03 + lanes * 0.028) * (s.bus ? 0.9 : 1));
    ramp(nodes.bugs.g.gain, s.rain ? 0 : (night ? 0.035 : 0.018));
    nodes.bugs.f.frequency.value = night ? 4200 : 5600;
  }
  function rumble() {
    if (!ctx || !on || !lastState || !lastState.lrt || document.hidden) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(52, t); o.frequency.linearRampToValueAtTime(70, t + 4);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 220;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.07, t + 1.6); g.gain.linearRampToValueAtTime(0, t + 4);
    o.connect(f); f.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 4.2);
  }
  function setOn(v) {
    on = v;
    if (btn) { btn.setAttribute('aria-pressed', String(on)); btn.textContent = on ? 'Sound on' : 'Sound'; }
    if (on) {
      if (!ctx) build();
      ctx.resume();
      apply(lastState);
      clearInterval(lrtTimer); lrtTimer = setInterval(rumble, 14000);
    } else {
      clearInterval(lrtTimer);
      if (ctx) { Object.values(nodes).forEach((n) => ramp(n.g.gain, 0)); setTimeout(() => !on && ctx && ctx.suspend(), 900); }
    }
  }
  if (btn) btn.addEventListener('click', () => setOn(!on));
  return {
    update(ev, state) { lastState = { lanes: state.cars, rain: state.rain, tod: state.tod, lrt: state.lrt, bus: state.bus }; apply(lastState); },
    setActive(a) { if (!a && on) { ctx && ctx.suspend(); } else if (a && on && ctx) ctx.resume(); },
    destroy() { clearInterval(lrtTimer); if (ctx) ctx.close(); ctx = null; on = false; },
  };
}

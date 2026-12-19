// Procedural city soundscape (no audio files): traffic hush, birds by day, crickets at night, rain, trains passing, the odd horn.
export class CityAudio {
  constructor() { this.ctx = null; this.on = false; }
  start() {
    if (this.ctx) { this.ctx.resume(); this.on = true; this.master.gain.setTargetAtTime(0.8, this.ctx.currentTime, 0.3); return; }
    const A = (this.ctx = new (window.AudioContext || window.webkitAudioContext)());
    this.master = A.createGain(); this.master.gain.value = 0; this.master.connect(A.destination);
    const buf = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = buf.getChannelData(0); let b = 0;
    for (let i = 0; i < d.length; i++) { b = b * 0.97 + (Math.random() * 2 - 1) * 0.03; d[i] = b * 6; } // brownish noise
    const noise = (freq, q, type = 'lowpass') => { const s = A.createBufferSource(); s.buffer = buf; s.loop = true; const f = A.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = A.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(this.master); s.start(); return g; };
    this.traffic = noise(420, 0.6); this.rain = noise(5200, 0.4, 'highpass'); this.air = noise(1400, 0.3, 'bandpass'); this.rumble = noise(120, 1);
    this.on = true; this.master.gain.setTargetAtTime(0.8, A.currentTime, 0.3);
    this.chirpT = 0; this.hornT = 8 + Math.random() * 20;
  }
  stop() { if (!this.ctx) return; this.on = false; this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2); }
  tone(f0, f1, dur, vol, type = 'sine') { const A = this.ctx, t = A.currentTime, o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05); }
  /** env: {night 0..1, wet 0..1}; height above ground; trainDist metres to nearest train */
  update(dt, env, height, trainDist) {
    if (!this.on || !this.ctx) return; const t = this.ctx.currentTime, near = 1 / (1 + height / 25);
    const set = (g, v) => g.gain.setTargetAtTime(v, t, 0.4);
    set(this.traffic, 0.22 * near + 0.03); set(this.rain, env.wet * 0.18); set(this.air, 0.03 + 0.03 * Math.min(1, height / 120));
    set(this.rumble, trainDist < 90 ? 0.28 * (1 - trainDist / 90) : 0);
    this.chirpT -= dt;
    if (this.chirpT < 0) {
      this.chirpT = env.dawn ? 0.1 + Math.random() * 0.45 : 0.25 + Math.random() * 1.4; // dawn chorus: birds more often
      if (env.night > 0.5) { for (let k = 0; k < 3; k++) setTimeout(() => this.ctx && this.on && this.tone(4300, 4500, 0.05, 0.015), k * 70); } // crickets
      else if (env.wet < 0.4 && Math.random() < near + 0.15 + env.dawn) { const f = 2400 + Math.random() * 1600; this.tone(f, f * 1.3, 0.12, env.dawn ? 0.04 : 0.03); setTimeout(() => this.ctx && this.on && this.tone(f * 1.2, f * 0.9, 0.1, 0.025), 140); }
    }
    this.hornT -= dt; if (this.hornT < 0) { this.hornT = 14 + Math.random() * 30; if (near > 0.3) this.tone(410, 400, 0.35, 0.05, 'square'); }
  }
}

// Shared Malaysian city soundscape: procedural Web Audio, no audio files, nothing starts until
// the visitor taps. Layers: beds (rain on zinc, traffic, wind, cicadas, night insects, crowd,
// mamak, pasar malam, lake, train cabin), one-shots (motorbikes, MRT chime + PA, temple bell,
// birds, frogs, LRT pass, an optional distant call to prayer) and a gentle generative
// gamelan-tinged lo-fi music bed. The caller feeds it a small scene description; it does the mixing.
//
//   const amb = createAmbience();
//   amb.setScene({ tod, rain, zone, traffic, crowd, lrt, cabin, altitude });
//   amb.setEnabled(true)   // only from a user gesture
//
// Scene fields (all optional): tod 'morning'|'noon'|'golden'|'night', rain 0..1,
// zone block letter (C T S W M P H R E K L) or 'blvd', station bool, traffic 0..1 override,
// crowd 0..1 override, lrt bool (train passes), cabin bool (inside a train), altitude 0..1.

const Ctx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);

// How each kind of block sounds. t=traffic, c=crowd, mk=mamak, mr=pasar malam, bi=birds, fr=frogs,
// bg=insects, wa=water, wd=wind, bl=temple bell, pr=distant prayer allowed, m=music energy
const ZONES = {
  C: { t: 0.7, c: 0.45, mk: 0.1, wd: 0.2, bus: 0.5, m: 0.55 },
  T: { t: 0.5, c: 0.5, mk: 0.4, wd: 0.2, bus: 0.8, gk: 0.3, m: 0.55 },
  S: { t: 0.45, c: 0.6, mk: 0.9, bg: 0.2, gk: 0.8, ic: 0.3, m: 0.6 },
  W: { t: 0.3, c: 0.4, bl: 1, bg: 0.3, bi: 0.4, m: 0.4 },
  M: { t: 0.3, c: 0.3, bi: 0.4, pr: 1, wd: 0.3, m: 0.35 },
  P: { t: 0.1, c: 0.2, bi: 1, wd: 0.7, bg: 0.6, kl: 0.8, ic: 0.5, m: 0.3 },
  H: { t: 0.35, c: 1, mr: 1, mk: 0.3, m: 0.75 },
  R: { t: 0.35, c: 0.3, bi: 0.4, bg: 0.3, gk: 0.7, ic: 0.7, kl: 0.4, m: 0.45 },
  E: { t: 0.25, c: 0.2, bi: 0.6, bg: 0.6, gk: 0.7, ic: 1, kl: 0.8, m: 0.4 },
  K: { t: 0.08, c: 0.15, bi: 0.9, bg: 1, fr: 0.5, wd: 0.5, pr: 1, gk: 0.8, kl: 1, ic: 0.3, m: 0.25 },
  L: { t: 0.05, c: 0.05, bi: 0.7, bg: 0.8, fr: 1, wa: 1, wd: 0.6, m: 0.2 },
  blvd: { t: 1, c: 0.4, mk: 0.2, wd: 0.3, bus: 1, m: 0.6 },
};

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rnd = (a, b) => a + Math.random() * (b - a);

export function createAmbience(opts = {}) {
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // calm mode: fewer one-shots, quieter, music starts off
  const calm = reduced;
  const st = {
    on: false, music: !calm, prayer: false, volume: 0.8, duck: 1,
    scene: { tod: 'noon', rain: 0, zone: 'S', station: false, traffic: null, crowd: null, lrt: false, cabin: false, altitude: 0 },
  };
  const listeners = new Set();
  const emit = () => listeners.forEach((f) => f(api));
  let ctx, master, tone, comp, verb, verbIn, bed = {}, musicBus, tickTimer = 0, mixTimer = 0, musicTimer = 0, oneTimers = [];
  let prayerBuf = null;

  // ------------------------------------------------------------------ buffers
  function noise(kind, secs) {
    const n = Math.floor(ctx.sampleRate * secs), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    let last = 0, p = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'white') d[i] = w;
      else if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      else { p = 0.97 * p + 0.03 * w; d[i] = p * 6; } // soft "pink-ish"
    }
    return b;
  }
  function impulse(secs, decay) {
    const n = Math.floor(ctx.sampleRate * secs), b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); }
    return b;
  }

  // ------------------------------------------------------------------ graph
  function loopNoise(buf, type, f, q, out) {
    const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = Math.random() * 0.5;
    const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q || 0.7;
    const g = ctx.createGain(); g.gain.value = 0;
    s.connect(fl); fl.connect(g); g.connect(out || master); s.start();
    return { s, f: fl, g };
  }
  // slow wobble on a param: depth is a fraction of the base value
  function wobble(param, hz, depth, base) {
    const o = ctx.createOscillator(), d = ctx.createGain(); o.frequency.value = hz; d.gain.value = depth * base; o.connect(d); d.connect(param); o.start(); return o;
  }
  function build() {
    ctx = new Ctx({ latencyHint: 'playback' });
    master = ctx.createGain(); master.gain.value = 0;
    tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 18000;
    comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3.5; comp.attack.value = 0.02; comp.release.value = 0.4;
    master.connect(tone); tone.connect(comp); comp.connect(ctx.destination);
    verb = ctx.createConvolver(); verb.buffer = impulse(2.6, 3); verbIn = ctx.createGain(); verbIn.gain.value = 0.5;
    const vOut = ctx.createGain(); vOut.gain.value = 0.55; verbIn.connect(verb); verb.connect(vOut); vOut.connect(master);
    const white = noise('white', 3), brown = noise('brown', 4), pink = noise('pink', 4);
    bed.rainHiss = loopNoise(white, 'highpass', 2600, 0.6);
    bed.rainBody = loopNoise(pink, 'bandpass', 1200, 0.5);
    bed.traffic = loopNoise(brown, 'lowpass', 340, 0.8); wobble(bed.traffic.f.frequency, 0.07, 0.25, 340);
    bed.wind = loopNoise(pink, 'bandpass', 700, 0.9); wobble(bed.wind.f.frequency, 0.05, 0.4, 700);
    bed.water = loopNoise(white, 'bandpass', 1800, 1.4); wobble(bed.water.f.frequency, 0.3, 0.3, 1800);
    bed.cicada = loopNoise(white, 'bandpass', 5600, 12); // buzzing, amplitude-pulsed below
    { const o = ctx.createOscillator(); o.frequency.value = 31; const d = ctx.createGain(); d.gain.value = 0.5; o.connect(d); d.connect(bed.cicada.g.gain); o.start(); }
    // crickets: two pure tones, gated by fast square-ish pulses
    bed.cricket = { g: ctx.createGain() }; bed.cricket.g.gain.value = 0; bed.cricket.g.connect(master);
    for (const [fq, rate] of [[4300, 7.3], [3500, 5.1]]) {
      const o = ctx.createOscillator(); o.frequency.value = fq; const gate = ctx.createGain(); gate.gain.value = 0.5;
      const l = ctx.createOscillator(); l.frequency.value = rate; const ld = ctx.createGain(); ld.gain.value = 0.5; l.connect(ld); ld.connect(gate.gain); o.connect(gate); gate.connect(bed.cricket.g); o.start(); l.start();
    }
    bed.crowd = loopNoise(pink, 'bandpass', 520, 1.1); wobble(bed.crowd.f.frequency, 0.11, 0.35, 520); wobble(bed.crowd.g.gain, 0.23, 0.0, 0);
    bed.crowd2 = loopNoise(pink, 'bandpass', 1500, 1.6); wobble(bed.crowd2.f.frequency, 0.17, 0.3, 1500);
    bed.sizzle = loopNoise(white, 'highpass', 6500, 0.5); wobble(bed.sizzle.g.gain, 0.4, 0, 0);
    bed.hum = { o: ctx.createOscillator(), g: ctx.createGain() }; bed.hum.o.type = 'sawtooth'; bed.hum.o.frequency.value = 50;
    { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 160; bed.hum.o.connect(f); f.connect(bed.hum.g); bed.hum.g.gain.value = 0; bed.hum.g.connect(master); bed.hum.o.start(); }
    bed.cabin = loopNoise(brown, 'lowpass', 180, 0.7);
    // music
    musicBus = ctx.createGain(); musicBus.gain.value = 0;
    bed.mTone = ctx.createBiquadFilter(); bed.mTone.type = 'lowpass'; bed.mTone.frequency.value = 3200; bed.mTone.Q.value = 0.5;
    musicBus.connect(bed.mTone); bed.mTone.connect(master); bed.mTone.connect(verbIn);
    bed.delay = ctx.createDelay(1.5); bed.delay.delayTime.value = 0.5; const fb = ctx.createGain(); fb.gain.value = 0.34; const dl = ctx.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.value = 1800;
    bed.delay.connect(dl); dl.connect(fb); fb.connect(bed.delay); dl.connect(master); bed.delaySend = ctx.createGain(); bed.delaySend.gain.value = 0.38; bed.delaySend.connect(bed.delay);
    bed.noiseBuf = white;
  }

  // ------------------------------------------------------------------ mixing
  const T = () => ctx.currentTime;
  function set(p, v, tc = 1.2) { p.setTargetAtTime(v, T(), tc); }
  function profile() {
    const sc = st.scene, z = ZONES[sc.zone] || ZONES.S;
    const night = sc.tod === 'night', dayish = !night, wet = sc.rain;
    return {
      z, night, dayish, wet,
      traffic: clamp(sc.traffic != null ? sc.traffic : z.t, 0, 1),
      crowd: clamp((sc.crowd != null ? sc.crowd : z.c) * (night ? 0.8 : 1) * (1 - wet * 0.35), 0, 1),
    };
  }
  function mix() {
    if (!ctx) return;
    const sc = st.scene, p = profile(), z = p.z, k = calm ? 0.8 : 1;
    const out = st.on ? 0.9 * st.volume * k * st.duck : 0;
    set(master.gain, out, st.on ? 0.5 : 0.3);
    const alt = clamp(sc.altitude || 0, 0, 1);
    set(tone.frequency, sc.cabin ? 2600 : 16000 - alt * 14000, 0.4);
    const open = sc.cabin ? 0.15 : 1; // inside a train the street is muffled
    set(bed.rainHiss.g.gain, p.wet * 0.075 * open, 1.5);
    set(bed.rainBody.g.gain, p.wet * 0.11 * open, 1.5); // rain on zinc roofs: fuller, lower patter
    set(bed.traffic.g.gain, (0.025 + p.traffic * 0.2) * open * (1 - alt * 0.5), 1.5);
    set(bed.wind.g.gain, ((z.wd || 0.15) * 0.05 + alt * 0.07 + p.wet * 0.03) * open, 2);
    set(bed.water.g.gain, (z.wa || 0) * 0.07 * open, 2);
    set(bed.cicada.g.gain, p.dayish && !p.wet ? (0.012 + (z.bg || 0.1) * 0.03) * open * (sc.tod === 'golden' ? 1.2 : 1) * (1 - alt) : 0, 2);
    set(bed.cricket.g.gain, p.night || sc.tod === 'golden' ? (p.night ? 0.012 : 0.004) * (0.5 + (z.bg || 0.2)) * open * (1 - p.wet * 0.7) * (1 - alt) : 0, 2);
    const crowdK = (1 - alt * 0.85) * open;
    set(bed.crowd.g.gain, p.crowd * 0.07 * crowdK, 2); set(bed.crowd2.g.gain, p.crowd * (0.02 + (z.mr || 0) * 0.025) * crowdK, 2);
    set(bed.sizzle.g.gain, ((z.mr || 0) * 0.016 + (z.mk || 0) * 0.005) * crowdK * (p.night ? 1.3 : 0.7), 2);
    set(bed.hum.g.gain, (z.mr || 0) * 0.012 * crowdK, 2); // generator hum at the night market
    set(bed.cabin.g.gain, sc.cabin ? 0.3 : 0, 0.6);
    set(musicBus.gain, st.music && st.on ? (0.2 + (z.m || 0.4) * 0.06) * (prayerActive ? 0.15 : 1) * (sc.cabin ? 0.6 : 1) : 0, 1.5);
    set(bed.mTone.frequency, (p.night ? 1500 : 2800) - p.wet * 700 + (z.m || 0.4) * 800, 2);
  }

  // ------------------------------------------------------------------ one-shot voices
  function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function pan(x) { const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null; if (p) { p.pan.value = x; p.connect(master); return p; } return master; }
  function ping(t, f, peak, dec, out, type = 'sine') {
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; const g = ctx.createGain(); env(g, t, 0.004, peak, dec); o.connect(g); g.connect(out); o.start(t); o.stop(t + dec + 0.1);
  }
  function burst(t, dur, f, q, peak, type, out) {
    const s = ctx.createBufferSource(); s.buffer = bed.noiseBuf; s.loopStart = 0; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ctx.createGain(); env(g, t, 0.003, peak, dur);
    s.connect(fl); fl.connect(g); g.connect(out); s.start(t, Math.random() * 2, dur + 0.1);
  }
  function motorbike() {
    const p = profile(); if (p.traffic < 0.12 || st.scene.cabin) return;
    const t = T(), dur = rnd(3, 5.5), dir = Math.random() < 0.5 ? -1 : 1, out = pan(0); // pass from one side to the other
    const o = ctx.createOscillator(); o.type = 'sawtooth'; const base = rnd(70, 95);
    o.frequency.setValueAtTime(base * 1.15, t); o.frequency.linearRampToValueAtTime(base * 1.9, t + dur * 0.4); o.frequency.exponentialRampToValueAtTime(base * 0.9, t + dur);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1500, t + dur * 0.45); f.frequency.linearRampToValueAtTime(450, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.03 + p.traffic * 0.05, t + dur * 0.45); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(f); f.connect(g); const pn = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pn) { pn.pan.setValueAtTime(-0.8 * dir, t); pn.pan.linearRampToValueAtTime(0.8 * dir, t + dur); g.connect(pn); pn.connect(master); } else g.connect(master);
    o.start(t); o.stop(t + dur + 0.1);
    if (Math.random() < 0.3) setTimeout(() => st.on && motorbike(), rnd(500, 1500)); // sometimes two in a row
  }
  function chime(loud = 1) { // MRT-style three-note chime, then a muffled PA announcement
    const t = T() + 0.05, out = ctx.createGain(); out.gain.value = 0.5 * loud; out.connect(master); out.connect(verbIn);
    [[784, 0], [659, 0.38], [523, 0.76]].forEach(([f, d]) => { ping(t + d, f, 0.1, 1.3, out); ping(t + d, f * 2, 0.03, 0.8, out); });
    const vt = t + 1.9, n = 9 + Math.floor(Math.random() * 5), vf = ctx.createBiquadFilter(); vf.type = 'bandpass'; vf.Q.value = 1.4; vf.frequency.value = 900;
    const vg = ctx.createGain(); vg.gain.value = 0.14 * loud; const src = ctx.createOscillator(); src.type = 'sawtooth'; src.frequency.value = rnd(105, 125);
    const sg = ctx.createGain(); sg.gain.value = 0; src.connect(vf); vf.connect(sg); sg.connect(vg); vg.connect(master); vg.connect(verbIn); src.start(vt);
    let tt = vt;
    for (let i = 0; i < n; i++) { const len = rnd(0.12, 0.26); vf.frequency.setValueAtTime(rnd(450, 1900), tt); sg.gain.setValueAtTime(0.0001, tt); sg.gain.linearRampToValueAtTime(0.5, tt + 0.03); sg.gain.linearRampToValueAtTime(0.0001, tt + len); src.frequency.setValueAtTime(rnd(100, 130), tt); tt += len + rnd(0.02, 0.07); }
    src.stop(tt + 0.1);
    ping(tt + 0.3, 659, 0.06, 1, out);
  }
  function lrtPass() { // train rumbling by on the viaduct, with rail clatter
    const t = T(), dur = 7, o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(48, t); o.frequency.linearRampToValueAtTime(64, t + dur);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 240; const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + dur * 0.4); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.2);
    for (let i = 0; i < 16; i++) burst(t + 0.8 + i * 0.36, 0.1, 900, 2, 0.02 * Math.sin(Math.PI * i / 16 + 0.1), 'bandpass', master);
  }
  function clatter() { // plates and glasses at the mamak, a spatula on the tawa
    const n = 2 + Math.floor(Math.random() * 3), t = T(); const o = pan(rnd(-0.6, 0.6));
    for (let i = 0; i < n; i++) ping(t + i * rnd(0.06, 0.2), rnd(2600, 5200), rnd(0.012, 0.03), rnd(0.12, 0.35), o);
  }
  function hawker() { // a stall-holder calling out: two falling vowel-like notes
    const t = T(), o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(rnd(160, 210), t); o.frequency.linearRampToValueAtTime(rnd(120, 150), t + 0.9);
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(1300, t + 0.4); f.frequency.linearRampToValueAtTime(800, t + 0.9);
    const g = ctx.createGain(); env(g, t, 0.08, 0.05, 0.9); o.connect(f); f.connect(g); g.connect(pan(rnd(-0.7, 0.7))); g.connect(verbIn); o.start(t); o.stop(t + 1.2);
  }
  function templeBell() {
    const t = T(), out = ctx.createGain(); out.gain.value = 0.35; out.connect(master); out.connect(verbIn);
    const f = rnd(520, 600); [1, 2.4, 3.9].forEach((m, i) => ping(t, f * m, 0.06 / (i + 1), 5 - i, out));
  }
  function bird() {
    const n = 3 + Math.floor(Math.random() * 5), t0 = T(), base = rnd(2200, 3600), out = pan(rnd(-0.8, 0.8));
    for (let i = 0; i < n; i++) { const t = t0 + i * 0.13, o = ctx.createOscillator(); o.frequency.setValueAtTime(base * (1 + 0.1 * (i % 2)), t); o.frequency.exponentialRampToValueAtTime(base * rnd(1.2, 1.6), t + 0.09); const g = ctx.createGain(); env(g, t, 0.01, 0.018, 0.09); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.15); }
  }
  function frog() {
    const t0 = T(), out = pan(rnd(-0.7, 0.7)), f0 = rnd(150, 230);
    for (let i = 0; i < 3 + Math.floor(Math.random() * 3); i++) {
      const t = t0 + i * 0.16, o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * 0.8, t + 0.1);
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 3; const g = ctx.createGain(); env(g, t, 0.01, 0.05, 0.1); o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + 0.2);
    }
  }
  function zincTick() { // a heavy drop on a zinc roof
    const t = T(), o = pan(rnd(-0.8, 0.8)); ping(t, rnd(700, 1400), rnd(0.008, 0.02), 0.07, o, 'triangle'); burst(t, 0.05, 3200, 1.2, 0.01, 'bandpass', o);
  }

  function thunder() { // far off, rolling, long decay
    const t = T(), dur = rnd(4, 7), s = ctx.createBufferSource(); s.buffer = bed.noiseBuf; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(rnd(200, 320), t); f.frequency.exponentialRampToValueAtTime(70, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16, t + 0.6); g.gain.setTargetAtTime(0.0001, t + 1.2, dur / 4); s.connect(f); f.connect(g); g.connect(master); g.connect(verbIn); s.start(t, Math.random()); s.stop(t + dur + 1);
  }
  function busStop() { // air brake hiss, door chime, a soft stop-bell ding
    const t = T(), o = pan(rnd(-0.5, 0.5)); burst(t, 1.1, 5200, 0.6, 0.05, 'highpass', o); ping(t + 1.4, 1480, 0.04, 0.7, o); ping(t + 1.55, 1175, 0.035, 0.7, o);
  }
  function horn() { // two short motorbike beeps far off
    const t = T(), o = pan(rnd(-0.8, 0.8));
    for (let i = 0; i < (Math.random() < 0.5 ? 1 : 2); i++) ping(t + i * 0.22, 440, 0.025, 0.16, o, 'square');
  }
  function iceCream() { // the rubber-bulb horn on the ice cream motorbike: pom-pom
    const t = T(), o = pan(rnd(-0.6, 0.6)), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; f.connect(o); f.connect(verbIn);
    for (let i = 0; i < 2; i++) { const x = ctx.createOscillator(); x.type = 'sawtooth'; x.frequency.setValueAtTime(330, t + i * 0.45); x.frequency.linearRampToValueAtTime(262, t + i * 0.45 + 0.3); const g = ctx.createGain(); env(g, t + i * 0.45, 0.03, 0.05, 0.28); x.connect(g); g.connect(f); x.start(t + i * 0.45); x.stop(t + i * 0.45 + 0.5); }
  }
  function gecko() { // cak-cak-cak-cak from the wall
    const t = T(), o = pan(rnd(-0.9, 0.9)); let tt = t, gap = 0.1;
    for (let i = 0; i < 5 + Math.floor(Math.random() * 3); i++) { ping(tt, 1900 - i * 60, 0.02, 0.04, o, 'square'); tt += gap; gap *= 1.12; }
  }
  function koel() { // asian koel: "ku-WOO, ku-WOO" rising over and over, dawn and day
    const t = T(), o = pan(rnd(-0.8, 0.8)); let tt = t, base = rnd(700, 820);
    for (let i = 0; i < 4 + Math.floor(Math.random() * 4); i++) {
      const x = ctx.createOscillator(); x.frequency.setValueAtTime(base, tt); x.frequency.exponentialRampToValueAtTime(base * 1.5, tt + 0.38); const g = ctx.createGain(); env(g, tt, 0.04, 0.026, 0.34); x.connect(g); g.connect(o); g.connect(verbIn); x.start(tt); x.stop(tt + 0.5); tt += 0.52; base *= 1.03;
    }
  }

  // A very distant call to prayer from a minaret loudspeaker. Optional, off by default, only in
  // quarters with a mosque or kampung, at dawn and late afternoon. If opts.prayerUrl points at
  // a real recording it plays that; otherwise it is a soft, abstract vocal-like texture at a
  // low level (not an imitation of the recitation).
  let prayerActive = false, lastPrayer = 0;
  async function prayer() {
    if (prayerActive || !st.prayer || st.scene.cabin) return;
    const sc = st.scene, z = ZONES[sc.zone] || {};
    if (!z.pr || !(sc.tod === 'morning' || sc.tod === 'golden') || sc.rain > 0.5) return;
    if (Date.now() - lastPrayer < 150000) return; lastPrayer = Date.now(); prayerActive = true; mix();
    const t = T() + 0.2, out = ctx.createBiquadFilter(); out.type = 'lowpass'; out.frequency.value = 1400; const og = ctx.createGain(); og.gain.value = 0.55; out.connect(og); og.connect(master); og.connect(verbIn);
    let dur = 26;
    if (opts.prayerUrl) {
      try { if (!prayerBuf) prayerBuf = await ctx.decodeAudioData(await (await fetch(opts.prayerUrl)).arrayBuffer()); const s = ctx.createBufferSource(); s.buffer = prayerBuf; s.connect(out); s.start(t); dur = prayerBuf.duration; } catch (e) { prayerActive = false; mix(); return; }
    } else {
      const notes = [293, 330, 349, 330, 293, 349, 392, 349, 330, 293];
      const o = ctx.createOscillator(), o2 = ctx.createOscillator(); o.type = o2.type = 'sawtooth'; o2.detune.value = 9;
      const vib = ctx.createOscillator(), vd = ctx.createGain(); vib.frequency.value = 5.2; vd.gain.value = 7; vib.connect(vd); vd.connect(o.detune); vd.connect(o2.detune); vib.start(t);
      const f1 = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter(); f1.type = f2.type = 'bandpass'; f1.Q.value = f2.Q.value = 5; f1.frequency.value = 700; f2.frequency.value = 1150;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09, t + 3); g.gain.setValueAtTime(0.09, t + dur - 4); g.gain.linearRampToValueAtTime(0.0001, t + dur);
      [o, o2].forEach((x) => { x.connect(f1); x.connect(f2); }); f1.connect(g); f2.connect(g); g.connect(out);
      notes.forEach((n, i) => { const tt = t + 2 + i * 2.2; o.frequency.linearRampToValueAtTime(n, tt); o2.frequency.linearRampToValueAtTime(n, tt); });
      o.start(t); o2.start(t); o.stop(t + dur + 0.2); o2.stop(t + dur + 0.2); vib.stop(t + dur + 0.2);
    }
    setTimeout(() => { prayerActive = false; mix(); }, (dur + 1) * 1000);
  }

  // random-event scheduler: each voice has a mean gap that follows the scene
  const lastFire = {};
  function schedule() {
    if (!ctx || !st.on || document.hidden) return;
    const p = profile(), z = p.z, sc = st.scene, k = calm ? 0.4 : 1, now = performance.now() / 1000;
    const due = (name, meanGap) => { if (meanGap <= 0 || !isFinite(meanGap)) return false; const last = lastFire[name] || 0; if (now - last < meanGap * 0.4) return false; const hit = Math.random() < 1 / (meanGap / 1.5); if (hit) lastFire[name] = now; return hit; };
    if (!sc.cabin) {
      if (due('moto', 16 / (0.1 + p.traffic) / k)) motorbike();
      if (z.mk && due('clatter', 7 / z.mk / k)) clatter();
      if (z.mr && due('hawker', 12 / z.mr / k)) hawker();
      if (z.bl && due('bell', 40 / z.bl / k)) templeBell();
      if (z.bi && p.dayish && !p.wet && due('bird', 14 / z.bi / k)) bird();
      if (z.fr && (p.night || p.wet) && due('frog', 10 / z.fr / k)) frog();
      if (p.wet > 0.2) for (let i = 0; i < Math.round(1 + p.wet * 3 * k); i++) if (Math.random() < 0.6) setTimeout(() => st.on && zincTick(), rnd(0, 1400));
      if (p.wet > 0.6 && due('thunder', 45)) thunder();
      if (z.bus && due('bus', 40 / z.bus / k)) busStop();
      if (p.traffic > 0.3 && due('horn', 45 / p.traffic / k)) horn();
      if (z.ic && p.dayish && !p.wet && sc.tod !== 'morning' && due('ice', 110 / z.ic / k)) iceCream();
      if (z.gk && p.night && due('gecko', 18 / z.gk / k)) gecko();
      if (z.kl && p.dayish && !p.wet && due('koel', 28 / z.kl / k)) koel();
      if (sc.lrt && due('lrt', 50)) lrtPass();
      if (sc.station && due('chime', 45)) chime(0.7);
      prayer();
    } else {
      if (due('cabinChime', 34)) chime(1);
      if (due('clack', 3)) burst(T(), 0.06, 700, 1.5, 0.03, 'bandpass', master);
    }
  }

  // ------------------------------------------------------------------ music
  // Slendro-like five-note scale (about 240 cents apart) over a D drone; a looping balungan-style
  // phrase that slowly mutates, soft bonang/gender bell voices, a hush of lo-fi kick and brush.
  const SLENDRO = [0, 240, 480, 720, 960];
  let midiRoot = 146.83; // D3 (shifts a little with the time of day)
const ROOTS = { morning: 146.83, noon: 164.81, golden: 155.56, night: 130.81 };
  let s0 = '', mStep = 0, mNext = 0, phrase = [0, 2, 1, 3, 2, 4, 3, 1], bar = 0, mTime = 0;
  const degHz = (deg, oct = 0) => midiRoot * Math.pow(2, (SLENDRO[((deg % 5) + 5) % 5] + 1200 * (Math.floor(deg / 5) + oct)) / 1200);
  function bell(t, f, vel, out) { // metallophone: inharmonic partials, soft attack
    [[1, 1, 2.1], [2.76, 0.4, 1.0], [5.4, 0.18, 0.4], [8.9, 0.07, 0.2]].forEach(([m, a, d]) => ping(t, f * m * (1 + rnd(-0.0015, 0.0015)), vel * a * 0.22, d * (f < 400 ? 1.4 : 1), out));
  }
  function kick(t, v) { const o = ctx.createOscillator(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.15); const g = ctx.createGain(); env(g, t, 0.004, v, 0.28); o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 0.4); }
  function brush(t, v) { burst(t, 0.07, 7000, 0.7, v, 'highpass', musicBus); }
  function pad(t, root, dur) {
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.1, t + dur * 0.4); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 650; f.connect(g); g.connect(musicBus);
    for (const [m, dt] of [[1, -6], [1.5, 5], [2, 0]]) { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = root * m; o.detune.value = dt; o.connect(f); o.start(t); o.stop(t + dur + 0.1); }
  }
  function musicTick() {
    if (!ctx || !st.on || !st.music) { mNext = 0; return; }
    const p = profile(), z = p.z, sc = st.scene;
    const energy = clamp((z.m || 0.4) * (p.night ? 0.8 : 1) - p.wet * 0.12, 0.1, 1);
    const bpm = (p.night ? 62 : 74) + energy * 14 - p.wet * 8, stepLen = 60 / bpm / 2; // eighth notes
    if (!mNext || mNext < T() - 0.5) mNext = T() + 0.1;
    midiRoot += ((ROOTS[sc.tod] || 146.83) - midiRoot) * 0.0; if (s0 !== sc.tod) { s0 = sc.tod; midiRoot = ROOTS[sc.tod] || 146.83; }
    const leadK = calm ? 0.6 : 1;
    while (mNext < T() + 0.35) {
      const t = mNext, s = mStep % 8, beat = Math.floor(mStep / 8);
      if (s === 0) {
        bar++; if (bar % 2 === 0) { const i = Math.floor(Math.random() * 8); phrase[i] = clamp(phrase[i] + (Math.random() < 0.5 ? -1 : 1), -1, 6); }
        if (bar % 4 === 1) pad(t, midiRoot * (bar % 8 < 4 ? 1 : 1.122), stepLen * 8 * 2.1);
        if (bar % 8 === 1) ping(t, midiRoot / 2, 0.16, 6, musicBus), ping(t, midiRoot / 2 * 1.5, 0.05, 4, musicBus); // gong
        void beat;
      }
      const swing = s % 2 ? stepLen * 0.12 : 0;
      // the phrase: sparse at low energy, fuller when the street is busy
      if (s % 2 === 0 || Math.random() < energy * 0.6) {
        if (Math.random() < 0.35 + energy * 0.5) { const out = ctx.createGain(); out.gain.value = 1; out.connect(musicBus); out.connect(bed.delaySend); bell(t + swing, degHz(phrase[s], s % 4 === 0 ? 1 : 2), (0.55 + Math.random() * 0.35) * leadK, out); }
      }
      if (s === 0 || s === 4) { const out = ctx.createGain(); out.connect(musicBus); bell(t, degHz(phrase[s] % 5, 0), 0.6, out); }
      if (!calm || p.night) { if (s === 0 && energy > 0.25) kick(t, 0.16 + energy * 0.1); if (s === 5 && energy > 0.5) kick(t + swing, 0.09); if (s % 2 === 1 && energy > 0.3) brush(t + swing, 0.02 + energy * 0.012); }
      // a low "gender" line every other beat, and kendang-style hand drum when the street is busy
      if (s % 4 === 2 && Math.random() < 0.7) { const out = ctx.createGain(); out.gain.value = 0.9; out.connect(musicBus); out.connect(bed.delaySend); bell(t, degHz(phrase[(s + 3) % 8] % 5, -1), 0.5 * leadK, out); }
      if (energy > 0.55 && !calm) { if (s === 3 || s === 6) { const o = ctx.createOscillator(); o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(95, t + 0.12); const g = ctx.createGain(); env(g, t, 0.003, 0.07, 0.14); o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 0.25); } if (s === 1 || s === 7) burst(t + swing, 0.03, 2600, 3, 0.03, 'bandpass', musicBus); }
      if (s === 7 && Math.random() < 0.25) { const out = ctx.createGain(); out.connect(musicBus); out.connect(bed.delaySend); bell(t + stepLen * 0.5, degHz(phrase[0] + 1, 2), 0.4 * leadK, out); } // grace note into the next bar
      if (Math.random() < 0.05) burst(t, 0.015, 2400, 2, 0.01, 'highpass', musicBus); // vinyl crackle
      mNext += stepLen; mStep++;
    }
  }
  void mTime;


  // ------------------------------------------------------------------ UI cues
  // Soft Nusantara-bell cues for buttons and sliders. Only play while sound is on.
  const CUES = {
    tap: [[880, 0, 0.06, 0.18], [1320, 0.0, 0.03, 0.12]],
    tab: [[587, 0, 0.07, 0.3], [784, 0.07, 0.07, 0.3]],
    on: [[523, 0, 0.07, 0.3], [784, 0.08, 0.07, 0.4], [1047, 0.16, 0.06, 0.5]],
    off: [[784, 0, 0.06, 0.25], [587, 0.08, 0.05, 0.3], [440, 0.16, 0.04, 0.4]],
    tick: [[1568, 0, 0.035, 0.1]],
    success: [[587, 0, 0.07, 0.5], [740, 0.1, 0.07, 0.5], [880, 0.2, 0.07, 0.5], [1175, 0.3, 0.08, 0.9]],
    soft: [[440, 0, 0.05, 0.25]],
    whoosh: null,
  };
  let lastCue = 0;
  function cue(name, detune = 0) {
    if (!ctx || !st.on || ctx.state !== 'running') return;
    const nowMs = performance.now(); if (nowMs - lastCue < 45 && name !== 'success') return; lastCue = nowMs;
    const k = calm ? 0.6 : 1, out = ctx.createGain(); out.gain.value = k; out.connect(master); out.connect(verbIn);
    if (name === 'whoosh') { const t = T(); burst(t, 0.35, 1200, 0.8, 0.05, 'bandpass', out); return; }
    const notes = CUES[name] || CUES.tap, t = T();
    notes.forEach(([f, d, v, dec]) => { const fq = f * Math.pow(2, detune / 12); ping(t + d, fq, v * 1.6, dec, out, 'sine'); ping(t + d, fq * 2.76, v * 0.35, dec * 0.4, out, 'sine'); });
  }
  let cuesBound = false;
  function bindCues() {
    if (cuesBound || typeof document === 'undefined') return; cuesBound = true;
    document.addEventListener('click', (e) => {
      if (!st.on) return; const el = e.target.closest && e.target.closest('button, a[href], [role=tab], [role=button], summary, input[type=checkbox], input[type=radio], label[for]'); if (!el) return;
      if (el.closest('.amb') && !el.matches('input')) return; // the Sound control makes its own cue
      if (el.matches('[role=tab], .v2-tab, .v2-subtab, .cam-pill[data-view]')) return cue('tab');
      if (el.hasAttribute('aria-pressed') || el.matches('input[type=checkbox]')) { setTimeout(() => cue(el.getAttribute('aria-pressed') === 'false' || el.checked === false ? 'off' : 'on'), 0); return; }
      cue('tap');
    }, true);
    let lastR = 0; document.addEventListener('input', (e) => { const el = e.target; if (!el || el.type !== 'range') return; const n = performance.now(); if (n - lastR < 70) return; lastR = n; const r = (el.value - (el.min || 0)) / ((el.max || 100) - (el.min || 0) || 1); cue('tick', Math.round(r * 12)); }, true);
  }

  // ------------------------------------------------------------------ control
  function loopTimers() {
    clearInterval(tickTimer); clearInterval(mixTimer); clearInterval(musicTimer);
    tickTimer = setInterval(schedule, 1500); mixTimer = setInterval(mix, 1000); musicTimer = setInterval(musicTick, 120);
  }
  function setEnabled(v) {
    if (v && !Ctx) return;
    if (!v && st.on) cue('off');
    st.on = !!v;
    if (v) {
      if (!ctx) build();
      ctx.resume().then(() => { mix(); schedule(); });
      loopTimers(); mix(); bindCues(); setTimeout(() => cue('on'), 150);
      if (st.scene.station) setTimeout(() => st.on && chime(0.6), 900);
    } else if (ctx) {
      mix(); clearInterval(tickTimer); clearInterval(mixTimer); clearInterval(musicTimer); mNext = 0;
      setTimeout(() => { if (!st.on && ctx && ctx.state === 'running') ctx.suspend(); }, 1200);
    }
    emit();
  }
  document.addEventListener('visibilitychange', () => { if (!ctx || !st.on) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });

  const api = {
    get supported() { return !!Ctx; }, get on() { return st.on; }, get music() { return st.music; }, get prayer() { return st.prayer; }, get volume() { return st.volume; }, get calm() { return calm; },
    cue, setEnabled, toggle() { setEnabled(!st.on); },
    setMusic(v) { st.music = !!v; if (!v) mNext = 0; mix(); emit(); },
    setPrayer(v) { st.prayer = !!v; if (v && st.on) prayer(); emit(); },
    setVolume(v) { st.volume = clamp(v, 0, 1); mix(); emit(); },
    /** Temporarily lower the whole mix (1 = normal), e.g. while narration speaks. */
    duck(g) { st.duck = clamp(g, 0, 1); mix(); },
    setScene(s) {
      const prev = st.scene; st.scene = Object.assign({}, prev, s);
      if (!st.on) return;
      if (st.scene.zone !== prev.zone || st.scene.tod !== prev.tod || st.scene.rain !== prev.rain || st.scene.cabin !== prev.cabin || st.scene.lrt !== prev.lrt || st.scene.station !== prev.station) { mix(); if (st.scene.station && !prev.station) setTimeout(() => st.on && chime(0.7), 600); }
    },
    // short one-shot tone through the master bus (used by Story mode cues)
    cue(f0, f1, dur, vol, type = 'sine') { if (!ctx || !st.on) return; const t = T(), o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05); },
    // lower the whole mix while narration speaks (1 = normal)
    onChange(f) { listeners.add(f); return () => listeners.delete(f); },
    // for tests: fire a voice now
    _debug: { fire(n) { ({ thunder, busStop, horn, iceCream, gecko, koel, cue: () => api.cue('tap'), motorbike, chime, lrtPass, clatter, hawker, templeBell, bird, frog, zincTick, prayer })[n](); }, get ctx() { return ctx; },
      level() { if (!ctx) return 0; if (!api._an) { api._an = ctx.createAnalyser(); api._an.fftSize = 2048; comp.connect(api._an); } const d = new Float32Array(2048); api._an.getFloatTimeDomainData(d); let m = 0; for (const v of d) m += v * v; return Math.sqrt(m / d.length); } },
    destroy() { setEnabled(false); clearInterval(tickTimer); clearInterval(mixTimer); clearInterval(musicTimer); if (ctx) ctx.close(); ctx = null; },
  };
  return api;
}

let shared = null;
/** One ambience for the whole page: the landing, the builder and the city all share it, so there is one Sound state. */
export function sharedAmbience(opts) { return shared || (shared = createAmbience(opts)); }

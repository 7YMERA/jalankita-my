/**
 * Jalan Kita v2 — Composed Generative Malaysian Music Engine (Pure Web Audio)
 *
 * Studio-warm, zero-asset procedural soundtrack tailored for the sunlit
 * Floating Diamond Klang Valley miniature:
 *  - Warm Rhodes-style electric piano (sine + soft FM bell-tine transient + subtle stereo spread)
 *  - Nusantara pentatonic saron / marimba bell (D major / B minor pentatonic + shimmer partials)
 *  - Warm upright / sub bass following chord roots smoothly
 *  - Whisper-quiet organic woodblock & brush pulse blooming gently in 2036
 *  - Optional secondary Hujan rain-on-canopy bed (always subtle beneath the music)
 *  - Master warm low-pass filter + algorithmic stereo hall reverb + dotted-8th echo + DynamicsCompressorNode
 *
 * Strictly opt-in, 0% CPU when muted or tab hidden, zero external MP3/WAV fetches.
 */

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;

export function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// D major / B minor Nusantara pentatonic scale (D4..B5)
export const PENTATONIC_D_MAJOR = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83];

export const TRACKS = [
  {
    id: 'dawn',
    title: 'Dawn Over Klang Valley',
    subtitle: 'Reflective 2026 harmony blooming into sunlit 2036 pentatonic bells',
    bpmRange: '74–86 BPM',
    mood: 'Hopeful · Sunlit',
  },
  {
    id: 'dusk',
    title: 'Kaki Lima Dusk',
    subtitle: 'Cozy lo-fi Rhodes chords & syncopated saron warmth for golden hour',
    bpmRange: '78 BPM',
    mood: 'Warm · Evening',
  },
  {
    id: 'ambient',
    title: 'Still City',
    subtitle: 'Sparse harmonic pads & solitary pentatonic droplets for calm reading',
    bpmRange: '60 BPM',
    mood: 'Calm · Minimal',
  },
];

// Curated progressions (MIDI notes: bass root + 4 lush upper-structure tones)
const PROGRESSIONS = {
  dawn2026: [
    // Bm9 -> Gmaj7#11 -> Em9 -> F#7sus4 (tender, suspended, honest)
    { name: 'Bm9',      bass: 47, chord: [57, 61, 62, 66] },
    { name: 'Gmaj7#11', bass: 43, chord: [54, 59, 61, 66] },
    { name: 'Em9',      bass: 40, chord: [55, 59, 62, 66] },
    { name: 'F#7sus4',  bass: 42, chord: [52, 57, 59, 61] },
  ],
  dawn2036: [
    // Dmaj9 -> F#m7 -> Gmaj9 -> A13sus4 (luminous sunlit Malaysian morning)
    { name: 'Dmaj9',    bass: 50, chord: [57, 61, 64, 66] },
    { name: 'F#m7',     bass: 42, chord: [57, 61, 64, 69] },
    { name: 'Gmaj9',    bass: 43, chord: [59, 62, 66, 69] },
    { name: 'A13sus4',  bass: 45, chord: [55, 59, 62, 66] },
  ],
  dusk: [
    // Em9 -> A13 -> Dmaj9 -> Bm11 (warm Malaysian evening Rhodes groove)
    { name: 'Em9',      bass: 40, chord: [55, 59, 62, 66] },
    { name: 'A13',      bass: 45, chord: [55, 61, 66, 71] },
    { name: 'Dmaj9',    bass: 50, chord: [57, 61, 64, 66] },
    { name: 'Bm11',     bass: 47, chord: [57, 62, 64, 66] },
  ],
  ambient: [
    // Dmaj9 -> Bm9 -> Gmaj9 -> Asus2 (spacious reading pads)
    { name: 'Dmaj9',    bass: 50, chord: [57, 61, 64, 66] },
    { name: 'Bm9',      bass: 47, chord: [57, 61, 62, 66] },
    { name: 'Gmaj9',    bass: 43, chord: [59, 62, 66, 69] },
    { name: 'Asus2',    bass: 45, chord: [57, 59, 64, 69] },
  ],
};

// Tasteful 16-step (4-bar-cycling) Nusantara pentatonic bell motifs (indices into PENTATONIC_D_MAJOR, -1 = rest)
const MELODY_MOTIFS = {
  dawn2026: [
    [4, -1, -1, -1,  2, -1, -1, -1,  -1, -1,  3, -1, -1, -1, -1, -1],
    [-1, -1,  2, -1, -1, -1, -1, -1,  1, -1, -1, -1,  3, -1, -1, -1],
  ],
  dawn2036: [
    [5, -1,  6, -1,  7, -1,  8, -1,  -1,  7,  6, -1,  5, -1,  4, -1],
    [7, -1, -1,  8,  7, -1,  5, -1,   6, -1,  4, -1,  5, -1, -1, -1],
    [5, -1,  7, -1,  8, -1,  9, -1,   8, -1,  7, -1,  6, -1,  5, -1],
  ],
  dusk: [
    [-1, -1,  6, -1, -1,  5,  4, -1,  -1, -1,  3, -1,  5, -1, -1, -1],
    [4, -1, -1,  6, -1, -1,  7, -1,   6, -1,  5, -1, -1,  4,  3, -1],
  ],
  ambient: [
    [5, -1, -1, -1, -1, -1, -1, -1,   7, -1, -1, -1, -1, -1, -1, -1],
    [-1, -1, -1, -1,  8, -1, -1, -1,  -1, -1, -1, -1,  6, -1, -1, -1],
  ],
};

const TOD_CUTOFF = {
  morning: 6400,
  midday: 7000,
  golden: 4900,
  night: 3850,
};

export function getChordVoicing(trackId, yearBlend, barIndex) {
  let key = 'dawn2036';
  if (trackId === 'dusk') key = 'dusk';
  else if (trackId === 'ambient') key = 'ambient';
  else key = yearBlend >= 0.48 ? 'dawn2036' : 'dawn2026';
  const list = PROGRESSIONS[key];
  return { key, ...list[((barIndex % list.length) + list.length) % list.length] };
}

function createNoiseBuffer(ctx, seconds = 3.5) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const out = buf.getChannelData(ch);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.048;
      b6 = white * 0.115926;
    }
  }
  return buf;
}

/** Smooth stereo wooden-hall algorithmic impulse response (zero metallic ringing). */
function createWarmReverbIR(ctx, duration = 2.6, decay = 2.8) {
  const rate = ctx.sampleRate;
  const len = Math.floor(rate * duration);
  const buf = ctx.createBuffer(2, len, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const env = Math.pow(1 - t, decay) * (1 - Math.exp(-i / (rate * 0.018)));
      const white = (Math.random() * 2 - 1) * env;
      // Progressive low-pass damping as tail decays
      const alpha = lerp(0.42, 0.08, t);
      lp += alpha * (white - lp);
      data[i] = lp * 0.9;
    }
  }
  return buf;
}

function createMusicEngine() {
  let ctx = null;
  let nodes = null;
  let playing = false;
  let trackId = 'dawn';
  let yearBlend = 1.0; // 0 = 2026, 1 = 2036
  let timeOfDay = 'morning';
  let rainIntensity = 0;
  let volume = 0.72;

  // Lookahead sequencer state
  let schedTimer = 0;
  let nextStepTime = 0;
  let stepIndex = 0; // 16th-note steps (16 steps = 1 bar)
  let barIndex = 0;
  let analyserBuf = null;
  let visInstalled = false;
  let wasPlayingBeforeHide = false;

  function currentBpm() {
    if (trackId === 'dusk') return 78;
    if (trackId === 'ambient') return 60;
    // Dawn glides smoothly from contemplative 74 BPM (2026) to sunlit 86 BPM (2036)
    return lerp(74, 86, yearBlend);
  }

  function buildGraph() {
    if (ctx && nodes) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();

    const masterLPF = ctx.createBiquadFilter();
    masterLPF.type = 'lowpass';
    masterLPF.frequency.value = TOD_CUTOFF[timeOfDay] || 6400;
    masterLPF.Q.value = 0.55;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 18;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.006;
    compressor.release.value = 0.22;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    analyser.smoothingTimeConstant = 0.82;
    analyserBuf = new Uint8Array(analyser.frequencyBinCount);

    masterLPF.connect(compressor);
    compressor.connect(masterGain);
    masterGain.connect(analyser);
    analyser.connect(ctx.destination);

    // Dry bus
    const dryBus = ctx.createGain();
    dryBus.gain.value = 0.88;
    dryBus.connect(masterLPF);

    // Warm stereo hall reverb bus
    const reverbSend = ctx.createGain();
    reverbSend.gain.value = 0.42;
    const convolver = ctx.createConvolver();
    convolver.buffer = createWarmReverbIR(ctx, 2.6, 2.8);
    const reverbLPF = ctx.createBiquadFilter();
    reverbLPF.type = 'lowpass';
    reverbLPF.frequency.value = 3400;
    const reverbReturn = ctx.createGain();
    reverbReturn.gain.value = 0.48;
    reverbSend.connect(convolver);
    convolver.connect(reverbLPF);
    reverbLPF.connect(reverbReturn);
    reverbReturn.connect(masterLPF);

    // Subtle dark stereo echo for Nusantara pentatonic bells
    const delaySend = ctx.createGain();
    delaySend.gain.value = 0.24;
    const delayL = ctx.createDelay(1.2);
    const delayR = ctx.createDelay(1.2);
    delayL.delayTime.value = 0.34;
    delayR.delayTime.value = 0.51;
    const fbFilter = ctx.createBiquadFilter();
    fbFilter.type = 'lowpass';
    fbFilter.frequency.value = 1850;
    const fbGain = ctx.createGain();
    fbGain.gain.value = 0.24;

    const panL = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    const panR = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (panL) panL.pan.value = -0.52;
    if (panR) panR.pan.value = 0.52;

    delaySend.connect(delayL);
    delaySend.connect(delayR);
    delayL.connect(fbFilter);
    fbFilter.connect(fbGain);
    fbGain.connect(delayR);
    if (panL && panR) {
      delayL.connect(panL);
      delayR.connect(panR);
      panL.connect(masterLPF);
      panR.connect(masterLPF);
    } else {
      delayL.connect(masterLPF);
      delayR.connect(masterLPF);
    }

    // Optional secondary Hujan rain-on-canopy bed (low in mix, music stays hero)
    const noiseBuf = createNoiseBuffer(ctx, 3.5);
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = noiseBuf;
    rainSrc.loop = true;

    const rainBody = ctx.createBiquadFilter();
    rainBody.type = 'bandpass';
    rainBody.frequency.value = 520;
    rainBody.Q.value = 0.9;

    const rainAir = ctx.createBiquadFilter();
    rainAir.type = 'bandpass';
    rainAir.frequency.value = 2150;
    rainAir.Q.value = 1.2;

    const rainAirGain = ctx.createGain();
    rainAirGain.gain.value = 0.28;

    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.0001;

    rainSrc.connect(rainBody);
    rainBody.connect(rainGain);
    rainSrc.connect(rainAir);
    rainAir.connect(rainAirGain);
    rainAirGain.connect(rainGain);
    rainGain.connect(masterLPF);
    rainSrc.start();

    nodes = {
      masterLPF,
      compressor,
      masterGain,
      analyser,
      dryBus,
      reverbSend,
      delaySend,
      rainGain,
      rainBody,
      noiseBuf,
    };

    if (!visInstalled && typeof document !== 'undefined') {
      visInstalled = true;
      document.addEventListener('visibilitychange', () => {
        if (!ctx) return;
        if (document.hidden) {
          wasPlayingBeforeHide = playing;
          if (playing) {
            stopScheduler();
            ctx.suspend().catch(() => {});
          }
        } else if (wasPlayingBeforeHide && playing) {
          ctx.resume().then(() => {
            if (playing) startScheduler();
          }).catch(() => {});
        }
      });
    }
  }

  function makePanner(panVal) {
    if (!ctx.createStereoPanner) return null;
    const p = ctx.createStereoPanner();
    p.pan.value = clamp(panVal, -0.85, 0.85);
    return p;
  }

  // ── Voice 1: Studio-Warm Rhodes Electric Piano ────────────────────────────
  function playRhodesNote(midi, time, dur, vel = 0.16, panVal = 0) {
    if (!ctx || !nodes) return;
    const freq = midiToFreq(midi);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    // Subtle warm 2nd harmonic
    const harm = ctx.createOscillator();
    harm.type = 'sine';
    harm.frequency.setValueAtTime(freq * 2, time);
    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.13, time);
    harmGain.gain.exponentialRampToValueAtTime(0.015, time + Math.min(dur, 1.2));

    // Gentle FM bell-tine transient (authentic Rhodes warmth, never harsh)
    const mod = ctx.createOscillator();
    mod.type = 'sine';
    mod.frequency.setValueAtTime(freq * 3, time);
    const modGain = ctx.createGain();
    modGain.gain.setValueAtTime(freq * 0.42 * vel, time);
    modGain.gain.exponentialRampToValueAtTime(0.01, time + 0.19);
    mod.connect(modGain);
    modGain.connect(osc.frequency);

    const toneLPF = ctx.createBiquadFilter();
    toneLPF.type = 'lowpass';
    toneLPF.frequency.setValueAtTime(lerp(1450, 2900, yearBlend), time);
    toneLPF.Q.value = 0.5;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(vel, time + 0.016);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0008, vel * 0.48), time + dur * 0.55);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.52);

    osc.connect(toneLPF);
    harm.connect(harmGain);
    harmGain.connect(toneLPF);
    toneLPF.connect(env);

    const panner = makePanner(panVal);
    if (panner) {
      env.connect(panner);
      panner.connect(nodes.dryBus);
      panner.connect(nodes.reverbSend);
    } else {
      env.connect(nodes.dryBus);
      env.connect(nodes.reverbSend);
    }

    const stopAt = time + dur + 0.6;
    osc.start(time);
    harm.start(time);
    mod.start(time);
    osc.stop(stopAt);
    harm.stop(stopAt);
    mod.stop(stopAt);
  }

  function playRhodesChord(midiNotes, time, dur, vel = 0.12) {
    const n = midiNotes.length;
    midiNotes.forEach((m, idx) => {
      const strum = idx * 0.016; // gentle human hand roll
      const pan = n > 1 ? lerp(-0.32, 0.32, idx / (n - 1)) : 0;
      playRhodesNote(m, time + strum, dur, vel * lerp(0.92, 1.05, idx / Math.max(1, n - 1)), pan);
    });
  }

  // ── Voice 2: Nusantara Pentatonic Saron / Marimba Bell ────────────────────
  function playNusantaraBell(midi, time, vel = 0.12, panVal = 0.15) {
    if (!ctx || !nodes) return;
    const freq = midiToFreq(midi);

    const fund = ctx.createOscillator();
    fund.type = 'sine';
    fund.frequency.setValueAtTime(freq, time);

    // Woody marimba overtone (fast decay)
    const wood = ctx.createOscillator();
    wood.type = 'sine';
    wood.frequency.setValueAtTime(freq * 3.98, time);
    const woodGain = ctx.createGain();
    woodGain.gain.setValueAtTime(vel * 0.22, time);
    woodGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.09);

    // Delicate saron shimmer partial
    const shimmer = ctx.createOscillator();
    shimmer.type = 'sine';
    shimmer.frequency.setValueAtTime(freq * 2.756, time);
    const shimGain = ctx.createGain();
    shimGain.gain.setValueAtTime(vel * 0.075, time);
    shimGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.28);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(vel, time + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 1.38);

    fund.connect(env);
    wood.connect(woodGain);
    woodGain.connect(env);
    shimmer.connect(shimGain);
    shimGain.connect(env);

    const panner = makePanner(panVal);
    if (panner) {
      env.connect(panner);
      panner.connect(nodes.dryBus);
      panner.connect(nodes.reverbSend);
      panner.connect(nodes.delaySend);
    } else {
      env.connect(nodes.dryBus);
      env.connect(nodes.reverbSend);
      env.connect(nodes.delaySend);
    }

    const stopAt = time + 1.48;
    fund.start(time);
    wood.start(time);
    shimmer.start(time);
    fund.stop(stopAt);
    wood.stop(stopAt);
    shimmer.stop(stopAt);
  }

  // ── Voice 3: Warm Upright / Sub Bass ──────────────────────────────────────
  function playWarmBass(midi, time, dur, vel = 0.22) {
    if (!ctx || !nodes) return;
    const freq = midiToFreq(midi);

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, time);

    const body = ctx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(freq, time);
    const bodyLPF = ctx.createBiquadFilter();
    bodyLPF.type = 'lowpass';
    bodyLPF.frequency.setValueAtTime(340, time);
    const bodyGain = ctx.createGain();
    bodyGain.gain.value = 0.28;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(vel, time + 0.022);
    env.gain.exponentialRampToValueAtTime(Math.max(0.001, vel * 0.55), time + dur * 0.6);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.24);

    sub.connect(env);
    body.connect(bodyLPF);
    bodyLPF.connect(bodyGain);
    bodyGain.connect(env);
    env.connect(nodes.dryBus);

    const stopAt = time + dur + 0.32;
    sub.start(time);
    body.start(time);
    sub.stop(stopAt);
    body.stop(stopAt);
  }

  // ── Voice 4: Whisper-Quiet Organic Woodblock & Brush Pulse (2036/Dusk) ────
  function playWoodPulse(time, accent = false, vel = 0.045) {
    if (!ctx || !nodes || vel <= 0.002) return;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const startHz = accent ? 780 : 620;
    osc.frequency.setValueAtTime(startHz, time);
    osc.frequency.exponentialRampToValueAtTime(startHz * 0.66, time + 0.036);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(vel, time + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.055);

    const panner = makePanner(accent ? -0.18 : 0.22);
    osc.connect(env);
    if (panner) {
      env.connect(panner);
      panner.connect(nodes.dryBus);
      panner.connect(nodes.reverbSend);
    } else {
      env.connect(nodes.dryBus);
    }

    osc.start(time);
    osc.stop(time + 0.07);
  }

  function playBrushTap(time, vel = 0.024) {
    if (!ctx || !nodes || vel <= 0.002) return;
    const src = ctx.createBufferSource();
    src.buffer = nodes.noiseBuf;
    const offset = Math.random() * 2.2;

    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 4600;
    hp.Q.value = 1.4;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(vel, time + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.065);

    src.connect(hp);
    hp.connect(env);
    env.connect(nodes.dryBus);

    src.start(time, offset, 0.09);
  }

  // ── Voice 5: Lush Airy Harmonic Pad (Still City / Dawn Glue) ──────────────
  function playPadChord(midiNotes, time, dur, vel = 0.048) {
    if (!ctx || !nodes) return;
    midiNotes.forEach((m, idx) => {
      const freq = midiToFreq(m);
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      oscA.type = 'sine';
      oscB.type = 'triangle';
      oscA.frequency.setValueAtTime(freq, time);
      oscB.frequency.setValueAtTime(freq * 1.003, time);

      const lpf = ctx.createBiquadFilter();
      lpf.type = 'lowpass';
      lpf.frequency.value = 1050;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, time);
      env.gain.linearRampToValueAtTime(vel, time + Math.min(1.1, dur * 0.35));
      env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 1.2);

      oscA.connect(lpf);
      oscB.connect(lpf);
      lpf.connect(env);

      const panner = makePanner(idx % 2 === 0 ? -0.35 : 0.35);
      if (panner) {
        env.connect(panner);
        panner.connect(nodes.reverbSend);
        panner.connect(nodes.dryBus);
      } else {
        env.connect(nodes.reverbSend);
      }

      const stopAt = time + dur + 1.3;
      oscA.start(time);
      oscB.start(time);
      oscA.stop(stopAt);
      oscB.stop(stopAt);
    });
  }

  // ── Lookahead Musical Step Scheduler (16 steps = 1 bar) ───────────────────
  function scheduleStep(stepInBar, barNum, time, stepDur) {
    const voicing = getChordVoicing(trackId, yearBlend, barNum);
    const barDur = stepDur * 16;

    // 1. Chords & Pads
    if (trackId === 'ambient') {
      // Spacious 2-bar swells on even bars + gentle solitary Rhodes droplets
      if (stepInBar === 0 && barNum % 2 === 0) {
        playPadChord(voicing.chord, time, barDur * 1.85, 0.046);
        playWarmBass(voicing.bass, time, barDur * 1.5, 0.15);
      }
      if (stepInBar === 6 && barNum % 2 === 1) {
        playRhodesNote(voicing.chord[2], time, barDur * 0.7, 0.085, -0.2);
      }
    } else if (trackId === 'dusk') {
      // Cozy lo-fi Rhodes comping on beat 1 and syncopated "and" of beat 2 (step 6)
      if (stepInBar === 0) {
        playRhodesChord(voicing.chord, time, stepDur * 5.6, 0.115);
        playWarmBass(voicing.bass, time, stepDur * 7.2, 0.21);
      } else if (stepInBar === 6) {
        playRhodesChord(voicing.chord.slice(1), time, stepDur * 8.5, 0.082);
      } else if (stepInBar === 8) {
        playWarmBass(voicing.bass + 7, time, stepDur * 6.5, 0.145);
      }
    } else {
      // Dawn Over Klang Valley (morphs smoothly 2026 -> 2036)
      const isSunlit = voicing.key === 'dawn2036';
      if (stepInBar === 0) {
        playRhodesChord(voicing.chord, time, barDur * (isSunlit ? 0.85 : 0.96), isSunlit ? 0.115 : 0.10);
        playWarmBass(voicing.bass, time, stepDur * (isSunlit ? 7.4 : 13.5), isSunlit ? 0.21 : 0.17);
        if (isSunlit && barNum % 2 === 0) {
          playPadChord(voicing.chord.slice(0, 3), time, barDur * 1.6, 0.028 * yearBlend);
        }
      } else if (isSunlit && stepInBar === 8) {
        // Gentle buoyant beat-3 bass lift & upper Rhodes shimmer in 2036
        playWarmBass(voicing.bass + 12, time, stepDur * 6.5, 0.135);
        playRhodesNote(voicing.chord[3], time, stepDur * 6, 0.072, 0.24);
      } else if (!isSunlit && stepInBar === 10) {
        // Wistful quiet upper-note echo in 2026
        playRhodesNote(voicing.chord[3], time, stepDur * 5, 0.065, -0.22);
      }
    }

    // 2. Nusantara Pentatonic Saron / Marimba Counter-Melody
    const motifSet = MELODY_MOTIFS[voicing.key] || MELODY_MOTIFS.dawn2036;
    const motif = motifSet[barNum % motifSet.length];
    const scaleIdx = motif[stepInBar];
    if (scaleIdx >= 0 && scaleIdx < PENTATONIC_D_MAJOR.length) {
      const midi = PENTATONIC_D_MAJOR[scaleIdx];
      const bellVel = trackId === 'ambient'
        ? 0.08
        : trackId === 'dusk'
          ? 0.095
          : lerp(0.072, 0.115, yearBlend);
      const pan = Math.sin((barNum * 16 + stepInBar) * 0.7) * 0.42;
      playNusantaraBell(midi, time, bellVel, pan);
    }

    // 3. Soft Organic Woodblock & Brush Pulse (rests in 2026 & Still City; breathes gently in 2036 / Dusk)
    if (trackId !== 'ambient') {
      const pulseAmount = trackId === 'dusk' ? 0.72 : clamp((yearBlend - 0.35) / 0.65, 0, 1);
      if (pulseAmount > 0.05) {
        if (stepInBar === 0 || stepInBar === 10) {
          playWoodPulse(time, stepInBar === 0, 0.036 * pulseAmount);
        }
        if (stepInBar === 4 || stepInBar === 12) {
          playBrushTap(time, 0.022 * pulseAmount);
        }
        if (stepInBar === 14 && trackId === 'dusk') {
          playBrushTap(time, 0.013 * pulseAmount);
        }
      }
    }
  }

  function schedulerTick() {
    if (!playing || !ctx || ctx.state !== 'running') return;
    const lookahead = 0.24;
    while (nextStepTime < ctx.currentTime + lookahead) {
      const stepDur = (60 / currentBpm()) / 4; // 16th note
      // Subtle human swing on off-beat 16ths in Dusk
      const swingOffset = (trackId === 'dusk' && (stepIndex % 2 === 1)) ? stepDur * 0.12 : 0;
      scheduleStep(stepIndex % 16, barIndex, nextStepTime + swingOffset, stepDur);
      nextStepTime += stepDur;
      stepIndex++;
      if (stepIndex % 16 === 0) barIndex++;
    }
  }

  function startScheduler() {
    if (schedTimer || !ctx) return;
    nextStepTime = ctx.currentTime + 0.06;
    schedTimer = window.setInterval(schedulerTick, 85);
    schedulerTick();
  }

  function stopScheduler() {
    if (schedTimer) {
      window.clearInterval(schedTimer);
      schedTimer = 0;
    }
  }

  function applyAtmosphere(rampSec = 0.35) {
    if (!ctx || !nodes) return;
    const now = ctx.currentTime;
    const baseCut = TOD_CUTOFF[timeOfDay] || 6400;
    const targetCut = trackId === 'ambient'
      ? Math.min(baseCut, 4400)
      : lerp(baseCut * 0.78, baseCut, yearBlend);
    nodes.masterLPF.frequency.cancelScheduledValues(now);
    nodes.masterLPF.frequency.setTargetAtTime(targetCut, now, rampSec);

    // Optional soft Hujan canopy rain bed (secondary, never overpowers music)
    const targetRain = playing ? clamp(rainIntensity, 0, 1) * 0.072 : 0.0001;
    nodes.rainGain.gain.cancelScheduledValues(now);
    nodes.rainGain.gain.setTargetAtTime(Math.max(0.0001, targetRain), now, 0.4);
  }

  // ── Public API ────────────────────────────────────────────────────────────
  function start() {
    if (typeof window === 'undefined') return false;
    buildGraph();
    if (!ctx || !nodes) return false;
    playing = true;
    ctx.resume().then(() => {
      if (!playing) return;
      const now = ctx.currentTime;
      nodes.masterGain.gain.cancelScheduledValues(now);
      nodes.masterGain.gain.setValueAtTime(Math.max(0.0001, nodes.masterGain.gain.value), now);
      nodes.masterGain.gain.linearRampToValueAtTime(clamp(volume, 0, 1) * 0.85, now + 0.75);
      applyAtmosphere(0.3);
      startScheduler();
    }).catch(() => {});
    return true;
  }

  function stop() {
    playing = false;
    stopScheduler();
    if (!ctx || !nodes) return;
    const now = ctx.currentTime;
    nodes.masterGain.gain.cancelScheduledValues(now);
    nodes.masterGain.gain.setValueAtTime(Math.max(0.0001, nodes.masterGain.gain.value), now);
    nodes.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.38);
    nodes.rainGain.gain.cancelScheduledValues(now);
    nodes.rainGain.gain.setTargetAtTime(0.0001, now, 0.14);
    window.setTimeout(() => {
      if (!playing && ctx && ctx.state === 'running') {
        ctx.suspend().catch(() => {});
      }
    }, 450);
  }

  function toggle() {
    if (playing) {
      stop();
      return false;
    }
    return start();
  }

  function isPlaying() {
    return playing;
  }

  function setTrack(id) {
    const found = TRACKS.find((t) => t.id === id);
    if (!found) return trackId;
    trackId = found.id;
    // Align nicely to start of next bar if already playing
    if (playing && ctx) {
      stepIndex = 0;
      barIndex = 0;
      applyAtmosphere(0.4);
    }
    return trackId;
  }

  function getTrack() {
    return trackId;
  }

  function setYearBlend(blend) {
    yearBlend = clamp(Number(blend) || 0, 0, 1);
    applyAtmosphere(0.45);
  }

  function setTimeOfDay(tod) {
    if (TOD_CUTOFF[tod]) {
      timeOfDay = tod;
      applyAtmosphere(0.5);
    }
  }

  function setRain(intensity) {
    rainIntensity = clamp(Number(intensity) || 0, 0, 1);
    applyAtmosphere(0.35);
  }

  function setVolume(vol) {
    volume = clamp(Number(vol) || 0, 0, 1);
    if (ctx && nodes && playing) {
      nodes.masterGain.gain.setTargetAtTime(volume * 0.85, ctx.currentTime, 0.12);
    }
  }

  function playCue(type) {
    if (!playing || !ctx || !nodes || ctx.state !== 'running') return;
    const now = ctx.currentTime + 0.01;
    if (type === 'layer-on') {
      // Sparkling rising pentatonic 5th (D5 -> A5)
      playNusantaraBell(74, now, 0.10, -0.15);
      playNusantaraBell(81, now + 0.075, 0.085, 0.18);
    } else if (type === 'layer-off') {
      // Soft descending 4th (A4 -> E4)
      playNusantaraBell(69, now, 0.075, 0.12);
      playNusantaraBell(64, now + 0.07, 0.065, -0.12);
    } else if (type === 'fly') {
      // Warm airy 3-note Rhodes/bell arpeggio
      playRhodesNote(62, now, 0.65, 0.08, -0.22);
      playRhodesNote(66, now + 0.06, 0.7, 0.08, 0);
      playNusantaraBell(69, now + 0.12, 0.085, 0.24);
    } else if (type === 'stamp') {
      // Celebratory sunlit Dmaj9 chime
      [74, 78, 81, 86].forEach((m, i) => {
        playNusantaraBell(m, now + i * 0.065, 0.095, lerp(-0.3, 0.3, i / 3));
      });
    } else if (type === 'race') {
      // Crisp 2-tap woodblock + bright starting bell
      playWoodPulse(now, false, 0.05);
      playWoodPulse(now + 0.11, true, 0.06);
      playNusantaraBell(74, now + 0.22, 0.11, 0);
    } else if (type === 'xray') {
      // Warm resonant subterranean glass chord (D3 + A3 + F#4 + A4)
      playWarmBass(50, now, 1.1, 0.16);
      playRhodesNote(57, now + 0.04, 1.0, 0.08, -0.2);
      playNusantaraBell(66, now + 0.09, 0.085, 0.22);
    }
  }

  function getVisualizerBars(count = 5) {
    const n = Math.max(1, Math.min(16, Math.floor(count)));
    if (!playing || !nodes || !nodes.analyser || !analyserBuf) {
      // Calm resting bars when muted
      return Array.from({ length: n }, (_, i) => Number((0.18 + (i % 2) * 0.08).toFixed(2)));
    }
    nodes.analyser.getByteFrequencyData(analyserBuf);
    const out = [];
    const usable = Math.min(analyserBuf.length, 20);
    for (let i = 0; i < n; i++) {
      const start = Math.floor((i / n) * usable);
      const end = Math.max(start + 1, Math.floor(((i + 1) / n) * usable));
      let sum = 0;
      for (let b = start; b < end; b++) sum += analyserBuf[b];
      const avg = sum / ((end - start) * 255);
      out.push(Number(clamp(0.18 + avg * 1.15, 0.15, 1.0).toFixed(3)));
    }
    return out;
  }

  function getMoodCaption() {
    const meta = TRACKS.find((t) => t.id === trackId) || TRACKS[0];
    const is2036 = yearBlend >= 0.48;
    const rainTag = rainIntensity > 0.2 ? ' · soft Hujan bed' : '';

    let mood = meta.mood;
    let dbLabel = is2036 ? '~61 dB* · Calm 2036 corridor' : '~84 dB* · 2026 highway edge';

    if (trackId === 'dawn') {
      mood = is2036
        ? `Sunlit Dmaj9 & Nusantara bells${rainTag}`
        : `Reflective Bm9 chords · 2026${rainTag}`;
    } else if (trackId === 'dusk') {
      mood = `Warm Kaki Lima Rhodes & saron${rainTag}`;
      if (timeOfDay === 'night' || timeOfDay === 'golden') {
        dbLabel = is2036 ? '~59 dB* · Evening pasar malam' : '~79 dB* · Dusk rush hour';
      }
    } else if (trackId === 'ambient') {
      mood = `Still City pads for reading${rainTag}`;
      dbLabel = is2036 ? '~56 dB* · Quiet shaded walkway' : '~76 dB* · Distant road hum';
    }

    if (rainIntensity > 0.2) {
      dbLabel = is2036 ? '~56 dB* · Rain on shaded canopy' : '~74 dB* · Exposed kerb downpour';
    }

    return {
      trackId: meta.id,
      trackTitle: meta.title,
      mood,
      dbLabel,
      playing,
      illustrative: true,
    };
  }

  return {
    TRACKS,
    start,
    stop,
    toggle,
    isPlaying,
    setTrack,
    getTrack,
    setYearBlend,
    setTimeOfDay,
    setRain,
    setVolume,
    playCue,
    getVisualizerBars,
    getMoodCaption,
  };
}

export const MusicEngine = createMusicEngine();

if (typeof window !== 'undefined') {
  window.JalanKitaMusic = MusicEngine;
}

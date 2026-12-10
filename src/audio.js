/* ==========================================================================
   JALAN KITA — Procedural Web Audio Soundscape Engine (Slice 3A)
   Zero audio file assets · Soft master limiter · 0% CPU when muted/hidden
   100% backwards-compatible with ManifestoAudio API in src/app.js & whimsy.js
   ========================================================================== */

const AudioCtx = typeof window !== 'undefined'
  ? (window.AudioContext || window.webkitAudioContext)
  : null;

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const lerp = (a, b, t) => a + (b - a) * t;

const STAGE_ALIASES = {
  'stage-widen': 'widen',
  widen: 'widen',
  'stage-highways': 'highways',
  highways: 'highways',
  'highways-reimagined': 'highways',
  'stage-underdeck': 'deck',
  underdeck: 'deck',
  deck: 'deck',
  'stage-skyline': 'skyline',
  skyline: 'skyline',
  'goal-1': 'lane',
  lane: 'lane',
  'phase-1': 'lane',
  'stage-stops': 'stops',
  stops: 'stops',
  'stage-underline': 'under',
  underline: 'under',
  under: 'under',
  'goal-2': 'station',
  station: 'station',
  'phase-2': 'station',
  'stage-transit': 'transit',
  transit: 'transit',
  'stage-bridges': 'bridges',
  bridges: 'bridges',
  'goal-3': 'crossing',
  crossing: 'crossing',
  'phase-3': 'crossing',
  'stage-jalan': 'jalan',
  jalan: 'jalan',
  'goal-shared': 'shared',
  shared: 'shared',
  'shared-spaces': 'shared',
  'stage-connect': 'connect',
  connect: 'connect',
  'phase-4': 'showcase',
  'city-showcase': 'showcase',
  showcase: 'showcase',
};

function normalizeStageKey(rawKey) {
  if (!rawKey) return null;
  const cleaned = String(rawKey).trim().toLowerCase().replace(/^#/, '');
  return STAGE_ALIASES[cleaned] || cleaned || null;
}

function createAudioEngine() {
  let enabled = false;
  let started = false;
  let currentLevel = 0; // 0 = 2026 jam, 1 = 2036 calm
  let compare2026 = false;
  let stageKey = null;
  let stageFactor = null;
  let rainIntensity = 0;
  let timeOfDayHour = null;
  let splitWipeRatio = null;
  let timelapseYear = null;
  let lastTimelapseInt = null;

  // Web Audio nodes (lazy-initialized on first explicit start)
  let ctx = null;
  let limiter = null;
  let masterGain = null;

  // 2026 highway & kapcai layer
  let trafficGain = null;
  let trafficFilter = null;
  let kapcaiGain = null;
  let kapcaiFilter = null;
  let kapcaiOscA = null;
  let kapcaiOscB = null;
  let deckRumbleGain = null;

  // 2036 calm, electric bus & breeze layer
  let calmGain = null;
  let breezeGain = null;
  let breezeFilter = null;
  let railHumGain = null;
  let busHumGain = null;

  // Stage-reactive acoustic layers (underdeck river + transit subterranean warmth)
  let riverGain = null;
  let transitResGain = null;
  let transitDelay = null;
  let transitDelayFb = null;

  // Rain layer (exposed downpour hiss vs warm sheltered zinc/canopy patter)
  let rainExposedGain = null;
  let rainCanopyGain = null;
  let rainZincGain = null;

  // Evening 2036 pasar malam / mamak warm murmur (procedural, zero external assets)
  let eveningMurmurGain = null;

  let hornTimer = null;
  let birdTimer = null;
  let railClackTimer = null;
  let suspendTimer = null;
  let visibilityBound = false;

  function effectiveCalm() {
    if (splitWipeRatio !== null) return clamp(1 - splitWipeRatio, 0, 1);
    if (timelapseYear !== null) return clamp((timelapseYear - 2026) / 10, 0, 1);
    if (compare2026) return 0;
    if (stageKey === 'widen') return 0;
    if (stageFactor !== null) return clamp(stageFactor, 0, 1);
    return clamp(currentLevel, 0, 1);
  }

  function computeAcousticState() {
    const calm = effectiveCalm();
    const is2026 = calm < 0.45;
    const mode = is2026 ? '2026' : '2036';
    const rainActive = rainIntensity > 0.25;
    const isEvening = timeOfDayHour !== null && timeOfDayHour >= 19;

    if (splitWipeRatio !== null) {
      const db = Math.round(lerp(84, 61, calm));
      return {
        db,
        label: 'Split 2026 | 2036',
        caption: `Live acoustic blend · ${Math.round(splitWipeRatio * 100)}% 2026 roar / ${Math.round(calm * 100)}% 2036 calm`,
        mode: splitWipeRatio > 0.55 ? '2026' : '2036',
        illustrative: true,
        rain: rainActive,
        stage: stageKey,
      };
    }

    if (timelapseYear !== null) {
      const yr = Math.round(timelapseYear);
      let label = `Build ${yr} · Mature canopies`;
      let caption = 'Cranes gone · full rain-tree shade, electric buses & evening life';
      let db = 60;
      if (timelapseYear < 2028) {
        label = `Build ${yr} · Paint & enforcement`;
        caption = 'Shoulder cones & cobalt lane paint · zero full highway shutdowns';
        db = 79;
      } else if (timelapseYear < 2030) {
        label = `Build ${yr} · Shelters & noise walls`;
        caption = '1.2 m green barriers, island stops & footbridge lifts rising';
        db = 72;
      } else if (timelapseYear < 2033) {
        label = `Build ${yr} · Station cities & cranes`;
        caption = 'Tower cranes over old car parks · saplings & river banks taking root';
        db = 67;
      }
      return {
        db,
        label,
        caption,
        mode: timelapseYear < 2029 ? '2026' : '2036',
        illustrative: true,
        rain: rainActive,
        stage: stageKey,
      };
    }

    let db2026 = 84;
    let db2036 = 61;
    let label2026 = 'Highway edge · 2026';
    let label2036 = 'Behind green noise wall · 2036';
    let caption2026 = 'Heavy traffic roar, kapcai exhaust & distant horns';
    let caption2036 = '1.2 m greened noise wall · soft electric bus hum & birds';

    if (rainActive) {
      db2026 = stageKey === 'stops' || stageKey === 'crossing' ? 74 : 81;
      db2036 = 56;
      label2026 = 'Rain on exposed kerb · 2026';
      label2036 = 'Rain on zinc canopy · 2036';
      caption2026 = '4:30 p.m. downpour on exposed kerb & harsh road spray';
      caption2036 = 'Dry covered walkway · warm tropical rain on zinc canopy roof';
    } else if (isEvening && !is2026) {
      db2026 = 80;
      db2036 = 59;
      label2036 = 'Evening pasar malam · 2036';
      caption2036 = 'Warm lanterns, gentle mamak & kaki lima murmur, calm electric buses';
    } else if (stageKey === 'widen') {
      db2026 = 86;
      db2036 = 86;
      label2026 = 'Widened highway · 2026';
      label2036 = 'Widened highway · 2026';
      caption2026 = 'More lanes filled again · bumper-to-bumper horns';
      caption2036 = 'More lanes filled again · bumper-to-bumper horns';
    } else if (stageKey === 'deck') {
      db2026 = 83;
      db2036 = 58;
      label2026 = 'Under concrete flyover · 2026';
      label2036 = 'Daylit river park · 2036';
      caption2026 = 'Overhead highway rumble echoing off raw concrete';
      caption2036 = 'River flow & shaded path under acoustic soffit';
    } else if (stageKey === 'transit') {
      db2026 = 79;
      db2036 = 54;
      label2026 = 'Surface arterial jam · 2026';
      label2036 = 'Subterranean concourse · 2036';
      caption2026 = 'Idling traffic & exhaust at street level';
      caption2036 = 'Warm acoustic station hall · electric rail glide';
    } else if (stageKey === 'crossing' || stageKey === 'jalan' || stageKey === 'shared') {
      db2026 = 78;
      db2036 = 55;
      label2026 = 'Fast 50 km/h street · 2026';
      label2036 = '30 km/h people street · 2036';
      caption2026 = 'Unchecked cut-through traffic & engine noise';
      caption2036 = 'Calm tropical breeze, koel calls & safe crossing';
    } else if (stageKey === 'stops' || stageKey === 'under') {
      db2026 = 82;
      db2036 = 60;
      label2026 = 'Uncovered kerbside · 2026';
      label2036 = 'Shaded transit corridor · 2036';
      caption2026 = 'Passing exhaust & honking at bare kerb';
      caption2036 = 'Acoustic barrier & calm electric bus approach';
    } else if (stageKey === 'station' || stageKey === 'bridges' || stageKey === 'connect') {
      db2026 = 81;
      db2036 = 59;
      label2026 = 'Car-park perimeter · 2026';
      label2036 = 'Walkable station plaza · 2036';
      caption2026 = 'Surface tarmac heat, idling cars & feeder horns';
      caption2036 = 'Tree-lined plaza · quiet electric feeders & birds';
    }

    const db = Math.round(lerp(db2026, db2036, calm));
    return {
      db,
      label: is2026 ? label2026 : label2036,
      caption: is2026 ? caption2026 : caption2036,
      mode,
      illustrative: true,
      rain: rainActive,
      stage: stageKey,
    };
  }

  if (!AudioCtx) {
    return {
      start: () => false,
      toggle: () => false,
      setProgress(prettyRatio) {
        currentLevel = clamp(Number(prettyRatio) || 0, 0, 1);
      },
      setCompareOverride(is2026) {
        compare2026 = Boolean(is2026);
      },
      setStage(key, factor = null) {
        stageKey = normalizeStageKey(key);
        stageFactor = typeof factor === 'number' && !Number.isNaN(factor)
          ? clamp(factor, 0, 1)
          : null;
      },
      setRain(intensity) {
        rainIntensity = clamp(Number(intensity) || 0, 0, 1);
      },
      setTimeOfDay(hour) {
        timeOfDayHour = typeof hour === 'number' && !Number.isNaN(hour) ? clamp(hour, 0, 24) : null;
      },
      setSplitWipeAudio(ratio) {
        splitWipeRatio = typeof ratio === 'number' && !Number.isNaN(ratio) ? clamp(ratio, 0, 1) : null;
      },
      setTimelapsePhase(year) {
        timelapseYear = typeof year === 'number' && !Number.isNaN(year) ? clamp(year, 2026, 2036) : null;
      },
      getAcousticState: computeAcousticState,
      isEnabled: () => false,
      playChime: () => {},
      playHorn: () => {},
    };
  }

  function createNoiseBuffer(audioCtx, seconds, mode) {
    const length = Math.floor(audioCtx.sampleRate * seconds);
    const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (mode === 'brown') {
        last = (last + 0.03 * white) / 1.03;
        data[i] = last * 3.1;
      } else if (mode === 'pink') {
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.96300 * b1 + white * 0.2965164;
        b2 = 0.57000 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.16;
      } else {
        last = 0.85 * last + 0.15 * white;
        data[i] = last * 1.75;
      }
    }
    return buffer;
  }

  function canPlaySfx() {
    return Boolean(enabled && ctx && masterGain && !document.hidden && ctx.state === 'running');
  }

  function playDistantHorn(intensity) {
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;
    const dur = 0.2 + Math.random() * 0.24;
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 600 + Math.random() * 150;
    f.Q.value = 2.3;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    const base = Math.random() > 0.5 ? 392 : 415;
    osc1.frequency.value = base;
    osc2.frequency.value = base * 1.25;

    const vol = 0.03 * clamp(intensity, 0, 1);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.024);
    g.gain.setValueAtTime(vol, now + dur - 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc1.connect(f);
    osc2.connect(f);
    f.connect(g);
    g.connect(masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + 0.02);
    osc2.stop(now + dur + 0.02);
    osc1.onended = () => {
      osc1.disconnect();
      osc2.disconnect();
      f.disconnect();
      g.disconnect();
    };
  }

  function playPledgeChime() {
    const now = ctx.currentTime;
    // Warm 3-note rising Malaysian LRT/MRT station chime (C5 -> E5 -> G5)
    const notes = [523.25, 659.25, 783.99];
    const step = 0.13;

    notes.forEach((freq, i) => {
      const t0 = now + i * step;
      const dur = i === notes.length - 1 ? 0.68 : 0.42;

      const oscFund = ctx.createOscillator();
      const oscOver = ctx.createOscillator();
      const fundGain = ctx.createGain();
      const overGain = ctx.createGain();
      const noteGain = ctx.createGain();

      oscFund.type = 'sine';
      oscFund.frequency.setValueAtTime(freq, t0);

      oscOver.type = 'triangle';
      oscOver.frequency.setValueAtTime(freq * 2, t0);

      fundGain.gain.value = 0.82;
      overGain.gain.value = 0.18;

      noteGain.gain.setValueAtTime(0.0001, t0);
      noteGain.gain.linearRampToValueAtTime(0.06, t0 + 0.015);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      oscFund.connect(fundGain);
      oscOver.connect(overGain);
      fundGain.connect(noteGain);
      overGain.connect(noteGain);
      noteGain.connect(masterGain);

      oscFund.start(t0);
      oscOver.start(t0);
      oscFund.stop(t0 + dur + 0.03);
      oscOver.stop(t0 + dur + 0.03);
      oscFund.onended = () => {
        oscFund.disconnect();
        oscOver.disconnect();
        fundGain.disconnect();
        overGain.disconnect();
        noteGain.disconnect();
      };
    });
  }

  function playTickChime(is2026Toggle = null) {
    const now = ctx.currentTime;
    const dur = 0.036;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = 'triangle';
    // Subtle tactile mechanical transit tick: slightly deeper down-snap for 2026, crisper up-snap for 2036
    if (is2026Toggle === true) {
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(290, now + dur);
    } else if (is2026Toggle === false) {
      osc.frequency.setValueAtTime(580, now);
      osc.frequency.exponentialRampToValueAtTime(840, now + dur);
    } else {
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + dur);
    }

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.026, now + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(g);
    g.connect(masterGain);

    osc.start(now);
    osc.stop(now + dur + 0.01);
    osc.onended = () => {
      osc.disconnect();
      g.disconnect();
    };
  }

  // Gentle Malaysian tropical bird (Asian koel-inspired rising two-syllable call + soft sunbird chirp)
  function playTropicalBird(intensity) {
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;
    const volScale = clamp(intensity, 0, 1) * (1 - rainIntensity * 0.65);
    if (volScale < 0.05) return;

    const isKoel = Math.random() > 0.38;
    if (isKoel) {
      // Iconic soft koel-like "ku-ooo" rising glide (restrained, airy, never piercing)
      const base = 980 + Math.random() * 140;
      const calls = Math.random() > 0.45 ? 2 : 1;
      for (let i = 0; i < calls; i++) {
        const t0 = now + i * 0.56;
        const lift = 1 + i * 0.06;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base * lift, t0);
        osc.frequency.exponentialRampToValueAtTime(base * 1.16 * lift, t0 + 0.09);
        osc.frequency.exponentialRampToValueAtTime(base * 1.44 * lift, t0 + 0.34);

        const vol = 0.014 * volScale;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(vol * 0.7, t0 + 0.04);
        g.gain.linearRampToValueAtTime(vol, t0 + 0.16);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.38);

        osc.connect(g);
        g.connect(masterGain);
        osc.start(t0);
        osc.stop(t0 + 0.4);
        osc.onended = () => {
          osc.disconnect();
          g.disconnect();
        };
      }
      return;
    }

    // Soft distant garden bird double chirp
    const notes = [1760, 1975, 2093, 2349];
    const startFreq = notes[Math.floor(Math.random() * notes.length)];
    const chirpCount = Math.random() > 0.45 ? 2 : 1;
    for (let i = 0; i < chirpCount; i++) {
      const t0 = now + i * 0.16;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startFreq, t0);
      osc.frequency.exponentialRampToValueAtTime(startFreq * 1.16, t0 + 0.06);
      osc.frequency.exponentialRampToValueAtTime(startFreq * 0.94, t0 + 0.12);

      const vol = 0.015 * volScale;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.13);

      osc.connect(g);
      g.connect(masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.15);
      osc.onended = () => {
        osc.disconnect();
        g.disconnect();
      };
    }
  }

  function playRailJointClack(intensity) {
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;
    const vol = 0.022 * clamp(intensity, 0, 1);
    // Rhythmic double-tap "ka-clack" as bogies cross rail expansion joint
    [0, 0.165].forEach((offset, idx) => {
      const t0 = now + offset;
      const dur = 0.048;
      const osc = ctx.createOscillator();
      const filt = ctx.createBiquadFilter();
      const g = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(idx === 0 ? 195 : 230, t0);
      osc.frequency.exponentialRampToValueAtTime(84, t0 + dur);

      filt.type = 'bandpass';
      filt.frequency.value = idx === 0 ? 520 : 680;
      filt.Q.value = 1.9;

      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol * (idx === 0 ? 0.85 : 1), t0 + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      osc.connect(filt);
      filt.connect(g);
      g.connect(masterGain);
      osc.start(t0);
      osc.stop(t0 + dur + 0.01);
      osc.onended = () => {
        osc.disconnect();
        filt.disconnect();
        g.disconnect();
      };
    });
  }

  function playConstructionTick() {
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;
    const dur = 0.028;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(410, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.018, now + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.01);
    osc.onended = () => {
      osc.disconnect();
      g.disconnect();
    };
  }

  function clearAmbientTimers() {
    clearTimeout(hornTimer);
    clearTimeout(birdTimer);
    clearTimeout(railClackTimer);
    hornTimer = null;
    birdTimer = null;
    railClackTimer = null;
  }

  function scheduleHorn() {
    clearTimeout(hornTimer);
    hornTimer = null;
    if (!enabled || document.hidden) return;
    const isWiden = stageKey === 'widen';
    const delay = isWiden
      ? (1300 + Math.random() * 1700)
      : (2600 + Math.random() * 4100);
    hornTimer = setTimeout(() => {
      hornTimer = null;
      if (!enabled || document.hidden) return;
      const calm = effectiveCalm();
      if (ctx && ctx.state === 'running' && calm < 0.44) {
        const boost = isWiden ? 1.15 : 1;
        playDistantHorn(clamp((1 - calm / 0.44) * boost, 0, 1));
      }
      scheduleHorn();
    }, delay);
  }

  function scheduleBird() {
    clearTimeout(birdTimer);
    birdTimer = null;
    if (!enabled || document.hidden) return;
    const delay = 2800 + Math.random() * 4400;
    birdTimer = setTimeout(() => {
      birdTimer = null;
      if (!enabled || document.hidden) return;
      const calm = effectiveCalm();
      // No birds underground in subterranean transit station
      if (ctx && ctx.state === 'running' && calm > 0.5 && stageKey !== 'transit') {
        playTropicalBird((calm - 0.5) / 0.5);
      }
      scheduleBird();
    }, delay);
  }

  function scheduleRailClack() {
    clearTimeout(railClackTimer);
    railClackTimer = null;
    if (!enabled || document.hidden) return;
    const delay = 1850 + Math.random() * 850;
    railClackTimer = setTimeout(() => {
      railClackTimer = null;
      if (!enabled || document.hidden) return;
      const calm = effectiveCalm();
      const onTransit = stageKey === 'transit' || stageKey === 'dream-transit';
      if (ctx && ctx.state === 'running' && onTransit && calm > 0.45) {
        playRailJointClack((calm - 0.45) / 0.55);
      }
      scheduleRailClack();
    }, delay);
  }

  function syncTimers() {
    if (enabled && started && !document.hidden) {
      if (!hornTimer) scheduleHorn();
      if (!birdTimer) scheduleBird();
      if (!railClackTimer) scheduleRailClack();
    } else {
      clearAmbientTimers();
    }
  }

  function setSmoothParam(param, value, now, tau) {
    param.cancelScheduledValues(now);
    param.setTargetAtTime(value, now, tau);
  }

  function initGraph() {
    if (ctx) return;
    ctx = new AudioCtx();

    // Soft master limiter so transients never clip
    limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -8;
    limiter.knee.value = 10;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.004;
    limiter.release.value = 0.12;
    limiter.connect(ctx.destination);

    masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;
    masterGain.connect(limiter);

    const brownBuf = createNoiseBuffer(ctx, 4, 'brown');
    const softBuf = createNoiseBuffer(ctx, 5, 'soft');
    const pinkBuf = createNoiseBuffer(ctx, 4, 'pink');

    // 1. 2026 Heavy highway rumble
    const brownSrc = ctx.createBufferSource();
    brownSrc.buffer = brownBuf;
    brownSrc.loop = true;

    trafficFilter = ctx.createBiquadFilter();
    trafficFilter.type = 'lowpass';
    trafficFilter.frequency.value = 780;
    trafficFilter.Q.value = 0.7;

    trafficGain = ctx.createGain();
    trafficGain.gain.value = 0.34;

    brownSrc.connect(trafficFilter);
    trafficFilter.connect(trafficGain);
    trafficGain.connect(masterGain);
    brownSrc.start();

    // 2. 2026 Under-deck heavy concrete overhead rumble
    const deckFilter = ctx.createBiquadFilter();
    deckFilter.type = 'lowpass';
    deckFilter.frequency.value = 145;
    deckFilter.Q.value = 1.2;

    deckRumbleGain = ctx.createGain();
    deckRumbleGain.gain.value = 0.0;

    brownSrc.connect(deckFilter);
    deckFilter.connect(deckRumbleGain);
    deckRumbleGain.connect(masterGain);

    // 3. 2026 Malaysian kapcai / exhaust midrange texture (subtle & warm)
    kapcaiOscA = ctx.createOscillator();
    kapcaiOscB = ctx.createOscillator();
    kapcaiOscA.type = 'sawtooth';
    kapcaiOscB.type = 'triangle';
    kapcaiOscA.frequency.value = 92;
    kapcaiOscB.frequency.value = 138.5;

    const kapcaiLfo = ctx.createOscillator();
    const kapcaiLfoGain = ctx.createGain();
    kapcaiLfo.type = 'sine';
    kapcaiLfo.frequency.value = 0.21;
    kapcaiLfoGain.gain.value = 9;
    kapcaiLfo.connect(kapcaiLfoGain);
    kapcaiLfoGain.connect(kapcaiOscA.frequency);
    kapcaiLfo.start();

    kapcaiFilter = ctx.createBiquadFilter();
    kapcaiFilter.type = 'bandpass';
    kapcaiFilter.frequency.value = 265;
    kapcaiFilter.Q.value = 2.1;

    kapcaiGain = ctx.createGain();
    kapcaiGain.gain.value = 0.0;

    kapcaiOscA.connect(kapcaiFilter);
    kapcaiOscB.connect(kapcaiFilter);
    kapcaiFilter.connect(kapcaiGain);
    kapcaiGain.connect(masterGain);
    kapcaiOscA.start();
    kapcaiOscB.start();

    // 4. 2036 Calm tropical breeze
    const breezeSrc = ctx.createBufferSource();
    breezeSrc.buffer = softBuf;
    breezeSrc.loop = true;

    breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = 'bandpass';
    breezeFilter.frequency.value = 940;
    breezeFilter.Q.value = 1.05;

    breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.0;

    breezeSrc.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(masterGain);
    breezeSrc.start();

    // 5. 2036 Soft electric bus & rail traction hum
    calmGain = ctx.createGain();
    calmGain.gain.value = 0.0;

    const hum1 = ctx.createOscillator();
    const hum2 = ctx.createOscillator();
    hum1.type = 'sine';
    hum2.type = 'sine';
    hum1.frequency.value = 174.61;
    hum2.frequency.value = 261.63;

    railHumGain = ctx.createGain();
    railHumGain.gain.value = 0.018;

    hum1.connect(railHumGain);
    hum2.connect(railHumGain);
    railHumGain.connect(calmGain);

    // Gentle electric bus motor whisper (warm harmonic fifth, slow swell)
    const busOsc = ctx.createOscillator();
    busOsc.type = 'triangle';
    busOsc.frequency.value = 130.81;
    const busLP = ctx.createBiquadFilter();
    busLP.type = 'lowpass';
    busLP.frequency.value = 340;

    busHumGain = ctx.createGain();
    busHumGain.gain.value = 0.012;

    const busLfo = ctx.createOscillator();
    const busLfoGain = ctx.createGain();
    busLfo.type = 'sine';
    busLfo.frequency.value = 0.14;
    busLfoGain.gain.value = 0.005;
    busLfo.connect(busLfoGain);
    busLfoGain.connect(busHumGain.gain);
    busLfo.start();

    busOsc.connect(busLP);
    busLP.connect(busHumGain);
    busHumGain.connect(calmGain);

    calmGain.connect(masterGain);
    hum1.start();
    hum2.start();
    busOsc.start();

    // 6. Stage-reactive: Babbling river flow (stage-underdeck 2036)
    const riverSrc = ctx.createBufferSource();
    riverSrc.buffer = pinkBuf;
    riverSrc.loop = true;

    const riverFilter = ctx.createBiquadFilter();
    riverFilter.type = 'bandpass';
    riverFilter.frequency.value = 740;
    riverFilter.Q.value = 1.6;

    const riverLfo = ctx.createOscillator();
    const riverLfoGain = ctx.createGain();
    riverLfo.type = 'sine';
    riverLfo.frequency.value = 0.29;
    riverLfoGain.gain.value = 260;
    riverLfo.connect(riverLfoGain);
    riverLfoGain.connect(riverFilter.frequency);
    riverLfo.start();

    riverGain = ctx.createGain();
    riverGain.gain.value = 0.0;

    riverSrc.connect(riverFilter);
    riverFilter.connect(riverGain);
    riverGain.connect(masterGain);
    riverSrc.start();

    // 7. Stage-reactive: Warm subterranean concourse resonance (stage-transit 2036)
    const transitLP = ctx.createBiquadFilter();
    transitLP.type = 'lowpass';
    transitLP.frequency.value = 680;
    transitLP.Q.value = 1.3;

    transitDelay = ctx.createDelay(0.2);
    transitDelay.delayTime.value = 0.048;
    transitDelayFb = ctx.createGain();
    transitDelayFb.gain.value = 0.32;

    transitResGain = ctx.createGain();
    transitResGain.gain.value = 0.0;

    calmGain.connect(transitLP);
    transitLP.connect(transitDelay);
    transitDelay.connect(transitDelayFb);
    transitDelayFb.connect(transitLP);
    transitDelay.connect(transitResGain);
    transitResGain.connect(masterGain);

    // 8. Rain layer (exposed kerb downpour vs warm sheltered canopy patter)
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = pinkBuf;
    rainSrc.loop = true;

    const rainExposedFilter = ctx.createBiquadFilter();
    rainExposedFilter.type = 'bandpass';
    rainExposedFilter.frequency.value = 2400;
    rainExposedFilter.Q.value = 0.65;

    rainExposedGain = ctx.createGain();
    rainExposedGain.gain.value = 0.0;

    rainSrc.connect(rainExposedFilter);
    rainExposedFilter.connect(rainExposedGain);
    rainExposedGain.connect(masterGain);

    const rainCanopyFilter = ctx.createBiquadFilter();
    rainCanopyFilter.type = 'bandpass';
    rainCanopyFilter.frequency.value = 1080;
    rainCanopyFilter.Q.value = 1.2;

    rainCanopyGain = ctx.createGain();
    rainCanopyGain.gain.value = 0.0;

    rainSrc.connect(rainCanopyFilter);
    rainCanopyFilter.connect(rainCanopyGain);
    rainCanopyGain.connect(masterGain);

    // Warm Malaysian zinc-roof acoustic body under 2036 covered walkways/stops
    const rainZincFilter = ctx.createBiquadFilter();
    rainZincFilter.type = 'bandpass';
    rainZincFilter.frequency.value = 460;
    rainZincFilter.Q.value = 1.9;

    rainZincGain = ctx.createGain();
    rainZincGain.gain.value = 0.0;

    rainSrc.connect(rainZincFilter);
    rainZincFilter.connect(rainZincGain);
    rainZincGain.connect(masterGain);
    rainSrc.start();

    // 9. Evening 2036 pasar malam / mamak warm ambient murmur (strictly procedural, zero azan)
    const murmurSrc = ctx.createBufferSource();
    murmurSrc.buffer = pinkBuf;
    murmurSrc.loop = true;

    const murmurF1 = ctx.createBiquadFilter();
    murmurF1.type = 'bandpass';
    murmurF1.frequency.value = 390;
    murmurF1.Q.value = 2.4;

    const murmurF2 = ctx.createBiquadFilter();
    murmurF2.type = 'bandpass';
    murmurF2.frequency.value = 760;
    murmurF2.Q.value = 2.8;

    const murmurLfo = ctx.createOscillator();
    const murmurLfoG = ctx.createGain();
    murmurLfo.type = 'sine';
    murmurLfo.frequency.value = 0.22;
    murmurLfoG.gain.value = 85;
    murmurLfo.connect(murmurLfoG);
    murmurLfoG.connect(murmurF2.frequency);
    murmurLfo.start();

    eveningMurmurGain = ctx.createGain();
    eveningMurmurGain.gain.value = 0.0;

    murmurSrc.connect(murmurF1);
    murmurSrc.connect(murmurF2);
    murmurF1.connect(eveningMurmurGain);
    murmurF2.connect(eveningMurmurGain);
    eveningMurmurGain.connect(masterGain);
    murmurSrc.start();

    if (!visibilityBound) {
      visibilityBound = true;
      document.addEventListener('visibilitychange', () => {
        if (!ctx || !started) return;
        if (document.hidden) {
          clearAmbientTimers();
          clearTimeout(suspendTimer);
          suspendTimer = null;
          if (ctx.state === 'running') ctx.suspend().catch(() => {});
        } else if (enabled) {
          if (ctx.state === 'suspended') ctx.resume().catch(() => {});
          applyMix(0.14);
          syncTimers();
        }
      });
    }
  }

  function applyMix(tauOverride = null) {
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;
    const calm = effectiveCalm();
    const jam = 1 - calm;
    const tau = tauOverride !== null ? tauOverride : 0.16;

    setSmoothParam(masterGain.gain, enabled ? 0.85 : 0.0001, now, enabled ? 0.09 : 0.06);

    const isWiden = stageKey === 'widen';
    const isDeck = stageKey === 'deck';
    const isTransit = stageKey === 'transit';

    // 2026 traffic & exhaust rumble
    const trafficVol = 0.34 * (1 - calm * 0.82) * (isWiden ? 1.15 : 1);
    const cutoffHz = (isWiden ? 920 : 820) - calm * 620;
    setSmoothParam(trafficGain.gain, trafficVol, now, tau);
    setSmoothParam(trafficFilter.frequency, cutoffHz, now, tau);

    // 2026 kapcai midrange buzz
    const kapcaiVol = 0.022 * jam * (isWiden ? 1.25 : 1);
    setSmoothParam(kapcaiGain.gain, kapcaiVol, now, tau);
    setSmoothParam(kapcaiFilter.frequency, 240 + jam * 70, now, tau);

    // Stage-reactive: underdeck overhead rumble (2026) -> babbling river flow (2036)
    setSmoothParam(deckRumbleGain.gain, isDeck ? 0.22 * jam : 0.0, now, tau);
    setSmoothParam(riverGain.gain, isDeck ? 0.095 * calm : 0.0, now, tau);

    // 2036 calm breeze & electric bus/rail hum
    const breezeVol = (isTransit ? 0.018 : 0.062) * calm * (1 - rainIntensity * 0.4);
    setSmoothParam(breezeGain.gain, breezeVol, now, tau);
    setSmoothParam(breezeFilter.frequency, isTransit ? 520 : 940, now, tau);
    setSmoothParam(calmGain.gain, 0.78 * calm, now, tau);

    // Stage-reactive: subterranean transit resonance
    setSmoothParam(transitResGain.gain, isTransit ? 0.55 * calm : 0.0, now, tau);

    // Rain patter: sharp exposed hiss in 2026 vs warm sheltered zinc/canopy patter in 2036
    const r = clamp(rainIntensity, 0, 1);
    setSmoothParam(rainExposedGain.gain, r * (0.14 * jam + 0.02 * calm), now, tau);
    setSmoothParam(rainCanopyGain.gain, r * (0.035 * jam + 0.105 * calm), now, tau);
    if (rainZincGain) {
      setSmoothParam(rainZincGain.gain, r * (0.015 * jam + 0.085 * calm), now, tau);
    }

    // Evening 2036 pasar malam / mamak warm murmur (hour >= 19)
    if (eveningMurmurGain) {
      const eveningWeight = timeOfDayHour !== null && timeOfDayHour >= 18.75
        ? clamp((timeOfDayHour - 18.75) / 1.25, 0, 1)
        : 0;
      const murmurVol = 0.052 * eveningWeight * calm * (1 - r * 0.45);
      setSmoothParam(eveningMurmurGain.gain, murmurVol, now, tau);
    }
  }

  function scheduleSuspendIfMuted() {
    clearTimeout(suspendTimer);
    suspendTimer = null;
    if (enabled || !ctx) return;
    // Allow 180ms smooth fade-out to finish before suspending AudioContext to 0% CPU
    suspendTimer = setTimeout(() => {
      suspendTimer = null;
      if (!enabled && ctx && ctx.state === 'running') {
        ctx.suspend().catch(() => {});
      }
    }, 180);
  }

  return {
    start() {
      initGraph();
      clearTimeout(suspendTimer);
      suspendTimer = null;
      if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {});
      enabled = true;
      started = true;
      applyMix(0.12);
      syncTimers();
      return enabled;
    },
    toggle() {
      if (!started) return this.start();
      enabled = !enabled;
      if (enabled) {
        clearTimeout(suspendTimer);
        suspendTimer = null;
        if (ctx && ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {});
        applyMix(0.1);
        syncTimers();
      } else {
        clearAmbientTimers();
        applyMix(0.05);
        scheduleSuspendIfMuted();
      }
      return enabled;
    },
    setProgress(prettyRatio) {
      currentLevel = clamp(Number(prettyRatio) || 0, 0, 1);
      if (ctx && started && enabled) applyMix();
    },
    setCompareOverride(is2026) {
      const next = Boolean(is2026);
      const changed = next !== compare2026;
      compare2026 = next;
      if (ctx && started && enabled) {
        // 160ms smooth crossfade (3 * tau = 159ms) + subtle mechanical transit tick
        applyMix(0.053);
        if (changed && canPlaySfx()) {
          playTickChime(next);
        }
      }
    },
    setStage(key, factor = null) {
      const nextKey = normalizeStageKey(key);
      const nextFactor = typeof factor === 'number' && !Number.isNaN(factor)
        ? clamp(factor, 0, 1)
        : null;
      const stageChanged = nextKey !== stageKey;
      stageKey = nextKey;
      stageFactor = nextFactor;
      if (ctx && started && enabled) {
        applyMix(stageChanged ? 0.12 : 0.16);
        if (stageChanged && (nextKey === 'widen' || !hornTimer)) {
          syncTimers();
        }
      }
    },
    setRain(intensity) {
      rainIntensity = clamp(Number(intensity) || 0, 0, 1);
      if (ctx && started && enabled) {
        applyMix(0.14);
      }
    },
    setTimeOfDay(hour) {
      timeOfDayHour = typeof hour === 'number' && !Number.isNaN(hour)
        ? clamp(hour, 0, 24)
        : null;
      if (ctx && started && enabled) {
        applyMix(0.18);
      }
    },
    setSplitWipeAudio(ratio) {
      splitWipeRatio = typeof ratio === 'number' && !Number.isNaN(ratio)
        ? clamp(ratio, 0, 1)
        : null;
      if (ctx && started && enabled) {
        applyMix(0.06);
      }
    },
    setTimelapsePhase(year) {
      if (year === null || year === undefined || Number.isNaN(Number(year))) {
        timelapseYear = null;
        lastTimelapseInt = null;
      } else {
        timelapseYear = clamp(Number(year), 2026, 2036);
        const yrInt = Math.floor(timelapseYear);
        if (lastTimelapseInt !== null && yrInt !== lastTimelapseInt && yrInt <= 2033 && canPlaySfx()) {
          playConstructionTick();
        }
        lastTimelapseInt = yrInt;
      }
      if (ctx && started && enabled) {
        applyMix(0.12);
      }
    },
    getAcousticState() {
      return computeAcousticState();
    },
    isEnabled() {
      return enabled;
    },
    playChime(kind) {
      if (!canPlaySfx()) return;
      if (kind === 'pledge') {
        playPledgeChime();
      } else if (kind === 'tick') {
        playTickChime(null);
      }
    },
    playHorn() {
      if (!canPlaySfx()) return;
      playDistantHorn(0.85);
    },
  };
}

export const ManifestoAudio = createAudioEngine();
if (typeof window !== 'undefined') {
  window.ManifestoAudio = ManifestoAudio;
}

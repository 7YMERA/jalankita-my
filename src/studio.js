import '../styles.css';
import './studio.css';
import { createStreetStudio3D, computeLayout, ROW_TOTAL, WIDTHS } from './studio3d.js';

/**
 * Jalan Kita — 3D Malaysian Street Designer Controller & Blueprint Exporter (Slice R3-1)
 *
 * Drives the live 36.0 m Three.js corridor (`src/studio3d.js`), computes honest
 * NACTO/ITDP/Duranton-Turner/MIROS/WHO illustrative metrics, syncs URL query
 * parameters, and exports a 1200x630 Malaysian Street Blueprint PNG (<400 KB).
 */

const NY_OFF = { nyBus: false, nyPlaza: false, nyDay: false, nyLpi: false };
const NY_PARAMS = { nyBus: 'nybus', nyPlaza: 'nyplaza', nyDay: 'nyday', nyLpi: 'nylpi' };

const PRESETS = {
  federal: {
    label: '2026 Federal Highway',
    cars: 3,
    bus: false,
    moto: false,
    bike: false,
    wall: false,
    walk: 1.75,
    rain: false,
    ...NY_OFF
  },
  widen: {
    label: 'Add One More Car Lane',
    cars: 4,
    bus: false,
    moto: false,
    bike: false,
    wall: false,
    walk: 1.5,
    rain: false,
    ...NY_OFF
  },
  charter: {
    label: '2036 Jalan Kita Charter',
    cars: 2,
    bus: true,
    moto: true,
    bike: true,
    wall: true,
    walk: 2.3,
    rain: false,
    ...NY_OFF
  },
  newyork: {
    label: 'New York playbook',
    cars: 1,
    bus: true,
    moto: true,
    bike: true,
    wall: true,
    walk: 2.3,
    rain: false,
    nyBus: true,
    nyPlaza: true,
    nyDay: true,
    nyLpi: true
  }
};

function parseInitialConfig() {
  const sp = new URLSearchParams(window.location.search);
  const presetKey = sp.get('preset');
  const base = PRESETS[presetKey] ? { ...PRESETS[presetKey] } : { ...PRESETS.charter };

  if (sp.has('cars')) base.cars = Math.max(1, Math.min(4, parseInt(sp.get('cars'), 10) || base.cars));
  if (sp.has('bus')) base.bus = sp.get('bus') === '1' || sp.get('bus') === 'true';
  if (sp.has('moto')) base.moto = sp.get('moto') === '1' || sp.get('moto') === 'true';
  if (sp.has('bike')) base.bike = sp.get('bike') === '1' || sp.get('bike') === 'true';
  if (sp.has('wall')) base.wall = sp.get('wall') === '1' || sp.get('wall') === 'true';
  if (sp.has('walk')) base.walk = Math.max(1.5, Math.min(6.0, Number(sp.get('walk')) || base.walk));
  Object.entries(NY_PARAMS).forEach(([key, param]) => {
    if (sp.has(param)) base[key] = sp.get(param) === '1' || sp.get(param) === 'true';
  });
  if (sp.has('rain')) base.rain = sp.get('rain') === '1' || sp.get('rain') === 'true';
  return base;
}

/**
 * Pure honest civic metrics calculator (both directions, illustrative corridor model).
 */
export function evaluateStreet(cfg) {
  const L = computeLayout(cfg);
  const nyBus = Boolean(cfg.nyBus);
  const nyPlaza = Boolean(cfg.nyPlaza);
  const nyDay = Boolean(cfg.nyDay);
  const nyLpi = Boolean(cfg.nyLpi);

  // Per-mode people/hour (both directions), grounded in NACTO/ITDP ranges + induced demand saturation
  const carPphDir = L.cars <= 3 ? L.cars * 1250 : 3 * 1250 + 950; // 4th lane suffers diminishing return
  let carPph = Math.round(carPphDir * 2);
  let busPph = L.bus ? 9000 : 900; // Defended 2-3 min headway bus lane vs stuck mixed-lane bus
  if (nyBus) {
    // 14th Street style busway (New York, 2019): local access only, bus ridership +24%, a share of removed car trips move to the bus
    const removed = Math.round(carPph * 0.7);
    carPph -= removed;
    busPph = Math.round((busPph * 1.24 + removed * 0.35) / 100) * 100;
  }
  const motoPph = L.moto ? 4800 : 1400; // Separated 50 km/h lane vs gutter weaving
  const bikePph = L.bike ? (L.walk >= 2.2 ? 2100 : 1800) : 150;
  const walkPph = Math.round(1100 + Math.max(0, L.walk - 1.5) * 900 + (L.walk >= 2.2 ? 500 : 0)) + (nyPlaza ? 900 : 0);
  const totalPph = carPph + busPph + motoPph + bikePph + walkPph;

  // 18 km morning bus time (measured 40 min baseline; 22-24 min* express bus lane projection)
  let busMin = 40;
  if (L.bus) {
    busMin = L.wall || L.cars <= 2 ? 22 : 24;
  } else if (L.cars >= 4) {
    busMin = 41; // Induced demand fills widened road & lengthens signal queues
  } else if (L.cars === 1) {
    busMin = 36;
  }
  if (nyBus) busMin = L.bus ? Math.max(18, busMin - 3) : Math.round(busMin * 0.78);

  // Illustrative street-edge noise (6-step noise hierarchy; trees alone cut only ~1-2 dB)
  let noiseDb = 74 + L.cars * 2.5 + (L.bus ? -3.0 : 2.5);
  if (L.wall) noiseDb -= 11.0;
  if (L.bike) noiseDb -= 1.5;
  if (L.walk >= 2.2) noiseDb -= 2.0; // Setback + foliage feel
  if (nyBus) noiseDb -= 4.0;
  if (nyPlaza) noiseDb -= 1.5;
  noiseDb = Math.round(Math.max(56, Math.min(89, noiseDb)));

  // Shade & 4:30 p.m. Hujan rain comfort (0..100%)
  let shade = 14;
  if (L.walk >= 2.0) shade += 34;
  if (L.walk >= 2.3) shade += 12;
  if (L.walk >= 3.2) shade += 8;
  if (L.bus) shade += 18; // Sheltered island stop canopy
  if (L.bike) shade += 6;
  if (L.wall) shade += 4;
  if (nyPlaza) shade += 10; // Umbrellas, planters and chairs
  if (L.overTotal > 0.1) shade -= 18; // Shophouse five-foot way encroached
  if (cfg.rain && !L.bus && L.walk < 2.2) shade -= 10; // Exposed puddle discomfort during Hujan
  shade = Math.round(Math.max(5, Math.min(98, shade)));

  // Safety grade for pedestrians & motorcyclists (PDRM/MIROS + WHO)
  let score = 20;
  if (L.bus) score += 20;
  if (L.moto) score += 26;
  if (L.bike) score += 14;
  if (L.wall) score += 12;
  if (L.walk >= 2.2) score += 14;
  if (L.cars >= 4) score -= 14;
  if (L.overTotal > 0.1) score -= 12;
  // New York tools (illustrative bumps): busway, paint-first plaza, hardened corners, walk signal first
  const nySafety = (nyBus ? 6 : 0) + (nyPlaza ? 8 : 0) + (nyDay ? 8 : 0) + (nyLpi ? 4 : 0);
  score += nySafety;
  const safetyGrade = score >= 82 ? 'A' : score >= 62 ? 'B' : score >= 42 ? 'C' : 'D';

  // What the New York tools did, for the verdict and the exported card
  const nyParts = [];
  if (nyBus) nyParts.push(`the busway removed the through road (bus ${busMin} min*)`);
  if (nyPlaza) nyParts.push('the paint-first plaza took one car lane per side for people');
  if (nyDay) nyParts.push('planters keep the corner clear');
  if (nyLpi) nyParts.push('walkers start crossing first');
  const nySummary = nyParts.length ? `New York tools (illustrative): ${nyParts.join('; ')}.` : '';

  // Verdict text (honest trade-offs)
  let verdictTone = 'neutral';
  let verdict = '';
  if (L.overTotal > 0.1) {
    verdictTone = 'bad';
    verdict = `Over the 36.0 m right-of-way by ${L.overTotal.toFixed(1)} m: shophouse five-foot ways are eaten away. Trim car lanes or footpath width to keep storefronts alive.`;
  } else if (L.cars >= 4 && !L.bus) {
    verdictTone = 'bad';
    verdict = 'Induced demand trap (Duranton & Turner, 2011): 4+4 car lanes refill with new cars, the bus stays stuck at 41 min, and shaded footpaths disappear.';
  } else if (L.bus && L.moto && L.walk >= 2.0) {
    verdictTone = 'good';
    verdict = `Balanced Malaysian corridor: moves ${totalPph.toLocaleString()} people/hr inside 36.0 m — more than 2x a car-only highway — while keeping riders dry and protected.`;
  } else if (!L.bus) {
    verdictTone = 'bad';
    verdict = nyBus
      ? `Through cars are gone, so buses run ${busMin} min* for 18 km, but a dedicated cobalt bus lane would lock it in.`
      : 'Without a dedicated cobalt bus lane, RapidKL buses stay trapped behind single-occupant cars at 40 min for 18 km.';
  } else {
    verdictTone = 'neutral';
    verdict = `Bus priority cuts the 18 km commute to ~${busMin} min*. Add separated motorbike/bike lanes and a 1.2 m noise wall for Grade A safety.`;
  }

  if (nySummary) verdict += ` ${nySummary}`;

  return {
    layout: L,
    carPph,
    busPph,
    motoPph,
    bikePph,
    walkPph,
    totalPph,
    busMin,
    noiseDb,
    shade,
    safetyGrade,
    safetyScore: Math.min(100, score),
    nySafety,
    nySummary,
    verdictTone,
    verdict
  };
}

// ── Boot 3D Studio & UI ───────────────────────────────────────────────────
const state = parseInitialConfig();
const canvas = document.getElementById('scene-canvas');
const studio3d = createStreetStudio3D(canvas, state);

if (!studio3d) {
  const fb = document.getElementById('studio-fallback');
  if (fb) fb.hidden = false;
}

const el = {
  cars: document.getElementById('ctrl-cars'),
  outCars: document.getElementById('out-cars'),
  walk: document.getElementById('ctrl-walk'),
  outWalk: document.getElementById('out-walk'),
  toggles: Array.from(document.querySelectorAll('.lane-toggle')),
  presets: Array.from(document.querySelectorAll('.preset-pill')),
  cams: Array.from(document.querySelectorAll('.cam-pill')),
  rainBtn: document.getElementById('tog-rain'),
  rainLabel: document.getElementById('rain-btn-label'),
  rowTotal: document.getElementById('row-total-readout'),
  rowStatus: document.getElementById('row-budget-status'),
  rowBar: document.getElementById('row-budget-bar'),
  rowNote: document.getElementById('row-budget-note'),
  pph: document.getElementById('m-pph'),
  pphBar: document.getElementById('m-pph-bar'),
  pphSplit: document.getElementById('m-pph-split'),
  bus: document.getElementById('m-bus'),
  busSub: document.getElementById('m-bus-sub'),
  boxBus: document.getElementById('box-bus'),
  noise: document.getElementById('m-noise'),
  noiseSub: document.getElementById('m-noise-sub'),
  boxNoise: document.getElementById('box-noise'),
  shade: document.getElementById('m-shade'),
  shadeSub: document.getElementById('m-shade-sub'),
  boxShade: document.getElementById('box-shade'),
  safety: document.getElementById('m-safety'),
  safetySub: document.getElementById('m-safety-sub'),
  boxSafety: document.getElementById('box-safety'),
  verdict: document.getElementById('m-verdict'),
  copyBtn: document.getElementById('btn-copy-link'),
  exportBtn: document.getElementById('btn-export-png'),
  toast: document.getElementById('studio-toast'),
  mtabs: Array.from(document.querySelectorAll('.mobile-tab-btn'))
};

let toastTimer = 0;
function showToast(msg) {
  if (!el.toast) return;
  el.toast.textContent = msg;
  el.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { el.toast.hidden = true; }, 2800);
}

function buildShareUrl() {
  const url = new URL(window.location.href);
  url.search = '';
  url.searchParams.set('cars', String(state.cars));
  url.searchParams.set('bus', state.bus ? '1' : '0');
  url.searchParams.set('moto', state.moto ? '1' : '0');
  url.searchParams.set('bike', state.bike ? '1' : '0');
  url.searchParams.set('wall', state.wall ? '1' : '0');
  url.searchParams.set('walk', Number(state.walk).toFixed(1));
  Object.entries(NY_PARAMS).forEach(([key, param]) => {
    if (state[key]) url.searchParams.set(param, '1');
  });
  if (state.rain) url.searchParams.set('rain', '1');
  return url.toString();
}

function detectMatchingPreset() {
  for (const [key, p] of Object.entries(PRESETS)) {
    if (
      p.cars === state.cars &&
      p.bus === state.bus &&
      p.moto === state.moto &&
      p.bike === state.bike &&
      p.wall === state.wall &&
      Object.keys(NY_PARAMS).every((k) => Boolean(p[k]) === Boolean(state[k])) &&
      Math.abs(p.walk - state.walk) < 0.08
    ) {
      return key;
    }
  }
  return null;
}

function autoTradeCarsToFit(changingCar) {
  if (changingCar) return;
  let traded = 0;
  while (computeLayout(state).overTotal > 0.05 && state.cars > 1) {
    state.cars -= 1;
    traded += 1;
  }
  if (traded > 0) {
    showToast(`Traded ${traded} car ${traded === 1 ? 'lane' : 'lanes'} per side to stay inside 36.0 m`);
  }
}

let plazaGaveLane = false;
function applyPlazaTrade(on) {
  const note = document.getElementById('ny-note');
  if (on) {
    // The plaza strip is 3.2 m per side, the width of one car lane: reuse the auto-trade logic
    plazaGaveLane = false;
    if (state.cars > 1) {
      state.cars -= 1;
      plazaGaveLane = true;
      showToast('Paint-first plaza took 1 car lane per side (3.2 m each) to stay inside 36.0 m');
    } else {
      const over = computeLayout(state).overTotal;
      if (over > 0.05) {
        const cut = Math.min(over / 2, state.walk - 1.5);
        state.walk = Math.round((state.walk - cut) * 10) / 10;
        showToast(`Paint-first plaza took ${cut.toFixed(1)} m per side from the kaki lima (last car lane kept)`);
      }
    }
    autoTradeCarsToFit(false);
  } else if (plazaGaveLane && state.cars < 4) {
    state.cars += 1;
    plazaGaveLane = false;
    if (computeLayout(state).overTotal > 0.05) state.cars -= 1;
    else showToast('Plaza removed: the car lane per side is back');
  }
  if (note) note.dataset.took = on && plazaGaveLane ? 'lane' : '';
}

function setBoxTone(box, tone) {
  if (!box) return;
  box.classList.remove('kpi-box--good', 'kpi-box--warn', 'kpi-box--bad');
  if (tone) box.classList.add(`kpi-box--${tone}`);
}

function renderUI() {
  const ev = evaluateStreet(state);
  const L = ev.layout;

  if (el.cars) el.cars.value = String(state.cars);
  if (el.outCars) el.outCars.textContent = `${state.cars} + ${state.cars} lanes (${(state.cars * WIDTHS.car * 2).toFixed(1)} m)`;
  if (el.walk) el.walk.value = String(state.walk.toFixed(1));
  if (el.outWalk) el.outWalk.textContent = `${state.walk.toFixed(2)} m/side`;

  el.toggles.forEach((btn) => {
    const on = Boolean(state[btn.dataset.key]);
    btn.setAttribute('aria-pressed', String(on));
    const st = btn.querySelector('.lane-toggle__state');
    if (st) st.textContent = on ? 'On' : 'Off';
  });

  if (el.rainBtn) {
    el.rainBtn.setAttribute('aria-pressed', String(state.rain));
    if (el.rainLabel) el.rainLabel.textContent = state.rain ? 'Hujan Active · Tap for Clear Sky' : 'Test 4:30 p.m. Hujan (Rain)';
  }

  const matchedPreset = detectMatchingPreset();
  el.presets.forEach((p) => {
    p.setAttribute('aria-pressed', String(p.dataset.preset === matchedPreset));
  });

  // 36.0 m budget bar
  if (el.rowTotal) el.rowTotal.textContent = `${L.usedTotal.toFixed(1)} / ${ROW_TOTAL.toFixed(1)} m`;
  if (el.rowStatus) {
    el.rowStatus.className = L.overTotal > 0.05 ? 'is-over' : 'is-ok';
    el.rowStatus.textContent =
      L.overTotal > 0.05
        ? `+${L.overTotal.toFixed(1)} m over (frontage cut)`
        : L.remainingTotal > 0.2
          ? `${L.remainingTotal.toFixed(1)} m free`
          : 'Exact 36.0 m fit';
  }
  if (el.rowNote) {
    el.rowNote.classList.toggle('is-over', L.overTotal > 0.05);
    el.rowNote.textContent =
      L.overTotal > 0.05
        ? 'Warning: corridor exceeds 36.0 m and encroaches on shophouse five-foot ways.'
        : 'Both directions + 0.4 m median. Adding transit auto-trades excess car lanes to fit 36.0 m.';
  }
  if (el.rowBar) {
    const denom = Math.max(ROW_TOTAL, L.usedTotal);
    const segs = [
      ['car', L.cars * WIDTHS.car * 2],
      ['wall', L.wall ? WIDTHS.wall * 2 : 0],
      ['bus', L.bus ? WIDTHS.bus * 2 : 0],
      ['moto', L.moto ? WIDTHS.moto * 2 : 0],
      ['bike', L.bike ? WIDTHS.bike * 2 : 0],
      ['walk', L.walk * 2]
    ];
    el.rowBar.innerHTML = segs
      .filter(([, w]) => w > 0)
      .map(([k, w]) => `<span class="row-seg row-seg--${k}" style="width:${((w / denom) * 100).toFixed(1)}%"></span>`)
      .join('');
  }

  // Metrics
  if (el.pph) el.pph.textContent = ev.totalPph.toLocaleString();
  if (el.pphBar) {
    const t = ev.totalPph || 1;
    el.pphBar.innerHTML = [
      ['#526275', ev.carPph],
      ['#0047ab', ev.busPph],
      ['#d98218', ev.motoPph],
      ['#0e7c59', ev.bikePph + ev.walkPph]
    ]
      .map(([col, v]) => `<span style="width:${((v / t) * 100).toFixed(1)}%;background:${col}"></span>`)
      .join('');
  }
  if (el.pphSplit) {
    el.pphSplit.innerHTML = `<span>Cars ${ev.carPph.toLocaleString()}</span><span>Bus ${ev.busPph.toLocaleString()}</span><span>Moto ${ev.motoPph.toLocaleString()}</span><span>Bike+Walk ${(ev.bikePph + ev.walkPph).toLocaleString()}</span>`;
  }

  if (el.bus) el.bus.textContent = state.bus ? `${ev.busMin} min*` : `${ev.busMin} min`;
  if (el.busSub) el.busSub.textContent = state.bus ? 'Dedicated cobalt lane' : 'Trapped in car jam';
  setBoxTone(el.boxBus, state.bus ? 'good' : 'bad');

  if (el.noise) el.noise.textContent = `~${ev.noiseDb} dB*`;
  if (el.noiseSub) el.noiseSub.textContent = state.wall ? 'Behind 1.2 m green wall' : 'Exposed highway roar';
  setBoxTone(el.boxNoise, ev.noiseDb <= 66 ? 'good' : ev.noiseDb <= 76 ? 'warn' : 'bad');

  if (el.shade) el.shade.textContent = `${ev.shade}%`;
  if (el.shadeSub) {
    el.shadeSub.textContent = state.rain
      ? (ev.shade >= 65 ? 'Dry shelter & tree cover' : 'Soaked exposed kerb')
      : (ev.shade >= 65 ? 'Rain trees & awning' : 'Hot unshaded tarmac');
  }
  setBoxTone(el.boxShade, ev.shade >= 70 ? 'good' : ev.shade >= 45 ? 'warn' : 'bad');

  if (el.safety) el.safety.textContent = ev.safetyGrade;
  if (el.safetySub) {
    const base = ev.safetyGrade === 'A' ? 'Separated & sheltered' : ev.safetyGrade === 'B' ? 'Mostly protected' : 'High rider/walker risk';
    el.safetySub.textContent = ev.nySafety ? `${base} · NY tools +${ev.nySafety} (score ${ev.safetyScore})` : base;
  }
  const nyNoteEl = document.getElementById('ny-note');
  if (nyNoteEl) {
    const bits = [];
    if (state.nyPlaza) bits.push('Plaza strip: 3.2 m per side of the 36.0 m budget, in place of one car lane per side.');
    if (state.nyDay) bits.push('Corner clear zone drawn at the crossing; planters and bollards, no parked cars.');
    nyNoteEl.textContent = bits.join(' ');
    nyNoteEl.hidden = bits.length === 0;
  }
  setBoxTone(el.boxSafety, ev.safetyGrade === 'A' ? 'good' : ev.safetyGrade === 'B' ? 'warn' : 'bad');

  if (el.verdict) {
    el.verdict.textContent = ev.verdict;
    el.verdict.classList.remove('is-good', 'is-bad');
    if (ev.verdictTone === 'good') el.verdict.classList.add('is-good');
    else if (ev.verdictTone === 'bad') el.verdict.classList.add('is-bad');
  }

  if (studio3d) studio3d.setConfig(state);

  try {
    window.history.replaceState(null, '', buildShareUrl());
  } catch (_) {}
}

// ── Event Wiring ──────────────────────────────────────────────────────────
if (el.cars) {
  el.cars.addEventListener('input', () => {
    state.cars = parseInt(el.cars.value, 10) || 2;
    renderUI();
  });
}

if (el.walk) {
  el.walk.addEventListener('input', () => {
    state.walk = Number(el.walk.value) || 2.3;
    autoTradeCarsToFit(false);
    renderUI();
  });
}

el.toggles.forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.key;
    state[key] = !state[key];
    if (key === 'nyPlaza') applyPlazaTrade(state[key]);
    else if (state[key]) autoTradeCarsToFit(false);
    renderUI();
  });
});

if (el.rainBtn) {
  el.rainBtn.addEventListener('click', () => {
    state.rain = !state.rain;
    renderUI();
  });
}

el.presets.forEach((btn) => {
  btn.addEventListener('click', () => {
    const p = PRESETS[btn.dataset.preset];
    if (!p) return;
    const keepRain = state.rain;
    plazaGaveLane = false;
    Object.assign(state, p, { rain: keepRain });
    renderUI();
    showToast(`Preset loaded: ${p.label}`);
  });
});

el.cams.forEach((btn) => {
  btn.addEventListener('click', () => {
    const view = btn.dataset.view;
    el.cams.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    if (studio3d) studio3d.setView(view);
  });
});

// Mobile thumb-first tab switching
el.mtabs.forEach((btn) => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.mtab;
    document.body.dataset.mobileTab = tab;
    el.mtabs.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
  });
});

// Copy Blueprint URL
if (el.copyBtn) {
  el.copyBtn.addEventListener('click', async () => {
    const url = buildShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      showToast('Street blueprint link copied');
    } catch (_) {
      showToast('Copy the URL from your browser bar');
    }
  });
}

// Export 1200x630 Malaysian Street Blueprint PNG (<400 KB, zero route numbers, zero purple/pink)
if (el.exportBtn) {
  el.exportBtn.addEventListener('click', () => {
    const ev = evaluateStreet(state);
    const L = ev.layout;
    const W = 1200;
    const H = 630;
    const out = document.createElement('canvas');
    out.width = W;
    out.height = H;
    const g = out.getContext('2d');

    // Top 3D scene capture (1200x440)
    const sceneH = 440;
    g.fillStyle = state.rain ? '#6c7f93' : '#c8e0f2';
    g.fillRect(0, 0, W, sceneH);

    if (studio3d) {
      const srcCanvas = studio3d.renderNow();
      const sw = srcCanvas.width;
      const sh = srcCanvas.height;
      const targetAspect = W / sceneH;
      const srcAspect = sw / Math.max(1, sh);
      let sx = 0, sy = 0, cw = sw, ch = sh;
      if (srcAspect > targetAspect) {
        cw = sh * targetAspect;
        sx = (sw - cw) * 0.5;
      } else {
        ch = sw / targetAspect;
        sy = (sh - ch) * 0.5;
      }
      g.drawImage(srcCanvas, sx, sy, cw, ch, 0, 0, W, sceneH);
    }

    // Subtle top badge over 3D render
    g.fillStyle = 'rgba(16, 25, 38, 0.88)';
    g.fillRect(28, 22, 430, 44);
    g.fillStyle = '#ffb259';
    g.fillRect(28, 22, 6, 44);
    g.fillStyle = '#fefbf5';
    g.font = '700 18px "JetBrains Mono", monospace';
    g.fillText('JALAN KITA · 36.0 M STREET BLUEPRINT', 48, 50);

    // Bottom Warm Sandstone Editorial Bar (190 px)
    g.fillStyle = '#f6f1e7';
    g.fillRect(0, sceneH, W, H - sceneH);
    g.fillStyle = '#0047ab';
    g.fillRect(0, sceneH, W, 5);

    // Proportional 36m cross-section bar
    const barX = 36, barY = sceneH + 22, barW = W - 72, barH = 14;
    const denom = Math.max(ROW_TOTAL, L.usedTotal);
    const segs = [
      ['#526275', L.cars * WIDTHS.car * 2],
      ['#1c6b48', L.wall ? WIDTHS.wall * 2 : 0],
      ['#0047ab', L.bus ? WIDTHS.bus * 2 : 0],
      ['#d98218', L.moto ? WIDTHS.moto * 2 : 0],
      ['#0e7c59', L.bike ? WIDTHS.bike * 2 : 0],
      ['#d6cbb8', L.walk * 2]
    ];
    let cx = barX;
    g.fillStyle = '#e0d9cc';
    g.fillRect(barX, barY, barW, barH);
    segs.forEach(([col, w]) => {
      if (w <= 0) return;
      const pw = (w / denom) * barW;
      g.fillStyle = col;
      g.fillRect(cx, barY, pw, barH);
      cx += pw;
    });

    // Metric columns
    const stats = [
      ['PEOPLE / HR', ev.totalPph.toLocaleString(), '#0047ab'],
      ['18 KM BUS', state.bus ? `${ev.busMin} min*` : `${ev.busMin} min`, state.bus ? '#0e7c59' : '#d92332'],
      ['STREET NOISE', `~${ev.noiseDb} dB*`, ev.noiseDb <= 66 ? '#0e7c59' : '#b5670b'],
      ['SHADE & RAIN', `${ev.shade}%`, ev.shade >= 70 ? '#0e7c59' : '#b5670b'],
      ['SAFETY', `Grade ${ev.safetyGrade}`, ev.safetyGrade === 'A' ? '#0e7c59' : '#d92332']
    ];
    stats.forEach(([lbl, val, col], idx) => {
      const x = 36 + idx * 228;
      g.fillStyle = '#526275';
      g.font = '700 13px "JetBrains Mono", monospace';
      g.fillText(lbl, x, sceneH + 68);
      g.fillStyle = col;
      g.font = '800 32px "Bricolage Grotesque", Arial, sans-serif';
      g.fillText(val, x, sceneH + 106);
    });

    // Footer brand line
    g.fillStyle = '#101926';
    g.font = '700 18px "Albert Sans", Arial, sans-serif';
    const summary = `${state.cars}+${state.cars} cars · ${state.bus ? 'Cobalt Bus Lane' : 'No Bus Lane'} · ${state.moto ? 'Moto Lane' : 'Mixed Moto'} · ${state.bike ? 'Bike Track' : 'No Bike Track'} · ${state.walk.toFixed(1)}m Kaki Lima${state.rain ? ' · 4:30 p.m. Hujan' : ''}`;
    g.fillText(summary, 36, sceneH + 136);
    const nyList = [state.nyBus && 'Busway: local access only', state.nyPlaza && 'Paint-first plaza', state.nyDay && 'Daylight the corners', state.nyLpi && 'Walk signal first'].filter(Boolean);
    if (nyList.length) {
      g.fillStyle = '#6b4a14';
      g.font = '700 15px "Albert Sans", Arial, sans-serif';
      g.fillText(`New York playbook (illustrative): ${nyList.join(' · ')}`, 36, sceneH + 160);
      g.fillStyle = '#101926';
    }

    g.fillStyle = '#526275';
    g.font = '600 14px "JetBrains Mono", monospace';
    g.fillText('Selamat, bukan nasib · jalankita-my.vercel.app/build.html · Illustrative corridor model', 36, sceneH + 182);

    // Prefer crisp PNG when <390 KB, else compact JPEG 0.88 so share cards stay <400 KB
    let dataUrl = out.toDataURL('image/png');
    let ext = 'png';
    if (dataUrl.length * 0.75 > 390 * 1024) {
      dataUrl = out.toDataURL('image/jpeg', 0.88);
      ext = 'jpg';
    }
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `jalan-kita-street-blueprint.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast(`1200×630 Street Blueprint (${ext.toUpperCase()}) exported`);
  });
}

// Initial paint
renderUI();

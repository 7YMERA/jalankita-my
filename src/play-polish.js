import { byId, qs, qsa, getRoot } from './builder/dom.js';
/**
 * Street Studio polish layer: score, goals, count-up numbers, deltas vs 2026,
 * undo/redo history, first-run coach and panel hiding.
 * play.js calls `update(ev, state)` after every render; everything here is UI only.
 */

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const BEST_KEY = 'jk-street-best';
const COACH_KEY = 'jk-street-coach-done';

export function scoreStreet(ev) {
  const L = ev.layout;
  const people = clamp((ev.totalPph - 9000) / 16000, 0, 1) * 25;
  // People-first streets (one car lane, 4.5 m+ walkway) are not judged on bus speed: they earn a fixed share plus a walking bonus
  const bus = ev.peopleFirst ? 17.5 : clamp((40 - ev.busMin) / 18, 0, 1) * 25;
  const walkBonus = ev.peopleFirst ? 12 : 0;
  const noise = clamp((89 - ev.noiseDb) / 28, 0, 1) * 15;
  const shade = (ev.shade / 100) * 15;
  const safety = { A: 20, B: 13, C: 6, D: 0 }[ev.safetyGrade] || 0;
  const over = L.overTotal > 0.05 ? Math.min(15, L.overTotal * 5) : 0;
  return Math.round(clamp(people + bus + noise + shade + safety + walkBonus - over, 0, 100));
}

export function tierFor(score) {
  if (score >= 90) return 'Charter grade';
  if (score >= 75) return 'Good street';
  if (score >= 50) return 'Getting there';
  if (score >= 28) return 'Needs work';
  return 'Car trap';
}

const GOALS = [
  ['fit', 'Fits inside 36.0 m', (ev) => ev.layout.overTotal <= 0.05],
  ['bus', 'Morning bus trip in 25 min or less', (ev) => ev.busMin <= 25 || ev.peopleFirst],
  ['noise', 'Street noise 66 dB or lower', (ev) => ev.noiseDb <= 66],
  ['dry', 'Dry and shaded for 80%+', (ev) => ev.shade >= 80],
  ['safe', 'Safety grade A', (ev) => ev.safetyGrade === 'A']
];

const COACH = [
  ['Pick a starting street', 'Start from the 2026 Federal Highway, try adding one more car lane, or load the 2036 Charter. Every street has the same 36.0 m to share.'],
  ['Reshape it, metre by metre', 'Slide the car lanes, switch the bus, motorbike and bike lanes on or off, and widen the shaded kaki lima. The 3D street changes as you go.'],
  ['Chase the five goals', 'Watch the street score climb. Meet every goal, then test it in the 4:30 p.m. Hujan and export your blueprint to share.']
];

export function countTo(node, to, fmt = (n) => String(Math.round(n))) {
  if (!node) return;
  const from = Number(node.dataset.v ?? to);
  node.dataset.v = String(to);
  if (reduced() || from === to) { node.textContent = fmt(to); return; }
  const t0 = performance.now();
  const dur = 450;
  cancelAnimationFrame(node._raf);
  const tick = (now) => {
    const k = clamp((now - t0) / dur, 0, 1);
    const e = 1 - Math.pow(1 - k, 3);
    node.textContent = fmt(from + (to - from) * e);
    if (k < 1) node._raf = requestAnimationFrame(tick);
  };
  node._raf = requestAnimationFrame(tick);
}

export function createPolish({ baseline, getState, applyState, showToast }) {
  const $ = (id) => byId(id);
  const baseScore = scoreStreet(baseline);
  const ui = {
    pillVal: $('score-pill-val'), pillTier: $('score-pill-tier'), pillBest: $('score-pill-best'), pill: $('score-pill'),
    ringFg: $('score-ring-fg'), ringVal: $('score-ring-val'), tier: $('score-tier'), vs: $('score-vs'),
    goals: $('goal-list'), unlock: $('score-unlock'), banner: $('charter-banner'),
    undo: $('btn-undo'), redo: $('btn-redo'), reset: $('btn-reset'),
    panels: $('btn-panels'), help: $('btn-help'),
    coach: $('coach'), coachStep: $('coach-step'), coachTitle: $('coach-title'), coachBody: $('coach-body'),
    coachDots: Array.from(qsa('#coach-dots i')), coachNext: $('coach-next'), coachSkip: $('coach-skip')
  };

  // goals markup once
  if (ui.goals) {
    ui.goals.innerHTML = GOALS.map(([k, label]) => `<li class="goal" data-goal="${k}"><i class="goal__tick" aria-hidden="true"></i><span>${label}</span></li>`).join('');
  }
  let best = 0;
  try { best = Number(localStorage.getItem(BEST_KEY)) || 0; } catch (_) {}
  let lastMet = new Set();
  let bannerTimer = 0;
  let charterShown = false;
  let booted = false;

  // KPI delta chips vs 2026
  const deltas = {};
  [['pph', 'kpi-hero'], ['bus', 'box-bus'], ['noise', 'box-noise'], ['shade', 'box-shade']].forEach(([k, host]) => {
    const h = $(host) || qs('.kpi-hero');
    if (!h) return;
    const s = document.createElement('span');
    s.className = 'kpi-delta';
    h.appendChild(s);
    deltas[k] = s;
  });
  function setDelta(k, text, good) {
    const d = deltas[k];
    if (!d) return;
    d.textContent = text;
    d.className = `kpi-delta ${text ? (good === null ? '' : good ? 'is-good' : 'is-bad') : ''}`;
  }

  // history
  const hist = [];
  let idx = -1;
  let lastPush = 0;
  let restoring = false;
  const snap = (s) => JSON.stringify({ cars: s.cars, bus: s.bus, moto: s.moto, bike: s.bike, wall: s.wall, walk: Number(s.walk.toFixed(1)), rain: s.rain, tod: s.tod, stops: s.stops, tunnel: s.tunnel, zebra: s.zebra, bridge: s.bridge, bikepark: s.bikepark, lrt: s.lrt, haze: s.haze, festive: s.festive });
  function record(s) {
    if (restoring) return;
    const k = snap(s);
    if (hist[idx] === k) return;
    const now = performance.now();
    if (idx >= 0 && now - lastPush < 450 && idx === hist.length - 1) hist[idx] = k;
    else { hist.length = idx + 1; hist.push(k); idx = hist.length - 1; if (hist.length > 60) { hist.shift(); idx--; } }
    lastPush = now;
  }
  function syncHistoryButtons() {
    if (ui.undo) ui.undo.disabled = idx <= 0;
    if (ui.redo) ui.redo.disabled = idx >= hist.length - 1;
  }
  function jump(to) {
    if (to < 0 || to >= hist.length) return;
    idx = to;
    restoring = true;
    applyState(JSON.parse(hist[idx]));
    restoring = false;
    syncHistoryButtons();
  }
  const undo = () => jump(idx - 1);
  const redo = () => jump(idx + 1);
  ui.undo?.addEventListener('click', undo);
  ui.redo?.addEventListener('click', redo);
  ui.reset?.addEventListener('click', () => { if (hist.length) { jump(0); showToast('Back to where you started'); } });

  // panels toggle
  ui.panels?.addEventListener('click', () => {
    const hidden = getRoot().classList.toggle('panels-hidden');
    ui.panels.setAttribute('aria-pressed', String(hidden));
    ui.panels.textContent = hidden ? 'Show panels' : 'Hide panels';
  });

  // coach
  let step = 0;
  function renderCoach() {
    const [t, b] = COACH[step];
    ui.coachStep.textContent = `Step ${step + 1} of ${COACH.length}`;
    ui.coachTitle.textContent = t;
    ui.coachBody.textContent = b;
    ui.coachDots.forEach((d, i) => d.classList.toggle('on', i === step));
    ui.coachNext.textContent = step === COACH.length - 1 ? 'Start designing' : 'Next';
  }
  function openCoach() { step = 0; renderCoach(); ui.coach.hidden = false; ui.coachNext.focus({ preventScroll: true }); }
  function closeCoach() {
    const hadFocus = ui.coach.contains(document.activeElement);
    ui.coach.hidden = true;
    try { localStorage.setItem(COACH_KEY, '1'); } catch (_) {}
    // keep keyboard users in place: hand focus back to the Help button
    if (hadFocus && ui.help) ui.help.focus({ preventScroll: true });
  }
  ui.coachNext?.addEventListener('click', () => { if (step < COACH.length - 1) { step++; renderCoach(); } else closeCoach(); });
  ui.coachSkip?.addEventListener('click', closeCoach);
  ui.help?.addEventListener('click', () => (ui.coach.hidden ? openCoach() : closeCoach()));
  let seen = false;
  try { seen = localStorage.getItem(COACH_KEY) === '1'; } catch (_) {}
  if (!seen && !new URLSearchParams(location.search).has('cars')) openCoach();

  // keyboard: Z undo, Shift+Z redo, H hide panels, 1/2/3 presets, R rain
  let kbActive = true;
  const onKey = (e) => {
    if (!kbActive) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
    if (e.key === 'Escape' && !ui.coach.hidden) closeCoach();
    else if (e.key === 'z') undo();
    else if (e.key === 'Z') redo();
    else if (e.key === 'h') ui.panels?.click();
    else if (e.key === 'r') $('tog-rain')?.click();
    else if (['1', '2', '3'].includes(e.key)) qsa('.preset-pill')[Number(e.key) - 1]?.click();
  };
  window.addEventListener('keydown', onKey);

  function update(ev, state) {
    record(state);
    syncHistoryButtons();

    const score = scoreStreet(ev);
    const tier = tierFor(score);
    countTo(ui.pillVal, score);
    countTo(ui.ringVal, score);
    if (ui.pillTier) ui.pillTier.textContent = tier;
    if (ui.tier) ui.tier.textContent = tier;
    if (ui.ringFg) ui.ringFg.style.strokeDashoffset = String(100 - score);
    ui.pill?.setAttribute('data-tier', tier === 'Charter grade' ? 'top' : score >= 50 ? 'mid' : 'low');
    qs('.score-card')?.setAttribute('data-tier', tier === 'Charter grade' ? 'top' : score >= 50 ? 'mid' : 'low');
    const d = score - baseScore;
    if (ui.vs) ui.vs.textContent = d === 0 ? 'Same as the 2026 highway' : `${d > 0 ? '+' : ''}${d} vs the 2026 highway`;

    if (score > best && hist.length > 1) {
      best = score;
      try { localStorage.setItem(BEST_KEY, String(best)); } catch (_) {}
    }
    if (ui.pillBest && best > 0 && best >= score && hist.length > 1) { ui.pillBest.hidden = false; ui.pillBest.querySelector('b').textContent = String(best); }

    // goals
    const met = new Set();
    GOALS.forEach(([k, , test]) => {
      const ok = test(ev);
      if (ok) met.add(k);
      const li = ui.goals?.querySelector(`[data-goal="${k}"]`);
      if (li) li.classList.toggle('is-met', ok);
    });
    const fresh = [...met].filter((k) => !lastMet.has(k));
    if (booted && fresh.length && met.size < GOALS.length) {
      const label = GOALS.find((g) => g[0] === fresh[0])[1];
      showToast(`Goal met: ${label}`);
    }
    const complete = met.size === GOALS.length;
    if (complete && !charterShown && booted) {
      charterShown = true;
      ui.banner.hidden = false;
      requestAnimationFrame(() => ui.banner.classList.add('is-in'));
      clearTimeout(bannerTimer);
      bannerTimer = window.setTimeout(() => { ui.banner.classList.remove('is-in'); window.setTimeout(() => { ui.banner.hidden = true; }, 400); }, 4200);
    }
    if (!complete) charterShown = false;
    if (ui.unlock) {
      ui.unlock.hidden = false;
      ui.unlock.textContent = complete ? 'All five goals met. This is a street worth building.' : `${met.size} of ${GOALS.length} goals met`;
      ui.unlock.classList.toggle('is-done', complete);
    }
    if (!booted) { booted = true; if (complete) charterShown = true; }
    lastMet = met;

    // deltas vs 2026
    const pctP = Math.round(((ev.totalPph - baseline.totalPph) / baseline.totalPph) * 100);
    setDelta('pph', pctP === 0 ? '' : `${pctP > 0 ? '+' : ''}${pctP}% vs 2026`, pctP > 0);
    const dBus = ev.busMin - baseline.busMin;
    setDelta('bus', dBus === 0 ? '' : `${dBus < 0 ? '' : '+'}${dBus} min vs 2026`, dBus < 0);
    const dN = ev.noiseDb - baseline.noiseDb;
    setDelta('noise', dN === 0 ? '' : `${dN < 0 ? '' : '+'}${dN} dB vs 2026`, dN < 0);
    const dS = ev.shade - baseline.shade;
    setDelta('shade', dS === 0 ? '' : `${dS > 0 ? '+' : ''}${dS} pts vs 2026`, dS > 0);
  }

  return { update, setActive(on) { kbActive = on; }, destroy() { window.removeEventListener('keydown', onKey); } };
}

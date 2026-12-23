/**
 * Street Studio expansion: panel tabs, time of day, people lens, build cost,
 * missions with stars, and saved designs with comparison.
 * play.js calls `update(ev, state, score)` after every render.
 */
import { byId, qs, qsa, getRoot } from './builder/dom.js';
import { scoreStreet } from './play-polish.js';
import { computeLayout } from './play3d.js';
import { normalizeElements } from './play3d-elements.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const LS_MISSIONS = 'jk-street-missions';
const LS_SAVED = 'jk-street-saved';
const TODS = { morning: 'Morning rush', noon: 'Midday', golden: 'Golden hour', night: 'Night' };

// ── Cost (RM millions per km, both directions; illustrative) ──────────────
const COST = { car: 1.4, bus: 2.2, moto: 1.8, bike: 1.6, wall: 0.9, walk: 0.7 };
export function costStreet(state) {
  const L = state;
  const E = normalizeElements(state, computeLayout(state));
  const rows = [
    ['Car lanes', L.cars * 2 * COST.car, '#526275'],
    ['Bus lanes and island stops', L.bus ? 2 * COST.bus : 0, '#0047ab'],
    ['Motorbike lanes', L.moto ? 2 * COST.moto : 0, '#d98218'],
    ['Protected bike tracks', L.bike ? 2 * COST.bike : 0, '#0e7c59'],
    ['Green noise walls', L.wall ? 2 * COST.wall : 0, '#1c6b48'],
    ['Kaki lima and rain trees', L.walk * 2 * COST.walk, '#b9a98b'],
    ['Island bus stops', E.stops * 2 * 0.4, '#0f6e6a'],
    ['Raised zebra crossings', E.zebra * 0.3, '#f0a02a'],
    ['Motorbike tunnel', E.tunnel ? 14 : 0, '#b9680e'],
    ['Footbridge with lifts', E.bridge ? 3.4 : 0, '#6b7a8a'],
    ['Bike and Ride hub', E.bikepark ? 0.7 : 0, '#2d8659'],
    ['Elevated LRT and station', E.lrt ? 38 : 0, '#0b4f9c']
  ];
  return { rows, total: rows.reduce((a, r) => a + r[1], 0) };
}

// ── People lens ───────────────────────────────────────────────────────────
function crossingWidth(L) {
  return L.cars * 3.2 * 2 + (L.bus ? 7 : 0) + (L.moto ? 6.6 : 0) + (L.bike ? 3 : 0) + (L.wall ? 1.6 : 0) + 0.4;
}
export function personas(ev, st) {
  const L = ev.layout;
  const cross = crossingWidth(L);
  const rainy = st.rain;
  const aminah = clamp(100 - (cross - 14) * 1.8 + (L.walk - 2) * 14 + (L.wall ? 6 : 0) + (L.moto || L.bike ? 6 : 0) - (L.cars >= 4 ? 16 : 0), 5, 98);
  const ali = clamp((L.bus ? 62 + (40 - ev.busMin) * 1.4 + (ev.shade >= 70 ? 8 : 0) : 100 - ev.busMin * 1.9 - (L.cars >= 4 ? 8 : 0)) - (rainy && ev.shade < 55 ? 14 : 0), 5, 98);
  const siti = clamp((L.moto ? 86 : 30) + (L.wall ? 4 : 0) - (L.cars >= 4 ? 10 : 0) - (rainy && !L.moto ? 10 : 0), 5, 98);
  const ravi = clamp((L.bike ? 82 : 14) + (L.walk >= 2.2 ? 6 : 0) + (L.wall ? 4 : 0) - (L.cars >= 4 ? 8 : 0), 5, 98);
  const zainab = clamp(L.walk < 2 ? 18 + (L.walk - 1.5) * 40 : 48 + (L.walk - 2) * 45, 8, 96) - (L.overTotal > 0.1 ? 15 : 0) - (rainy && ev.shade < 55 ? 8 : 0);
  const E = ev.elements || {};
  const pick = (v, g, o, b) => (v >= 75 ? g : v >= 45 ? o : b);
  const rows = [
    ['Aminah, 9', 'walks to school', clamp(aminah + (E.zebra || 0) * 5 + (E.bridge ? 8 : 0), 5, 98), E.zebra || E.bridge ? 'A raised zebra and a signal. My friends and I cross together.' : 'I can cross with my friends and I stay in the shade.', 'The crossing is long, but there is a kerb to wait behind.', 'Cars are fast and the road is so wide.'],
    ['Pak Ali, 58', 'takes the bus', clamp(ali + (E.stops || 0) * 6 + (E.lrt ? 6 : 0), 5, 98), E.lrt ? 'I change to the LRT in two minutes. The platform is right there.' : E.stops ? 'Level boarding on a shaded island. The board says three minutes.' : 'The bus comes on time and I am dry at the stop.', 'It moves, but it still queues at some junctions.', 'Forty minutes stuck behind cars again.'],
    ['Siti, 24', 'rides a motorbike', clamp(siti + (E.tunnel ? 10 : 0), 5, 98), E.tunnel ? 'My lane dips under the junction. I never wait at the lights.' : 'My own lane. Nobody squeezes me into the gutter.', 'I share the road and stay alert.', 'I weave between cars and trucks every day.'],
    ['Ravi, 31', 'cycles to work', clamp(ravi + (E.bikepark ? 8 : 0), 5, 98), E.bikepark ? 'Kerb-protected track, and a covered rack at the stop.' : 'A kerb-protected track, finally.', 'It is okay on a quiet day.', 'I would never take my kids on this road.'],
    ['Mak Cik Zainab, 67', 'walks with a pram and a stick', clamp(zainab + (E.bridge ? 14 : 0) + (E.zebra || 0) * 4, 5, 96), E.bridge ? 'The lift takes me over the road. No stairs, and it is covered.' : 'Wide, level and shaded all the way.', 'I manage, though it is tight at the bus stops.', 'The footpath is too narrow for the pram.']
  ];
  return rows.map(([n, r, v, g, o, b]) => [n, r, v, pick(v, g, o, b)]);
}

// ── Missions ──────────────────────────────────────────────────────────────
const MISSIONS = [
  {
    id: 'school', title: 'The school run', start: 'widen',
    brief: 'A school sits on this widened highway. Make the walk to class safe and shaded for a nine-year-old.',
    rules: [
      ['Aminah scores 80 or more', (c) => c.people[0][2] >= 80],
      ['Footpaths 3.0 m or wider', (c) => c.state.walk >= 3.0],
      ['No more than 2 car lanes each way', (c) => c.state.cars <= 2]
    ]
  },
  {
    id: 'bus', title: 'Beat the 40-minute bus', start: 'federal',
    brief: 'A typical morning bus trip takes 40 minutes here. Get it to 25 or less without leaving drivers with a single lane.',
    rules: [
      ['Bus journey 25 min or less', (c) => c.ev.busMin <= 25],
      ['At least 2 car lanes each way', (c) => c.state.cars >= 2],
      ['Fits inside 36.0 m', (c) => c.ev.layout.overTotal <= 0.05]
    ]
  },
  {
    id: 'hujan', title: 'Hujan-proof', start: 'federal', rain: true,
    brief: 'It is 4:30 p.m. and pouring. Keep people dry and moving.',
    rules: [
      ['Rain is on', (c) => c.state.rain],
      ['Dry and shaded 85% or more', (c) => c.ev.shade >= 85],
      ['Mak Cik Zainab scores 70 or more', (c) => c.people[4][2] >= 70]
    ]
  },
  {
    id: 'budget', title: 'Tight budget', start: 'federal',
    brief: 'The council has RM 17 million per kilometre. Build the best street it can afford.',
    rules: [
      ['Cost RM 17 m per km or less', (c) => c.cost.total <= 17],
      ['Street score 65 or more', (c) => c.score >= 65]
    ]
  },
  {
    id: 'quiet', title: 'A quiet kaki lima', start: 'widen',
    brief: 'Shophouse owners are losing customers to the roar. Bring the noise down and keep the five-foot way shady.',
    rules: [
      ['Street noise 62 dB or lower', (c) => c.ev.noiseDb <= 62],
      ['Dry and shaded 80% or more', (c) => c.ev.shade >= 80]
    ]
  },
  {
    id: 'junction', title: 'The safe junction', start: 'federal',
    brief: 'Riders and walkers both get hurt where the cross street meets the highway. Fix the junction.',
    rules: [
      ['Motorbike tunnel under the cross street', (c) => c.ev.elements.tunnel],
      ['At least one raised zebra crossing', (c) => c.ev.elements.zebra >= 1],
      ['Siti scores 75 or more', (c) => c.people[2][2] >= 75]
    ]
  },
  {
    id: 'lastmile', title: 'The last mile', start: 'widen',
    brief: 'Make it easy to cycle to the bus: island stops, a covered bike hub and a safe track.',
    rules: [
      ['Island bus stops on both sides', (c) => c.ev.elements.stops >= 1],
      ['Bike and Ride hub built', (c) => c.ev.elements.bikepark],
      ['Ravi scores 80 or more', (c) => c.people[3][2] >= 80]
    ]
  },
  {
    id: 'zainab', title: 'Mak Cik Zainab\'s bridge', start: 'federal',
    brief: 'A footbridge only works if it has lifts and is connected to the footpath. Build one she will actually use.',
    rules: [
      ['Footbridge with lifts', (c) => c.ev.elements.bridge],
      ['Footpaths 2.3 m or wider', (c) => c.state.walk >= 2.3],
      ['Mak Cik Zainab scores 85 or more', (c) => c.people[4][2] >= 85]
    ]
  },
  {
    id: 'rail',  title: 'Bus meets rail', start: 'widen',
    brief: 'The LRT passes right over this street. Connect it: island stops, an LRT station and a safe crossing.',
    rules: [
      ['Elevated LRT and station', (c) => c.ev.elements.lrt],
      ['Island bus stops', (c) => c.ev.elements.stops >= 1],
      ['Pak Ali scores 85 or more', (c) => c.people[1][2] >= 85]
    ]
  },
  {
    id: 'everyone', title: 'Everyone gets home', start: 'federal',
    brief: 'Design a street that works for all five of our neighbours at once.',
    rules: [
      ['Everyone scores 70 or more', (c) => c.people.every((p) => p[2] >= 70)],
      ['Fits inside 36.0 m', (c) => c.ev.layout.overTotal <= 0.05]
    ]
  }
];

export function createExpansion({ presets, getState, applyConfig, showToast, baselineEv }) {
  const $ = (id) => byId(id);
  const baseCost = costStreet(presets.federal).total;
  const basePpl = baselineEv.totalPph;

  // tabs
  qsa('.panel-tabs').forEach((bar) => {
    const group = bar.dataset.tabgroup;
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('.panel-tab');
      if (b) show(group, b.dataset.pane);
    });
    bar.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const tabs = Array.from(bar.querySelectorAll('.panel-tab'));
      const i = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      show(group, n.dataset.pane);
      n.focus();
    });
  });
  function show(group, pane) {
    qsa(`.panel-tabs[data-tabgroup="${group}"] .panel-tab`).forEach((t) => t.setAttribute('aria-selected', String(t.dataset.pane === pane)));
    qsa(`.pane[data-group="${group}"]`).forEach((p) => { p.hidden = p.dataset.pane !== pane; });
  }

  // element segments
  qsa('.seg').forEach((seg) => {
    seg.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      applyConfig({ [seg.dataset.el]: Number(b.dataset.v) });
    });
  });

  // time of day
  const todBtns = Array.from(qsa('.tod-pill[data-tod]'));
  todBtns.forEach((b) => b.addEventListener('click', () => { applyConfig({ tod: b.dataset.tod }); }));

  // street gallery: loose, illustrative takes on well-known KL streets
  const GALLERY = {
    petaling: { cars: 1, bus: false, moto: true, bike: false, wall: false, walk: 5, rain: false, stops: 0, tunnel: false, zebra: 3, bridge: false, bikepark: false, lrt: false, haze: false, festive: 'cny', tod: 'night', note: 'Jalan Petaling style: a night-market street. One car lane each way, a wide walkway, three raised crossings, lanterns.' },
    bangsar: { cars: 2, bus: true, moto: true, bike: true, wall: false, walk: 3.2, rain: false, stops: 1, tunnel: false, zebra: 2, bridge: false, bikepark: true, lrt: false, haze: false, festive: 'none', tod: 'golden', note: 'Bangsar style: cafe-and-cycle street. A bus lane, a bike track with Bike & Ride, a wide kaki lima for tables.' },
    brickfields: { cars: 2, bus: true, moto: false, bike: true, wall: false, walk: 3.6, rain: false, stops: 2, tunnel: false, zebra: 1, bridge: true, bikepark: false, lrt: true, haze: false, festive: 'deepavali', tod: 'night', note: 'Brickfields style: rail on stilts, a footbridge and Deepavali lights. Transit first, with two island stops.' },
  };
  Array.from(qsa('.gal-pill')).forEach((b) => b.addEventListener('click', () => {
    const { note, ...cfg } = GALLERY[b.dataset.gal];
    applyConfig(cfg);
    const n = $('gal-note'); if (n) n.textContent = note;
    showToast(note.split(':')[0]);
  }));

  // festive season
  const festBtns = Array.from(qsa('.fest-pill'));
  festBtns.forEach((b) => b.addEventListener('click', () => { applyConfig({ festive: b.dataset.fest }); }));

  // missions state
  let done = {};
  try { done = JSON.parse(localStorage.getItem(LS_MISSIONS) || '{}'); } catch (_) {}
  let activeId = null;
  let lastCtx = null;
  const list = $('mission-list');
  const active = $('mission-active');
  const stars = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  function renderMissionList() {
    list.innerHTML = MISSIONS.map((m) => `<li><button type="button" class="mission-card${m.id === activeId ? ' is-active' : ''}" data-mission="${m.id}">
      <span class="mission-card__title">${m.title}</span><span class="mission-card__stars" aria-label="${done[m.id] || 0} of 3 stars">${stars(done[m.id] || 0)}</span>
      <span class="mission-card__brief">${m.brief}</span></button></li>`).join('');
    const total = Object.values(done).reduce((a, b) => a + b, 0);
    const badge = $('badge-missions');
    if (badge) badge.textContent = total ? `${total}★` : '';
  }
  list.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mission]');
    if (!b) return;
    const m = MISSIONS.find((x) => x.id === b.dataset.mission);
    activeId = m.id;
    applyConfig({ ...presets[m.start], rain: Boolean(m.rain), tod: m.rain ? 'noon' : getState().tod });
    renderMissionList();
    showToast(`Mission started: ${m.title}`);
  });
  function evalMission(ctx) {
    const m = MISSIONS.find((x) => x.id === activeId);
    if (!m) { active.hidden = true; return; }
    const results = m.rules.map(([label, test]) => [label, test(ctx)]);
    const ok = results.every((r) => r[1]);
    const earned = ok ? 1 + (ctx.score >= 80 ? 1 : 0) + (ctx.score >= 90 ? 1 : 0) : 0;
    active.hidden = false;
    active.innerHTML = `<p class="mission-active__title">${m.title}<span>${ok ? stars(earned) : 'In progress'}</span></p>
      <ul>${results.map(([l, r]) => `<li class="${r ? 'is-met' : ''}"><i></i>${l}</li>`).join('')}</ul>
      ${ok ? `<p class="mission-active__done">Mission complete. Score ${ctx.score}${earned < 3 ? ` — reach ${earned === 1 ? 80 : 90} for another star.` : ' — a perfect street.'}</p>` : ''}`;
    if (ok && earned > (done[m.id] || 0)) {
      done[m.id] = earned;
      try { localStorage.setItem(LS_MISSIONS, JSON.stringify(done)); } catch (_) {}
      renderMissionList();
      showToast(`${m.title}: ${earned} ${earned === 1 ? 'star' : 'stars'}`);
    }
  }
  renderMissionList();

  // saved designs
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(LS_SAVED) || '[]'); } catch (_) {}
  const savedList = $('saved-list');
  const persistSaved = () => { try { localStorage.setItem(LS_SAVED, JSON.stringify(saved)); } catch (_) {} };
  function renderSaved(curScore) {
    savedList.innerHTML = saved.length
      ? saved.map((d, i) => {
        const diff = curScore - d.score;
        return `<li class="saved-item"><div><b>${d.name}</b><span>Score ${d.score} · ${d.pph.toLocaleString()} people/hr · ${d.bus} min bus · RM ${d.cost.toFixed(1)} m/km</span>
          <em class="${diff >= 0 ? 'is-good' : 'is-bad'}">${diff === 0 ? 'Same score as now' : `Now ${diff > 0 ? '+' : ''}${diff} vs this`}</em></div>
          <div class="saved-item__btns"><button type="button" data-load="${i}">Load</button><button type="button" data-del="${i}" aria-label="Delete ${d.name}">Delete</button></div></li>`;
      }).join('')
      : '<li class="saved-empty">Nothing saved yet. Build something you like, then press Save.</li>';
  }
  $('btn-save-design')?.addEventListener('click', () => {
    if (!lastCtx) return;
    if (saved.length >= 6) { showToast('You can keep six designs. Delete one first.'); return; }
    const s = lastCtx.state;
    saved.push({ name: `Design ${String.fromCharCode(65 + saved.length)}`, cfg: { cars: s.cars, bus: s.bus, moto: s.moto, bike: s.bike, wall: s.wall, walk: s.walk, rain: s.rain, tod: s.tod }, score: lastCtx.score, pph: lastCtx.ev.totalPph, bus: lastCtx.ev.busMin, cost: lastCtx.cost.total });
    persistSaved();
    renderSaved(lastCtx.score);
    showToast(`Saved as ${saved[saved.length - 1].name}`);
  });
  savedList.addEventListener('click', (e) => {
    const l = e.target.closest('[data-load]');
    const d = e.target.closest('[data-del]');
    if (l) { applyConfig(saved[Number(l.dataset.load)].cfg); showToast(`Loaded ${saved[Number(l.dataset.load)].name}`); }
    if (d) { saved.splice(Number(d.dataset.del), 1); saved.forEach((x, i) => { if (/^Design [A-F]$/.test(x.name)) x.name = `Design ${String.fromCharCode(65 + i)}`; }); persistSaved(); renderSaved(lastCtx ? lastCtx.score : 0); }
  });
  renderSaved(0);

  function update(ev, state) {
    const score = scoreStreet(ev);
    const cost = costStreet(state);
    const people = personas(ev, state);
    lastCtx = { ev, state, score, cost, people };

    todBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tod === state.tod)));
    festBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.fest === (state.festive || 'none'))));
    const o = $('out-tod'); if (o) o.textContent = TODS[state.tod] || 'Midday';

    // element controls: reflect state and prerequisites
    const E = ev.elements;
    qsa('.seg').forEach((seg) => {
      const key = seg.dataset.el;
      seg.querySelectorAll('button').forEach((b) => {
        b.setAttribute('aria-pressed', String(Number(b.dataset.v) === Number(state[key] || 0)));
        b.disabled = key === 'stops' && !state.bus;
      });
    });
    const sn = $('el-stops-note'); if (sn) sn.textContent = state.bus ? '' : 'Needs a bus lane';
    const tg = (id, need, msg, key) => {
      const b = $(id); if (!b) return;
      b.disabled = !need;
      b.classList.toggle('is-blocked', !need);
      const sub = b.querySelector('.lane-toggle__sub');
      if (sub) sub.dataset.base = sub.dataset.base || sub.textContent;
      if (sub) sub.textContent = need ? sub.dataset.base : msg;
    };
    tg('tog-tunnel', state.moto, 'Turn on the motorbike lane to build a tunnel.');
    tg('tog-bikepark', state.bike, 'Turn on the protected bike track first.');

    // people
    $('persona-list').innerHTML = people.map(([n, role, v, q]) => {
      const sc = Math.round(v);
      const tone = sc >= 75 ? 'good' : sc >= 45 ? 'warn' : 'bad';
      return `<li class="persona persona--${tone}"><div class="persona__head"><b>${n}</b><span>${role}</span><strong>${sc}</strong></div><div class="persona__bar"><i style="transform:scaleX(${(sc / 100).toFixed(3)})"></i></div><p>&ldquo;${q}&rdquo;</p></li>`;
    }).join('');

    // cost
    $('cost-total').textContent = `RM ${cost.total.toFixed(1)} m`;
    const dc = cost.total - baseCost;
    const cv = $('cost-vs');
    cv.textContent = Math.abs(dc) < 0.05 ? 'Same as the 2026 highway' : `${dc > 0 ? '+' : '−'}RM ${Math.abs(dc).toFixed(1)} m vs the 2026 highway`;
    cv.className = `kpi-delta ${dc <= 0.05 ? 'is-good' : ''}`;
    const max = Math.max(cost.total, 1);
    $('cost-list').innerHTML = cost.rows.filter((r) => r[1] > 0).map(([l, v, col]) => `<li><span>${l}</span><b>RM ${v.toFixed(1)} m</b><div class="cost-bar"><i style="transform:scaleX(${(v / max).toFixed(3)});background:${col}"></i></div></li>`).join('');
    const eff = Math.round(ev.totalPph / Math.max(cost.total, 0.1));
    const baseEff = Math.round(basePpl / baseCost);
    $('cost-eff').textContent = eff.toLocaleString();
    const ev2 = $('cost-eff-vs');
    const pe = Math.round(((eff - baseEff) / baseEff) * 100);
    ev2.textContent = pe === 0 ? '' : `${pe > 0 ? '+' : ''}${pe}% vs the 2026 highway`;
    ev2.className = `kpi-delta ${pe > 0 ? 'is-good' : 'is-bad'}`;

    renderSaved(score);
    evalMission(lastCtx);
  }

  return { update };
}

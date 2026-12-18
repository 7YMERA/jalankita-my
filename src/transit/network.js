import './kit.css';
import './signage.css';
import './network.css';
import { icon, lineBadge, iconPaths } from './icons.js';
import { stationSign, crowding } from './signage.js';
import { createFeed, mountBoard } from './feed.js';
import { LINES, PAL } from './palette.js';

/**
 * Interactive transit network diagram for the Section 13 to KLCC corridor.
 * Schematic: x is distance along the corridor, each line has its own lane. Animated vehicles, clickable stations
 * with live boards and connections. mountNetwork(el, { onOpenMap }) returns { setActive(bool), destroy() }.
 */

const KM = (k) => 96 + k * 50;
export const STATIONS = {
  s13:  { name: 'Section 13',    sub: 'Seksyen 13, Shah Alam', km: 0 },
  std:  { name: 'Stadium Shah Alam', sub: 'Stadium Shah Alam', km: 2.2 },
  sj:   { name: 'Subang Jaya',   sub: 'Subang Jaya', km: 5 },
  pj:   { name: 'Petaling Jaya', sub: 'Petaling Jaya', km: 8 },
  mv:   { name: 'Mid Valley',    sub: 'Mid Valley', km: 12 },
  bsr:  { name: 'Bangsar',       sub: 'Bangsar', km: 13.2, lift: false },
  kls:  { name: 'KL Sentral',    sub: 'Stesen Sentral Kuala Lumpur', km: 15 },
  mj:   { name: 'Masjid Jamek',  sub: 'Masjid Jamek', km: 16.5, lift: false },
  klcc: { name: 'KLCC',          sub: 'Kuala Lumpur City Centre', km: 18.5 },
};
export const NET_LINES = [
  { id: '750', stops: ['s13', 'std', 'sj', 'pj', 'mv', 'kls'], headway: 8, trains: 3, speed: 70 },
  { id: 'BRT', stops: ['s13', 'sj', 'mv', 'kls'], headway: 6, trains: 3, speed: 95 },
  { id: 'KTM', stops: ['s13', 'sj', 'kls'], headway: 20, trains: 2, speed: 120 },
  { id: 'LRT', stops: ['pj', 'mv', 'bsr', 'kls', 'mj', 'klcc'], headway: 5, trains: 3, speed: 100 },
  { id: 'MRT', stops: ['sj', 'mv', 'kls', 'klcc'], headway: 4, trains: 3, speed: 130 },
];
export const DISTRICT_OF = { s13: 'section-13', std: 'section-13', sj: 'subang-pj', pj: 'subang-pj', mv: 'midvalley-okr', bsr: 'midvalley-okr', kls: 'kl-sentral', mj: 'kl-sentral', klcc: 'klcc-skyline' };
const KMH = { '750': 22, BRT: 32, KTM: 45, LRT: 35, MRT: 50 };
const ICONS = { walk: iconPaths('walk'), bike: iconPaths('bike'), feeder: iconPaths('bus') };
const LANE_Y = (i) => 150 + i * 66;
/** Cheapest route by minutes: ride time + dwell, 3 min walk plus half a headway per change, half a headway to board. */
export function planRoute(from, to, { stepFree = false } = {}) {
  if (from === to) return null;
  const ok = (id) => !stepFree || STATIONS[id].lift !== false;
  if (!ok(from)) return { error: 'nolift', station: from };
  if (!ok(to)) return { error: 'nolift', station: to };
  const nodes = []; NET_LINES.forEach((l) => l.stops.forEach((st) => nodes.push(st + '|' + l.id)));
  const dist = {}, prev = {}, done = new Set(); nodes.forEach((n) => (dist[n] = Infinity));
  NET_LINES.forEach((l) => { if (l.stops.includes(from)) { dist[from + '|' + l.id] = l.headway / 2; prev[from + '|' + l.id] = null; } });
  const edges = (n) => { const [st, lid] = n.split('|'), L = NET_LINES.find((x) => x.id === lid), i = L.stops.indexOf(st), out = [];
    [-1, 1].forEach((d) => { const j = L.stops[i + d]; if (j) out.push([j + '|' + lid, Math.abs(STATIONS[j].km - STATIONS[st].km) / KMH[lid] * 60 + 0.8, 'ride']); });
    NET_LINES.forEach((o) => { if (o.id !== lid && o.stops.includes(st) && ok(st)) out.push([st + '|' + o.id, 3 + o.headway / 2 + (stepFree ? 2 : 0), 'change']); });
    return out; };
  for (;;) {
    let u = null; nodes.forEach((n) => { if (!done.has(n) && dist[n] < Infinity && (u === null || dist[n] < dist[u])) u = n; });
    if (u === null) break; done.add(u);
    edges(u).forEach(([v, w, kind]) => { if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = [u, kind]; } });
  }
  let end = null; NET_LINES.forEach((l) => { const n = to + '|' + l.id; if (dist[n] < Infinity && (end === null || dist[n] < dist[end])) end = n; });
  if (!end) return null;
  const chain = []; for (let n = end; n; n = prev[n] ? prev[n][0] : null) chain.unshift(n);
  const legs = []; chain.forEach((n) => { const [st, lid] = n.split('|'); const last = legs[legs.length - 1]; if (last && last.line === lid) last.stops.push(st); else legs.push({ line: lid, stops: [st] }); });
  legs.forEach((l) => { l.km = Math.abs(STATIONS[l.stops[l.stops.length - 1]].km - STATIONS[l.stops[0]].km); l.min = Math.round(l.km / KMH[l.line] * 60 + 0.8 * (l.stops.length - 1)); });
  const km = Math.abs(STATIONS[to].km - STATIONS[from].km);
  const lifts = []; if (stepFree) { [from, ...legs.slice(0, -1).map((l) => l.stops[l.stops.length - 1]), to].forEach((id) => { if (STATIONS[id].lift !== false && !lifts.includes(id)) lifts.push(id); }); }
  return { legs, total: Math.round(dist[end]), changes: legs.length - 1, km, car: Math.round(km * 2.6 + 8), lifts, stepFree };
}

/** Illustrative per-leg money and carbon. Fares are capped per trip; 2036 fleet is electric. */
const FARE = { '750': (km) => 1.0, BRT: (km) => 1.5, KTM: (km) => 1.2 + 0.25 * km, LRT: (km) => 1.2 + 0.3 * km, MRT: (km) => 1.2 + 0.3 * km };
const CO2 = { '750': 0.045, BRT: 0.04, KTM: 0.03, LRT: 0.02, MRT: 0.02 };
export const ACCESS = {
  walk: { label: 'Walk', icon: 'walk', min: (id) => 5 + (id.charCodeAt(0) % 6), fare: 0, co2: 0 },
  bike: { label: 'Bike', icon: 'bike', min: (id) => 2 + (id.charCodeAt(0) % 3), fare: 0, co2: 0 },
  feeder: { label: 'Feeder bus', icon: 'bus', min: (id) => 11 + (id.charCodeAt(0) % 4), fare: 1.0, co2: 0.09 },
};
export function tripCosts(route, mode) {
  const A = ACCESS[mode], a = A.min(route.legs[0].stops[0]), b = A.min(route.legs[route.legs.length - 1].stops.slice(-1)[0]);
  const minutes = route.total + a + b;
  const fare = Math.min(6, route.legs.reduce((t, l) => t + FARE[l.line](l.km), 0) - 0.5 * route.changes + 2 * A.fare);
  const co2 = route.legs.reduce((t, l) => t + CO2[l.line] * l.km, 0) + 2 * A.co2;
  const carKm = route.km * 1.25;
  return { access: { a, b, mode }, minutes, fare: Math.max(1, fare), co2,
    car: { minutes: Math.round(route.km * 2.6 + 8 + 10), cost: 0.28 * carKm + 2.5 + 12, co2: 0.17 * carKm } };
}

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => { const n = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v)); if (parent) parent.appendChild(n); return n; };

function schedule(line) {
  const xs = line.stops.map((id) => KM(STATIONS[id].km));
  const legs = []; const seq = [...xs, ...xs.slice(0, -1).reverse()];
  for (let i = 0; i < seq.length - 1; i++) legs.push({ x0: seq[i], x1: seq[i + 1], tr: Math.abs(seq[i + 1] - seq[i]) / line.speed, dwell: 1.6 });
  const total = legs.reduce((a, l) => a + l.tr + l.dwell, 0);
  return { legs, total, at(t) {
    t = ((t % total) + total) % total;
    for (const l of legs) { if (t < l.dwell) return { x: l.x0, dir: Math.sign(l.x1 - l.x0), dwelling: true }; t -= l.dwell; if (t < l.tr) { const k = t / l.tr, e = k * k * (3 - 2 * k) * 0.35 + k * 0.65; return { x: l.x0 + (l.x1 - l.x0) * e, dir: Math.sign(l.x1 - l.x0), dwelling: false }; } t -= l.tr; }
    return { x: legs[0].x0, dir: 1, dwelling: true };
  } };
}

export function mountNetwork(root, { onOpenMap, onTour } = {}) {
  root.classList.add('tkn');
  const hidden = new Set(); let sel = null, active = true, raf = 0, stopBoard = null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stationLines = {}; NET_LINES.forEach((l) => l.stops.forEach((s) => (stationLines[s] ||= []).push(l.id)));
  const nHubs = Object.values(stationLines).filter((a) => a.length > 1).length;
  const nTrains = NET_LINES.reduce((a, l) => a + l.trains, 0);

  root.innerHTML = `
    <header class="tkn-head">
      <div><span class="tkn-eyebrow"><i class="tkn-dot"></i> Live network</span><h2>Section 13 to KLCC, one network</h2></div>
      <div class="tkn-stats" aria-label="Network summary"><span><b>${NET_LINES.length}</b> lines</span><span><b>${Object.keys(STATIONS).length}</b> stations</span><span><b>${nHubs}</b> interchanges</span><span><b data-n="trains">${nTrains}</b> vehicles</span></div>
      <div class="tkn-legend" role="group" aria-label="Show or hide lines">${NET_LINES.map((l) => `<button type="button" class="tkn-chip is-on" data-line="${l.id}" aria-pressed="true" style="--tk-c:${LINES[l.id].color}">${icon(LINES[l.id].mode, { size: 18 })}<b>${l.id}</b></button>`).join('')}</div>
    </header>
    <div class="tkn-main">
    <form class="tkn-plan" aria-label="Journey planner">
      <label>From<select data-from>${Object.entries(STATIONS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('')}</select></label>
      <button type="button" class="tkn-swap" aria-label="Swap start and end">${icon('transfer', { size: 22 })}</button>
      <label>To<select data-to>${Object.entries(STATIONS).map(([k, v]) => `<option value="${k}"${k === 'klcc' ? ' selected' : ''}>${v.name}</option>`).join('')}</select></label>
      <div class="tkn-opts">
        <div class="tkn-seg" role="radiogroup" aria-label="First and last mile">${Object.entries(ACCESS).map(([k, v], i) => `<button type="button" role="radio" class="tkn-seg-b" data-access="${k}" aria-checked="false">${icon(v.icon, { size: 18 })}${v.label}</button>`).join('')}</div>
        <button type="button" class="tkn-seg-b tkn-sf" data-stepfree aria-pressed="false">${icon('access', { size: 18 })}Step-free</button>
      </div>
      <div class="tkn-result" aria-live="polite"></div>
    </form>
    <div class="tkn-stage"><div class="tkn-scroll"><svg class="tkn-svg" viewBox="0 0 1180 520" role="group" aria-label="Transit network diagram, Section 13 to KLCC"></svg></div>
      <aside class="tkn-card" hidden aria-live="polite"></aside></div>
    </div>
    <p class="tkn-hint">Tap a station for live departures. Vehicles are illustrative of the 2036 plan.</p>`;
  const qp = new URLSearchParams(location.search);
  let accessMode = ACCESS[qp.get('mode')] ? qp.get('mode') : 'walk', stepFree = qp.get('sf') === '1';
  const planEl = root.querySelector('.tkn-plan'), selFrom = planEl.querySelector('[data-from]'), selTo = planEl.querySelector('[data-to]'), resEl = planEl.querySelector('.tkn-result');
  const svg = root.querySelector('.tkn-svg'), card = root.querySelector('.tkn-card');

  // ruler + gridlines
  const rg = el('g', { class: 'tkn-ruler' }, svg);
  for (let k = 0; k <= 18; k += 2) { el('line', { x1: KM(k), x2: KM(k), y1: 96, y2: 470, class: 'tkn-grid' }, rg); const t = el('text', { x: KM(k), y: 492, class: 'tkn-km', 'text-anchor': 'middle' }, rg); t.textContent = k + ' km'; }
  const lanes = el('g', {}, svg), stationsG = el('g', {}, svg), routeG = el('g', { class: 'tkn-route-g' }, svg), trainsG = el('g', {}, svg);
  const laneEls = {};
  NET_LINES.forEach((l, i) => {
    const y = LANE_Y(i), c = LINES[l.id].color, xs = l.stops.map((s) => KM(STATIONS[s].km));
    const g = el('g', { class: 'tkn-lane', 'data-line': l.id }, lanes);
    el('line', { x1: xs[0], x2: xs[xs.length - 1], y1: y, y2: y, stroke: c, 'stroke-width': LINES[l.id].mode === 'bus' ? 9 : 12, 'stroke-linecap': 'round' }, g);
    if (LINES[l.id].mode === 'bus') el('line', { x1: xs[0], x2: xs[xs.length - 1], y1: y, y2: y, stroke: '#fff', 'stroke-width': 2, 'stroke-dasharray': '2 12', 'stroke-linecap': 'round', opacity: 0.8 }, g);
    const tag = el('g', { transform: `translate(${xs[0] - 66},${y - 15})` }, g); el('rect', { width: 52, height: 30, rx: 15, fill: c }, tag);
    const tt = el('text', { x: 26, y: 20, 'text-anchor': 'middle', class: 'tkn-tag', fill: LINES[l.id].ink }, tag); tt.textContent = l.id;
    laneEls[l.id] = g;
  });
  // stations: lane dots, hub capsules
  const stEls = {};
  Object.entries(STATIONS).forEach(([id, s]) => {
    const served = NET_LINES.map((l, i) => (l.stops.includes(id) ? i : -1)).filter((i) => i >= 0);
    const x = KM(s.km), y0 = LANE_Y(served[0]), y1 = LANE_Y(served[served.length - 1]);
    const g = el('g', { class: 'tkn-st', tabindex: 0, role: 'button', 'aria-label': `${s.name} station${served.length > 1 ? ', interchange' : ''}`, 'data-st': id }, stationsG);
    el('rect', { x: x - 20, y: y0 - 20, width: 40, height: y1 - y0 + 40, rx: 20, class: 'tkn-hit' }, g);
    if (served.length > 1) el('rect', { x: x - 11, y: y0 - 11, width: 22, height: y1 - y0 + 22, rx: 11, class: 'tkn-capsule' }, g);
    served.forEach((i) => el('circle', { cx: x, cy: LANE_Y(i), r: served.length > 1 ? 6 : 8, class: 'tkn-node', stroke: LINES[NET_LINES[i].id].color }, g));
    const name = el('text', { x, y: y1 + 40, 'text-anchor': 'middle', class: 'tkn-name' }, g); name.textContent = s.name;
    el('circle', { cx: x, cy: (y0 + y1) / 2, r: 14, class: 'tkn-pulse' }, g);
    stEls[id] = g;
    g.addEventListener('click', () => select(id));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(id); } });
  });
  // vehicles
  const fleet = [];
  NET_LINES.forEach((l, i) => {
    const sch = schedule(l), c = LINES[l.id].color, bus = LINES[l.id].mode === 'bus', w = bus ? 30 : 44, h = bus ? 15 : 17;
    for (let k = 0; k < l.trains; k++) {
      const g = el('g', { class: 'tkn-veh', 'data-line': l.id }, trainsG);
      el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: bus ? 5 : 7, fill: c, stroke: '#fff', 'stroke-width': 2.2 }, g);
      for (let q = 0; q < (bus ? 3 : 4); q++) el('rect', { x: -w / 2 + 5 + q * (bus ? 7 : 9), y: -3.2, width: bus ? 5 : 6.5, height: 5.6, rx: 1.4, fill: '#fff', opacity: 0.92 }, g);
      const nose = el('path', { d: `M${w / 2 - 2} -4 l6 4 l-6 4Z`, fill: c }, g);
      fleet.push({ g, nose, sch, y: LANE_Y(i), off: (sch.total / l.trains) * k, line: l.id, w });
    }
  });
  const place = (now) => fleet.forEach((v) => { const p = v.sch.at(now / 1000 + v.off); v.g.setAttribute('transform', `translate(${p.x},${v.y}) scale(${p.dir || 1},1)`); v.g.classList.toggle('is-dwell', p.dwelling); });
  const pulse = (now) => Object.entries(stEls).forEach(([id, g]) => { let on = false; fleet.forEach((v) => { if (!hidden.has(v.line) && stationLines[id].includes(v.line)) { const p = v.sch.at(now / 1000 + v.off); if (p.dwelling && Math.abs(p.x - KM(STATIONS[id].km)) < 1) on = true; } }); g.classList.toggle('is-served', on); });
  place(0);

  function select(id) {
    sel = id; const s = STATIONS[id], ls = stationLines[id];
    Object.entries(stEls).forEach(([k, g]) => g.classList.toggle('is-sel', k === id));
    const routes = [];
    ls.forEach((lid, n) => { const L = NET_LINES.find((x) => x.id === lid), a = STATIONS[L.stops[0]].name, b = STATIONS[L.stops[L.stops.length - 1]].name;
      if (L.stops[L.stops.length - 1] !== id) routes.push({ line: lid, to: b, headway: L.headway, offset: n });
      if (L.stops[0] !== id) routes.push({ line: lid, to: a, headway: L.headway, offset: n + 1.5, delayEvery: lid === '750' ? 7 : 0, delayMin: 3 }); });
    card.hidden = false; root.classList.add('has-card');
    const walk = ls.length > 1 ? `<div class="tkn-conn">${icon('transfer', { size: 18 })}<span>Change here: ${ls.map((l) => lineBadge(l, { size: 'sm' })).join(' ')}</span></div>` : '';
    card.innerHTML = `<button class="tkn-x" type="button" aria-label="Close station card">&times;</button>${stationSign({ name: s.name, sub: s.sub, lines: ls, interchange: ls.length > 1 })}${walk}
      <div class="tkn-board"></div><div class="tkn-meta">${crowding(1 + (id.length % 3))}<span>${icon('lift', { size: 16 })} Lift &amp; step-free</span></div>
      <div class="tkn-actions"><button type="button" class="tkn-btn tkn-btn--ghost" data-from>Route from here</button><button type="button" class="tkn-btn tkn-btn--ghost" data-to>Route to here</button><button type="button" class="tkn-btn" data-map>Fly to it on the 3D map</button></div>`;
    card.querySelector('.tkn-x').onclick = () => { sel = null; card.hidden = true; root.classList.remove('has-card'); if (stopBoard) stopBoard(); Object.values(stEls).forEach((g) => g.classList.remove('is-sel')); drawRoute(); };
    card.querySelector('[data-from]').onclick = () => { selFrom.value = id; drawRoute(); };
    card.querySelector('[data-to]').onclick = () => { selTo.value = id; drawRoute(); };
    card.querySelector('[data-map]').onclick = () => onOpenMap && onOpenMap(id);
    if (stopBoard) stopBoard();
    stopBoard = mountBoard(card.querySelector('.tkn-board'), s.name, createFeed({ routes, seed: id.length * 13 + 5 }), { limit: 5 });
  }
  root.querySelectorAll('.tkn-chip').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.line, off = !hidden.has(id); off ? hidden.add(id) : hidden.delete(id);
    b.classList.toggle('is-on', !off); b.setAttribute('aria-pressed', String(!off));
    laneEls[id].classList.toggle('is-off', off); fleet.filter((v) => v.line === id).forEach((v) => v.g.classList.toggle('is-off', off));
    root.querySelector('[data-n="trains"]').textContent = NET_LINES.filter((l) => !hidden.has(l.id)).reduce((a, l) => a + l.trains, 0);
  }));

  // ── journey planner ──
  let routePath = null, you = null, routeStart = 0, routeLen = 0;
  const laneIdx = (lid) => NET_LINES.findIndex((l) => l.id === lid);
  function drawRoute() {
    routeG.innerHTML = ''; routePath = null; you = null;
    const from = selFrom.value, to = selTo.value, r = planRoute(from, to, { stepFree });
    try { const u = new URL(location.href); u.searchParams.set('from', from); u.searchParams.set('to', to); u.searchParams.set('mode', accessMode); stepFree ? u.searchParams.set('sf', '1') : u.searchParams.delete('sf'); history.replaceState(null, '', u); } catch (e) { /* ignore */ }
    Object.values(laneEls).forEach((g) => g.classList.toggle('is-dim', !!r && !r.error));
    if (r && r.error) { resEl.innerHTML = `<span class="tkn-warn">${icon('access', { size: 18 })} ${STATIONS[r.station].name} has no lift yet, so there is no step-free way to board or alight there. Pick another station or turn Step-free off.</span>`; return; }
    if (!r) { resEl.innerHTML = from === to ? '<span class="tkn-muted">Pick two different stations.</span>' : ''; return; }
    r.legs.forEach((l) => laneEls[l.line].classList.remove('is-dim'));
    let d = '', cx = KM(STATIONS[r.legs[0].stops[0]].km), cy = LANE_Y(laneIdx(r.legs[0].line));
    d = `M${cx},${cy}`;
    r.legs.forEach((l, i) => { const y = LANE_Y(laneIdx(l.line)); if (y !== cy) d += ` L${cx},${y}`; cy = y; cx = KM(STATIONS[l.stops[l.stops.length - 1]].km); d += ` L${cx},${cy}`; });
    el('path', { d, class: 'tkn-route-case' }, routeG);
    routePath = el('path', { d, class: 'tkn-route-line' }, routeG);
    routeLen = routePath.getTotalLength();
    routePath.style.strokeDasharray = routeLen; routePath.style.strokeDashoffset = reduce ? 0 : routeLen;
    [from, to].forEach((id, k) => { const g = el('g', { transform: `translate(${KM(STATIONS[id].km)},${LANE_Y(laneIdx(r.legs[k ? r.legs.length - 1 : 0].line))})` }, routeG); el('circle', { r: 13, class: k ? 'tkn-end' : 'tkn-start' }, g); const t = el('text', { y: 4.5, 'text-anchor': 'middle', class: 'tkn-endt' }, g); t.textContent = k ? 'B' : 'A'; });
    [[from, 0], [to, 1]].forEach(([id, k]) => { const lane = r.legs[k ? r.legs.length - 1 : 0].line, x = KM(STATIONS[id].km), y = LANE_Y(laneIdx(lane)), dx = 0; const g = el('g', { class: 'tkn-stub', transform: `translate(${x},${y})` }, routeG); el('line', { x1: 0, x2: 0, y1: 0, y2: -30, class: 'tkn-stub-l' }, g); const gl = el('g', { transform: 'translate(-12,-54) scale(.75)' }, g); gl.innerHTML = '<rect width="32" height="32" rx="16" fill="#fff" stroke="#111b2b" stroke-width="2"/>'; const gi = el('g', { transform: 'translate(4 4) scale(.75)', style: 'color:#111b2b' }, gl); gi.innerHTML = ICONS[accessMode]; });
    you = el('g', { class: 'tkn-you' }, routeG); el('circle', { r: 11 }, you); el('circle', { r: 4, fill: '#fff' }, you);
    routeStart = performance.now();
    const C = tripCosts(r, accessMode), AM = ACCESS[accessMode];
    const pill = (l) => `<span class="tkn-leg-pill">${lineBadge(l.line, { size: 'sm' })}<small>${STATIONS[l.stops[0]].name} to ${STATIONS[l.stops[l.stops.length - 1]].name}, ${l.min} min</small></span>`;
    const bar = (label, mine, car, fmt, better) => `<div class="tkn-cmp-row"><span>${label}</span><div class="tkn-bars"><i class="tkn-b tkn-b-me" style="--w:${Math.max(0.06, mine / Math.max(mine, car))}"></i><i class="tkn-b tkn-b-car" style="--w:${Math.max(0.06, car / Math.max(mine, car))}"></i></div><b>${fmt(mine)} <small>vs ${fmt(car)}</small></b></div>`;
    resEl.innerHTML = `<div class="tkn-total"><b>${C.minutes}</b><small>min door to door</small></div>
      <div class="tkn-legs"><span class="tkn-leg-pill tkn-access">${icon(AM.icon, { size: 16 })}<small>${AM.label} ${C.access.a} min</small></span>${r.legs.map((l, i) => `${i ? '<span class="tkn-chg">change</span>' : ''}${pill(l)}`).join('')}<span class="tkn-leg-pill tkn-access">${icon(AM.icon, { size: 16 })}<small>${AM.label} ${C.access.b} min</small></span></div>
      ${r.stepFree ? `<div class="tkn-sfnote">${icon('lift', { size: 16 })} Step-free all the way. Lifts at ${r.lifts.map((id) => STATIONS[id].name).join(', ')}. Low-floor buses and gap-free boarding.</div>` : ''}
      <div class="tkn-cmp"><div class="tkn-cmp-h"><span><i class="tkn-b tkn-b-me"></i> Jalan Kita</span><span><i class="tkn-b tkn-b-car"></i> Car at peak</span></div>
        ${bar('Time', C.minutes, C.car.minutes, (v) => Math.round(v) + ' min')}${bar('Cost', C.fare, C.car.cost, (v) => 'RM ' + v.toFixed(2))}${bar('CO\u2082', C.co2, C.car.co2, (v) => v.toFixed(1) + ' kg')}
        <p class="tkn-note">Illustrative: fares capped at RM 6, 2036 electric fleet, car includes fuel, toll and parking.</p></div>
      <div class="tkn-share"><button type="button" class="tkn-btn" data-tour>Fly the route in 3D</button><button type="button" class="tkn-btn tkn-btn--ghost" data-copy>Copy trip link</button><span class="tkn-copied" role="status"></span></div>`;
    resEl.querySelector('[data-tour]').onclick = () => { const ids = []; r.legs.forEach((l) => l.stops.forEach((id) => { const d = DISTRICT_OF[id]; if (ids[ids.length - 1] !== d) ids.push(d); })); onTour && onTour(ids); };
    resEl.querySelector('[data-copy]').onclick = async () => { const u = new URL(location.href); u.search = ''; u.searchParams.set('tab', 'network'); u.searchParams.set('from', from); u.searchParams.set('to', to); u.searchParams.set('mode', accessMode); if (stepFree) u.searchParams.set('sf', '1'); const msg = resEl.querySelector('.tkn-copied'); try { await navigator.clipboard.writeText(u.href); msg.textContent = 'Link copied'; } catch (e) { msg.textContent = u.href; } };
  }
  const animateRoute = (now) => { if (!routePath) return; const t = (now - routeStart) / 1000, draw = Math.min(1, t / 1.6); routePath.style.strokeDashoffset = routeLen * (1 - draw);
    const k = reduce ? 1 : ((t % 7) / 6); const p = routePath.getPointAtLength(routeLen * Math.min(1, Math.max(0, k))); you.setAttribute('transform', `translate(${p.x},${p.y})`); you.classList.toggle('is-done', k >= 1); };
  planEl.querySelectorAll('[data-access]').forEach((b) => b.addEventListener('click', () => { accessMode = b.dataset.access; planEl.querySelectorAll('[data-access]').forEach((x) => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', String(on)); }); drawRoute(); }));
  planEl.querySelector('[data-stepfree]').addEventListener('click', (e) => { stepFree = !stepFree; e.currentTarget.classList.toggle('is-on', stepFree); e.currentTarget.setAttribute('aria-pressed', String(stepFree)); drawRoute(); });
  selFrom.onchange = selTo.onchange = drawRoute;
  planEl.querySelector('.tkn-swap').onclick = () => { const a = selFrom.value; selFrom.value = selTo.value; selTo.value = a; drawRoute(); };
  planEl.addEventListener('submit', (e) => e.preventDefault());
  if (STATIONS[qp.get('from')]) selFrom.value = qp.get('from'); if (STATIONS[qp.get('to')]) selTo.value = qp.get('to');
  planEl.querySelectorAll('[data-access]').forEach((x) => { const on = x.dataset.access === accessMode; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', String(on)); });
  const sfb = planEl.querySelector('[data-stepfree]'); sfb.classList.toggle('is-on', stepFree); sfb.setAttribute('aria-pressed', String(stepFree));
  drawRoute();

  let last = 0;
  function loop(now) { if (!active) { raf = 0; return; } if (now - last > 30) { place(now); pulse(now); animateRoute(now); last = now; } raf = requestAnimationFrame(loop); }
  function setActive(v) { active = v; if (v && !raf && !reduce) raf = requestAnimationFrame(loop); if (v && reduce) { place(0); pulse(0); animateRoute(performance.now()); } if (!v && stopBoard) { /* keep board ticking cheaply */ } }
  if (!reduce) raf = requestAnimationFrame(loop);
  return { setActive, select, destroy() { active = false; cancelAnimationFrame(raf); if (stopBoard) stopBoard(); root.innerHTML = ''; } };
}

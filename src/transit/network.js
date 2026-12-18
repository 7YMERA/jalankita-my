import './kit.css';
import './signage.css';
import './network.css';
import { icon, lineBadge } from './icons.js';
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
  bsr:  { name: 'Bangsar',       sub: 'Bangsar', km: 13.2 },
  kls:  { name: 'KL Sentral',    sub: 'Stesen Sentral Kuala Lumpur', km: 15 },
  mj:   { name: 'Masjid Jamek',  sub: 'Masjid Jamek', km: 16.5 },
  klcc: { name: 'KLCC',          sub: 'Kuala Lumpur City Centre', km: 18.5 },
};
export const NET_LINES = [
  { id: '750', stops: ['s13', 'std', 'sj', 'pj', 'mv', 'kls'], headway: 8, trains: 3, speed: 70 },
  { id: 'BRT', stops: ['s13', 'sj', 'mv', 'kls'], headway: 6, trains: 3, speed: 95 },
  { id: 'KTM', stops: ['s13', 'sj', 'kls'], headway: 20, trains: 2, speed: 120 },
  { id: 'LRT', stops: ['pj', 'mv', 'bsr', 'kls', 'mj', 'klcc'], headway: 5, trains: 3, speed: 100 },
  { id: 'MRT', stops: ['sj', 'mv', 'kls', 'klcc'], headway: 4, trains: 3, speed: 130 },
];
const LANE_Y = (i) => 150 + i * 66;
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

export function mountNetwork(root, { onOpenMap } = {}) {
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
    <div class="tkn-stage"><div class="tkn-scroll"><svg class="tkn-svg" viewBox="0 0 1180 520" role="group" aria-label="Transit network diagram, Section 13 to KLCC"></svg></div>
      <aside class="tkn-card" hidden aria-live="polite"></aside></div>
    <p class="tkn-hint">Tap a station for live departures. Vehicles are illustrative of the 2036 plan.</p>`;
  const svg = root.querySelector('.tkn-svg'), card = root.querySelector('.tkn-card');

  // ruler + gridlines
  const rg = el('g', { class: 'tkn-ruler' }, svg);
  for (let k = 0; k <= 18; k += 2) { el('line', { x1: KM(k), x2: KM(k), y1: 96, y2: 470, class: 'tkn-grid' }, rg); const t = el('text', { x: KM(k), y: 492, class: 'tkn-km', 'text-anchor': 'middle' }, rg); t.textContent = k + ' km'; }
  const lanes = el('g', {}, svg), stationsG = el('g', {}, svg), trainsG = el('g', {}, svg);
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
    Object.entries(laneEls).forEach(([k, g]) => g.classList.toggle('is-dim', !ls.includes(k)));
    const routes = [];
    ls.forEach((lid, n) => { const L = NET_LINES.find((x) => x.id === lid), a = STATIONS[L.stops[0]].name, b = STATIONS[L.stops[L.stops.length - 1]].name;
      if (L.stops[L.stops.length - 1] !== id) routes.push({ line: lid, to: b, headway: L.headway, offset: n });
      if (L.stops[0] !== id) routes.push({ line: lid, to: a, headway: L.headway, offset: n + 1.5, delayEvery: lid === '750' ? 7 : 0, delayMin: 3 }); });
    card.hidden = false; root.classList.add('has-card');
    const walk = ls.length > 1 ? `<div class="tkn-conn">${icon('transfer', { size: 18 })}<span>Change here: ${ls.map((l) => lineBadge(l, { size: 'sm' })).join(' ')}</span></div>` : '';
    card.innerHTML = `<button class="tkn-x" type="button" aria-label="Close station card">&times;</button>${stationSign({ name: s.name, sub: s.sub, lines: ls, interchange: ls.length > 1 })}${walk}
      <div class="tkn-board"></div><div class="tkn-meta">${crowding(1 + (id.length % 3))}<span>${icon('lift', { size: 16 })} Lift &amp; step-free</span></div>
      <div class="tkn-actions"><button type="button" class="tkn-btn" data-map>Show on the 3D map</button></div>`;
    card.querySelector('.tkn-x').onclick = () => { sel = null; card.hidden = true; root.classList.remove('has-card'); if (stopBoard) stopBoard(); Object.values(stEls).forEach((g) => g.classList.remove('is-sel')); Object.values(laneEls).forEach((g) => g.classList.remove('is-dim')); };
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

  let last = 0;
  function loop(now) { if (!active) { raf = 0; return; } if (now - last > 30) { place(now); pulse(now); last = now; } raf = requestAnimationFrame(loop); }
  function setActive(v) { active = v; if (v && !raf && !reduce) raf = requestAnimationFrame(loop); if (v && reduce) { place(0); pulse(0); } if (!v && stopBoard) { /* keep board ticking cheaply */ } }
  if (!reduce) raf = requestAnimationFrame(loop);
  return { setActive, select, destroy() { active = false; cancelAnimationFrame(raf); if (stopBoard) stopBoard(); root.innerHTML = ''; } };
}

// "City stats": an illustrative commute model that reacts to transport ideas switched on and off.
// The numbers are a simple what-if model with round assumptions, not measured data.
const MODES = [['car', 'Car', '#D92332'], ['moto', 'Motorbike', '#FFB259'], ['bus', 'Bus', '#0047AB'], ['rail', 'MRT / LRT', '#0E7C59'], ['walk', 'Walk', '#9CC5A1'], ['bike', 'Bicycle', '#59C7FF']];
const BASE = { car: 50, moto: 22, bus: 9, rail: 10, walk: 6, bike: 3 };
const KG_PER_TRIP = { car: 4.8, moto: 2.2, bus: 1.4, rail: 0.84, walk: 0, bike: 0 }; // 14 km each way, per commuter per day
// The plan's goals (docs/HANDOFF.md): own lanes for buses and motorbikes, a city around every station, car parks turned into places for people.
export const IDEAS = [
  { id: 'lane', label: 'Goal 1: own lanes for buses and motorbikes', d: { bus: 4, car: -2, moto: -2 }, time: -3 },
  { id: 'bike', label: 'Protected bike track on the promenade', d: { bike: 4, car: -1.5, moto: -2.5 }, time: -0.5 },
  { id: 'shade', label: 'Goal 2: shaded five-foot ways around stations', d: { walk: 3, car: -1.5, moto: -1.5 }, time: -0.5 },
  { id: 'mrt', label: 'Goal 2: MRT every 3 minutes', d: { rail: 6, car: -3, moto: -3 }, time: -3 },
  { id: 'park', label: 'Goal 3: car parks become places for people', d: { walk: 2, bus: 1, car: -3 }, time: -0.5 },
  { id: 'pasar', label: 'Car-free pasar malam street', d: { walk: 1.5, bus: 1, car: -2.5 }, time: 0.5 },
];
export function compute(on) {
  const sh = { ...BASE }; let dt = 0;
  for (const i of IDEAS) if (on[i.id]) { for (const k in i.d) sh[k] += i.d[k]; dt += i.time; }
  const time = 24 + 0.28 * sh.car + 0.12 * sh.moto + dt;
  const co2 = MODES.reduce((a, [k]) => a + sh[k] / 100 * KG_PER_TRIP[k], 0);
  return { sh, time, co2, tonnes: co2 * 100000 * 250 / 1000 };
}
export function buildStats(onChange) {
  const el = document.createElement('aside'); el.id = 'stats'; el.hidden = true; el.setAttribute('aria-label', 'City stats');
  const on = {}; for (const i of IDEAS) on[i.id] = true; // the plan is switched on; untick to see today
  el.innerHTML = `<h2>City stats</h2><div class="bar" id="st-bar"></div><ul class="legend" id="st-legend"></ul>
    <p class="big"><b id="st-time"></b> average commute <span id="st-dt"></span></p>
    <p class="big"><b id="st-co2"></b> kg CO₂ per commuter per day <span id="st-dco"></span></p>
    <p class="sm" id="st-t"></p><h3>Plan ideas (untick to see today)</h3><div id="st-ideas"></div>
    <p class="note">Illustrative what-if model with round assumptions (14 km each way, 250 working days), not measured data.</p>`;
  document.body.appendChild(el);
  const base = compute(Object.fromEntries(IDEAS.map((i) => [i.id, false]))); // today
  const ideas = el.querySelector('#st-ideas');
  for (const i of IDEAS) { const l = document.createElement('label'); l.innerHTML = `<input type="checkbox" data-id="${i.id}" checked> ${i.label}`; ideas.appendChild(l); }
  const render = () => {
    const r = compute(on);
    el.querySelector('#st-bar').innerHTML = MODES.map(([k, , c]) => `<i style="width:${r.sh[k]}%;background:${c}"></i>`).join('');
    el.querySelector('#st-legend').innerHTML = MODES.map(([k, n, c]) => `<li><span style="background:${c}"></span>${n} ${r.sh[k].toFixed(1)}%</li>`).join('');
    const f = (v) => (v > 0 ? '+' : '') + v.toFixed(1);
    el.querySelector('#st-time').textContent = r.time.toFixed(1) + ' min'; el.querySelector('#st-dt').textContent = `(${f(r.time - base.time)} min vs today)`;
    el.querySelector('#st-co2').textContent = r.co2.toFixed(2); el.querySelector('#st-dco').textContent = `(${f(r.co2 - base.co2)} vs today)`;
    el.querySelector('#st-t').textContent = `About ${Math.round(r.tonnes).toLocaleString()} tonnes CO₂ a year for 100,000 commuters (${Math.round(r.tonnes - base.tonnes).toLocaleString()} vs today).`;
    onChange?.(on);
  };
  ideas.addEventListener('change', (e) => { on[e.target.dataset.id] = e.target.checked; render(); });
  render();
  const setAll = (id, v) => { on[id] = v; const c = el.querySelector(`[data-id="${id}"]`); if (c) c.checked = v; };
  return { el, on, setAll, refresh: render, toggle() { el.hidden = !el.hidden; return !el.hidden; } };
}

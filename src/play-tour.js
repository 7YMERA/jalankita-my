// Guided tour: cycles the camera through the street with a caption for each stop.
// Clicks the existing camera pills, so it needs no access to the 3D engine.
import { byId, qs, getRoot } from './builder/dom.js';

const STEPS = [
  { view: 'elevated', ms: 5500, text: 'This is your 36 m street. Every metre you give to cars is a metre taken from a bus, a bike or a footpath.' },
  { view: 'top', ms: 5000, text: 'From above: the bus lane, motorbike lane and bike track each carry far more people per metre than a car lane.' },
  { view: 'stop', ms: 5000, text: 'Island bus stops keep buses moving and passengers safe from the motorbikes.' },
  { view: 'tunnel', ms: 5000, text: 'The motorbike tunnel lets riders skip the junction. That is where most crashes happen.' },
  { view: 'ride-bus', ms: 6500, text: 'Ride the bus. With a bus lane it glides past the jam. Without one, you sit in it.' },
  { view: 'ride-moto', ms: 6500, text: 'Ride a bike through the street you built. Does it feel safe enough for Aminah to cycle to school?' },
  { view: 'elevated', ms: 4500, text: 'Your turn. Change the street and watch the score move.' },
];

export function createTour() {
  const btn = byId('btn-tour');
  const cap = byId('tour-caption');
  let i = -1, timer = 0;
  const pill = (v) => qs(`.cam-pill[data-view="${v}"]`);

  function stop() {
    clearTimeout(timer); timer = 0; i = -1;
    if (btn) { btn.setAttribute('aria-pressed', 'false'); btn.textContent = 'Tour'; }
    if (cap) cap.hidden = true;
  }
  function next() {
    i += 1;
    if (i >= STEPS.length) { stop(); return; }
    const s = STEPS[i];
    const p = pill(s.view); if (p) p.click();
    if (cap) { cap.hidden = false; cap.textContent = `${i + 1}/${STEPS.length}  ${s.text}`; }
    timer = setTimeout(next, s.ms);
  }
  function start() {
    stop();
    if (btn) { btn.setAttribute('aria-pressed', 'true'); btn.textContent = 'Stop tour'; }
    const hide = byId('btn-panels');
    if (hide && hide.getAttribute('aria-pressed') !== 'true') hide.click();
    next();
  }
  if (btn) btn.addEventListener('click', () => (timer ? stop() : start()));
  // any manual camera choice ends the tour
  getRoot().addEventListener('pointerdown', (e) => {
    if (timer && e.target.closest && e.target.closest('canvas')) stop();
  });
  return { setActive(a) { if (!a) stop(); }, destroy: stop };
}

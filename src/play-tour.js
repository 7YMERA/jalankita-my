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

// Captions that notice what the visitor actually built.
function reactive(view, st) {
  if (!st) return null;
  const n = (c, a, b) => (c ? a : b);
  switch (view) {
    case 'top': return n(st.bus && st.moto && st.bike, 'From above: bus lane, motorbike lane and bike track all sit beside your car lanes. Every one moves more people per metre.', st.bus ? 'From above: you have a bus lane, but no protected lane for motorbikes or bikes yet.' : 'From above: no bus lane. Buses share the jam with every car.');
    case 'stop': return n(st.stops > 0, `You built ${st.stops} island bus stop${st.stops > 1 ? 's' : ''}. Passengers wait on an island, safe from the motorbikes.`, 'No island bus stops yet. Add one in Street elements and passengers get a safe place to wait.');
    case 'tunnel': return n(st.tunnel, 'Your motorbike tunnel lets riders skip the junction, where most crashes happen.', 'You have not built a motorbike tunnel. Riders cross the junction at street level.');
    case 'ride-bus': return n(st.bus, st.lrt ? 'Ride the bus. It glides in its own lane, and the LRT above carries even more.' : 'Ride the bus. With your bus lane it glides past the jam.', 'Ride the bus. With no bus lane, you sit in the same jam as everyone.');
    case 'ride-moto': return n(st.tunnel, 'Ride a bike through your tunnel, under the junction.', n(st.moto, 'Ride a bike in its own lane. Does it feel safe enough?', 'Ride a bike in the traffic. Would you do this every day?'));
    default: return null;
  }
}
export function createTour(getState) {
  const btn = byId('btn-tour');
  const cap = byId('tour-caption');
  let i = -1, timer = 0;
  const caption = (s) => { let st = null; try { st = getState && getState(); } catch (e) {} return reactive(s.view, st) || s.text; };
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
    if (cap) { cap.hidden = false; cap.textContent = `${i + 1}/${STEPS.length}  ${caption(s)}`; }
    timer = setTimeout(next, s.ms);
  }
  function start() {
    stop();
    if (btn) { btn.setAttribute('aria-pressed', 'true'); btn.textContent = 'Stop tour'; }
    const m3d = qs('.mobile-tab-btn[data-mtab="none"]');
    if (m3d && m3d.offsetParent !== null) m3d.click(); // phone: the 3D Street tab hides the sheet
    else {
      const hide = byId('btn-panels');
      if (hide && hide.getAttribute('aria-pressed') !== 'true') hide.click();
    }
    next();
  }
  if (btn) btn.addEventListener('click', () => (timer ? stop() : start()));
  // any manual camera choice ends the tour
  getRoot().addEventListener('pointerdown', (e) => {
    if (timer && e.target.closest && e.target.closest('canvas')) stop();
  });
  return { setActive(a) { if (!a) stop(); }, destroy: stop };
}

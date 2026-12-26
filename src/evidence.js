/**
 * Jalan Kita — Evidence, Sources & Personal Commute Cost Calculator (Slice 4A)
 *
 * Pure, zero-dependency ES module providing:
 *   1. initCommuteCalculator(containerEl, { onChange }) — interactive 10-second
 *      personal commute-time calculator for #frustration.
 *   2. initEvidenceDrawer() — accessible, focus-trapped "Show the Working"
 *      slide-over modal documenting every numerical claim, source, and
 *      projection assumption on the site.
 *
 * Non-negotiables honored:
 *   - No route numbers, no author age, no employer/colleague/hypermarket brands.
 *   - No emoji in UI (outline SVG icons only).
 *   - No purple/magenta/pink styling hooks; no backdrop-filter dependency.
 *   - Full keyboard navigation, ARIA roles, prefers-reduced-motion parity.
 */

const WORK_WEEKS_PER_YEAR = 46; // 5 days/week * 46 weeks = 230 commuting days/year
const EXPRESS_LANE_SAVING_RATIO = 35 / 75; // the owner's trip: 60-90 min door to door (75 in the middle), about 40 with a lane

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

const ICON_CLOCK =
  '<svg class="ev-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>';

const ICON_BOOK =
  '<svg class="ev-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><line x1="8" y1="7" x2="16" y2="7"/><line x1="8" y1="11" x2="14" y2="11"/></svg>';

const ICON_CLOSE =
  '<svg class="ev-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

const ICON_ARROW =
  '<svg class="ev-ico ev-ico--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="13 6 19 12 13 18"/></svg>';

/**
 * Pure commute calculation shared between the #frustration calculator and
 * downstream consumers (e.g., the 2036 Commuter Pass in Slice 5).
 */
export function computeCommuteStats(oneWayMin = 75, daysPerWeek = 5) {
  const safeOneWay = clamp(Math.round(Number(oneWayMin) || 75), 15, 120);
  const safeDays = clamp(Math.round(Number(daysPerWeek) || 5), 1, 6);
  const commutingDaysPerYear = safeDays * WORK_WEEKS_PER_YEAR;
  const hoursPerYear = Math.round((safeOneWay * 2 * commutingDaysPerYear) / 60);
  const fullDaysPerYear = Number((hoursPerYear / 24).toFixed(1));
  const savedMinPerTrip = Math.round(safeOneWay * EXPRESS_LANE_SAVING_RATIO);
  const projectedOneWayMin = Math.max(5, safeOneWay - savedMinPerTrip);
  const savedHoursPerYear = Math.round((savedMinPerTrip * 2 * commutingDaysPerYear) / 60);
  const savedFullDays = Number((savedHoursPerYear / 24).toFixed(1));

  return {
    oneWayMin: safeOneWay,
    daysPerWeek: safeDays,
    commutingDaysPerYear,
    hoursPerYear,
    fullDaysPerYear,
    savedMinPerTrip,
    projectedOneWayMin,
    savedHoursPerYear,
    savedFullDays
  };
}

let latestCommuteState = computeCommuteStats(75, 5);

/** Returns a shallow copy of the visitor's most recent commute calculator state. */
export function getCommuteState() {
  return { ...latestCommuteState };
}

/**
 * Planner-grade ledger of every numerical claim, primary measurement,
 * peer-reviewed source, and illustrative model used on Jalan Kita.
 */
export const EVIDENCE_ITEMS = [
  {
    id: 'audit',
    shortLabel: 'My trip to work',
    badge: 'My own trip',
    tone: 'blue',
    title: 'My trip to work: 18 km in 60 to 90 minutes',
    summary:
      'From my home to my workplace is 18 km. By bus it takes me 60 to 90 minutes, walking and waiting included, and it depends on the jam.',
    details: [
      'The sum: 18 km in 60 to 90 minutes is 12 to 18 km/h from door to door. That’s bicycle speed.',
      'I don’t name the route, because buses all over the Klang Valley sit in the same jam.',
      'It’s the only trip time on this site from real life. Every other time is a projection or an example, and says so.'
    ],
    source: 'My own trips, home to work.'
  },
  {
    id: 'projection',
    shortLabel: 'About 40 min math',
    badge: 'Projection · Assumptions shown',
    tone: 'amber',
    title: 'With its own lane: about 40 minutes, and about 270 hours a year back',
    summary:
      'This is my estimate. An express bus in a protected lane that gets green lights first needs 22 to 26 minutes for 18 km. Add about 15 for walking and waiting, and it’s around 40 from door to door.',
    details: [
      'The sum: 75 minutes is the middle of my 60 to 90. Saving 35 of them, twice a day, 230 working days a year, is 268 hours. I round it to 270.',
      '22 minutes means an average of 49 km/h, and 26 means 42. That only works for an express bus on a highway, with few stops and priority at junctions.',
      'A bus that stops often usually averages 25 to 35 km/h, even with its own lane. The calculator at the top uses the same saving as my trip, a bit under half, so treat your number as a rough guide.'
    ],
    source: 'My own sums from my trip to work, with bus speed benchmarks from ITDP and NACTO.'
  },
  {
    id: 'safety',
    shortLabel: 'Motorbike safety',
    badge: 'Public data · PDRM / MIROS',
    tone: 'green',
    title: 'Motorcyclists are over 60% of Malaysia’s road deaths',
    summary:
      'Year after year, riders and their passengers are more than 60% of the people killed on our roads.',
    details: [
      'In police (PDRM) and MIROS reports, that’s often more than 4,000 of about 6,000 deaths a year.',
      'The plan does two things: a bus fast enough that nobody needs a motorbike to beat the jam, and a wide, lit, dry lane for everyone who still rides. It’s 50 km/h, and 30 at bus stops.',
      'Bicycles never share the motorbike lane. They get their own shaded two-way track.'
    ],
    source: 'PDRM (Polis Diraja Malaysia) & MIROS (Malaysian Institute of Road Safety Research) annual road crash statistics.'
  },
  {
    id: 'induced-demand',
    shortLabel: 'Induced demand',
    badge: 'Peer-reviewed · AER 2011',
    tone: 'green',
    title: 'Why adding another lane will not fix congestion',
    summary:
      'When a city adds highway lanes, driving grows by almost the same amount. The new lane fills up.',
    details: [
      'Duranton and Turner measured this in US cities in 2011, and called it the “fundamental law of road congestion”.',
      'So the plan keeps the highways we have and puts the money into other ways to move, instead of building more on top.',
      'The people-per-hour numbers in the 3D models are examples. They use standard guides: about 1,500 to 2,000 people an hour in a car lane, and 10,000 to 25,000 or more on a rail line.'
    ],
    source: 'G. Duranton & M. A. Turner (2011), "The Fundamental Law of Road Congestion", American Economic Review, 101(6): 2616–2652; NACTO Transit Street Design Guide.'
  },
  {
    id: 'speed-30',
    shortLabel: '30 km/h streets',
    badge: 'Public data · WHO',
    tone: 'green',
    title: 'Why 30 km/h on home streets',
    summary:
      'At lower speeds, drivers stop sooner, and people who get hit are far more likely to live.',
    details: [
      'The World Health Organization says most people hit at 30 km/h survive. The risk of dying climbs steeply between 40 and 50.',
      'The street does the slowing: raised crossings, wider corners and 3 m lanes. Driving schools teach the rest.',
      'On a fast highway there’s never a zebra across the lanes. You cross on a low footbridge with lifts.'
    ],
    source: 'World Health Organization (WHO), Managing Speed & Global Status Report on Road Safety.'
  },
  {
    id: 'noise',
    shortLabel: 'Noise hierarchy',
    badge: 'Engineering · Illustrative dB',
    tone: 'neutral',
    title: 'How to make a loud road quieter',
    summary:
      'Nobody wants to wait for a bus next to a roaring road. These six fixes stack up, strongest first.',
    details: [
      'First, make less noise: lower speeds, electric buses, and noise cameras for illegal exhausts.',
      'Second, quieter asphalt, so tyres don’t roar.',
      'Third, a solid planted wall beside the car lane, about 1.2 m high.',
      'Fourth, distance and banks of earth, like a park between you and the road.',
      'Fifth, panels under elevated highways that soak up the echo.',
      'Last, trees, hedges and water. They’re lovely, but on their own they only take off 1 or 2 dB, so they always come with a wall.',
      'The noise levels in the 3D models, like 84 dB beside the road and 61 dB behind the wall, are examples. Nobody measured them with a microphone.'
    ],
    source: 'Highway noise guidance from the US FHWA and the WHO.'
  },
  {
    id: 'door-to-door',
    shortLabel: '26 min trip',
    badge: 'Illustrative · Network',
    tone: 'neutral',
    title: 'Door to door in 26 minutes',
    summary:
      'An example trip that joins walking, cycling and a bus with its own lane, for places the train doesn’t reach.',
    details: [
      'The sum: 4 minutes walking, 6 cycling, 12 on the bus and 4 walking over the footbridge.',
      'It leaves out locking your bike and waiting for the bus, which adds about 2 to 5 minutes if buses come often.',
      '“A 10-minute walk from the station” means about 800 m, in the shade, with no steps.'
    ],
    source: 'My own example. 800 m is the usual planning distance for a 10-minute walk.'
  }
];

function formatMinutesLabel(min) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
}

/**
 * Mounts the 10-Second Personal Commute Cost Calculator into `containerEl`.
 *
 * CSS hook classes (for Slice 4B styling in styles.css):
 *   .commute-calc, .commute-calc__head, .commute-calc__title, .commute-calc__tag,
 *   .commute-calc__controls, .commute-calc__field, .commute-calc__label-row,
 *   .commute-calc__output, .commute-calc__range, .commute-calc__ticks,
 *   .commute-calc__results, .commute-calc__stat, .commute-calc__stat--jam,
 *   .commute-calc__stat--saved, .commute-calc__num, .commute-calc__meta,
 *   .commute-calc__note, .evidence-inline-link
 */
export function initCommuteCalculator(containerEl, { onChange } = {}) {
  const noop = {
    getState: getCommuteState,
    setValues: () => getCommuteState(),
    destroy: () => {}
  };
  if (!containerEl || !(containerEl instanceof Element)) return noop;

  if (containerEl.dataset.commuteCalcReady === 'true' && containerEl._commuteCalcApi) {
    return containerEl._commuteCalcApi;
  }

  const uid = `cc-${Math.random().toString(36).slice(2, 7)}`;
  const oneWayId = `${uid}-oneway`;
  const daysId = `${uid}-days`;

  const root = document.createElement('div');
  root.className = 'commute-calc';
  root.setAttribute('role', 'region');
  root.setAttribute('aria-label', 'Personal commute cost calculator');
  root.innerHTML = `
    <div class="commute-calc__head">
      <span class="commute-calc__title">${ICON_CLOCK}<span>What is the jam taking from you?</span></span>
      <span class="commute-calc__tag">10-second check</span>
    </div>
    <div class="commute-calc__controls">
      <div class="commute-calc__field">
        <div class="commute-calc__label-row">
          <label for="${oneWayId}">One-way commute today</label>
          <output class="commute-calc__output" for="${oneWayId}" data-cc="oneway-out">1 hr 15 min</output>
        </div>
        <input class="commute-calc__range" id="${oneWayId}" type="range" min="15" max="120" step="1" value="75" aria-valuetext="1 hr 15 min each way">
        <div class="commute-calc__ticks" aria-hidden="true"><span>15m</span><span>40m</span><span>1h</span><span>2h</span></div>
      </div>
      <div class="commute-calc__field">
        <div class="commute-calc__label-row">
          <label for="${daysId}">Days per week</label>
          <output class="commute-calc__output" for="${daysId}" data-cc="days-out">5 days</output>
        </div>
        <input class="commute-calc__range" id="${daysId}" type="range" min="1" max="6" step="1" value="5" aria-valuetext="5 days per week">
        <div class="commute-calc__ticks" aria-hidden="true"><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span></div>
      </div>
    </div>
    <div class="commute-calc__results" aria-live="polite" aria-atomic="true">
      <div class="commute-calc__stat commute-calc__stat--jam">
        <span class="commute-calc__eyebrow">Spent commuting / year</span>
        <strong class="commute-calc__num" data-cc="hours-yr">575 hrs</strong>
        <span class="commute-calc__meta" data-cc="days-lost">&approx; 24 full days sitting behind brake lights every year</span>
      </div>
      <div class="commute-calc__stat commute-calc__stat--saved">
        <span class="commute-calc__eyebrow">Recoverable on own lane*</span>
        <strong class="commute-calc__num" data-cc="saved-yr">&approx;268 hrs/yr</strong>
        <span class="commute-calc__meta" data-cc="saved-meta">75 &rarr; 40 min each way &middot; &approx; 11.2 full days back</span>
      </div>
    </div>
    <p class="commute-calc__note">
      *A projection that saves the same share as my own trip, 75 &rarr; 40 min with a bus lane the whole way (<span data-cc="workdays">230</span> commuting days/yr). Not guaranteed on every route.
      <button type="button" class="evidence-inline-link" data-evidence-open="projection"><span>Sources &amp; math</span>${ICON_ARROW}</button>
    </p>
  `;

  containerEl.innerHTML = '';
  containerEl.appendChild(root);

  const oneWayInput = root.querySelector(`#${oneWayId}`);
  const daysInput = root.querySelector(`#${daysId}`);
  const oneWayOut = root.querySelector('[data-cc="oneway-out"]');
  const daysOut = root.querySelector('[data-cc="days-out"]');
  const hoursYrEl = root.querySelector('[data-cc="hours-yr"]');
  const daysLostEl = root.querySelector('[data-cc="days-lost"]');
  const savedYrEl = root.querySelector('[data-cc="saved-yr"]');
  const savedMetaEl = root.querySelector('[data-cc="saved-meta"]');
  const workdaysEl = root.querySelector('[data-cc="workdays"]');

  function syncTrackFill(input) {
    const min = Number(input.min);
    const max = Number(input.max);
    const val = Number(input.value);
    const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    input.style.setProperty('--cc-pct', `${pct.toFixed(1)}%`);
  }

  function render(emit = true) {
    const state = computeCommuteStats(oneWayInput.value, daysInput.value);
    latestCommuteState = state;

    oneWayInput.setAttribute('aria-valuetext', `${formatMinutesLabel(state.oneWayMin)} each way`);
    daysInput.setAttribute(
      'aria-valuetext',
      `${state.daysPerWeek} ${state.daysPerWeek === 1 ? 'day' : 'days'} per week`
    );
    syncTrackFill(oneWayInput);
    syncTrackFill(daysInput);

    oneWayOut.textContent = formatMinutesLabel(state.oneWayMin);
    daysOut.textContent = `${state.daysPerWeek} ${state.daysPerWeek === 1 ? 'day' : 'days'}`;
    hoursYrEl.textContent = `${state.hoursPerYear.toLocaleString()} hrs`;
    daysLostEl.textContent = `\u2248 ${state.fullDaysPerYear} full days sitting behind brake lights every year`;
    savedYrEl.textContent = `\u2248${state.savedHoursPerYear.toLocaleString()} hrs/yr`;
    savedMetaEl.textContent = `${state.oneWayMin} \u2192 ${state.projectedOneWayMin} min each way \u00b7 \u2248 ${state.savedFullDays} full days back`;
    workdaysEl.textContent = String(state.commutingDaysPerYear);

    if (emit) {
      if (typeof onChange === 'function') {
        try {
          onChange({ ...state });
        } catch (_) {
          /* isolate consumer errors */
        }
      }
      window.dispatchEvent(new CustomEvent('commute:change', { detail: { ...state } }));
    }
    return { ...state };
  }

  const onInput = () => render(true);
  oneWayInput.addEventListener('input', onInput);
  daysInput.addEventListener('input', onInput);

  const api = {
    getState: getCommuteState,
    setValues(oneWayMin, daysPerWeek) {
      if (oneWayMin !== undefined) oneWayInput.value = String(clamp(Math.round(Number(oneWayMin) || 75), 15, 120));
      if (daysPerWeek !== undefined) daysInput.value = String(clamp(Math.round(Number(daysPerWeek) || 5), 1, 6));
      return render(true);
    },
    destroy() {
      oneWayInput.removeEventListener('input', onInput);
      daysInput.removeEventListener('input', onInput);
      delete containerEl.dataset.commuteCalcReady;
      delete containerEl._commuteCalcApi;
      root.remove();
    }
  };

  containerEl.dataset.commuteCalcReady = 'true';
  containerEl._commuteCalcApi = api;
  render(true);
  return api;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

let drawerSingleton = null;

/**
 * Mounts and manages the accessible "Show the Working · Sources & Math"
 * slide-over modal drawer, and delegates clicks on `[data-evidence-open]`.
 *
 * CSS hook classes (for Slice 4B styling in styles.css):
 *   .evidence-backdrop, .evidence-backdrop.is-open, .evidence-dialog,
 *   .evidence-head, .evidence-title-wrap, .evidence-title, .evidence-sub,
 *   .evidence-close, .evidence-nav, .evidence-pill, .evidence-pill.is-active,
 *   .evidence-body, .evidence-card, .evidence-card.is-highlighted,
 *   .evidence-badge, .evidence-badge--blue/--amber/--green/--neutral,
 *   .evidence-card__title, .evidence-card__summary, .evidence-card__list,
 *   .evidence-card__source, .evidence-foot, html.is-evidence-open
 */
export function initEvidenceDrawer() {
  if (drawerSingleton) return drawerSingleton;

  const reducedQuery =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : { matches: false };

  const backdrop = document.createElement('div');
  backdrop.className = 'evidence-backdrop';
  backdrop.id = 'evidence-drawer';
  backdrop.hidden = true;

  const navMarkup = EVIDENCE_ITEMS.map(
    (item) =>
      `<button type="button" class="evidence-pill" data-evidence-jump="${item.id}">${item.shortLabel}</button>`
  ).join('');

  const cardsMarkup = EVIDENCE_ITEMS.map((item) => {
    const bullets = item.details.map((line) => `<li>${line}</li>`).join('');
    return `
      <article class="evidence-card" id="evidence-card-${item.id}" data-evidence-card="${item.id}" tabindex="-1">
        <span class="evidence-badge evidence-badge--${item.tone}">${item.badge}</span>
        <h3 class="evidence-card__title">${item.title}</h3>
        <p class="evidence-card__summary">${item.summary}</p>
        <ul class="evidence-card__list">${bullets}</ul>
        <p class="evidence-card__source"><strong>Source / basis:</strong> ${item.source}</p>
      </article>
    `;
  }).join('');

  backdrop.innerHTML = `
    <div class="evidence-dialog" role="dialog" aria-modal="true" aria-labelledby="evidence-drawer-title" aria-describedby="evidence-drawer-sub" tabindex="-1">
      <header class="evidence-head">
        <div class="evidence-title-wrap">
          <span class="evidence-eyebrow">${ICON_BOOK}<span>Show the working</span></span>
          <h2 class="evidence-title" id="evidence-drawer-title">Sources &amp; math</h2>
          <p class="evidence-sub" id="evidence-drawer-sub">Every number on Jalan Kita: what is measured, what is projected, and the public research behind it.</p>
        </div>
        <button type="button" class="evidence-close" aria-label="Close sources and math">${ICON_CLOSE}</button>
      </header>
      <nav class="evidence-nav" aria-label="Jump to evidence topic" data-lenis-prevent>${navMarkup}</nav>
      <div class="evidence-body" data-lenis-prevent>
        ${cardsMarkup}
        <footer class="evidence-foot">
          <p>These ideas build on other people’s work. <a href="/people">Meet them</a>.</p>
        </footer>
      </div>
    </div>
  `;

  document.body.appendChild(backdrop);

  const dialog = backdrop.querySelector('.evidence-dialog');
  const closeBtn = backdrop.querySelector('.evidence-close');
  const bodyEl = backdrop.querySelector('.evidence-body');
  const pills = Array.from(backdrop.querySelectorAll('.evidence-pill'));
  const cards = Array.from(backdrop.querySelectorAll('.evidence-card'));

  let openState = false;
  let lastTrigger = null;
  let highlightTimer = 0;

  function getFocusable() {
    return Array.from(dialog.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
      (el) => !el.hasAttribute('hidden') && el.offsetParent !== null
    );
  }

  function jumpToSection(sectionId, moveFocus = false) {
    if (!sectionId) return;
    const target = backdrop.querySelector(`#evidence-card-${sectionId}`);
    if (!target) return;

    pills.forEach((p) => p.classList.toggle('is-active', p.dataset.evidenceJump === sectionId));
    cards.forEach((c) => c.classList.remove('is-highlighted'));
    target.classList.add('is-highlighted');
    window.clearTimeout(highlightTimer);
    highlightTimer = window.setTimeout(() => target.classList.remove('is-highlighted'), 2200);

    try {
      target.scrollIntoView({
        behavior: reducedQuery.matches ? 'auto' : 'smooth',
        block: 'start'
      });
    } catch (_) {
      target.scrollIntoView();
    }
    if (moveFocus) target.focus({ preventScroll: true });
  }

  function open(sectionId = null, triggerEl = null) {
    if (!openState) {
      lastTrigger =
        triggerEl instanceof HTMLElement
          ? triggerEl
          : document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
      openState = true;
      backdrop.hidden = false;
      document.documentElement.classList.add('is-evidence-open');
      // Force reflow so opacity/transform transitions run cleanly when reduced motion is off
      void backdrop.offsetWidth;
      backdrop.classList.add('is-open');
      window.dispatchEvent(new CustomEvent('evidence:open', { detail: { sectionId } }));
    }

    if (sectionId) {
      pills.forEach((p) => p.classList.toggle('is-active', p.dataset.evidenceJump === sectionId));
      requestAnimationFrame(() => jumpToSection(sectionId, true));
    } else {
      pills.forEach((p, idx) => p.classList.toggle('is-active', idx === 0));
      if (bodyEl) bodyEl.scrollTop = 0;
      if (closeBtn) closeBtn.focus({ preventScroll: true });
      else dialog.focus({ preventScroll: true });
    }
  }

  function close({ restoreFocus = true } = {}) {
    if (!openState) return;
    openState = false;
    backdrop.classList.remove('is-open');
    document.documentElement.classList.remove('is-evidence-open');
    backdrop.hidden = true;
    window.clearTimeout(highlightTimer);
    cards.forEach((c) => c.classList.remove('is-highlighted'));
    window.dispatchEvent(new CustomEvent('evidence:close'));

    if (restoreFocus && lastTrigger && typeof lastTrigger.focus === 'function' && document.contains(lastTrigger)) {
      lastTrigger.focus({ preventScroll: true });
    }
    lastTrigger = null;
  }

  const onCloseClick = () => close({ restoreFocus: true });
  closeBtn.addEventListener('click', onCloseClick);

  const onBackdropClick = (e) => {
    if (e.target === backdrop) close({ restoreFocus: true });
  };
  backdrop.addEventListener('click', onBackdropClick);

  const onNavClick = (e) => {
    const btn = e.target instanceof Element ? e.target.closest('[data-evidence-jump]') : null;
    if (!btn) return;
    jumpToSection(btn.dataset.evidenceJump, true);
  };
  backdrop.addEventListener('click', onNavClick);

  const onDocumentClick = (e) => {
    const trigger = e.target instanceof Element ? e.target.closest('[data-evidence-open]') : null;
    if (!trigger) return;
    e.preventDefault();
    const section = (trigger.getAttribute('data-evidence-open') || '').trim() || null;
    open(section, trigger);
  };
  document.addEventListener('click', onDocumentClick);

  const onKeyDown = (e) => {
    if (!openState) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close({ restoreFocus: true });
      return;
    }
    if (e.key === 'Tab') {
      const items = getFocusable();
      if (!items.length) {
        e.preventDefault();
        dialog.focus({ preventScroll: true });
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey) {
        if (active === first || !dialog.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !dialog.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    }
  };
  document.addEventListener('keydown', onKeyDown, true);

  drawerSingleton = {
    open: (sectionId) => open(sectionId || null),
    close: () => close({ restoreFocus: true }),
    isOpen: () => openState,
    destroy() {
      close({ restoreFocus: false });
      closeBtn.removeEventListener('click', onCloseClick);
      backdrop.removeEventListener('click', onBackdropClick);
      backdrop.removeEventListener('click', onNavClick);
      document.removeEventListener('click', onDocumentClick);
      document.removeEventListener('keydown', onKeyDown, true);
      backdrop.remove();
      drawerSingleton = null;
    }
  };

  return drawerSingleton;
}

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
const EXPRESS_LANE_SAVING_RATIO = 0.45; // Matches the 40 -> 22 min (18 min) express-corridor projection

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
export function computeCommuteStats(oneWayMin = 40, daysPerWeek = 5) {
  const safeOneWay = clamp(Math.round(Number(oneWayMin) || 40), 15, 120);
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

let latestCommuteState = computeCommuteStats(40, 5);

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
    id: 'zero',
    shortLabel: 'Goal Zero',
    badge: 'Public data · Helsinki · PDRM',
    tone: 'green',
    title: 'Goal Zero: nobody dies walking, after Helsinki',
    summary:
      'Helsinki recorded zero pedestrian deaths in 2019, and then a full year (July 2024 to July 2025) with zero road deaths of any kind. Those results are Helsinki\u2019s. For the Klang Valley, zero by 2036 is the goal we aim for, not a promise.',
    details: [
      'Helsinki: it lost about 20\u201330 pedestrians a year in the 1980s, and recorded zero pedestrian deaths (and zero cyclist deaths) in 2019. Sources: <a href="https://www.hel.fi/en/news/no-pedestrian-fatalities-in-helsinki-traffic-last-year" target="_blank" rel="noopener noreferrer">City of Helsinki</a> ; <a href="https://etsc.eu/zero-cyclist-and-pedestrian-deaths-in-helsinki-and-oslo-last-year/" target="_blank" rel="noopener noreferrer">ETSC</a>.',
      'Helsinki then went July 2024 to July 2025 with zero road deaths of any kind. Sources: <a href="https://urban-mobility-observatory.transport.ec.europa.eu/news-events/news/helsinki-records-zero-road-deaths-over-past-year-2025-08-22_en" target="_blank" rel="noopener noreferrer">EU Urban Mobility Observatory</a> ; <a href="https://content.tfl.gov.uk/vision-zero-case-study-helsinki.pdf" target="_blank" rel="noopener noreferrer">TfL case study</a>.',
      'How Helsinki did it: 30 km/h on about half its streets (limits were 50 km/h in the 1970s), narrower car lanes, about 70 automatic speed cameras, better walking and cycling routes, more traffic police. A pedestrian\u2019s risk of death falls sharply when impact speed drops from 40 to 30 km/h. Read more: <a href="https://www.fastcompany.com/91383906/how-helsinki-cut-traffic-deaths-to-zero" target="_blank" rel="noopener noreferrer">Fast Company</a>.',
      'Malaysia: 6,443 road deaths in 2023, about 18 a day (6,443 / 365 = 17.7). Motorcyclists are about two thirds. This is the total for all road users, not pedestrians: no reliable pedestrian-only national figure was found, so none is shown. Sources: <a href="https://paultan.org/2024/05/17/road-accidents-in-malaysia-in-2023-600000-cases-recorded-6443-deaths-65-involved-motorcyclists" target="_blank" rel="noopener noreferrer">paultan.org</a> (PDRM data) ; <a href="https://mkjr.my/resources-hub/data-and-statistics" target="_blank" rel="noopener noreferrer">MKJR statistics</a>.',
      'The Klang Valley plan (the Safe System): 30 km/h on every home, school and shop street; narrower car lanes; speed cameras where people walk; raised zebras and walk-signal-first crossings; continuous kaki lima and low footbridges with lifts; separate lanes for buses and motorbikes; driving-school pedestrian priority, then enforcement.',
      'The 3D scene is an illustration: 18 white markers stand for one day of Malaysia\u2019s road deaths, not for pedestrians in the Klang Valley. Reaching zero is a target, and no result is guaranteed.'
    ],
    source: 'City of Helsinki, ETSC, EU Urban Mobility Observatory (Aug 2025), TfL Vision Zero case study, Fast Company; PDRM road-death data via paultan.org (May 2024) and MKJR.'
  },
  {
    id: 'audit',
    shortLabel: '18 km audit',
    badge: 'Measured · Primary',
    tone: 'blue',
    title: 'The 18 km / 40 min morning bus audit',
    summary:
      'First-person morning peak timing by the author on a RapidKL bus from Section 13, Shah Alam to Mid Valley, Kuala Lumpur: 18 km in 40 minutes (2.22 min/km, 27.0 km/h average).',
    details: [
      'Arithmetic check: 40 min / 18 km = 2.22 min/km; 18 km / (40 / 60 hr) = 27.0 km/h.',
      'Why no route number is named on the site: every Klang Valley bus corridor shares the same mixed-lane jam, so the manifesto keeps the bus general for every daily rider.',
      'This is the only directly measured commute figure on the site; every other time or capacity figure below is explicitly labelled as a projection, public statistic, or illustrative model.'
    ],
    source: 'Author primary morning commute timing (Section 13, Shah Alam to Mid Valley corridor).'
  },
  {
    id: 'projection',
    shortLabel: '22–26 min math',
    badge: 'Projection · Assumptions shown',
    tone: 'amber',
    title: 'The 22–26 min & ~140 hours/year projection',
    summary:
      'Projected travel time in a physically defended, signal-prioritised express bus lane: 22 minutes at a 49 km/h express average (~138–140 hours/year saved), or ~26 minutes at a conservative 42 km/h average.',
    details: [
      'Exact math shown on the card: 18 km at 49 km/h = 22.0 min (1.22 min/km). Saving 18 min x 2 trips/day x 230 commuting days/year = 8,280 min = 138 hours/year (rounded to ~140 hrs).',
      'Planner caveat: a 49 km/h average only holds on an express highway corridor with limited stops and bus-priority junctions (such as Shah Alam to Mid Valley along the Federal Highway).',
      'Standard urban stopping BRT with frequent local stops typically averages 25–35 km/h. The personal calculator applies the same illustrative ~45% express-lane ratio and flags that real savings depend on stop spacing and feeder links.'
    ],
    source: 'Corridor projection derived from the 18 km / 40 min baseline; ITDP / NACTO BRT speed benchmarks.'
  },
  {
    id: 'safety',
    shortLabel: 'Motorbike safety',
    badge: 'Public data · PDRM / MIROS',
    tone: 'green',
    title: 'Motorcyclists are over 60% of Malaysia’s road deaths',
    summary:
      'Official national crash statistics consistently record motorcyclists and pillion riders as more than 60% of all road fatalities in Malaysia every year.',
    details: [
      'Across annual Royal Malaysia Police (PDRM) and MIROS road fatality reports, motorcyclist deaths routinely exceed 4,000 out of ~6,000+ total fatalities each year.',
      'Jalan Kita pairs two responses: a bus fast enough that nobody feels forced onto a motorbike to beat traffic, and a wide, lit, dry separated lane (50 km/h cap, 30 km/h at island stops) for everyone who still chooses to ride.',
      'Bicycles never share the highway motorbike lane; cyclists ride a separated two-way track inside the shaded promenade, and home streets remove motorbike lanes altogether.'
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
      'Empirical transport research shows urban driving expands roughly one-for-one with new highway lane capacity, refilling widened roads within a few years.',
    details: [
      'Duranton & Turner (2011) measured metropolitan highway expansion and found the "fundamental law of road congestion": new road lane-kilometres generate an almost matching increase in vehicle-kilometres travelled.',
      'Therefore Jalan Kita keeps existing highways in use and greens them, rather than demolishing them or stacking new urban bypasses over living shophouses.',
      'Congestion game note (/play): the 1,800 -> 12,800 people/hr, noise, and open-shop readouts are explicitly an illustrative model, reflecting standard lane-capacity ratios (NACTO / ITDP: ~1,500–2,000 people/hr per mixed car lane vs 10,000–25,000+ people/hr on grade-separated mass rail).'
    ],
    source: 'G. Duranton & M. A. Turner (2011), "The Fundamental Law of Road Congestion", American Economic Review, 101(6): 2616–2652; NACTO Transit Street Design Guide.'
  },
  {
    id: 'congestion-charge',
    shortLabel: 'Congestion charge',
    badge: 'Public data · New York, 2019–2026',
    tone: 'green',
    title: 'Charge the jam, fund the bus: what New York did',
    summary:
      'These are New York’s results, not Klang Valley measurements. In its first year, New York’s congestion pricing cut vehicles entering the zone by about 11% and raised over US$550 million for transit.',
    details: [
      'New York, congestion pricing from 5 January 2025: a charge to drive into Manhattan below 60th Street. First year: about 27 million fewer vehicles (-11%), bus trips into the zone about +8%, subway about +9%, over US$550 million net for transit, and air pollution in the zone -22% (Cornell study).',
      'New York, 14th Street busway, 2019: through car traffic banned (local access and deliveries only). Bus travel times 22–47% faster (up to 9.7 minutes saved end to end), bus ridership +24% (+30% at weekends), and side streets only 0–2 minutes slower at peak.',
      'For the Klang Valley this is a proposal to study, with every ringgit going to buses and safer stops. The step 6 numbers in the congestion game (people moved, journey time, noise, shops open) are an illustrative model, not a forecast and not New York’s results.'
    ],
    source: 'Governor of New York, 5 Jan 2026: <a href="https://www.governor.ny.gov/news/less-traffic-better-transit-its-first-anniversary-governor-hochul-celebrates-transformational" target="_blank" rel="noopener">https://www.governor.ny.gov/news/less-traffic-better-transit-its-first-anniversary-governor-hochul-celebrates-transformational</a> · MTA: <a href="https://www.mta.info/press-release/icymi-less-traffic-better-transit-its-first-anniversary-governor-hochul-celebrates" target="_blank" rel="noopener">https://www.mta.info/press-release/icymi-less-traffic-better-transit-its-first-anniversary-governor-hochul-celebrates</a> · NYC Mayor’s Office, first 14th Street busway report (Dec 2019): <a href="https://www.nyc.gov/office-of-the-mayor/news/625-19/mayor-de-blasio-releases-first-14th-street-busway-report" target="_blank" rel="noopener">https://www.nyc.gov/office-of-the-mayor/news/625-19/mayor-de-blasio-releases-first-14th-street-busway-report</a>'
  },
  {
    id: 'speed-30',
    shortLabel: '30 km/h streets',
    badge: 'Public data · WHO',
    tone: 'green',
    title: '30 km/h residential streets & raised crossings',
    summary:
      'Lower neighbourhood speeds dramatically improve pedestrian survival and shorten stopping distances where families, students, and older residents cross.',
    details: [
      'World Health Organization (WHO) speed-management evidence shows pedestrians struck at 30 km/h have a very high probability of survival, whereas fatality risk rises steeply between 40 and 50 km/h.',
      'Physical design (raised zebra tables, kerb build-outs, 3.0 m lanes) reinforces the 30 km/h limit naturally, paired with a driving-school pedestrian-priority module.',
      'On fast multi-lane highways, Jalan Kita never puts an at-grade zebra across car lanes: people cross on low, clean footbridges with lifts connected straight to the kaki lima.'
    ],
    source: 'World Health Organization (WHO), Managing Speed & Global Status Report on Road Safety.'
  },
  {
    id: 'noise',
    shortLabel: 'Noise hierarchy',
    badge: 'Engineering · Illustrative dB',
    tone: 'neutral',
    title: '6-step urban noise hierarchy & street dB gauge',
    summary:
      'Street roar is a safety and dignity barrier for anyone waiting at a roadside stop. Real noise reduction stacks six interventions in order of acoustic impact.',
    details: [
      '1. Cut noise at the source: lower speeds, electric buses, and noise cameras for illegal modified exhausts.',
      '2. Quiet (porous) asphalt to reduce tyre-road roar.',
      '3. Solid physical barrier beside traffic: a ~1.2 m planted green noise wall along the car-lane kerb.',
      '4. Earth berms and setback distance (such as the riverside park beneath the elevated deck).',
      '5. Absorptive ribbed panels mounted under elevated highway decks to damp overhead reflections.',
      '6. Trees, hedges, and water for shade and calm — with an honest caveat: vegetation alone attenuates only ~1–2 dB, which is why Jalan Kita always pairs greenery with a solid barrier and source control.',
      'Live dB gauge note: numbers such as ~84 dB (exposed highway kerb) vs ~61 dB (behind noise wall) are illustrative acoustic benchmarks, not live microphone measurements.'
    ],
    source: 'Standard highway acoustic engineering hierarchy (FHWA / WHO Environmental Noise Guidelines).'
  },
  {
    id: 'dutch',
    shortLabel: 'Dutch cycling',
    badge: 'Netherlands · Public record',
    tone: 'green',
    title: 'The Dutch were not born on bikes',
    summary:
      'In the Netherlands today, 28% of all trips are made by bike (20% conventional, 8% e-bike), a share that has been stable for a decade, and 32 to 44% of trips of 0.5 to 5 km. It was a choice made after a crisis.',
    details: [
      'The 1970s: in the early 1970s around 3,000 people a year died on Dutch roads, hundreds of them children. Sources disagree on exact counts, so the page says "around 3,000" and "hundreds of children".',
      '1972: parents started "Stop de Kindermoord" (stop the child murder). They occupied dangerous junctions and closed streets so that children could play. Policy turned to cycling and safe streets.',
      'These results are the Netherlands\u2019 own (KiM, 2023). The Klang Valley items on the page are proposals to pilot and measure, not results: protected junctions with corner islands, bike streets where cars are guests, big staffed bike parks at stations, children cycling to school. Bicycles never share space with motorbikes.',
      'The 3D junction is an illustration of the design idea, not a surveyed site.'
    ],
    source: 'KiM Netherlands Institute for Transport Policy Analysis, <a href="https://english.kimnet.nl/binaries/kimnet-english/documenten/publications/2024/01/10/cycling-facts-2023/KiM+brochure+Cycling+facts+2023_def.pdf" target="_blank" rel="noopener">Cycling Facts 2023</a>; <a href="https://kaweah.freedombox.rocks/kiwix/wikipedia_en_all_maxi_2023-10/Stop_de_Kindermoord" target="_blank" rel="noopener">Stop de Kindermoord, background</a>.'
  },
  {
    id: 'freebus',
    shortLabel: 'Free bus',
    badge: 'Albuquerque · City figures',
    tone: 'blue',
    title: 'Free and fast: Albuquerque, New Mexico',
    summary:
      'Albuquerque made every city bus fare-free: a pilot from January 2022, permanent from November 2023. Fares had brought in only about US$3 million a year against a US$67 million budget. City figures show ridership up about 20% since the pilot.',
    details: [
      'Its ART rapid-bus line runs on Central Avenue with dedicated lanes and stations, and carried about 2.46 million rides in the latest reported year (up 6.5%).',
      'The point for the Klang Valley: free alone is not enough if the bus is stuck in the jam. Free AND fast.',
      'These are Albuquerque\u2019s results, in Albuquerque\u2019s context. For the Klang Valley they are proposals to pilot and measure: fare-free buses on the core network as a measured pilot, all-door boarding, and rapid-bus lines with their own lanes and level-boarding stations.',
      'The amber "PERCUMA · FREE" sign and the platform on the page are an illustration of that proposal. No route number is shown on purpose.'
    ],
    source: 'City of Albuquerque Transit: <a href="https://www.cabq.gov/transit/news/zero-fares-is-here-to-stay" target="_blank" rel="noopener">Zero fares is here to stay</a>; <a href="https://www.cabq.gov/transit/news/7-million-rides-strong-abq-ride-is-making-a-comeback" target="_blank" rel="noopener">7 million rides strong</a>; <a href="https://www.cabq.gov/transit/news/more-rides-less-hassle" target="_blank" rel="noopener">More rides, less hassle (ART)</a>.'
  },
  {
    id: 'door-to-door',
    shortLabel: '26 min trip',
    badge: 'Illustrative · Network',
    tone: 'neutral',
    title: 'Door-to-door 26-minute trip & 10-minute station city',
    summary:
      'End-to-end connectivity joins walking, protected cycling, and dedicated-lane buses so daily trips work without a car even where rail does not reach.',
    details: [
      'Door-to-door stage moving-time breakdown: 4 min walk + 6 min protected cycle + 12 min dedicated-lane bus + 4 min walk over the footbridge = 26 minutes total moving time.',
      'Illustrative scope: excludes Bike & Ride lock-up and bus wait time (typically 2–5 minutes with frequent dedicated-lane headways).',
      'The "10-minute walk" station-city catchment corresponds to a ~800 m radius along continuous, tree-shaded kaki lima with step-free interchanges.'
    ],
    source: 'Illustrative corridor trip synthesis (#stage-connect); standard 800 m / 10-minute TOD catchment.'
  },
  {
    id: 'nyc',
    shortLabel: 'New York playbook',
    badge: 'Public data · New York City',
    tone: 'green',
    title: 'New York did it. In paint first.',
    summary:
      'New York City changed its streets fast and cheaply: paint and planters first, measure, then make it permanent. Every number below was measured in New York, not in the Klang Valley.',
    details: [
      'Times Square and Herald Square, 2009 (Green Light for Midtown): Broadway was closed to cars with paint, planters and folding chairs, overnight. Pedestrian injuries on the corridor fell 35% against 2006-08 and motorist and passenger injuries fell 63%. It was made permanent in 2010.',
      '14th Street busway, 2019: through car traffic was banned (local access and deliveries only). Bus travel times were 22-47% faster (up to 9.7 minutes saved end to end), bus ridership on the corridor rose 24% (30% at weekends) and side streets added 0-2 minutes at peak.',
      'Congestion pricing, from 5 January 2025: a charge to drive into Manhattan below 60th Street. In year one about 27 million fewer vehicles entered (-11%), bus trips into the zone rose about 8%, subway trips about 9%, over US$550 million net went to transit and air pollution in the zone fell 22% (Cornell study).',
      'Vision Zero street fixes: leading pedestrian intervals (the walk signal starts a few seconds before cars move) were associated with 13% fewer pedestrian casualties (2013-2023, City Council analysis). Daylighting corners works when hardened with planters or bollards; signs alone showed no significant benefit.',
      'For the Klang Valley these are proposals to pilot or study, never results: a car-free kaki lima plaza in paint, a busway on the worst stretch, a city-centre congestion charge to study (money straight to buses and safer stops), and walk signals first with clear corners. The only Klang Valley figure measured on this site is 18 km in 40 min.'
    ],
    source: '<a href="https://www.nyc.gov/html/dot/downloads/pdf/broadway_report_final2010_web.pdf" target="_blank" rel="noopener">NYC DOT, Green Light for Midtown Evaluation Report (2010)</a> · <a href="https://www.nyc.gov/office-of-the-mayor/news/625-19/mayor-de-blasio-releases-first-14th-street-busway-report" target="_blank" rel="noopener">NYC Mayor\'s Office, first 14th Street busway report (Dec 2019)</a> · <a href="https://www.governor.ny.gov/news/less-traffic-better-transit-its-first-anniversary-governor-hochul-celebrates-transformational" target="_blank" rel="noopener">Governor of New York, 5 Jan 2026</a> · <a href="https://www.mta.info/press-release/icymi-less-traffic-better-transit-its-first-anniversary-governor-hochul-celebrates" target="_blank" rel="noopener">MTA press release</a> · <a href="https://council.nyc.gov/data/vision-zero-impact-nyc" target="_blank" rel="noopener">NYC Council, Vision Zero impact</a> · <a href="https://a860-gpp.nyc.gov/downloads/gh93h351j?locale=en" target="_blank" rel="noopener">NYC daylighting analysis (Jan 2025)</a>'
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
          <output class="commute-calc__output" for="${oneWayId}" data-cc="oneway-out">40 min</output>
        </div>
        <input class="commute-calc__range" id="${oneWayId}" type="range" min="15" max="120" step="1" value="40" aria-valuetext="40 minutes each way">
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
        <strong class="commute-calc__num" data-cc="hours-yr">307 hrs</strong>
        <span class="commute-calc__meta" data-cc="days-lost">&approx; 12.8 full days sitting behind brake lights every year</span>
      </div>
      <div class="commute-calc__stat commute-calc__stat--saved">
        <span class="commute-calc__eyebrow">Recoverable on own lane*</span>
        <strong class="commute-calc__num" data-cc="saved-yr">&approx;138 hrs/yr</strong>
        <span class="commute-calc__meta" data-cc="saved-meta">40 &rarr; 22 min each way &middot; &approx; 5.8 full days back</span>
      </div>
    </div>
    <p class="commute-calc__note">
      *Illustrative ~45% dedicated-lane saving, matching the 40 &rarr; 22 min express-corridor projection (<span data-cc="workdays">230</span> commuting days/yr). Not guaranteed on every route.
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
      if (oneWayMin !== undefined) oneWayInput.value = String(clamp(Math.round(Number(oneWayMin) || 40), 15, 120));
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
          <p>Spot a better source or want to challenge a figure? Share your street evidence on <a href="https://kakilima-iota.vercel.app" target="_blank" rel="noopener">KakiLima</a>.</p>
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

/**
 * Jalan Kita v2 — Real Klang Valley Data, 9 Live Proposals,
 * 6-Chapter Sliding Plan Deck, 10 Fairness Personas & Civic Action Metadata.
 *
 * Pure, zero-dependency ES module (no DOM, no Three.js) shared across the
 * Floating Diamond 3D map, Sliding Proposal Panel, The Plan deck, Fairness Lens,
 * Commute Race, Decade Build (2026 -> 2036), and Take Action tab.
 *
 * Strictly enforces Section 3 & 5 non-negotiables:
 *   - Privacy: Section 13, Shah Alam only; no author age; no employer, client,
 *     or colleague names; no hypermarket brand names; no bus route numbers;
 *     no GitHub repo links; no AI model names.
 *   - Palette: RapidKL Cobalt (#0047AB), Signal Red (#D92332), Tropical Emerald
 *     (#0E7C59), Sandstone (#D6CBB8), Golden Sky (#FFB259), Transit Teal
 *     (#0f6e6a), and Warm Amber/Brass (#D98218 / #B5670B / #c9a24a).
 *     ZERO purple, magenta, or pink anywhere.
 *   - Honesty: Measured 18 km / 40 min baseline separated cleanly from
 *     express-corridor projections (22-26 min*), public statistics (PDRM/MIROS,
 *     WHO), and explicit trade-offs for drivers, shopkeepers, and residents.
 *   - Existing highways are kept and greened — never destroyed.
 *   - Zero emoji anywhere in UI data (UI renders crisp outline SVGs).
 */

/** 5 Real Klang Valley Districts mapped West (-X) -> East (+X) across the Floating Diamond. */
export const DISTRICTS = [
  {
    id: 'section-13',
    name: 'Section 13, Shah Alam',
    shortName: 'Section 13',
    malayTag: 'Permulaan pagi · 7:40 a.m.',
    subtitle: 'Where the morning starts',
    badgeColor: '#0047AB',
    highlightLayers: ['busLane', 'sharedParks', 'safeCrossing'],
    landmarks: [
      'Sultan Salahuddin Abdul Aziz Shah Mosque (Blue Mosque) horizon',
      'Terracotta-roofed rumah teres & leafy circular boulevard',
      'Car park near home -> shared park, futsal, timber wakaf & pasar malam'
    ],
    before2026:
      'Morning tail lights back up out of Shah Alam toward KL while the bus sits trapped in the same lane. Beside the rumah teres, a hypermarket car park the size of a neighbourhood sits baking in empty asphalt.',
    after2036:
      '30 km/h home streets with protected bike lanes feed straight to a sheltered Bike & Ride and a free-moving cobalt bus lane. Parking stacks cleanly into one structure so the ground returns as a park, futsal court, wakaf, and evening pasar malam.',
    metrics: {
      commute: '40 min -> 22–26 min* (18 km corridor)',
      noise: '~84 dB highway edge -> ~61 dB buffered*',
      shade: 'Rain-tree canopy + covered stops & wakaf',
      safety: '30 km/h raised zebras & separated bike lanes'
    },
    fieldNote: {
      place: 'Car park near home · Section 13',
      quote:
        '“Near my home there’s a hypermarket with a car park the size of a neighbourhood. Most of it sits empty, and nobody goes there unless they’re shopping.”'
    },
    evidenceId: 'audit'
  },
  {
    id: 'subang-pj',
    name: 'Subang Jaya & Petaling Jaya',
    shortName: 'Subang & PJ',
    malayTag: 'Lebuhraya Persekutuan & kaki lima',
    subtitle: 'Federal Highway & the kaki lima',
    badgeColor: '#D98218',
    highlightLayers: ['busLane', 'motoLane', 'safeCrossing'],
    landmarks: [
      'Curving Federal Highway (kept open & greened, never demolished)',
      'Arched kaki lima shophouses, mamak corners & neighbourhood surau',
      '30 km/h terracotta taman streets with raised zebra crossings'
    ],
    before2026:
      'Buses sit bumper-to-bumper behind solo cars along the Federal Highway while motorcyclists squeeze through narrow damp underpasses and fast car blind spots. Shophouse five-foot ways are blocked by parked cars.',
    after2036:
      'Existing Federal Highway car lanes stay open while buses glide in a defended 3.5 m cobalt lane and motorbikes ride a wide, lit, dry 3.3 m lane (50 km/h cap). Kaki lima shophouses stay intact, shaded, and busy from morning kopitiam to late-night mamak.',
    metrics: {
      commute: '~138–140 hrs/yr recoverable* on express bus',
      noise: '1.2 m green noise wall + quiet asphalt + exhaust checks',
      shade: 'Continuous arched kaki lima & Pokok Hujan-Hujan',
      safety: 'Addresses >60% motorcyclist fatality share (PDRM/MIROS)'
    },
    fieldNote: {
      place: 'Morning bus audit · Federal Highway',
      quote:
        '“You can add a bus every second, but if it still shares congestion with cars, what’s the point?”'
    },
    evidenceId: 'safety'
  },
  {
    id: 'midvalley-okr',
    name: 'Old Klang Road & Mid Valley Bend',
    shortName: 'Old Klang Rd',
    malayTag: 'Sungai Klang & hentian hujan',
    subtitle: 'Where the rain tests the city',
    badgeColor: '#D92332',
    highlightLayers: ['stops', 'greenHighway', 'bridges'],
    landmarks: [
      'Winding Klang River bend with terraced emerald flood wetlands',
      'Mid Valley riverfront cluster & low lift-equipped footbridges',
      'Barrier-protected floating island bus stops with wide rain roofs'
    ],
    before2026:
      'Commuters wait at a bare metal pole and a puddle inches from roaring cars and motorcycles. Beneath elevated highways along the Klang River sits fenced gravel, informal car storage, and flash-flood drains.',
    after2036:
      'Island bus stops sit 1.5 m behind waist-high railings beneath wide tropical rain canopies, linked by low step-free footbridges with maintained lifts. Elevated decks stay open overhead while piers bloom in vines over a flood-holding riverside park.',
    metrics: {
      commute: 'Dry 4:30 p.m. Hujan boarding & zero kerb risk',
      noise: 'Under-deck absorptive panels + terraced river park*',
      shade: 'Wide rain roofs & lush Klang River promenade',
      safety: 'Barriered island stops + step-free jejantas lifts'
    },
    fieldNote: {
      place: 'Old Klang Road bus stop',
      quote:
        '“I’m waiting for buses beside a roaring highway full of cars and motorcycles, and a single misstep and I can literally fall onto the highway.”'
    },
    secondaryFieldNote: {
      place: 'Under elevated highway · Klang River',
      quote:
        '“It’s empty, full of cars and just ugly gravel. Under built highways: gravel car parks, no areas of recreation, ugly.”'
    },
    evidenceId: 'noise'
  },
  {
    id: 'kl-sentral',
    name: 'KL Sentral · Station City & Dream Transit',
    shortName: 'KL Sentral',
    malayTag: 'Bandar stesen & rel bawah tanah',
    subtitle: 'A city around every station',
    badgeColor: '#0f6e6a',
    highlightLayers: ['stationCity', 'dreamTransit', 'bridges'],
    landmarks: [
      'Elevated LRT viaduct crossing the Klang River into a Station City hub',
      'Dream Transit underground station carved into the Floating Diamond rim',
      'Covered under-line walk path, protected bike track & feeder bus bays'
    ],
    before2026:
      'Stations drop commuters beside highway ramps, baking surface car parks, and broken walkways — forcing a drive just to reach the train.',
    after2036:
      'Every station sits inside a shaded 10-minute neighbourhood of homes, clinics, and shops. Beneath dense cores, daylit box and bored-tunnel Dream Transit platforms open step-free onto sheltered under-line walks, bike lockers, and feeder buses.',
    metrics: {
      commute: '10-min (~800 m) shaded walk to rail & feeder bays',
      noise: 'Calm concourses & enclosed platform screen doors',
      shade: '100% covered under-line links from lift to bus stop',
      safety: 'Step-free lifts, tactile guidance & clear sightlines'
    },
    fieldNote: {
      place: 'Under LRT Hang Tuah',
      quote:
        '“Below the station there’s a Hong Kong-esque walk path under it. Not only a walk path, but also bike lanes and easy access to bus stops.”'
    },
    evidenceId: 'door-to-door'
  },
  {
    id: 'klcc-skyline',
    name: 'KL City Centre & Titiwangsa Rim',
    shortName: 'KL Skyline',
    malayTag: 'Garis langit tanpa kereta',
    subtitle: 'The skyline you can reach without a car',
    badgeColor: '#0E7C59',
    highlightLayers: ['busLane', 'stationCity', 'dreamTransit'],
    landmarks: [
      'Merdeka 118, Exchange 106, KLCC Twin Towers & Menara KL',
      'Layered emerald Titiwangsa mountain ridges framing the valley',
      'End-to-end bus, rail, bike & shaded walkway network'
    ],
    before2026:
      'World-class towers rise above streets where even short hops across town feel locked to a private car, toll plazas, and hunting RM 15–25 parking.',
    after2036:
      'Walk, bike, bus, and rail lock together with zero gaps — an illustrative 26-minute door-to-door trip from home in Shah Alam to the city centre without touching a steering wheel.',
    metrics: {
      commute: 'Illustrative 26 min door-to-door* (walk + bus + link)',
      noise: 'Electric buses, priority junctions & calmer plazas',
      shade: 'Tree-lined avenues linked to station concourses',
      safety: 'Students & seniors jalan-jalan freely into the evening'
    },
    fieldNote: {
      place: 'End-to-end principle',
      quote:
        '“Put a very, very high emphasis on end-to-end connectivity using buses and walk paths, bicycle lanes as well. Not everything needs to be by rail.”'
    },
    evidenceId: 'projection'
  }
];

/**
 * 9 Live Toggleable Proposals (exact IDs shared with src/v2/proposals.js & engine.js).
 * Grouped cleanly into the 3 Signature Goals (4 toggles: 1A, 1B, 2, 3) + 5 Supporting Fixes.
 */
export const PROPOSALS = [
  {
    id: 'busLane',
    group: 'signature',
    goalBadge: 'Goal 1A',
    label: 'Dedicated bus lanes',
    shortLabel: 'Bus lanes',
    color: '#0047AB',
    defaultOn: true,
    districtId: 'subang-pj',
    evidenceId: 'projection',
    impact: 'Physically kerbed cobalt bus lane with junction priority so buses glide past mixed-traffic jams.',
    plannerSpec:
      '3.5 m highway bus-only lane (3.3 m urban) behind a 1.2 m green noise wall; camera-enforced kerbs and B-aspect priority signals.'
  },
  {
    id: 'motoLane',
    group: 'signature',
    goalBadge: 'Goal 1B',
    label: 'Separated motorbike lanes',
    shortLabel: 'Moto lanes',
    color: '#D98218',
    defaultOn: true,
    districtId: 'subang-pj',
    evidenceId: 'safety',
    impact: 'Wide, lit, dry far-left motorbike lane with 50 km/h cap (30 km/h at stops) — addressing >60% road fatalities.',
    plannerSpec:
      '3.3 m motorbikes-only lane separated by 0.4 m kerb + bollards; dry LED-lit underpasses (1:14 ramp). Bicycles never mix with highway motorbikes.'
  },
  {
    id: 'stationCity',
    group: 'signature',
    goalBadge: 'Goal 2',
    label: 'A city around every station',
    shortLabel: 'Station cities',
    color: '#D92332',
    defaultOn: true,
    districtId: 'kl-sentral',
    evidenceId: 'door-to-door',
    impact: 'Replaces baking station car parks with shaded 10-minute neighbourhoods of homes, clinics, shops, and frequent rail.',
    plannerSpec:
      'Mixed-use TOD within an ~800 m (10-min) shaded walk; covered under-line paths, bike lockers, and step-free feeder bus bays.'
  },
  {
    id: 'sharedParks',
    group: 'signature',
    goalBadge: 'Goal 3',
    label: 'Car parks into places for people',
    shortLabel: 'Shared parks',
    color: '#0E7C59',
    defaultOn: true,
    districtId: 'section-13',
    evidenceId: 'door-to-door',
    impact: 'Tax breaks stack empty hypermarket asphalt into one compact building — freeing ground for parks, futsal, wakaf & pasar malam.',
    plannerSpec:
      'Stacked/underground parking consolidation with ground-floor stalls and bus bay; reclaimed tarmac becomes shaded community park & evening plaza.'
  },
  {
    id: 'stops',
    group: 'supporting',
    goalBadge: 'Support',
    label: 'Protected island bus stops',
    shortLabel: 'Dry stops',
    color: '#0047AB',
    defaultOn: true,
    districtId: 'midvalley-okr',
    evidenceId: 'safety',
    impact: 'Replaces exposed kerb poles and puddles with wide rain roofs, seats, live boards, and 1.5 m setback barriers.',
    plannerSpec:
      '3.2 m deep sheltered island behind waist-high railing; level boarding, raised zebra across moto/bike tracks, monsoon-ready roof.'
  },
  {
    id: 'safeCrossing',
    group: 'supporting',
    goalBadge: 'Support',
    label: '30 km/h crossings & bike streets',
    shortLabel: 'Safe crossings',
    color: '#0E7C59',
    defaultOn: true,
    districtId: 'section-13',
    evidenceId: 'speed-30',
    impact: 'Home streets calmed to 30 km/h with raised zebras, kerbed bike lanes, and driving-school pedestrian-priority training.',
    plannerSpec:
      '2x3.0 m calmed car lanes (30 km/h), 2.2 m protected home bike lanes, 2.5 m flush sidewalks, raised tables; zero motorbike lanes on home streets.'
  },
  {
    id: 'greenHighway',
    group: 'supporting',
    goalBadge: 'Support',
    label: 'Greened highways & river parks',
    shortLabel: 'Green highway',
    color: '#0E7C59',
    defaultOn: true,
    districtId: 'midvalley-okr',
    evidenceId: 'noise',
    impact: 'Existing highways stay open overhead while piers bloom in vines and ugly gravel below becomes flood-holding riverside parks.',
    plannerSpec:
      'Zero highway demolition; 1.2 m acoustic barrier, absorptive under-deck panels, 3-tier terraced Klang River wetlands, futsal & paths.'
  },
  {
    id: 'bridges',
    group: 'supporting',
    goalBadge: 'Support',
    label: 'Low footbridges with lifts',
    shortLabel: 'Lift bridges',
    color: '#0f6e6a',
    defaultOn: true,
    districtId: 'midvalley-okr',
    evidenceId: 'speed-30',
    impact: 'Replaces steep, unmaintained concrete stair towers with well-lit low footbridges and maintained dual lifts.',
    plannerSpec:
      'Step-free dual-lift jejantas over fast highways linked directly to covered kaki lima; zero at-grade pedestrian crossings over highway lanes.'
  },
  {
    id: 'dreamTransit',
    group: 'supporting',
    goalBadge: 'Support',
    label: 'Dream transit underground cutaway',
    shortLabel: 'Dream transit',
    color: '#0f6e6a',
    defaultOn: true,
    districtId: 'kl-sentral',
    evidenceId: 'door-to-door',
    impact: 'Future rail built right: underground in dense cores, daylit open-roof box where possible, elevated only where needed.',
    plannerSpec:
      'Elizabeth-line-inspired bright step-free concourses, full-height platform screen doors, and direct underground transfer to buses & bikes.'
  }
];

/**
 * 6 Crisp Chapters for `The Plan` Sliding Deck (zero endless scrolling!).
 * Each chapter flies the Floating Diamond camera, sets year/layers, and surfaces
 * real Malaysian stories, citations, or interactive hooks right inside the panel.
 */
export const PLAN_CHAPTERS = [
  {
    id: 'morning-audit',
    number: '01',
    kicker: 'The Morning Audit',
    badge: 'Measured · Primary data',
    accent: '#D92332',
    title: '18 km. 40 minutes. Every morning.',
    lead:
      'From Section 13, Shah Alam to Mid Valley is 18 kilometres. On a normal weekday morning bus it takes 40 minutes — because the bus sits in the exact same jam as every solo car.',
    districtId: 'subang-pj',
    viewMode: 'diamond',
    yearTarget: 0,
    highlightLayers: ['busLane', 'motoLane'],
    hasCalculator: true,
    stats: [
      { label: 'Measured today', value: '40 min', sub: '18 km · 27.0 km/h avg' },
      { label: 'Express bus lane*', value: '22–26 min', sub: '~138–140 hrs/yr back' }
    ],
    fieldNote: {
      place: 'Author morning bus timing · Section 13 -> Mid Valley',
      quote:
        '“You can add a bus every second, but if it still shares congestion with cars, what’s the point?”'
    },
    bullets: [
      'Measured baseline: 18 km in 40 min (2.22 min/km). Every other travel-time number on this site is explicitly marked as an illustrative projection.',
      'Honest planner caveat: 22 min assumes a 49 km/h limited-stop express highway corridor (~26 min at 42 km/h); stopping urban BRT averages 25–35 km/h.',
      'Try your own one-way commute below to see how many days a year traffic quietly takes.'
    ],
    evidenceId: 'audit'
  },
  {
    id: 'goal-1-lanes',
    number: '02',
    kicker: 'Signature Goal 1 of 3',
    badge: 'PDRM / MIROS · >60% road deaths',
    accent: '#0047AB',
    title: 'Goal 1 · Own lanes for buses & motorbikes',
    lead:
      'Keep existing highways open — never demolish them — and stop forcing buses and motorbikes to gamble inside car lanes. Give both their own physically defended space.',
    districtId: 'subang-pj',
    viewMode: 'diamond',
    yearTarget: 1,
    highlightLayers: ['busLane', 'motoLane'],
    stats: [
      { label: 'Cobalt bus lane', value: '3.5 m', sub: 'Kerbed + priority signals' },
      { label: 'Amber moto lane', value: '3.3 m', sub: 'Lit dry tunnel · 50 km/h cap' }
    ],
    fieldNote: {
      place: 'Federal Highway safety reality',
      quote:
        '“Motorcyclists already have a far-left lane on the Federal Highway. Keep that instinct, widen and dry the tunnels, and give buses their own lane so nobody feels forced onto a motorbike.”'
    },
    bullets: [
      'Official PDRM & MIROS data consistently records motorcyclists as more than 60% of Malaysia’s road fatalities every year.',
      'A physically separated 3.3 m motorbike lane (50 km/h cap, 30 km/h at island stops) with wide lit dry tunnels cuts blind-spot weaving while keeping bicycles safely separate inside the shaded promenade.',
      'Honest trade-off: cars yield one outer lane on arterials, while existing highway structures stay intact and maintained.'
    ],
    evidenceId: 'safety'
  },
  {
    id: 'goal-2-stations',
    number: '03',
    kicker: 'Signature Goal 2 of 3',
    badge: '10-min shaded walk · Dream Transit',
    accent: '#D92332',
    title: 'Goal 2 · A city around every station',
    lead:
      'People ride what they can walk to comfortably. Turn baking surface lots around KTM, LRT, and MRT stops into shaded 10-minute neighbourhoods — and build future rail right.',
    districtId: 'kl-sentral',
    viewMode: 'diamond',
    yearTarget: 1,
    highlightLayers: ['stationCity', 'dreamTransit'],
    stats: [
      { label: 'Station walk', value: '10 min', sub: '~800 m shaded kaki lima' },
      { label: 'Dream Transit', value: 'Cutaway rim', sub: 'Daylit box & bored tunnels' }
    ],
    fieldNote: {
      place: 'Walk under LRT Hang Tuah',
      quote:
        '“Below the station there’s a Hong Kong-esque walk path under it. Not only a walk path, but also bike lanes and easy access to bus stops.”'
    },
    bullets: [
      'Build homes, clinics, and kaki lima shops right at the platform so trains run often enough to stop checking timetables.',
      'Look at the front cliff edge of the Floating Diamond: Dream Transit runs underground where the city is dense, open to daylight where it can be, and elevated only where it must (inspired by London’s Elizabeth line).',
      'Every platform is step-free with full-height screen doors and direct covered transfers to buses and bike lockers.'
    ],
    evidenceId: 'door-to-door'
  },
  {
    id: 'goal-3-parks',
    number: '04',
    kicker: 'Signature Goal 3 of 3',
    badge: 'Stack cars · Return the ground',
    accent: '#0E7C59',
    title: 'Goal 3 · Car parks into places for people',
    lead:
      'The store stays open and cars still have shaded parking. The sprawling, half-empty sea of hot tarmac turns into the neighbourhood’s living room.',
    districtId: 'section-13',
    viewMode: 'diamond',
    yearTarget: 1,
    highlightLayers: ['sharedParks'],
    stats: [
      { label: 'Parking policy', value: 'Tax breaks', sub: 'Reward stacked structures' },
      { label: 'Reclaimed land', value: 'Shared park', sub: 'Futsal, wakaf & pasar malam' }
    ],
    fieldNote: {
      place: 'Car park near home · Section 13',
      quote:
        '“Near my home there’s a hypermarket with a car park the size of a neighbourhood. Most of it sits empty, and nobody goes there unless they’re shopping.”'
    },
    bullets: [
      'Targeted tax breaks encourage landowners to consolidate surface lots into one compact multi-storey or underground building with ground-floor stalls and a sheltered bus bay.',
      'The freed asphalt becomes shaded Pokok Hujan-Hujan lawns, futsal courts under evening lights, timber wakaf, and a weekly pasar malam.',
      'Honest trade-off: drivers park inside a cooler stacked structure a two-minute shaded walk away instead of right outside every shutter.'
    ],
    evidenceId: 'door-to-door'
  },
  {
    id: 'safe-green-rain',
    number: '05',
    kicker: 'Supporting Fixes · Rain, Noise & Crossings',
    badge: 'WHO 30 km/h · 6-step noise fix',
    accent: '#0f6e6a',
    title: 'Safe crossings, greened highways & dry rain stops',
    lead:
      'A Malaysian transport plan that ignores 4:30 p.m. monsoon rain, highway roar, and terrifying crossings fails on day one.',
    districtId: 'midvalley-okr',
    viewMode: 'diamond',
    yearTarget: 1,
    highlightLayers: ['safeCrossing', 'greenHighway', 'stops', 'bridges'],
    stats: [
      { label: 'Home streets', value: '30 km/h', sub: 'Raised zebras · WHO survival' },
      { label: 'Noise fix*', value: '6-step stack', sub: 'Trees alone cut ~1–2 dB' }
    ],
    quoteCallout: '“I want to cross the road and feel SAFE, not feel LUCKY.”',
    fieldNote: {
      place: 'Old Klang Road bus stop',
      quote:
        '“I’m waiting for buses beside a roaring highway full of cars and motorcycles, and a single misstep and I can literally fall onto the highway.”'
    },
    secondaryFieldNote: {
      place: 'Under elevated highway · Klang River',
      quote:
        '“It’s empty, full of cars and just ugly gravel. Under built highways: gravel car parks, no areas of recreation, ugly.”'
    },
    bullets: [
      'Safe stops & lifts: 1.5 m barrier setback and wide rain roofs at bus islands; low footbridges with maintained dual lifts over fast highways; mandatory pedestrian-priority training at driving school.',
      'Greened highways: keep every built highway open overhead, wrap piers in climbers, and turn dumped gravel below into terraced Klang River flood parks.',
      'Honest acoustics (6-step hierarchy): 1.2 m solid noise wall + quiet porous asphalt + under-deck absorptive panels + 30/50 km/h caps + electric buses & exhaust cameras — because trees alone only cut ~1–2 dB.'
    ],
    evidenceId: 'noise'
  },
  {
    id: 'honest-path',
    number: '06',
    kicker: '2026 -> 2036 · The Honest Path',
    badge: 'Zero highway closures',
    accent: '#0047AB',
    title: 'How we build it (2026 -> 2036) & the honest path',
    lead:
      'Big promises without a phased build or an honest track record are just slogans. Watch the decade rollout — and hold me to every step.',
    districtId: 'overview',
    viewMode: 'diamond',
    yearTarget: 1,
    triggerTimelapse: true,
    highlightLayers: [
      'busLane',
      'motoLane',
      'stops',
      'stationCity',
      'sharedParks',
      'safeCrossing',
      'greenHighway',
      'bridges',
      'dreamTransit'
    ],
    promiseIntro:
      'I’m Alif, a commuter from Section 13, Shah Alam. I’m not a politician yet. Here’s my honest path.',
    promiseSteps: [
      {
        span: '2026–2027 · Learn the system',
        body: 'Build an independent career in systems and data, so no donor ever owns my vote. Grow KakiLima to map broken walkways and missing bus shelters.'
      },
      {
        span: '2028–2029 · Organise',
        body: 'A Master’s in transport policy, working alongside transit coalitions on separated bus and motorbike lanes and station cities.'
      },
      {
        span: '2030–2031 · Go public',
        body: 'Publish what car-first budgets really cost Klang Valley families, then step into governance or civic organising.'
      },
      {
        span: '2036 · Judge me on your street',
        body: 'Zero tolerance for stolen public money, open project tracking, and a record measured simply by whether your morning got better.'
      }
    ],
    creed: {
      quote:
        '“In the end, when you die, you don’t bring your wealth with you. People remember you for the good you built for others.”',
      sign: 'Muhammad Alif Najmi · Written Nov 2026'
    },
    ctaBridges: [
      { id: 'open-studio', label: 'Build Your Own 36 m Street', href: './play.html', tab: 'studio' },
      { id: 'open-action', label: 'Take Action & Commuter Pass', tab: 'action' }
    ],
    evidenceId: 'projection'
  }
];

/**
 * 10 Malaysian Fairness Personas mapped onto the 5 real Klang Valley districts.
 * Every persona states BOTH genuine gains AND real, unvarnished trade-offs.
 */
export const PERSONAS = [
  {
    id: 'bus-rider',
    name: 'Daily bus rider',
    role: 'Section 13 Shah Alam -> Mid Valley',
    color: '#0047AB',
    districtId: 'subang-pj',
    before2026: {
      time: '40 min stuck in mixed traffic (18 km)',
      safety: 'Waiting at an exposed kerb pole beside roaring traffic',
      noise: '~84 dB highway edge',
      shade: 'A pole and a puddle in 4:30 p.m. Hujan',
      summary: 'Leaves early every morning because one fender-bender turns 40 minutes into an hour.'
    },
    after2036: {
      time: '22–26 min* in defended cobalt bus lane',
      safety: 'Set back 1.5 m behind island barrier + raised zebra',
      noise: '~61 dB behind 1.2 m green noise wall*',
      shade: 'Wide monsoon roof, seating & live arrival board',
      summary: 'Glides past stalled car lanes reliably, recovering ~138–140 hours a year*.'
    },
    gain: 'Predictable commute, dry sheltered stops, and ~140 hours/year back* without buying a car.',
    tradeoff:
      'Honest trade-off: walks or cycles 3–6 minutes to a consolidated island stop rather than informal hail-and-ride kerb drop-offs.'
  },
  {
    id: 'moto-rider',
    name: 'Motorbike rider',
    role: 'Daily commuter & delivery rider',
    color: '#D98218',
    districtId: 'subang-pj',
    before2026: {
      time: 'Fast only by weaving between car blind spots',
      safety: 'Over 60% of Malaysian road deaths (PDRM/MIROS)',
      noise: 'Direct exhaust & heavy-truck turbulence',
      shade: 'Forced to huddle under flyovers whenever storms hit',
      summary: 'Rides in constant tension through cramped, dim, wet underpasses and aggressive lane cuts.'
    },
    after2036: {
      time: 'Steady 50 km/h dedicated lane (30 km/h at stops)',
      safety: '3.3 m separated lane + wide, lit, dry tunnel',
      noise: 'Calmer flow separated from heavy lorries',
      shade: 'Dry lit underpass + fast bus backup during monsoon rain',
      summary: 'Separated from both cars and bicycles, with a genuinely fast bus option on stormy days.'
    },
    gain: 'Dramatically lower crash exposure, wide lit dry tunnels, and freedom from riding in downpours.',
    tradeoff:
      'Honest trade-off: 50 km/h speed cap on the highway moto lane, 30 km/h chicanes yielding at island-stop zebras, and no motorbike lane on 30 km/h residential streets.'
  },
  {
    id: 'car-driver',
    name: 'Car driver',
    role: 'Suburban commuter & weekend family driver',
    color: '#526275',
    districtId: 'subang-pj',
    before2026: {
      time: '40+ min stop-and-go jam; 15 min hunting surface parking',
      safety: 'Stressful blind-spot weaving from motorbikes & buses',
      noise: '82+ dB horn-filled crawl',
      shade: 'Exposed tarmac lots baking parked cars',
      summary: 'Even with 3+ lanes, every widening fills back up (Duranton & Turner, 2011) and every errand demands a car.'
    },
    after2036: {
      time: 'Steadier 2-lane arterial + shaded stacked parking',
      safety: 'Motorbikes and buses separated cleanly out of car lanes',
      noise: 'Calmer junctions and fewer panic horn blasts',
      shade: 'Cool multi-storey/underground parking buildings',
      summary: 'Existing highways stay open and maintained; fewer forced solo commuters clog the road.'
    },
    gain: 'Existing highways are never demolished, blind-spot weaving drops sharply, parking is shaded, and a real 22–26 min transit backup exists.',
    tradeoff:
      'Honest trade-off: general cars give up 1 outer lane to buses/motorbikes, slow to 30 km/h on residential streets, and must yield at every zebra crossing.'
  },
  {
    id: 'cyclist',
    name: 'Daily cyclist',
    role: 'First/last-mile Bike & Ride commuter',
    color: '#0E7C59',
    districtId: 'section-13',
    before2026: {
      time: 'Impractical on most corridors without risking live traffic',
      safety: 'Zero kerb protection; sharing highway shoulders with fast traffic',
      noise: 'Roaring tailpipes inches away',
      shade: 'Unshaded asphalt glare',
      summary: 'Painted bike lanes end abruptly at highways with nowhere secure to lock a bicycle.'
    },
    after2036: {
      time: '6-minute protected ride to Bike & Ride or station',
      safety: '3.0 m two-way promenade track + 2.2 m kerbed home lanes',
      noise: 'Buffered behind rain trees & green noise wall',
      shade: 'Shaded promenade, under-line track & river park',
      summary: 'Bicycles never mix with highway motorbikes; lock up at Bike & Ride hubs and board bus or rail.'
    },
    gain: 'Continuous, physically protected network from home street to riverside park, station plaza, and Bike & Ride lockers.',
    tradeoff:
      'Honest trade-off: cyclists yield to pedestrians at bus-island zebras and use lift-equipped bridges rather than crossing highway car lanes at grade.'
  },
  {
    id: 'grandmother',
    name: 'Grandmother crossing',
    role: 'Older resident walking to clinic & market',
    color: '#D92332',
    districtId: 'section-13',
    before2026: {
      time: 'Long detours or waiting minutes for a lucky gap',
      safety: 'Fast residential cut-throughs, open drains & steep stair bridges',
      noise: 'Startling exhaust revving at the kerb',
      shade: 'Broken exposed concrete in midday heat',
      summary: 'Cannot carry groceries up a towering unmaintained jejantas or sprint across fast traffic.'
    },
    after2036: {
      time: 'Level 30 km/h raised zebra + working lifts on low bridges',
      safety: 'Drivers stop every time; flush unbroken kaki lima with benches',
      noise: 'Calm 30 km/h neighbourhood soundscape',
      shade: 'Continuous tree canopy and covered arcades',
      summary: 'Walks to the clinic, surau, or pasar independently — safe, not lucky.'
    },
    gain: 'Step-free crossings, low footbridges with maintained lifts, benches every block, and drivers trained to yield.',
    tradeoff:
      'Honest trade-off: depends on sustained council budgets for lift maintenance and strict enforcement against cars parked on the kaki lima.'
  },
  {
    id: 'parent-stroller',
    name: 'Parent with stroller',
    role: 'Weekday errands & afternoon park trip',
    color: '#0f6e6a',
    districtId: 'section-13',
    before2026: {
      time: 'Forced to drive 800 m because sidewalks end in drains',
      safety: 'Pushing a stroller onto live tarmac around parked cars',
      noise: 'Loud traffic beside narrow broken kerbs',
      shade: 'Zero shade across baking hypermarket car parks',
      summary: 'A simple afternoon outing means loading the car because walking with wheels is an obstacle course.'
    },
    after2036: {
      time: 'Direct shaded stroll to park, stalls, or low-floor bus',
      safety: '4.2 m flush promenade, tactile ramps & car-free park paths',
      noise: 'Calm park & shaded courts',
      shade: 'Covered walkways, Pokok Hujan-Hujan & wakaf seating',
      summary: 'Rolls smoothly onto step-free buses, lift bridges, and the community park where dead asphalt used to sit.'
    },
    gain: 'Continuous curb-cut walkways, step-free transit, and safe car-free play space five minutes from home.',
    tradeoff:
      'Honest trade-off: shared promenade requires keeping clear of the tactile strip separating walkers from the 3.0 m bike track.'
  },
  {
    id: 'wheelchair-user',
    name: 'Wheelchair user (OKU)',
    role: 'Independent daily travel across Klang Valley',
    color: '#0047AB',
    districtId: 'kl-sentral',
    before2026: {
      time: 'Broken lifts & missing kerb cuts turn 15-min trips into dead ends',
      safety: 'Steep stair-only footbridges, rough gravel & blocked walkways',
      noise: 'Exposed waiting areas with no refuge',
      shade: 'Stranded in monsoon rain at uncovered poles',
      summary: 'One missing ramp or out-of-service station lift breaks the entire journey.'
    },
    after2036: {
      time: 'Step-free door to door: flush walkways, lifts & level boarding',
      safety: 'Raised flush zebras, 1:12 ramps & full-height screen doors',
      noise: 'Protected quiet islands & bright concourses',
      shade: '100% covered under-line walk from lift to feeder bus',
      summary: 'Every station, bridge, island stop, and under-line link is engineered step-free from day one.'
    },
    gain: 'True end-to-end step-free autonomy across buses, bridges, stations, and parks with zero stair bottlenecks.',
    tradeoff:
      'Honest trade-off: requires open public maintenance tracking (“Judged on your street”) so broken lifts are fixed in hours, not months.'
  },
  {
    id: 'schoolchild',
    name: 'Schoolchild',
    role: 'Morning walk & weekend jalan-jalan with friends',
    color: '#0E7C59',
    districtId: 'klcc-skyline',
    before2026: {
      time: 'Trapped in school-gate car queues every morning and afternoon',
      safety: 'Fast cars passing school zones; no protected bike lane',
      noise: 'Idling car fumes outside the school gate',
      shade: 'Unshaded walk or completely dependent on parents driving',
      summary: 'Cannot safely walk to school or head into town with friends on weekends without an adult’s car.'
    },
    after2036: {
      time: '5–10 min independent walk or bike ride + evening bus to town',
      safety: 'SEKOLAH 30 raised zebra, protected bike track & lit stops',
      noise: 'Quiet school-front street with zero cut-through rush',
      shade: 'Tree-lined kaki lima & covered station plazas',
      summary: 'Walks or cycles safely to school and takes reliable weekend transit to futsal or KLCC with friends.'
    },
    gain: 'Safe school crossings, protected cycling, and real independence to jalan-jalan without waiting for a lift.',
    tradeoff:
      'Honest trade-off: parents dropping off by car face calmer 30 km/h school streets and kiss-and-ride bays a short walk from the gate.'
  },
  {
    id: 'shopkeeper',
    name: 'Shopkeeper on the kaki lima',
    role: 'Ground-floor kopitiam & shoplot owner',
    color: '#B5670B',
    districtId: 'subang-pj',
    before2026: {
      time: 'Deliveries snarled; bypass flyovers pull passing trade overhead',
      safety: 'Cars parked across the five-foot way block foot traffic',
      noise: '82–89 dB traffic roar makes outdoor tables miserable',
      shade: 'Hot concrete glare; street empties once rain hits',
      summary: 'Road widening threatens demolition and flyovers drain walk-in customers away from ground-level shops.'
    },
    after2036: {
      time: 'Steady all-day & evening footfall from bus stops, bikes & stations',
      safety: 'Wide lively five-foot ways free of illegal kerb parking',
      noise: 'Calmer ~61–65 dB street where people linger for teh tarik',
      shade: 'Dry covered kaki lima & shaded outdoor tables',
      summary: 'No shophouses demolished for road widening; evening buses and pasar malam extend trading hours into the night.'
    },
    gain: 'Protected from road-widening demolition, stronger walk-in trade from bus/station footfall, and lively evening streets.',
    tradeoff:
      'Honest trade-off: fewer informal car bays directly outside the front shutter; customers use nearby stacked parking and timed loading bays.'
  },
  {
    id: 'highway-resident',
    name: 'Highway-edge resident',
    role: 'Homeowner beside the elevated deck & Klang River',
    color: '#0f6e6a',
    districtId: 'midvalley-okr',
    before2026: {
      time: 'Cut off from the river by chain-link fences and gravel lots',
      safety: 'Unlit dead space underneath the flyover after dark',
      noise: '~84 dB constant highway roar & modified exhaust echoes',
      shade: 'Heat island from bare gravel and concrete drains',
      summary: 'Lives beside an ugly, loud concrete strip that floods during heavy Klang Valley storms.'
    },
    after2036: {
      time: 'Steps straight out to a lit riverside park, courts & bike track',
      safety: 'Active lit futsal courts, wakaf & eyes on the street',
      noise: 'Absorptive deck panels + planted berm + exhaust cameras',
      shade: 'Terraced Klang River park & flood-holding wetlands',
      summary: 'Dead gravel beneath the highway becomes the neighbourhood’s coolest park and flood sponge.'
    },
    gain: 'Greened piers, cooler microclimate, flood-holding riverbanks, futsal courts, and quieter evenings.',
    tradeoff:
      'Honest trade-off: the existing elevated highway stays standing and open overhead (never demolished); evening court lights observe a sensible curfew.'
  }
];

/** 4-Phase Decade Build Rollout (2026 -> 2036) proving Klang Valley never shuts down. */
export const TIMELAPSE_PHASES = [
  {
    id: 'phase-paint',
    fromYear: 2026,
    toYear: 2027.99,
    spanLabel: '2026–2027',
    title: 'Paint, kerbs & enforcement — zero highway closures',
    summary:
      'Night-shift shoulder cones and kerb separators launch the cobalt bus lane, 50 km/h motorbike separation, and 30 km/h home zebras while car lanes stay open.',
    accent: '#D92332',
    layersActive: ['busLane', 'motoLane', 'safeCrossing']
  },
  {
    id: 'phase-shelters',
    fromYear: 2028,
    toYear: 2029.99,
    spanLabel: '2028–2029',
    title: 'Dry island stops, 1.2 m noise walls & lift bridges',
    summary:
      'Exposed kerb poles become rain-proof barriered island stops; 1.2 m green noise walls go up alongside step-free jejantas lifts and covered LRT walkways.',
    accent: '#0047AB',
    layersActive: ['busLane', 'motoLane', 'safeCrossing', 'stops', 'bridges', 'greenHighway']
  },
  {
    id: 'phase-cranes',
    fromYear: 2030,
    toYear: 2032.99,
    spanLabel: '2030–2032',
    title: 'Yellow tower cranes, station cities & river wetlands',
    summary:
      'Tower cranes rise over former surface lots to build mixed-use station blocks and stacked parking; Klang River banks are terraced, saplings root, and the Dream Transit box takes shape.',
    accent: '#D98218',
    layersActive: [
      'busLane',
      'motoLane',
      'safeCrossing',
      'stops',
      'bridges',
      'greenHighway',
      'stationCity',
      'sharedParks'
    ]
  },
  {
    id: 'phase-mature',
    fromYear: 2033,
    toYear: 2036.01,
    spanLabel: '2033–2036',
    title: 'Full rain-tree canopies, pasar malam & Dream Transit',
    summary:
      'Cranes clear away as wide Pokok Hujan-Hujan canopies close overhead, evening pasar malam and mamak corners come alive, and daylit underground rail connects the valley end to end.',
    accent: '#0E7C59',
    layersActive: [
      'busLane',
      'motoLane',
      'safeCrossing',
      'stops',
      'bridges',
      'greenHighway',
      'stationCity',
      'sharedParks',
      'dreamTransit'
    ]
  }
];

/** 4 Anonymous KakiLima Civic Pin Categories for dropping street reports on the 3D map. */
export const PIN_CATEGORIES = [
  {
    id: 'crossing',
    label: 'Broken crossing',
    shortLabel: 'Crossing',
    color: '#D92332',
    prompt: 'Missing zebra, faded paint, or unsafe fast turn.'
  },
  {
    id: 'shelter',
    label: 'No bus shelter',
    shortLabel: 'Bus stop',
    color: '#0047AB',
    prompt: 'Bare kerb pole, rain puddle, or exposed highway edge.'
  },
  {
    id: 'walkway',
    label: 'Blocked kaki lima',
    shortLabel: 'Walkway',
    color: '#D98218',
    prompt: 'Cars parked over walkway, missing ramp, or abrupt dead end.'
  },
  {
    id: 'drain',
    label: 'Flooded drain',
    shortLabel: 'Drain',
    color: '#0f6e6a',
    prompt: 'Uncovered monsoon drain or 4:30 p.m. Hujan flash-flood spot.'
  }
];

/** 4 Commuter Pass #1 Street Priorities for the local-only 2036 witness card. */
export const PASS_PRIORITIES = [
  {
    id: 'goal-1',
    label: 'Own bus & motorbike lanes',
    shortLabel: 'Goal 1 · Lanes',
    color: '#0047AB'
  },
  {
    id: 'goal-2',
    label: 'A city around every station',
    shortLabel: 'Goal 2 · Stations',
    color: '#D92332'
  },
  {
    id: 'goal-3',
    label: 'Car parks into places for people',
    shortLabel: 'Goal 3 · Parks',
    color: '#0E7C59'
  },
  {
    id: 'safe-stops',
    label: 'Safe 30 km/h crossings & dry stops',
    shortLabel: 'Safe crossings',
    color: '#0f6e6a'
  }
];

/** Head-to-head Commute Race presets mapped onto the 5 real Klang Valley districts. */
export const RACE_PRESETS = [
  {
    id: 'section13-midvalley',
    label: 'Section 13 -> Mid Valley (18 km)',
    fromId: 'section-13',
    toId: 'midvalley-okr',
    distanceKm: 18,
    est2026Min: 40,
    est2036Min: 22,
    costNote:
      'Illustrative corridor model: My50 unlimited transit pass (RM 50/mo) vs ~RM 320–550/mo fuel, highway tolls & city parking.'
  },
  {
    id: 'subang-sentral',
    label: 'Subang & PJ -> KL Sentral (12 km)',
    fromId: 'subang-pj',
    toId: 'kl-sentral',
    distanceKm: 12,
    est2026Min: 31,
    est2036Min: 16,
    costNote:
      'Illustrative corridor model: Defended cobalt bus lane + direct Station City feeder interchange.'
  },
  {
    id: 'okr-klcc',
    label: 'Old Klang Rd -> KL City Centre (9 km)',
    fromId: 'midvalley-okr',
    toId: 'klcc-skyline',
    distanceKm: 9,
    est2026Min: 26,
    est2036Min: 13,
    costNote:
      'Illustrative corridor model: Sheltered island stop + seamless Dream Transit rail link with zero RM 20 city parking.'
  }
];

/** Lighting / Time-of-Day presets matching src/v2/weather.js (ZERO purple/pink). */
export const TIME_OF_DAY_OPTIONS = [
  { id: 'morning', label: 'Morning', timeText: '7:40 a.m.' },
  { id: 'midday', label: 'Midday', timeText: '12:30 p.m.' },
  { id: 'golden', label: 'Golden', timeText: '6:45 p.m.' },
  { id: 'night', label: 'Night', timeText: '9:30 p.m.' }
];

/** Verified external & internal action links (strictly zero GitHub repo links). */
export const ACTION_LINKS = {
  kakilima: {
    label: 'Report a broken crossing or stop on KakiLima',
    url: 'https://kakilima-iota.vercel.app'
  },
  studio: {
    label: 'Design Your Own 36 m Street (3D)',
    url: './play.html'
  },
  portfolio: {
    label: '3D Portfolio',
    url: 'https://7ymera.github.io'
  },
  linkedin: {
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/in/muhammad-alif-najmi-md-hisamudin'
  }
};

/** Fast lookup helpers for Wave 2 UI integration. */
export const getDistrictById = (id) => DISTRICTS.find((d) => d.id === id) || null;
export const getProposalById = (id) => PROPOSALS.find((p) => p.id === id) || null;
export const getChapterById = (id) => PLAN_CHAPTERS.find((c) => c.id === id) || null;
export const getPersonaById = (id) => PERSONAS.find((p) => p.id === id) || null;
export const getTimelapsePhaseForYear = (year) =>
  TIMELAPSE_PHASES.find((p) => year >= p.fromYear && year <= p.toYear) || TIMELAPSE_PHASES[0];

/**
 * Ideas tab (v3): the six ideas, one sentence and one number each.
 * Picking a card flies the camera to its district, lights only its layers
 * and opens the 2026 | 2036 slider so the change reads at a glance.
 */
export const IDEAS = [
  {
    id: 'lanes',
    color: '#0047ab',
    number: '01',
    title: 'Own lanes for buses & motorbikes',
    line: 'Keep every highway open, but give buses and motorbikes their own kerbed lanes so they stop waiting in the car jam.',
    stat: { value: '40 → 22–26 min*', label: '18 km Shah Alam to Mid Valley by bus' },
    layers: ['busLane', 'motoLane', 'greenHighway'],
    districtId: 'subang-pj',
    evidenceId: 'projection',
    tourAct: 'goal-1'
  },
  {
    id: 'stops',
    color: '#d98218',
    number: '02',
    title: 'Bus stops you can wait at in the rain',
    line: 'Island stops behind a railing, under a wide roof, with a lift-equipped footbridge instead of a pole beside traffic.',
    stat: { value: '1.5 m', label: 'between you and the traffic' },
    layers: ['stops', 'bridges', 'busLane'],
    districtId: 'midvalley-okr',
    evidenceId: 'noise',
    tourAct: 'goal-1'
  },
  {
    id: 'stations',
    color: '#0e7c59',
    number: '03',
    title: 'A city around every station',
    line: 'Homes, clinics and shops within a shaded walk of the train, so you do not have to drive to reach it.',
    stat: { value: '10 min', label: 'shaded walk (~800 m) to rail' },
    layers: ['stationCity', 'bridges'],
    districtId: 'kl-sentral',
    evidenceId: 'audit',
    tourAct: 'goal-2'
  },
  {
    id: 'underground',
    color: '#0f6e6a',
    number: '04',
    title: 'Trains underground, streets on top',
    line: 'Build new rail under the dense core and keep the ground for people. Switch on X-Ray to see the stations.',
    stat: { value: 'X-Ray', label: 'see the stations under the city' },
    layers: ['dreamTransit', 'stationCity'],
    districtId: 'kl-sentral',
    xray: true,
    evidenceId: 'audit',
    tourAct: 'goal-2'
  },
  {
    id: 'parks',
    color: '#2d8659',
    number: '05',
    title: 'Car parks become places',
    line: 'Stack the empty hypermarket car park into one building and give the ground back as a park, futsal court and pasar malam.',
    stat: { value: '1 building', label: 'instead of a neighbourhood of asphalt' },
    layers: ['sharedParks', 'safeCrossing'],
    districtId: 'section-13',
    evidenceId: 'audit',
    tourAct: 'goal-shared'
  },
  {
    id: 'crossings',
    color: '#d92332',
    number: '06',
    title: 'Safe, slow home streets',
    line: '30 km/h around homes and schools, raised zebra crossings and kerbed bike lanes. Safe by design, not by luck.',
    stat: { value: '30 km/h', label: 'on home and school streets' },
    layers: ['safeCrossing', 'sharedParks'],
    districtId: 'section-13',
    evidenceId: 'safety',
    tourAct: 'goal-shared'
  }
];

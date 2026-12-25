/**
 * Jalan Kita — Living Klang Valley Map Data, 9 Proposal Layers,
 * 10 Fairness Personas & Heatmap Metadata (Slice R2-1).
 *
 * Pure data module (no DOM, no Three.js) anchored to `src/city/layout.js`
 * coordinates so Map Mode, Story Mode, and the Fairness Lens share one truth.
 *
 * Section 5 rules strictly enforced:
 *   - No bus route numbers, no author age, no employer/colleague/hypermarket brands.
 *   - Palette strictly RapidKL Cobalt (#0047AB), Signal Red (#D92332),
 *     Tropical Emerald (#0E7C59), Sandstone (#D6CBB8), Golden Sky (#FFB259),
 *     Transit Teal (#0f6e6a), and warm brass/amber (#B5670B / #D98218).
 *     ZERO purple, magenta, or pink anywhere.
 *   - Every trade-off (drivers, shopkeepers, residents) stated honestly.
 */

import { X, STOPS, RES, RES_CROSS, DECK_SITE, TRANSIT_DEMO, TUNNEL_Z } from './city/layout.js';

/** 9 independently toggleable 2036 proposal layers for Map Mode. */
export const MAP_LAYERS = [
  {
    id: 'busLane',
    label: 'Dedicated bus lanes',
    shortLabel: 'Bus lanes',
    color: '#0047AB',
    defaultOn: true,
    goalTag: 'Goal 1',
    effect: 'Physically kerbed cobalt bus lane with priority gates so buses bypass mixed-traffic jams.',
    plannerSpec: '3.3 m bus-only lane per direction behind a 1.2 m green noise wall; 12 m bus-turn pockets & B-aspect priority signals.'
  },
  {
    id: 'motoLane',
    label: 'Separated motorbike lanes',
    shortLabel: 'Moto lanes',
    color: '#D98218',
    defaultOn: true,
    goalTag: 'Goal 1',
    effect: 'Wide, lit, dry far-left motorbike lane with 50 km/h cap (30 km/h at island stops) and proper underpass.',
    plannerSpec: '3.3 m motorbikes-only lane separated by 0.4 m kerb + bollards; 1:14 ramp tunnel (3.5 m deep) with LED lighting and drains.'
  },
  {
    id: 'stops',
    label: 'Protected island stops',
    shortLabel: 'Safe stops',
    color: '#0047AB',
    defaultOn: true,
    goalTag: 'Goal 1',
    effect: 'Replaces "a pole and a puddle" beside live traffic with sheltered, barrier-protected island stops and live boards.',
    plannerSpec: '3.2 m deep island set back >=1.5 m behind waist-high railing; 30 m bus bay, raised zebra over moto/bike tracks.'
  },
  {
    id: 'stationCity',
    label: 'Station cities',
    shortLabel: 'Station cities',
    color: '#D92332',
    defaultOn: true,
    goalTag: 'Goal 2',
    effect: 'Turns highway-edge sheds and surface lots into grand tropical stations surrounded by homes and shops.',
    plannerSpec: 'Mixed-use blocks, clinics, and plazas within a 10-minute (~800 m) shaded walk; step-free feeder interchange.'
  },
  {
    id: 'sharedParks',
    label: 'Car parks into parks',
    shortLabel: 'Shared parks',
    color: '#0E7C59',
    defaultOn: true,
    goalTag: 'Goal 3',
    effect: 'Tax breaks stack underused hypermarket parking into one building with street-level stalls, bus stop, futsal and pasar malam.',
    plannerSpec: 'Multi-storey/underground parking footprint reduction; ground-floor park & ride + community park, wakaf, and evening plaza.'
  },
  {
    id: 'safeCrossing',
    label: '30 km/h crossings & bike streets',
    shortLabel: 'Safe crossings',
    color: '#0E7C59',
    defaultOn: true,
    goalTag: 'Support',
    effect: 'Home streets calmed to 30 km/h with raised zebras, kerb build-outs, protected bike lanes and driving-school priority rules.',
    plannerSpec: '2x3.0 m car lanes (30 km/h), 2.2 m kerbed bike lanes, 2.5 m sidewalks, raised crossing tables; no motorbike lane on home streets.'
  },
  {
    id: 'greenHighway',
    label: 'Greened highway & river park',
    shortLabel: 'Green highway',
    color: '#0E7C59',
    defaultOn: true,
    goalTag: 'Support',
    effect: 'Existing highways stay open on top while piers bloom in vines and gravel underneath becomes a flood-holding riverside park.',
    plannerSpec: 'Zero highway demolition; 1.2 m noise wall, under-deck absorptive panels, 3-tier terraced Klang River bank, futsal & wetlands.'
  },
  {
    id: 'bridges',
    label: 'Low footbridges with lifts',
    shortLabel: 'Lifts & bridges',
    color: '#0f6e6a',
    defaultOn: true,
    goalTag: 'Support',
    effect: 'Step-free, well-lit, low-climb footbridges over fast highways, connected directly to shaded kaki lima.',
    plannerSpec: 'Maintained dual-lift jejantas replacing steep unmaintained stair towers; zero at-grade pedestrian crossings across highway car lanes.'
  },
  {
    id: 'dreamTransit',
    label: 'Dream transit cutaway',
    shortLabel: 'Dream transit',
    color: '#0f6e6a',
    defaultOn: true,
    goalTag: 'Goal 2',
    effect: 'Future rail built right: elevated only where needed, daylit open-roof box stations, bored tunnels under dense cores.',
    plannerSpec: 'Step-free platforms with full-height screen doors, daylight canopies, and ticket halls opening directly onto bus & bike squares.'
  }
];

/** 12 Klang Valley places mapped onto exact 3D corridor coordinates. */
export const MAP_PLACES = [
  {
    id: 'section-13',
    name: 'Section 13, Shah Alam',
    malayTag: 'Permulaan pagi · 7:40 a.m.',
    district: 'Shah Alam South',
    storyId: 'opening',
    camera: { x: -4, z: 108, dist: 72, yaw: 0.25, pitch: 0.42 },
    layers: ['busLane', 'motoLane', 'safeCrossing'],
    before2026: 'Morning tail lights backed up from Shah Alam toward KL. Even the RapidKL bus sits trapped in the same lane.',
    after2036: 'Protected home bike lanes feed straight to the Bike & Ride hub and a cobalt bus lane moving freely toward KL.',
    metrics: {
      time: '40 min -> 22–26 min* (18 km corridor)',
      safety: 'Separated bus, moto & bike flows',
      noise: '~84 dB kerb -> ~61 dB behind noise wall*',
      shade: 'Tree-lined 7.5 m promenade + covered stops',
      sourceId: 'audit'
    },
    fieldNote: '“You can add a bus every second, but if it still shares congestion with cars, what’s the point?”',
    easterEgg: 'Look south along the horizon at dusk to spot the Blue Mosque silhouette anchoring Section 13.',
    keywords: ['shah alam', 'section 13', 'seksyen 13', 'start', 'morning', 'jam', 'bus', 'blue mosque']
  },
  {
    id: 'federal-corridor',
    name: 'Federal Highway Corridor',
    malayTag: 'Lorong bas & motosikal',
    district: 'Corridor Spine',
    storyId: 'goal-1',
    camera: { x: 4, z: -22, dist: 78, yaw: 0.32, pitch: 0.48 },
    layers: ['busLane', 'motoLane', 'greenHighway'],
    before2026: 'Buses stuck behind single-occupant cars; motorbikes squeezed through narrow damp tunnels and gutter gaps.',
    after2036: 'Dedicated cobalt bus lane, wide lit dry motorbike lane & tunnel (50 km/h cap), and a 7.5 m shaded bike-and-walk promenade.',
    metrics: {
      time: '~138–140 hrs/yr recoverable*',
      safety: 'Addresses >60% motorcyclist fatality share (PDRM/MIROS)',
      noise: '1.2 m green noise wall + quiet asphalt + exhaust cameras',
      shade: 'Continuous canopy trees every ~20 m',
      sourceId: 'safety'
    },
    fieldNote: 'Motorcyclists already have a far-left lane on the Federal Highway. Keep that instinct, widen and dry the tunnels, and give buses their own defended lane so nobody feels forced to ride.',
    easterEgg: 'Zoom down to z = -96 to inspect the wide, LED-lit motorbike tunnel passing cleanly beneath the cross street.',
    keywords: ['federal highway', 'lebuhraya persekutuan', 'bus lane', 'motorbike', 'tunnel', 'goal 1', 'lorong bas']
  },
  {
    id: 'old-klang-stop',
    name: 'Old Klang Road Stop',
    malayTag: 'Hentian selamat · bukan lopak',
    district: 'Corridor Stops',
    storyId: 'stage-stops',
    camera: { x: X.islandC, z: STOPS[0], dist: 42, yaw: -0.55, pitch: 0.38 },
    layers: ['stops', 'busLane', 'motoLane'],
    before2026: 'A bare pole and a puddle at the edge of live traffic. When the 4:30 p.m. rain hits, riders stand soaked one step from passing cars.',
    after2036: '3.2 m floating island stop set back 1.5 m behind a physical barrier, with a wide rain shelter, seats, live arrival times, and a raised zebra.',
    metrics: {
      time: 'Live arrival boards + 30 m bus bay',
      safety: '>=1.5 m physical setback from live traffic',
      noise: 'Shielded by green noise wall',
      shade: 'Full monsoon roof + dry waiting apron',
      sourceId: 'noise'
    },
    fieldNote: '“I’m waiting for buses beside a roaring highway full of cars and motorcycles, and a single misstep and I can literally fall onto the highway.”',
    easterEgg: 'Toggle Hujan (Rain) and drag the 2026 | 2036 wipe here to compare soaked kerb waiting against dry island shelter.',
    keywords: ['old klang road', 'jalan klang lama', 'bus stop', 'shelter', 'rain', 'hujan', 'puddle', 'island']
  },
  {
    id: 'under-dash',
    name: 'Under the DASH · Klang River',
    malayTag: 'Taman bawah lebuhraya',
    district: 'Klang River West',
    storyId: 'stage-underdeck',
    camera: {
      x: (DECK_SITE.x0 + DECK_SITE.x1) / 2 - 8,
      z: (DECK_SITE.z0 + DECK_SITE.z1) / 2,
      dist: 88,
      yaw: 2.15,
      pitch: 0.44
    },
    layers: ['greenHighway'],
    before2026: 'Dead grey gravel, fenced-off concrete river drain, illegal parked cars, litter, and roaring traffic overhead.',
    after2036: 'The highway stays active on top while underneath becomes futsal and basketball courts, wakaf, hawker stalls, rain gardens, and a 3-tier terraced flood park.',
    metrics: {
      time: 'Joined directly to the boulevard bike track',
      safety: 'Lit under-deck courts + safe riverside promenade',
      noise: 'Ribbed absorptive panels + planted earth berm',
      shade: 'Highway deck acts as a wide rain & sun canopy',
      sourceId: 'noise'
    },
    fieldNote: '“It’s empty, full of cars and just ugly gravel. Under built highways: gravel car parks, no areas of recreation, ugly.”',
    easterEgg: 'Look closely along the greened Klang River terrace near the rain garden — a Malaysian monitor lizard (biawak) suns by the bank.',
    keywords: ['dash', 'klang river', 'sungai klang', 'under highway', 'futsal', 'flood', 'park', 'monitor lizard', 'biawak']
  },
  {
    id: 'lrt-hang-tuah',
    name: 'Under LRT Hang Tuah',
    malayTag: 'Laluan teduh bawah LRT',
    district: 'Station Edge East',
    storyId: 'stage-underline',
    camera: { x: 31, z: -93, dist: 56, yaw: 0.85, pitch: 0.56 },
    layers: ['stationCity', 'stops', 'busLane'],
    before2026: 'Chain-link fences, gravel, weeds, parked cars, and a lone exposed staircase dropping passengers into nowhere.',
    after2036: 'A shaded linear street beneath the viaduct: paved walkway, connected bike track, warm LED lighting, glass lifts, kiosks, and feeder bus stop steps away.',
    metrics: {
      time: 'Platform lift -> feeder bus in <60 seconds',
      safety: 'Well-lit active kiosks + raised zebra crossings',
      noise: 'Buffered by planted pier colonnade',
      shade: '100% weatherproof under the viaduct beam',
      sourceId: 'door-to-door'
    },
    fieldNote: '“Below the station there’s a Hong Kong-esque walk path under it. Not only a walk path, but also bike lanes and easy access to bus stops.”',
    easterEgg: 'Follow the warm LED ceiling ribs under the LRT piers at night — kiosks and commuters keep the corridor alive past 10 p.m.',
    keywords: ['hang tuah', 'lrt', 'under the line', 'viaduct', 'covered', 'walkway', 'lift', 'feeder']
  },
  {
    id: 'station-city',
    name: 'Grand Station City',
    malayTag: 'Bandar sekeliling stesen',
    district: 'Station District',
    storyId: 'goal-2',
    camera: { x: 56, z: -120, dist: 94, yaw: 0.42, pitch: 0.52 },
    layers: ['stationCity', 'stops', 'bridges'],
    before2026: 'A cramped shed isolated behind a highway and a sea of hot tarmac parking — you need a car just to reach the train.',
    after2036: 'Modern tropical roof with white heritage arches opening onto a sunlit public plaza, homes, clinics, schools, and shops within a 10-minute shaded walk.',
    metrics: {
      time: '10-minute (~800 m) walkable neighbourhood',
      safety: 'Car-free plaza + step-free bus interchange',
      noise: 'Perimeter trees & podium shielding highway edge',
      shade: 'Covered kaki lima connecting every block',
      sourceId: 'door-to-door'
    },
    fieldNote: 'Stations should feel grand and civic, not like sheds behind a highway. People ride what they can comfortably walk to.',
    easterEgg: 'Switch the time scrubber to Maghrib (19:15) to watch the heritage station arches catch golden light while Komuter trains glide through.',
    keywords: ['station', 'stesen', 'ktm', 'komuter', 'tod', 'goal 2', 'plaza', '10 minute', 'homes']
  },
  {
    id: 'safe-crossing',
    name: '30 km/h Home Street & Crossing',
    malayTag: 'Lintas dengan selamat dan tak harapkan nasib',
    district: 'Residential East',
    storyId: 'goal-3',
    camera: { x: RES.x, z: RES_CROSS.z, dist: 42, yaw: 3.35, pitch: 0.44 },
    layers: ['safeCrossing'],
    before2026: 'Fast rat-running cars with no zebra and no refuge. A parent and child wait at the kerb and sprint across on luck.',
    after2036: 'Raised zebra table at 30 km/h with kerb build-outs, SEKOLAH 30 signage, protected bike lanes, and L-plate learners trained to stop every time.',
    metrics: {
      time: 'Short kerb-to-kerb crossing at level grade',
      safety: 'High pedestrian survival at <=30 km/h (WHO)',
      noise: 'Low-speed calm neighbourhood street',
      shade: 'Front-door trees & 2.5 m shaded sidewalks',
      sourceId: 'speed-30'
    },
    fieldNote: '“I want to cross the road and feel SAFE, not feel LUCKY.”',
    easterEgg: 'Watch the L-plate driving-school car pause cleanly at the raised zebra while children and elders cross without hurrying.',
    keywords: ['crossing', 'zebra', '30 km/h', 'school', 'sekolah', 'safe', 'selamat', 'residential', 'home street', 'grandmother']
  },
  {
    id: 'jalan-promenade',
    name: 'Jalan-Jalan Promenade',
    malayTag: 'Jalan-jalan tanpa kereta',
    district: 'Corridor Promenade',
    storyId: 'stage-jalan',
    camera: { x: 24, z: -145, dist: 66, yaw: 0.55, pitch: 0.36 },
    layers: ['busLane', 'safeCrossing', 'stops'],
    before2026: 'Buses thin out after dusk and sidewalks break into drains, leaving teenagers and elders dependent on someone else’s car.',
    after2036: 'Frequent evening and weekend buses, glowing shophouse five-foot ways, mamak corners, and continuous protected bike tracks for a safe night out.',
    metrics: {
      time: 'Frequent evening & weekend bus headways',
      safety: 'Lit kaki lima + separated bike track',
      noise: 'Electric bus glide + calm evening buzz',
      shade: 'Covered five-foot ways + spreading rain trees',
      sourceId: 'door-to-door'
    },
    fieldNote: 'Evening and weekend buses turn transit from a weekday chore into freedom for young people to jalan-jalan without a parent’s car.',
    easterEgg: 'Set time to 21:30 to see the mamak corner spill warm tungsten light and plastic chairs onto the kaki lima.',
    keywords: ['jalan-jalan', 'evening', 'night', 'mamak', 'students', 'weekend', 'promenade', 'kaki lima', 'shophouse']
  },
  {
    id: 'shared-park',
    name: 'Car Park to Community Park',
    malayTag: 'Parkir bertingkat · pasar malam',
    district: 'West Neighbourhood',
    storyId: 'goal-shared',
    camera: { x: -115, z: 38, dist: 96, yaw: 1.18, pitch: 0.48 },
    layers: ['sharedParks', 'stops'],
    before2026: 'A neighbourhood-sized sea of hot, empty hypermarket asphalt that nobody visits unless they have to buy groceries.',
    after2036: 'Tax breaks stack the cars into one parking building with mini shops, food stalls and a park-and-ride bus stop underneath, freeing the rest for futsal, a wakaf, and a pasar malam.',
    metrics: {
      time: 'Park & ride bus stop right at ground level',
      safety: 'Car-free community park & lit evening courts',
      noise: 'Replaces radiating tarmac glare with lively human hum',
      shade: 'Canopy trees, wakaf pavilion & pasar malam tents',
      sourceId: 'door-to-door'
    },
    fieldNote: '“Near my home there’s a hypermarket with a car park the size of a neighbourhood. Most of it sits empty, and nobody goes there unless they’re shopping.”',
    easterEgg: 'Slide the clock to 20:30 to see string lights glow over the pasar malam stalls and futsal match.',
    keywords: ['car park', 'parking', 'park', 'pasar malam', 'wakaf', 'futsal', 'shared spaces', 'goal 3', 'hypermarket', 'tax breaks']
  },
  {
    id: 'door-to-door',
    name: 'Door-to-Door Network Spine',
    malayTag: 'Dari pintu ke pintu',
    district: 'Central Interchange',
    storyId: 'stage-connect',
    camera: { x: 8, z: 12, dist: 145, yaw: -0.65, pitch: 0.62 },
    layers: ['busLane', 'motoLane', 'stops', 'safeCrossing', 'bridges'],
    before2026: 'Disconnected fragments: bike lane ends at the highway, bus stop sits on a fast kerb, and a car park slices the walkway.',
    after2036: 'Walk 4 min + cycle 6 min protected + bus 12 min own lane + walk 4 min over the lift bridge = 26 min door to door, zero car needed.',
    metrics: {
      time: '26 min illustrative moving trip (4+6+12+4)',
      safety: 'Zero gaps between home, bike, bus & rail',
      noise: 'Network-wide traffic calming & electric feeders',
      shade: 'Continuous covered walkways & lifts',
      sourceId: 'door-to-door'
    },
    fieldNote: '“Put a very, very high emphasis on end-to-end connectivity using buses and walk paths, bicycle lanes as well. Not everything needs to be by rail.”',
    easterEgg: 'Turn on different personas here to watch how the same interchange serves a cyclist, wheelchair user, and bus rider at once.',
    keywords: ['door to door', 'end to end', 'network', 'interchange', 'feeder', 'connect', 'bike and ride']
  },
  {
    id: 'mid-valley-gateway',
    name: 'Mid Valley & KL North Gateway',
    malayTag: 'Pintu masuk bandar · KL',
    district: 'KL North Horizon',
    storyId: 'city-showcase',
    camera: { x: 18, z: -210, dist: 128, yaw: 0.16, pitch: 0.34 },
    layers: ['busLane', 'stationCity', 'greenHighway', 'bridges'],
    before2026: 'Smog-dulled entry into the city where every commuter funnel chokes into gridlock before reaching the skyline.',
    after2036: 'Crisp blue skies, greened highway decks, free-flowing cobalt bus spine, and Merdeka 118, Menara KL, KLCC and TRX shining on the horizon.',
    metrics: {
      time: '18 km corridor end-point from Section 13',
      safety: 'Grade-separated LRT + lift footbridges',
      noise: 'Cleaner, calmer urban gateway',
      shade: 'Shaded destination plazas & station links',
      sourceId: 'projection'
    },
    fieldNote: 'Ten years on: the same road from Shah Alam into Kuala Lumpur, redesigned for everyone who moves through it.',
    easterEgg: 'Watch the four iconic KL towers align on the northern horizon at sunset without ever overpowering the street life below.',
    keywords: ['mid valley', 'kl', 'kuala lumpur', 'klcc', 'merdeka 118', 'trx', 'menara kl', 'skyline', 'finale']
  },
  {
    id: 'dream-transit',
    name: 'Dream Transit Cutaway',
    malayTag: 'Stesen bawah tanah bercahaya',
    district: 'East Rail Demo',
    storyId: 'stage-transit',
    camera: { x: TRANSIT_DEMO.x + 6, z: -112, dist: 138, yaw: 4.55, pitch: 0.32 },
    layers: ['dreamTransit'],
    before2026: 'Cramped stations reached by long unshaded staircases over noisy highways, disconnected from local buses and bike lanes.',
    after2036: 'Elevated only where needed, diving through portals into daylit open-roof box stations and bright vaulted tunnels with full-height screen doors.',
    metrics: {
      time: 'High-frequency rail + instant surface interchange',
      safety: 'Full-height platform screen doors + step-free lifts',
      noise: 'Bored underground core keeps dense streets quiet',
      shade: 'Timber & glass daylight canopies + public squares',
      sourceId: 'door-to-door'
    },
    fieldNote: 'Build future rail like the best lines in the world: underground where dense, open to daylight where possible, and elevated only where it must be.',
    easterEgg: 'Orbit to the west cut face to watch the 9-car teal-and-brass train glide from elevated viaduct down into the deep vaulted platform.',
    keywords: ['dream transit', 'elizabeth line', 'underground', 'tunnel', 'cutaway', 'rail', 'mrt', 'lrt', 'screen doors']
  }
];

/**
 * 10 Malaysian Fairness Personas ("See it through everyone's eyes").
 * Strictly honest about gains AND trade-offs (Fairness Auditor verified).
 */
export const MAP_PERSONAS = [
  {
    id: 'bus-rider',
    name: 'Daily bus rider',
    role: 'Section 13 Shah Alam -> Mid Valley',
    color: '#0047AB',
    focusPlaceId: 'federal-corridor',
    routePoints: [[-X.busC, 160], [-X.busC, 40], [-X.busC, -60], [-X.busC, -178], [-X.busC, -240]],
    before2026: {
      time: '40 min stuck in mixed traffic (18 km)',
      safety: 'Waiting at an exposed kerb pole beside roaring traffic',
      noise: '~84 dB highway edge',
      shade: 'Pole and puddle in 4:30 p.m. rain',
      summary: 'Leaves early every morning because one fender-bender turns 40 minutes into an hour.'
    },
    after2036: {
      time: '22–26 min* in defended cobalt bus lane',
      safety: 'Set back 1.5 m behind island barrier + raised zebra',
      noise: '~61 dB behind 1.2 m green noise wall*',
      shade: 'Wide rain roof, seats & live arrival board',
      summary: 'Glides past stalled car lanes reliably, recovering ~138–140 hours a year*.'
    },
    gain: 'Predictable commute, dry sheltered stops, and ~140 hours/year back* without buying a car.',
    tradeoff: 'Requires walking or cycling 3–6 minutes to a consolidated island stop rather than informal hail-and-ride kerb drop-offs.'
  },
  {
    id: 'moto-rider',
    name: 'Motorbike rider',
    role: 'Daily commuter & delivery rider',
    color: '#D98218',
    focusPlaceId: 'federal-corridor',
    routePoints: [[-X.motoC, 160], [-X.motoC - 5.2, 40], [-X.motoC, -40], [-X.motoC, TUNNEL_Z], [-X.motoC, -178], [-X.motoC, -230]],
    before2026: {
      time: 'Fast only by weaving between car blind spots',
      safety: 'Over 60% of Malaysian road deaths (PDRM/MIROS)',
      noise: 'Direct exhaust & heavy-truck turbulence',
      shade: 'Forced to huddle under flyovers whenever rain hits',
      summary: 'Rides in constant tension through cramped, dim, wet underpasses and aggressive lane changes.'
    },
    after2036: {
      time: 'Steady 50 km/h dedicated lane (30 km/h at stops)',
      safety: '3.3 m separated lane + wide, lit, dry tunnel',
      noise: 'Calmer flow away from heavy trucks',
      shade: 'Proper dry tunnel + option to switch to fast bus in storms',
      summary: 'Stays separated from both cars and bicycles, with a genuinely fast bus option on monsoon days.'
    },
    gain: 'Dramatically lower crash exposure, wide lit dry tunnels, and no longer forced to ride in downpours.',
    tradeoff: '50 km/h speed cap on the highway lane, 30 km/h chicanes yielding at island-stop zebras, and no motorbike lane on 30 km/h residential streets.'
  },
  {
    id: 'car-driver',
    name: 'Car driver',
    role: 'Suburban commuter & weekend family driver',
    color: '#526275',
    focusPlaceId: 'federal-corridor',
    routePoints: [[-X.carLaneC[0], 170], [-X.carLaneC[0], 40], [-X.carLaneC[0], -96], [-X.carLaneC[0], -230]],
    before2026: {
      time: '40+ min stop-and-go jam; 15 min hunting surface parking',
      safety: 'Stressful blind-spot lane weaving from motorbikes & buses',
      noise: '82+ dB horn-filled crawl',
      shade: 'Exposed tarmac lots baking parked cars',
      summary: 'Even with 3+ lanes, every widening fills back up (Duranton & Turner, 2011) and every errand demands a car.'
    },
    after2036: {
      time: 'Steadier 2-lane arterial + stacked shaded parking',
      safety: 'Motorbikes and buses separated out of car lanes',
      noise: 'Calmer junctions and fewer panic horn blasts',
      shade: 'Cool multi-storey/underground parking buildings',
      summary: 'Existing highways stay open and maintained; fewer forced solo commuters share the road.'
    },
    gain: 'Existing highways are never demolished, motorbikes stop weaving through blind spots, parking is shaded/stacked, and a real 22–26 min transit backup exists.',
    tradeoff: 'Honest trade-off: general cars give up 1 outer lane to buses/motorbikes, slow to 30 km/h on residential streets, and must yield at every zebra crossing.'
  },
  {
    id: 'cyclist',
    name: 'Daily cyclist',
    role: 'First/last-mile Bike & Ride commuter',
    color: '#0E7C59',
    focusPlaceId: 'door-to-door',
    routePoints: [[RES.x - RES.bikeC, 108], [26, 107], [22, 80], [-22, 80], [-30, 88], [-X.bikeC, 40], [-X.bikeC, -60], [-72, -90], [-72, -145]],
    before2026: {
      time: 'Impossible on most corridors without risking live traffic',
      safety: 'Zero protection; sharing highway shoulders with 80 km/h motorbikes',
      noise: 'Roaring tailpipes inches away',
      shade: 'Unshaded asphalt glare',
      summary: 'Bike lanes start and end abruptly at highways with nowhere secure to lock a bicycle.'
    },
    after2036: {
      time: '6-minute protected ride to Bike & Ride or station',
      safety: '3.0 m two-way promenade track + 2.2 m kerbed home bike lanes',
      noise: 'Behind planted buffer & green noise wall',
      shade: 'Shaded promenade trees, under-line track & river park',
      summary: 'Bicycles never mix with highway motorbikes; lock up at Dutch-style Bike & Ride hubs and hop onto the bus or rail.'
    },
    gain: 'Continuous, physically protected network from home street to riverside park, station plaza, and Bike & Ride lockers.',
    tradeoff: 'Cyclists yield to pedestrians at bus-island zebras and use lift-equipped bridges rather than crossing highway car lanes at grade.'
  },
  {
    id: 'grandmother',
    name: 'Grandmother crossing',
    role: 'Older resident walking to clinic & market',
    color: '#D92332',
    focusPlaceId: 'safe-crossing',
    routePoints: [[RES.x - RES.walkC, 96], [RES.x - RES.walkC, RES_CROSS.z], [RES.x + RES.walkC, RES_CROSS.z], [RES.x + RES.walkC, 30]],
    before2026: {
      time: 'Long detours or waiting minutes for a lucky gap',
      safety: 'High-speed streets, open drains, towering stair-only footbridges',
      noise: 'Startling exhaust revving at the kerb',
      shade: 'Broken exposed concrete in noon heat',
      summary: 'Cannot haul groceries up a towering unmaintained jejantas or sprint across fast traffic.'
    },
    after2036: {
      time: 'Level 30 km/h raised zebra + working lifts on low bridges',
      safety: 'Cars stop every time; unbroken flush kaki lima with benches',
      noise: 'Calm 30 km/h neighbourhood soundscape',
      shade: 'Continuous tree canopy and covered arcades',
      summary: 'Walks to the clinic, surau, or pasar independently — safe, not lucky.'
    },
    gain: 'Step-free crossings, low footbridges with maintained lifts, benches every block, and drivers trained to yield.',
    tradeoff: 'Requires strict council maintenance budgets for bridge lifts and enforcement against parked cars blocking the kaki lima.'
  },
  {
    id: 'parent-stroller',
    name: 'Parent with stroller',
    role: 'Weekday errands & afternoon park trip',
    color: '#0f6e6a',
    focusPlaceId: 'shared-park',
    routePoints: [[-X.walkC, 63.5], [-62, 63.5], [-83, 18], [-115, 38], [-145, 52]],
    before2026: {
      time: 'Forced to drive even 800 m because sidewalks end in drains',
      safety: 'Pushing a stroller onto the tarmac around parked cars',
      noise: 'Loud traffic beside narrow kerbs',
      shade: 'No shade between shop lots and hypermarket car parks',
      summary: 'A simple afternoon outing means loading the car because walking with wheels is an obstacle course.'
    },
    after2036: {
      time: 'Direct shaded stroll to park, stalls, or low-floor bus',
      safety: '4.2 m flush promenade, tactile ramps, car-free park paths',
      noise: 'Calm park & shaded riverside courts',
      shade: 'Covered walkways, rain trees & wakaf seating',
      summary: 'Rolls smoothly onto step-free buses, lift bridges, and the community park where dead asphalt used to sit.'
    },
    gain: 'Continuous curb-cut walkways, step-free transit, and safe car-free play space five minutes from home.',
    tradeoff: 'Shared promenade requires keeping clear of the tactile divider separating walkers from the 3.0 m bike track.'
  },
  {
    id: 'wheelchair-user',
    name: 'Wheelchair user (OKU)',
    role: 'Independent daily travel across Klang Valley',
    color: '#0047AB',
    focusPlaceId: 'lrt-hang-tuah',
    routePoints: [[31.5, -45], [31.5, -102], [36.4, -126], [36.4, -146]],
    before2026: {
      time: 'Unpredictable barriers & broken lifts turn 15-min trips into dead ends',
      safety: 'Missing kerb ramps, steep stair-only footbridges, rough gravel',
      noise: 'Exposed waiting areas with no refuge',
      shade: 'Stranded in rain at uncovered poles',
      summary: 'One missing ramp or out-of-service station lift breaks the entire journey.'
    },
    after2036: {
      time: 'Step-free door to door: flush walkways, lifts & level boarding',
      safety: 'Raised flush zebras, 1:12 ramps, full-height platform screen doors',
      noise: 'Protected quiet islands & calm concourses',
      shade: '100% covered under-line walk from lift to feeder bus',
      summary: 'Every station, bridge, island stop, and under-line link is engineered step-free from day one.'
    },
    gain: 'True end-to-end step-free autonomy across buses, bridges, stations, and parks with zero stair bottlenecks.',
    tradeoff: 'Depends on open public maintenance tracking ("Judged on your street") so lifts are repaired in hours, not months.'
  },
  {
    id: 'schoolchild',
    name: 'Schoolchild',
    role: 'Morning walk & weekend jalan-jalan with friends',
    color: '#0E7C59',
    focusPlaceId: 'jalan-promenade',
    routePoints: [[RES.x + RES.walkC, 102], [RES.x + RES.walkC, RES_CROSS.z], [RES.x - RES.bikeC, 74], [RES.x - RES.bikeC, 12], [22, -128]],
    before2026: {
      time: 'Trapped in school-gate car queues every morning and afternoon',
      safety: 'Fast cars passing school zones; no protected bike lane',
      noise: 'Idling car fumes outside the school gate',
      shade: 'Unshaded walk or completely dependent on parents driving',
      summary: 'Cannot safely walk to school or visit friends on weekends without an adult’s car.'
    },
    after2036: {
      time: '5–10 min independent walk or protected bike ride',
      safety: 'SEKOLAH 30 raised zebra, protected bike lane & evening buses',
      noise: 'Quiet school-front street with zero cut-through rush',
      shade: 'Tree-lined kaki lima and covered stops',
      summary: 'Walks or cycles safely to school and takes evening/weekend buses to futsal or the mall.'
    },
    gain: 'Safe school-zone crossings, protected cycling, and real independence to jalan-jalan without waiting for a lift.',
    tradeoff: 'Parents dropping off by car face calmer 30 km/h school streets and kiss-and-ride zones a short walk from the gate.'
  },
  {
    id: 'shopkeeper',
    name: 'Shopkeeper on the kaki lima',
    role: 'Ground-floor kopitiam & shoplot owner',
    color: '#B5670B',
    focusPlaceId: 'jalan-promenade',
    routePoints: [[34, -40], [34, -96], [34, -145], [34, -180]],
    before2026: {
      time: 'Deliveries snarled; bypass flyovers pull passing trade away',
      safety: 'Cars parked across the five-foot way block foot traffic',
      noise: '82–89 dB traffic roar makes outdoor tables miserable',
      shade: 'Hot concrete glare; empty street once rain hits',
      summary: 'Road widening threatens demolition and flyovers shutter ground-level shops as customers drive overhead.'
    },
    after2036: {
      time: 'Steady all-day & evening footfall from bus stops, bikes & station plazas',
      safety: 'Wide lively five-foot ways free of illegal kerb parking',
      noise: 'Calmer ~61–65 dB street where people linger for teh tarik',
      shade: 'Dry covered kaki lima & shaded outdoor seating',
      summary: 'No shophouses demolished for widening; evening buses and pasar malam extend trading hours into the night.'
    },
    gain: 'Protected from road-widening demolition, 2–3x higher walk-in visibility from bus/station footfall, and lively evening trade.',
    tradeoff: 'Honest trade-off: fewer informal car bays right outside the front shutter; customers use nearby stacked park-and-ride lots and scheduled loading bays.'
  },
  {
    id: 'highway-resident',
    name: 'Highway-edge resident',
    role: 'Homeowner beside the elevated deck & Klang River',
    color: '#0f6e6a',
    focusPlaceId: 'under-dash',
    routePoints: [[-34, -36], [-34, -70], [-72, -88], [-72, -135]],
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
      noise: 'Absorptive deck panels + planted berm + noise cameras',
      shade: 'Terraced river park, wetlands & rain gardens holding floodwater',
      summary: 'Dead gravel beneath the highway becomes the neighbourhood’s best park and flood sponge.'
    },
    gain: 'Greened piers, cooler microclimate, flood-holding terraced riverbanks, courts, and quieter evenings.',
    tradeoff: 'Honest trade-off: the existing elevated highway stays standing and active overhead (never demolished); evening court lights operate on a sensible curfew.'
  }
];

/** Ground heatmap layer metadata (strictly Section 5 palette, illustrative benchmarks). */
export const MAP_HEATMAPS = {
  none: {
    id: 'none',
    label: 'Off',
    unit: '',
    summary: 'Natural street surface view.',
    legend2026: '',
    legend2036: '',
    stops: [],
    sourceId: 'audit'
  },
  noise: {
    id: 'noise',
    label: 'Noise',
    unit: 'dB (illustrative)',
    summary: 'Roadside acoustic exposure before and after the 1.2 m green noise wall, quiet asphalt, and under-deck absorptive panels.',
    legend2026: '2026: ~82–89 dB roar spilling across kerbs and shoplots',
    legend2036: '2036: ~58–65 dB buffered behind noise walls & electric transit',
    stops: [
      { label: 'Calm (~58 dB)', color: '#0E7C59' },
      { label: 'Moderate (~70 dB)', color: '#FFB259' },
      { label: 'Roar (~84+ dB)', color: '#D92332' }
    ],
    sourceId: 'noise'
  },
  heat: {
    id: 'heat',
    label: 'Heat & Shade',
    unit: 'Shade cover',
    summary: 'Surface heat island across exposed tarmac car parks and poles vs tree-lined promenades, covered walkways, and river parks.',
    legend2026: '2026: Exposed asphalt car parks & unshaded roadside poles',
    legend2036: '2036: Shaded rain-tree canopy, covered kaki lima & cool wetlands',
    stops: [
      { label: 'Shaded / cool', color: '#0f6e6a' },
      { label: 'Partial sun', color: '#FFB259' },
      { label: 'Exposed tarmac', color: '#D92332' }
    ],
    sourceId: 'door-to-door'
  },
  danger: {
    id: 'danger',
    label: 'Danger',
    unit: 'Conflict risk',
    summary: 'Pedestrian & motorcyclist conflict zones before and after separated lanes, barriered island stops, and 30 km/h raised crossings.',
    legend2026: '2026: Mixed car/moto weaving, exposed bus kerbs & fast home streets',
    legend2036: '2036: Separated highway lanes, lift bridges & 30 km/h raised zebras',
    stops: [
      { label: 'Protected / 30 km/h', color: '#0047AB' },
      { label: 'Yield zone', color: '#FFB259' },
      { label: 'High conflict', color: '#D92332' }
    ],
    sourceId: 'safety'
  }
};

/** Day-in-the-life timeline stops (Subuh to Night, zero purple/pink). */
export const MAP_TIMEOFDAY_STOPS = [
  { id: 'subuh', hour: 5.75, label: 'Subuh', timeText: '5:45 a.m.' },
  { id: 'morning', hour: 8.0, label: 'Morning', timeText: '8:00 a.m.' },
  { id: 'midday', hour: 12.5, label: 'Midday', timeText: '12:30 p.m.' },
  { id: 'hujan', hour: 16.5, label: 'Hujan', timeText: '4:30 p.m.', rain: true },
  { id: 'maghrib', hour: 19.25, label: 'Maghrib', timeText: '7:15 p.m.' },
  { id: 'night', hour: 22.0, label: 'Night', timeText: '10:00 p.m.' }
];

/** Anonymous civic pin categories for "Leave a Mark" (linked to KakiLima). */
export const MAP_PIN_CATEGORIES = [
  { id: 'crossing', label: 'Broken crossing', color: '#D92332' },
  { id: 'shelter', label: 'No bus shelter', color: '#0047AB' },
  { id: 'walkway', label: 'Blocked kaki lima', color: '#D98218' },
  { id: 'drain', label: 'Flooded drain', color: '#0f6e6a' }
];

/** Phased 10-year construction rollout (2026 -> 2036) answering "how without shutting KL down?" */
export const MAP_TIMELAPSE_MILESTONES = [
  {
    id: 'phase-paint',
    fromYear: 2026,
    toYear: 2027.99,
    spanLabel: '2026–2027',
    title: 'Paint, kerbs & enforcement — zero highway closures',
    summary: 'Night-shift shoulder cones and kerb separators roll out the cobalt bus lane, 50 km/h motorbike separation, and 30 km/h home zebras while car lanes stay open.',
    accent: '#D92332',
    layersActive: ['busLane', 'motoLane', 'safeCrossing']
  },
  {
    id: 'phase-shelters',
    fromYear: 2028,
    toYear: 2029.99,
    spanLabel: '2028–2029',
    title: 'Safe island stops, 1.2 m noise walls & lift bridges',
    summary: 'Bare kerb poles become dry, barrier-protected island stops; 1.2 m green noise barriers go up alongside step-free jejantas lifts and covered LRT walkways.',
    accent: '#0047AB',
    layersActive: ['busLane', 'motoLane', 'safeCrossing', 'stops', 'bridges', 'greenHighway']
  },
  {
    id: 'phase-cranes',
    fromYear: 2030,
    toYear: 2032.99,
    spanLabel: '2030–2032',
    title: 'Station cities, cranes & rain-tree saplings',
    summary: 'Tower cranes rise over former surface car parks to build mixed-use station blocks and stacked parking; Klang River banks are terraced and Pokok Hujan-Hujan saplings take root.',
    accent: '#D98218',
    layersActive: ['busLane', 'motoLane', 'safeCrossing', 'stops', 'bridges', 'greenHighway', 'stationCity', 'sharedParks']
  },
  {
    id: 'phase-mature',
    fromYear: 2033,
    toYear: 2036.01,
    spanLabel: '2033–2036',
    title: 'Full canopies, pasar malam & dream transit',
    summary: 'Cranes clear away as wide umbrella rain trees close overhead, evening pasar malam and mamak corners come alive, and daylit underground transit links the valley end to end.',
    accent: '#0E7C59',
    layersActive: ['busLane', 'motoLane', 'safeCrossing', 'stops', 'bridges', 'greenHighway', 'stationCity', 'sharedParks', 'dreamTransit']
  }
];

/** 4 Malaysian hidden gems around the 3D Klang Valley map (Discovery Tracker 0/4). */
export const MAP_DISCOVERIES = [
  {
    id: 'biawak',
    title: 'Klang River Biawak',
    malayTag: 'Biawak di tebing sungai',
    hint: 'Check the greened concrete monsoon drain beside the under-highway Klang River park.',
    story: 'Even in the middle of Klang Valley, monitor lizards thrive wherever urban riverbanks are given living wetlands instead of dumped gravel.',
    camera: { x: -83.5, z: -68, dist: 28, yaw: 0.55, pitch: 0.44 },
    worldPos: [-83.5, -2.28, -68],
    requiresRain: false,
    requiresYear: 1
  },
  {
    id: 'kingfisher',
    title: 'Riverbank Kingfisher',
    malayTag: 'Burung pekaka di tebing',
    hint: 'Spot a bright cobalt wing perched on a timber river post along the restored Klang River.',
    story: 'Cleaner urban runoff and terraced riverbanks bring white-throated kingfishers back into daily sightlines of commuters walking under the deck.',
    camera: { x: -76, z: -112, dist: 26, yaw: 0.48, pitch: 0.42 },
    worldPos: [-76, -1.6, -112],
    requiresRain: false,
    requiresYear: 1
  },
  {
    id: 'flyover-riders',
    title: '4:30 p.m. Flyover Riders',
    malayTag: 'Berteduh di bawah jejambat',
    hint: 'Switch to 2026 during a 4:30 p.m. Hujan downpour beneath the highway flyover.',
    story: 'Every Klang Valley rider knows the sudden rush to huddle beneath concrete piers in a storm — solved by dry lit moto tunnels and a bus fast enough to trust.',
    camera: { x: -24, z: -96, dist: 42, yaw: 0.36, pitch: 0.42 },
    worldPos: [-24, 0, -96],
    requiresRain: true,
    requiresYear: 0
  },
  {
    id: 'blue-mosque',
    title: 'Shah Alam Blue Mosque Horizon',
    malayTag: 'Masjid Sultan Salahuddin Abdul Aziz',
    hint: 'Look south from Section 13 along the Shah Alam skyline.',
    story: 'Anchoring the southern end of the corridor, the cobalt dome and four minarets ground the 18 km commute in real Malaysian geography.',
    camera: { x: -4, z: 162, dist: 96, yaw: 3.14, pitch: 0.28 },
    worldPos: [0, 12, 410],
    requiresRain: false,
    requiresYear: 1
  }
];

/** Quick head-to-head "My Commute" 3D race presets (illustrative corridor model). */
export const COMMUTE_RACE_PRESETS = [
  {
    id: 'shah-alam-kl',
    label: 'Section 13 → Mid Valley (18 km)',
    fromId: 'section-13',
    toId: 'mid-valley-gateway',
    distanceKm: 18,
    est2026Min: 40,
    est2036Min: 22,
    costNote: 'Illustrative corridor model: My50 unlimited transit pass (RM 50/mo) vs ~RM 320–550/mo fuel, highway tolls & city parking.'
  },
  {
    id: 'okroad-station',
    label: 'Old Klang Road → Station City (9 km)',
    fromId: 'old-klang-stop',
    toId: 'station-city',
    distanceKm: 9,
    est2026Min: 24,
    est2036Min: 12,
    costNote: 'Illustrative corridor model: Covered island stop + defended cobalt lane halves feeder delay while keeping riders dry.'
  },
  {
    id: 'crossing-jalan',
    label: 'Safe Crossing → Jalan-Jalan (5 km)',
    fromId: 'safe-crossing',
    toId: 'jalan-promenade',
    distanceKm: 5,
    est2026Min: 18,
    est2036Min: 9,
    costNote: 'Illustrative corridor model: Protected 30 km/h bike track & shaded promenade — RM 0 parking and zero parent chauffeur needed.'
  }
];

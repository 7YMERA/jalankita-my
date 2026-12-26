// Text for the home page and the plan page. Figures come from the audit and the sources in src/evidence.js.

export type Goal = {
  n: number;
  id: string;
  title: string;
  short: string;
  body: string[];
  does: string[];
  cost: string;
  quote: { text: string; place: string };
  before: string;
  after: string;
  beforeAlt: string;
  afterAlt: string;
  see: { href: string; label: string };
};

export const goals: Goal[] = [
  {
    n: 1,
    id: "goal-1",
    title: "Own lanes for buses and motorbikes",
    short:
      "A bus stuck behind cars is just a bigger car. Give buses one lane and motorbikes another, both behind a kerb, and leave the highway standing.",
    body: [
      "The bus isn’t slow. The queue it sits in is slow. A bus with its own lane and priority at junctions can be quick enough to choose, even if you own a car.",
      "Motorcyclists are more than 60% of the people killed on Malaysian roads. The Federal Highway already gives them a lane on the far left. I’d keep that idea, make it wide, lit and dry, and separate it from cars all the way.",
    ],
    does: [
      "A 3.5 m bus lane behind a low green noise wall",
      "A 3.3 m motorbike lane, capped at 50 km/h, with dry tunnels under junctions",
      "Bicycles on their own track beside the footpath, never in the motorbike lane",
    ],
    cost: "Cars give up one outer lane each way. No existing highway comes down.",
    quote: {
      text: "You can add a bus every second, but if it still shares congestion with cars, what’s the point?",
      place: "On the bus to work",
    },
    before: "/img/lanes-2026.webp",
    after: "/img/lanes-2036.webp",
    beforeAlt: "3D model of a street of shops and a small masjid, its six lanes full of cars with a bus stuck among them",
    afterAlt: "The same street with every building still there. The road now has a blue bus lane, a yellow motorbike lane, a green bike track and trees on each side",
    see: { href: "/3d/drive", label: "Drive my bus and feel it" },
  },
  {
    n: 2,
    id: "goal-2",
    title: "A city around every station",
    short:
      "Too many stations open onto a car park and a highway. Put homes, clinics and shops within a ten-minute shaded walk instead.",
    body: [
      "People ride what they can comfortably walk to. If the last 800 metres is a car park in full sun, they’ll drive.",
      "Stations should feel grand, too: a modern tropical roof, heritage arches, and a square out front with buses and bikes. New lines go underground where the city is dense, open to daylight where they can, and up on columns only where they must.",
    ],
    does: [
      "Homes, clinics and shops within about 800 m of the platform",
      "Covered walkways and bike tracks under the elevated line",
      "Every platform step-free, with buses and bike parking at the door",
    ],
    cost: "Station car parks get smaller. Some people will take a feeder bus or cycle to the train instead of parking beside it.",
    quote: {
      text: "Below the station there’s a Hong Kong-esque walk path under it. Not only a walk path, but also bike lanes and easy access to bus stops.",
      place: "Under LRT Hang Tuah",
    },
    before: "/img/station-2026.webp",
    after: "/img/station-2036.webp",
    beforeAlt: "3D model of an elevated station with a big car park in front and a row of shops behind",
    afterAlt: "The same station and shops, with homes, trees, market stalls and buses where the car park was",
    see: { href: "/3d/map?stop=station&year=2036", label: "See it on the 3D map" },
  },
  {
    n: 3,
    id: "goal-3",
    title: "Car parks into places for people",
    short:
      "Stack the parking in one building, keep the hypermarket open, and turn the rest of the tarmac into cafés, a garden, courts and a pasar malam.",
    body: [
      "Landowners get a tax break for giving underused surface parking back to the neighbourhood. The cars move into one compact building or go underground.",
      "The ground floor of that building holds small shop lots, food stalls and a bus stop, so it works as a park and ride as well.",
      "Then give people a reason to stay. A curved row of cafés around a garden, like the one in Bukit Tunku, except the front goes to people instead of parked cars.",
    ],
    does: [
      "Tax breaks for landowners who stack their parking",
      "A low row of cafés around a garden with a fountain, with the hypermarket left as it is",
      "Futsal, a playground, a pasar malam and an outdoor cinema where the tarmac was",
      "Stalls and a sheltered bus stop on the ground floor",
    ],
    cost: "You’d park in a shaded building a two-minute walk away, not right outside the shutter.",
    quote: {
      text: "Near my home there’s a hypermarket with a car park the size of a neighbourhood. Most of it sits empty, and nobody goes there unless they’re shopping.",
      place: "Section 13, Shah Alam",
    },
    before: "/img/carpark-2026.webp",
    after: "/img/carpark-2036.webp",
    beforeAlt: "3D model of a hypermarket behind a huge, mostly empty tarmac car park",
    afterAlt: "The same hypermarket with a curved row of cafés around a garden, a parking building, playground, futsal court, night market stalls and an outdoor cinema",
    see: { href: "/3d/map?stop=carpark&year=2036", label: "See it on the 3D map" },
  },
];

// Land we already have and waste on parked cars. Each one is a section on /jalan-kita.
const under = {
  id: "under",
  menu: "Under the highway",
  title: "Give back the land under the highway",
  body: [
    "The highway already took the land once. What’s left underneath is shaded, it’s dry when it rains, and we use it to park cars on gravel.",
    "Leave the road standing. Put courts, seats, a walking path and a bike lane below it. Where there’s a river, step the bank down so it has room when it floods.",
  ],
  does: ["Courts, seats and a playground in the shade of the deck", "A lit walking path and bike lane along the river", "A bus lane up on the highway itself"],
  cost: "The free gravel parking goes. Lights, drains and cleaning cost money every year, or it turns back into a place people avoid.",
  quote: { text: "It’s empty, full of cars and just ugly gravel.", place: "Under the DASH, by the Klang River in Shah Alam" },
  before: "/img/under-2026.webp",
  after: "/img/under-2036.webp",
  beforeAlt: "3D model of a jammed elevated highway with cars parked on bare gravel underneath, beside a bare river bank",
  afterAlt: "The same highway with a bus lane on top, and futsal courts, a playground, a bike lane and a tree-lined river path underneath",
  proofs: [{
    text: "It’s been done. Toronto turned vacant land and parking under its Gardiner Expressway into a public trail called The Bentway.",
    source: { name: "Wikipedia, The Bentway", href: "https://en.wikipedia.org/wiki/The_Bentway" },
  }],
};

const beams = {
  id: "beams",
  menu: "Walk and bike under the LRT",
  title: "Hang a walkway and a bike lane under the LRT",
  body: [
    "The beam is already up there, and it’s already making shade. Under it we mostly get bare concrete and parked cars.",
    "Hang a covered deck below the track. One side is for walking, straight into the stations, malls and offices, with that Hong Kong feel. The other side is for bikes. It works under elevated highways too.",
    "You’d get from the train to your desk, or ride across town, without the sun, the rain or a single red light.",
  ],
  does: [
    "A covered, lit walk under the beam, linked to stations and buildings",
    "A separate bike lane next to it, with planters between, so nobody dodges anybody",
    "Spiral ramps for bikes, and lifts big enough for wheelchairs and strollers",
    "Bike parking at every station, so the train does the long part",
  ],
  cost: "An old beam may not carry the extra weight, so an engineer checks each one, and some walks will need their own columns. Lifts have to be maintained. And the crossings on the ground stay: nobody should have to climb just to cross the road.",
  before: "/img/beams-2026.webp",
  after: "/img/beams-2036.webp",
  beforeAlt: "3D model of an elevated LRT line over a jammed road, with cars parked on bare ground between the pillars",
  afterAlt: "The same line with a deck hanging under the track: a green bike lane beside a walkway, bridges into the buildings, lifts down to the bus stops and a spiral ramp for bikes",
  proofs: [
    {
      text: "Xiamen in China did it with bikes: a 7.6 km cycle path, five metres up, built beneath its elevated bus line.",
      source: { name: "World Economic Forum", href: "https://www.weforum.org/stories/2017/07/china-has-just-built-the-world-s-longest-elevated-cycle-path" },
    },
    {
      text: "Penang is the place to try it here. It already has a coastal bike route and a spiral bridge for bikes at Queensbay. Now part of a cycling path in Jelutong is closed until October 2029 for the new LRT’s pillars. When it reopens, put it under the track.",
      source: { name: "Bernama", href: "https://bernama.com/en/news.php?id=2613633" },
    },
    {
      text: "KL already has a taste of it: the covered walk from KLCC to Bukit Bintang is 1.17 km.",
      source: { name: "Discover ASR", href: "https://www.discoverasr.com/en/destinations/malaysia/kuala-lumpur/how-to-use-the-klcc-to-pavilion-pedestrian-walkway" },
    },
    {
      text: "And Miami is turning the ground under its Metrorail into a 10-mile park and trail.",
      source: { name: "designboom, The Underline", href: "https://www.designboom.com/architecture/the-underline-miami-linear-park-urban-trail-opens-02-26-2021/" },
    },
  ],
};

const flats = {
  id: "flats",
  menu: "Parking at flats",
  title: "Stack the parking at PPRs and condos",
  body: [
    "Look down from a PPR or a condo and what you see is parked cars, on gravel or tar, right where the kids should be playing.",
    "Put those cars in one building with a garden on the roof. Same homes, same cars, and the ground becomes somewhere to explore.",
  ],
  does: ["One stacked car park with a lift and a rooftop garden", "Courts, a playground, wakafs and stalls where the gravel was", "Shaded paths from every block to the bus stop"],
  rule: {
    title: "And then you have to use it",
    intro: "KL already built stacked parking at some PPRs. Some have empty bays while cars double-park outside. So make it a rule, and make it fair first.",
    items: [
      "One bay comes with every home that has a car. It’s part of the rent, so there’s nothing to skip.",
      "No forms. Your plate is linked to your unit and the barrier opens.",
      "Behind on rent? You still get your bay, and pay back in small amounts.",
      "The day it opens, the ground closes. Trees, kerbs and bollards go where the cars were, with a clear lane for the bomba, ambulances, deliveries and OKU drop-off.",
      "Double-park and you get a warning, then a clamp. Abandoned cars go first.",
      "A second car pays the full price, and a third pays more.",
    ],
  },
  cost: "It isn’t cheap: City Hall’s cost about RM30 million each. The old plan was one bay for every four homes, so count the cars before you build, and put it close enough for every block. If there aren’t enough bays, forcing people into it just moves the mess to the next street.",
  before: "/img/flats-2026.webp",
  after: "/img/flats-2036.webp",
  beforeAlt: "3D model of two blocks of flats facing a wide gravel lot full of parked cars",
  afterAlt: "The same flats with the cars stacked in one building with a roof garden, and a futsal court, playground, wakafs, stalls and trees on the ground",
  proofs: [
    {
      text: "Why people skip it: the first bay is RM60 a month, applications restart if a document is missing, and anyone behind on rent can’t get one. At one PPR the price dropped to RM45 and demand went up enough to open another floor.",
      source: { name: "The Star, May 2026", href: "https://www.thestar.com.my/metro/metro-news/2026/05/26/parking-squeeze-persists-at-kl-public-housing" },
    },
    { text: "PPR rent starts at RM124 a month, so RM60 is like paying half your rent again.", source: { name: "Housing ministry", href: "https://www.kpkt.gov.my/index.php/pages/view/256" } },
    { text: "In Singapore, new public housing car parks have been designed with roof gardens since 2009.", source: { name: "Eco-Business", href: "https://www.eco-business.com/news/gardens-and-parks-rise-top/" } },
  ],
};

const shops = {
  id: "shops",
  menu: "Shop lots",
  title: "Shop lots for people, not just their cars",
  body: [
    "From the ground, shop lots look practical. You park, walk ten steps and eat. Then you see one from above, like this one in Seri Iskandar, and it’s just roofs and tar.",
    "Keep every shop. Stack the cars in one building at the edge, and turn the streets between the rows into places to walk, sit and eat.",
  ],
  does: [
    "One stacked car park at the edge, with solar panels on top",
    "Trees, tables, stalls and a bike lane where the double-parking was",
    "A square with a playground in place of the open lot",
    "Vans deliver from the back lanes, and OKU bays stay by the shops",
    "A bus stop and a raised crossing right outside",
  ],
  quote: { text: "It may seem practical from below, but from a higher view, it’s just so ugly.", place: "On the shop lots in Seri Iskandar, Perak" },
  cost: "You’d walk two or three minutes from your car. Shop owners will worry about losing customers, and that’s fair. So build the stacked parking first, close one street on weekends, count the customers, and only then make it permanent.",
  before: "/img/shops-2026.webp",
  after: "/img/shops-2036.webp",
  beforeAlt: "3D model of rows of shop lots seen from above, with parked and double-parked cars covering all the ground between them",
  afterAlt: "The same shop lots with the cars stacked in one building with solar panels, and trees, stalls, bike lanes and a small square between the rows",
  proofs: [
    {
      text: "Why it looks like this: a common rule here is two parking bays for every 1,000 sq ft of shop or office. That makes the parking almost 70% as big as the usable space inside the building.",
      source: { name: "EdgeProp", href: "https://www.edgeprop.my/content/1905864/reduce-parking-reduce-traffic-congestion" },
    },
    {
      text: "Will the shops lose money? A study of card payments in Spain found shops on walking streets tend to sell more than shops on other streets. The gain was mostly for cafés and restaurants, so it won’t be the same for every shop.",
      source: { name: "Yoshimura and others, Cities, 2022", href: "https://doi.org/10.1016/j.cities.2021.103468" },
    },
  ],
};

export const land: (Omit<typeof under, "quote"> & { quote?: typeof under.quote; rule?: typeof flats.rule })[] = [under, beams, flats, shops];

export const fixes = [
  {
    title: "Bus stops you can stand at safely",
    body: "Set back 1.5 m behind a barrier, with a roof wide enough for a 4:30 p.m. downpour, seats and live times.",
  },
  {
    title: "Crossings that don’t need luck",
    body: "30 km/h on home streets with raised zebras. Over fast roads, low footbridges with lifts that work.",
  },
  {
    title: "Sidewalks that cars climb",
    body: "The sidewalk stays level across office gates and driveways. Cars go up and over it, so they wait for people walking.",
  },
  {
    title: "City streets that slow you down",
    body: "In dense areas, planters bend the lane, trees narrow it and crossings are raised, so the road itself holds cars to 30 km/h.",
  },
  {
    title: "Less noise",
    body: "Lower speeds, quieter asphalt, a 1.2 m wall and electric buses. Trees alone only cut 1 to 2 dB.",
  },
  {
    title: "A driving lesson that sticks",
    body: "Let people pass, then move. Taught in every course, checked in the test, and repeated when you renew your licence.",
  },
];

export const path = [
  { when: "2026 to 2027", what: "Learn the system", how: "Build an independent career, so no donor ever owns my vote. Grow KakiLima to map broken walkways and missing shelters." },
  { when: "2028 to 2029", what: "Organise", how: "A Master’s in transport policy, alongside the groups already pushing for bus lanes and station cities." },
  { when: "2030 to 2031", what: "Go public", how: "Publish what car-first budgets cost Klang Valley families, then step into governance or civic organising." },
  { when: "2036", what: "Judge me on your street", how: "Open project tracking, no tolerance for stolen public money, and one measure: did your morning get better?" },
];

export const years = [
  { when: "2026 to 2027", what: "Paint, kerbs and enforcement", how: "Crews work at night. Buses get their lane, motorbikes get theirs at 50 km/h, and home streets get raised crossings at 30. No highway closes, and the car lanes stay open." },
  { when: "2028 to 2029", what: "Dry stops, quiet walls and lifts", how: "A pole in the sun becomes a proper stop with a roof. Low planted walls keep the traffic noise down. Footbridges get lifts, and the walk to the LRT gets covered." },
  { when: "2030 to 2032", what: "Homes and shops around stations", how: "Station car parks turn into homes and shops, with the parking stacked. The banks of the Klang River become places to sit, and the new rail line starts building." },
  { when: "2033 to 2036", what: "Shade, pasar malam and the new line", how: "The cranes leave and the rain trees have grown in. Pasar malam and mamak corners fill the space at night, and trains run from one end of the valley to the other." },
];

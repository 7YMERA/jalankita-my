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
      place: "On the bus from Shah Alam to Mid Valley",
    },
    before: "/img/lanes-2026.webp",
    after: "/img/lanes-2036.webp",
    beforeAlt: "3D model of a six-lane road full of cars, with a bus stuck among them",
    afterAlt: "The same road with a blue bus lane, a yellow motorbike lane and a green bike track on each side",
    see: { href: "/3d/play", label: "Build this street yourself" },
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
    beforeAlt: "3D model of an elevated station standing alone on bare paving beside a road",
    afterAlt: "The same station surrounded by mid-rise homes and shops, trees and a planted river edge",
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

export const under = {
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
  proof: {
    text: "It’s been done. Toronto turned vacant land and parking under its Gardiner Expressway into a public trail called The Bentway.",
    source: { name: "Wikipedia, The Bentway", href: "https://en.wikipedia.org/wiki/The_Bentway" },
  },
};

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

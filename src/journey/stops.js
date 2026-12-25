// The seven views. x and z are the point to look at, d the distance, az the angle round it (degrees from south).
export const STOPS = [
  { id: 'all', name: 'All', x: 40, z: -44, d: 405, az: -20, el: 33, tall: { x: 34, d: 520, az: -62, el: 38 },
    title: 'From home to KL', now: 'Six stops on one trip, as I see them today. Pick one, or switch the year for all of them.', then: 'Same road, same trip, ten years later. Pick a stop to see what changed.',
    link: ['/jalan-kita', 'Read the plan'] },
  { id: 'home', name: 'Home', pin: 'Home street', x: -98, z: -30, d: 84, az: -16, el: 44,
    title: 'The street outside your house', now: 'Cars park on the sidewalk, so you walk on the road.', then: 'The sidewalk stays level. Cars climb over it, so they wait for you.',
    link: ['/#habits', 'Why cars should climb'] },
  { id: 'carpark', name: 'Parking', pin: 'The big car park', x: -54, z: -39, d: 92, az: -4, el: 40, tall: { x: -46, d: 165, az: 8, el: 44 },
    title: 'A car park the size of a neighbourhood', now: 'Most of it sits empty, in full sun.', then: 'The hypermarket stays. Cars stack up in one building, and cafés, futsal and a garden move in.',
    link: ['/jalan-kita#goal-3', 'Goal 3 of the plan'] },
  { id: 'road', name: 'Road', pin: 'The main road', x: 0, z: 0, d: 72, az: -34, el: 27,
    title: 'The main road', now: 'The bus sits in the same jam as everyone else.', then: 'Buses, motorbikes and bicycles each get a lane. Cars keep theirs too.',
    link: ['/jalan-kita#goal-1', 'Goal 1 of the plan'] },
  { id: 'station', name: 'Station', pin: 'The station', x: 52, z: -46, d: 120, az: -26, el: 30,
    title: 'The station', now: 'You step off the train into a car park.', then: 'Homes, clinics and shops stand around it, with a covered walk and no steps.',
    link: ['/jalan-kita#goal-2', 'Goal 2 of the plan'] },
  { id: 'city', name: 'KL', pin: 'KL', x: 126, z: -36, d: 88, az: -24, el: 32,
    title: 'A street in KL', now: 'It’s wide and straight, so people drive fast on it.', then: 'Planters bend the lane and the crossing is raised, so 30 feels fast enough.',
    link: ['/#habits', 'How a street slows cars'] },
  { id: 'power', name: 'Power', pin: 'The power', x: 174, z: -92, d: 150, az: 16, el: 24,
    title: 'What runs the trains', now: 'Most of our electricity still comes from coal and gas.', then: 'I’d go nuclear: steady, clean power. It’s my idea, and nobody has picked a site.',
    link: ['/clean-energy', 'The case, and the fact check'] },
];
// Links to the old map used district names.
export const OLD = { 'section-13': 'home', 'subang-pj': 'carpark', 'old-klang-road': 'road', 'kl-sentral': 'station', 'klcc-skyline': 'city' };

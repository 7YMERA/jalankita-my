// The seven views. x and z are the point to look at, d the distance, az the angle round it (degrees from south).
export const STOPS = [
  { id: 'all', name: 'All', x: 40, z: -44, d: 405, az: -20, el: 33, tall: { x: 34, d: 520, az: -62, el: 38 },
    title: 'From home to KL', now: 'Six stops on one trip, as I see them today. Pick one, or switch the year for all of them.', then: 'Same road, same trip, ten years later. Pick a stop to see what changed.',
    link: ['/jalan-kita', 'Read the plan'] },
  { id: 'home', name: 'Home', pin: 'Home street', x: -98, z: -30, d: 84, az: -16, el: 44,
    title: 'The street outside your house', now: 'Cars park on the sidewalk, so you walk on the road.', then: 'The sidewalk stays level all the way across. Cars climb over it, so they wait for you.',
    link: ['/#habits', 'Why cars should climb'] },
  { id: 'carpark', name: 'Parking', pin: 'The big car park', x: -54, z: -39, d: 92, az: -4, el: 40, tall: { x: -46, d: 104, az: 8 },
    title: 'A car park the size of a neighbourhood', now: 'Most of it sits empty, in full sun.', then: 'The hypermarket stays as it is. The cars stack up in one building, and cafés curve round a garden, with futsal and a place to recycle.',
    link: ['/jalan-kita#goal-3', 'Goal 3 of the plan'] },
  { id: 'road', name: 'Road', pin: 'The main road', x: 0, z: 0, d: 72, az: -34, el: 27,
    title: 'The main road', now: 'The bus sits in the same jam as everyone else.', then: 'Buses, motorbikes and bicycles each get their own lane. The cars keep theirs too.',
    link: ['/jalan-kita#goal-1', 'Goal 1 of the plan'] },
  { id: 'station', name: 'Station', pin: 'The station', x: 52, z: -40, d: 112, az: -26, el: 30,
    title: 'The station', now: 'You step off the train into a car park.', then: 'Homes, clinics and shops stand around it, with a covered walk to the door and no steps.',
    link: ['/jalan-kita#goal-2', 'Goal 2 of the plan'] },
  { id: 'city', name: 'KL', pin: 'KL', x: 126, z: -36, d: 88, az: -24, el: 32,
    title: 'A street in KL', now: 'It’s wide and straight, so people drive fast on it.', then: 'Planters bend the lane, trees narrow it and the crossing is raised. 30 is as fast as feels okay.',
    link: ['/#habits', 'How a street slows cars'] },
  { id: 'power', name: 'Power', pin: 'The power', x: 182, z: -42, d: 100, az: -24, el: 28,
    title: 'What runs the trains', now: 'Most of our electricity still comes from coal and gas.', then: 'I’d go nuclear: steady, clean power for every train. It’s my idea. Nobody has picked a site.',
    link: ['/clean-energy', 'The case, and the fact check'] },
];
// Links to the old map used district names.
export const OLD = { 'section-13': 'home', 'subang-pj': 'carpark', 'old-klang-road': 'road', 'kl-sentral': 'station', 'klcc-skyline': 'city' };

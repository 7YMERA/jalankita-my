import type { Source } from "./ideas";

// One trip, front door to train seat. Pictures are rendered by blender/scripts/integration/station_link.py.
export const steps: { id: string; title: string; body: string; needs: string[]; img?: string; alt?: string }[] = [
  {
    id: "sidewalk",
    title: "A sidewalk that doesn’t give up",
    body: "It starts at your gate, not at the station. If the pavement stops at a drain, a lamp post or a parked car, the trip is over for anyone on wheels. Most of us just step onto the road and hope.",
    needs: ["Wide enough for two wheelchairs to pass", "Drains covered, no poles in the middle", "Level across every driveway, so cars climb over it and wait", "Shade the whole way"],
    img: "/img/still-sidewalk.webp",
    alt: "3D render: a level sidewalk running over an office driveway, with a red car waiting for people to pass",
  },
  {
    id: "crossing",
    title: "Cross at pavement height",
    body: "The road comes up to meet you, so there’s no kerb to climb and drivers have to slow down. A tactile strip runs straight across, and the green man waits for slow walkers.",
    needs: ["Raised crossing on streets at 30 km/h", "More green time when you ask for it", "On fast roads, a low bridge with lifts that work, and a backup when one doesn’t"],
    img: "/img/link-crossing.webp",
    alt: "3D render: a wheelchair user and a parent with a stroller on a raised red crossing over a bike track, motorbike lane, bus lane and road, with a station ahead",
  },
  {
    id: "door",
    title: "One front door for everyone",
    body: "No ramp hidden around the side. The main way in is a gentle slope under a roof, with one tactile path from the crossing to a wide gate in the middle.",
    needs: ["The same entrance for wheels and feet", "Covered from the crossing to the gate", "Staffed counter beside the gates, not upstairs"],
    img: "/img/link-walk.webp",
    alt: "3D render: a wheelchair user going up a wide, gentle slope with a yellow tactile path to the main doors of a station with white arches",
  },
  {
    id: "bus",
    title: "The bus stops where the train is",
    body: "Bus bays, bike parking and the drop-off are all in front of the same door. The board tells you how many minutes, so you know if there’s time for a teh tarik.",
    needs: ["Bus floor level with the platform edge", "Live times, on a screen and spoken aloud", "Seats with armrests, and space beside them for a wheelchair"],
    img: "/img/link-bus.webp",
    alt: "3D render: a covered bus interchange with blue bus bays, benches and lit boards showing minutes to the next bus",
  },
  {
    id: "platform",
    title: "Roll on, don’t climb on",
    body: "The platform and the train floor are the same height. You wait near the lift, in the shade, and nobody has to phone ahead for a portable ramp.",
    needs: ["Level boarding at every door", "A lift to every platform", "Priority seats and wheelchair spaces near the lift"],
    img: "/img/link-platform.webp",
    alt: "3D render: a wheelchair user and a parent with a stroller waiting at a train door on a covered platform, with a lift behind them",
  },
];

export const singapore: { title: string; body: string; copy: string; source: Source }[] = [
  {
    title: "A roof all the way to the station",
    body: "Singapore has added about 200 km of sheltered walkways since 2018, reaching 400 m around every MRT station.",
    copy: "Start with 400 m around every LRT and MRT station. Same rain, same sun.",
    source: { name: "Land Transport Authority, 2025", href: "https://www.lta.gov.sg/content/ltagov/en/getting_around/active_mobility/walking_cycling_infrastructure/walking.html" },
  },
  {
    title: "A green man that waits",
    body: "Older and disabled people tap a card at the crossing and get more time. By 2022 it worked at 1,008 crossings.",
    copy: "OKU cards and MyKad already exist. Trial it near hospitals, markets and stations first.",
    source: { name: "Ministry of Transport, 2022", href: "https://www.mot.gov.sg/news-resources/newsroom/written-reply-to-parliamentary-question-on-consulting-with-senior-residents-on-locations-for-pedestrian-crossings/" },
  },
  {
    title: "Lifts added to old footbridges",
    body: "By 2022, 77 footbridges had been fitted with lifts, with 30 more planned within three years.",
    copy: "No new jejantas without a lift. Then fix the old ones, busiest first.",
    source: { name: "Ministry of Transport, 2022", href: "https://www.mot.gov.sg/news-resources/newsroom/written-reply-to-parliamentary-question-on-consulting-with-senior-residents-on-locations-for-pedestrian-crossings/" },
  },
];

export const home: { text: string; source: Source }[] = [
  {
    text: "Prasarana had disabled passengers survey an LRT3 Shah Alam Line station and say what to fix.",
    source: { name: "Media Selangor, August 2026", href: "https://mediaselangor.com/en/2026/08/391091" },
  },
  {
    text: "Selangor has 87 km of pedestrian paths and plans 30 km more in Shah Alam and Klang, mainly for people going to the LRT3.",
    source: { name: "Media Selangor, December 2026", href: "https://mediaselangor.com/en/2026/12/414448" },
  },
];

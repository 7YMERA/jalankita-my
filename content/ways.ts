import type { Source } from "./ideas";

export const ways: { id: string; title: string; body: string; fact: string; source: Source; img: string; alt: string; look: string }[] = [
  {
    id: "teach",
    title: "Teach it until it’s normal",
    body: "Let people pass, then move. That belongs in every driving lesson, in the test, and in a refresher when you renew your licence. Not one slide you forget by lunch.",
    fact: "A MIROS study found about 74% of drivers don’t give way at zebra crossings.",
    source: { name: "The Borneo Post, 2018", href: "https://www.pressreader.com/malaysia/the-borneo-post/20180201/282196536393192" },
    img: "/img/still-teach.webp",
    alt: "3D render: two cars stopped on either side of a raised crossing while a family, a student and a wheelchair user cross",
    look: "bg-lane-bus text-paint",
  },
  {
    id: "sidewalk",
    title: "Make cars climb the sidewalk",
    body: "Today the sidewalk drops down for every office gate and driveway, so you’re the one who stops. Keep it level and let the car go up and over. Now the driver is crossing your path, and it feels like it.",
    fact: "In a UK study, drivers gave way 91.7% of the time where the sidewalk ran straight across.",
    source: { name: "University of the West of England, for Sustrans", href: "https://uwe-repository.worktribe.com/OutputFile/9305913" },
    img: "/img/still-sidewalk.webp",
    alt: "3D render: a red car waiting at the edge of a level sidewalk that runs over an office driveway while people walk past",
    look: "bg-lane-walk text-[#14191f]",
  },
  {
    id: "slow",
    title: "Build the speed limit into the road",
    body: "A 30 sign on a wide, straight road is a suggestion. In a packed city, bend the lane with planters, narrow it with trees and raise the crossings. Then 30 is as fast as it feels okay to go.",
    fact: "Malaysia is already trying it outside schools, for RM200,000 to RM300,000 each.",
    source: { name: "paultan.org, June 2026", href: "https://paultan.org/2026/06/16/school-zones-to-be-expanded/" },
    img: "/img/still-slow.webp",
    alt: "3D render: a narrow city street with a 30 km/h sign and flower planters on alternating sides that make cars weave slowly",
    look: "bg-lane-bike text-paint",
  },
];

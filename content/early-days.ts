// The history page. Dates come from the commits in both repos, in Malaysian time. Pictures are the old versions, built and run again.
export type Stop = {
  id: string;
  line: "kakilima" | "jalankita" | "both";
  date: string;
  site: string;
  title: string;
  body: string[];
  shots: { src: string; alt: string }[];
  kept: { text: string; link?: { href: string; text: string; plain?: boolean } };
  gone?: string;
};

export const stops: Stop[] = [
  {
    id: "first-page",
    line: "kakilima",
    date: "27 October 2026",
    site: "KakiLima",
    title: "Two minutes to midnight",
    body: ["The first page was saved at 11:58 pm. One headline, two buttons, and a guide to which agency fixes which pothole."],
    shots: [{ src: "kakilima", alt: "The first KakiLima page, plain white, with the headline Streets that are safe to walk. Trains worth waiting for." }],
    kept: { text: "The name, and the reason for it." },
  },
  {
    id: "four-languages",
    line: "kakilima",
    date: "28 October 2026",
    site: "KakiLima",
    title: "Four languages before breakfast",
    body: ["By 12:11 am it spoke English, Malay, Chinese and Tamil. Then came a directory of people doing the work, and a wall where anyone could post a broken sidewalk."],
    shots: [{ src: "languages", alt: "KakiLima with a language bar for English, Malay, Chinese and Tamil, text size buttons and a high contrast switch" }],
    kept: { text: "The directory grew into the People page.", link: { href: "/people", text: "Meet them" } },
    gone: "The wall, the logins and the other three languages.",
  },
  {
    id: "manifesto",
    line: "jalankita",
    date: "25 November 2026",
    site: "Alif Manifesto",
    title: "A second site, because one wasn’t enough",
    body: ["A 10-year manifesto you scrolled through, with a grey city behind it. The trees were green blobs. The bus lane was already there."],
    shots: [
      { src: "manifesto", alt: "The first manifesto page, with the headline A country built for people, not just highways" },
      { src: "lanes", alt: "A blocky 3D street with green bus lanes, orange paths, a zebra crossing and round green trees" },
    ],
    kept: { text: "All of it, really. This became the plan.", link: { href: "/jalan-kita", text: "Read Jalan Kita" } },
  },
  {
    id: "behind-the-bus",
    line: "jalankita",
    date: "27 November 2026",
    site: "Alif Manifesto",
    title: "Stuck behind a bus, on purpose",
    body: ["The site now opened in a traffic jam. You sat in a car, staring at the back of a bus, until you pressed Press to Go."],
    shots: [{ src: "bus", alt: "The view over a car bonnet at the back of a bus in a jam, with shophouses on the right and a Press to Go button" }],
    kept: { text: "The jam. Now you drive the bus.", link: { href: "/3d/drive", text: "Drive my bus", plain: true } },
  },
  {
    id: "flyovers",
    line: "jalankita",
    date: "27 November 2026",
    site: "Alif Manifesto",
    title: "Add a flyover. Now add another.",
    body: ["A simulator that let you keep building bypasses. Each one filled up with cars, and the bus stayed exactly where it was."],
    shots: [{ src: "flyovers", alt: "The Induced Demand Test. Three bypasses and the ground roads are all marked full, and the bus is still stuck" }],
    kept: { text: "The argument.", link: { href: "/ideas#highways", text: "No new highway without a bus lane or a railway" } },
  },
  {
    id: "ruang-kita",
    line: "jalankita",
    date: "1 December 2026",
    site: "Ruang Kita",
    title: "A name that lasted 86 minutes",
    body: ["At 3:12 pm the manifesto became Ruang Kita. At 4:38 pm it became Jalan Kita. This is a picture from in between."],
    shots: [{ src: "ruang", alt: "The Ruang Kita opening: an empty road beside a viaduct, KL in the haze, and the words 18 km. 40 minutes. Every morning." }],
    kept: { text: "The 18 km trip to work and the three goals.", link: { href: "/jalan-kita#goal-1", text: "See goal 1" } },
    gone: "Ruang Kita, 1 December to 1 December.",
  },
  {
    id: "diamond",
    line: "jalankita",
    date: "11 December 2026",
    site: "Jalan Kita",
    title: "The whole Klang Valley on a floating diamond",
    body: ["Everything was torn up and rebuilt as a map you could spin, slice in half and X-ray. It had districts, a race, rain and its own music."],
    shots: [{ src: "map", alt: "A 3D map of the Klang Valley with a blue-domed mosque, terraced houses and the KL towers, beside a panel of districts" }],
    kept: { text: "It still opens.", link: { href: "/3d/klang-valley", text: "Klang Valley, in detail", plain: true } },
  },
  {
    id: "kota-kita",
    line: "jalankita",
    date: "18 December 2026",
    site: "Kota Kita",
    title: "29 buttons on one screen",
    body: ["A whole city you could walk, fly over, ride through and make deliveries in. It had a storm, a festival and fireworks. My review a week later: “ugly as hell”."],
    shots: [{ src: "kota", alt: "Kota Kita from above in an orange haze, with rows of buttons covering the bottom half of the city" }],
    kept: { text: "One of those buttons said Drive the bus. That one got its own game.", link: { href: "/3d/drive", text: "Drive my bus", plain: true } },
    gone: "The other 28 buttons.",
  },
  {
    id: "merge",
    line: "both",
    date: "25 December 2026",
    site: "KakiLima",
    title: "Two sites, one street",
    body: ["One had the people, the other had the plan. The first merged page put them on the same 36 metres of road, seen from above."],
    shots: [{ src: "merge", alt: "A street from above, divided into kaki lima, bike track, motorbike lane, bus lane and car lanes, titled Same 36 metres. Different shares." }],
    kept: { text: "You can still split those 36 metres yourself.", link: { href: "/3d/play", text: "Open the street builder", plain: true } },
  },
];

// The people and groups already working on this. Only public accounts, and only what they say or do in public.

export type Advocate = { name: string; what: string; /** Their name on Instagram, without the @ */ ig?: string; links: { text: string; href: string }[] };

export const groups: { id: string; title: string; note?: string; people: Advocate[] }[] = [
  {
    id: "walking",
    title: "Walking",
    people: [
      {
        name: "Kaki Jalan Kaki",
        what: "Films what it’s really like to walk to the station, from the edge of the road. Their videos around Asia Jaya LRT made the news.",
        ig: "kakijalankaki",
        links: [
          { text: "In the news", href: "https://www.therakyatpost.com/news/2026/05/07/closing-the-gap-the-push-for-better-pedestrian-infrastructure-in-petaling-jaya-everywhere-else/" },
        ],
      },
      {
        name: "Kaki Jalan Kaki JB",
        what: "Walking in Johor Bahru.",
        ig: "kakijalankaki.jb",
        links: [],
      },
      {
        name: "Kerja Jalan",
        what: "Group walks that read a neighbourhood on foot, for access and for heritage. They also help residents raise problems with their council.",
        ig: "kerjajalan",
        links: [],
      },
    ],
  },
  {
    id: "access",
    title: "OKU access",
    people: [
      {
        name: "BEAT",
        what: "Barrier-free Environment and Accessible Transport, co-founded by wheelchair user Christine Lee. They keep asking why new transport services leave disabled people out.",
        links: [
          { text: "In The Star", href: "https://thestar.com.my/news/nation/2024/01/07/disabled-groups-seek-inclusive-transit-van-service" },
          { text: "In Malaysiakini", href: "https://www.malaysiakini.com/letters/769617" },
        ],
      },
      {
        name: "OKU Rights Matter",
        what: "Explains disability and transit rights in plain words, and argues that access is a legal duty, not charity.",
        links: [{ text: "Website", href: "https://okurightsmatter.com/public-transport/" }],
      },
    ],
  },
  {
    id: "streets",
    title: "Safer streets and cycling",
    people: [
      {
        name: "Commute Initiatives",
        what: "Safer streets for children: slow school zones, walking audits, and a protected bike lane project in Subang Jaya.",
        ig: "commute.ci",
        links: [
          { text: "Website", href: "https://www.commute.works/" },
        ],
      },
      {
        name: "Bike Commute Malaysia",
        what: "Everyday cyclists running bike kitchens, workshops, group rides and maps, and asking councils for safer streets.",
        ig: "bikecommute.my",
        links: [
          { text: "Website", href: "https://bikecommute.my/" },
        ],
      },
      {
        name: "driving4dummies",
        what: "Friendly videos on everyday driving mistakes: merging, roundabouts, stopping for people on foot.",
        ig: "driving4dummies",
        links: [
          { text: "TikTok", href: "https://www.tiktok.com/@driving4dummies" },
        ],
      },
    ],
  },
  {
    id: "transit",
    title: "Public transport and the city",
    people: [
      {
        name: "TRANSIT Malaysia",
        what: "A long-running citizens’ group that speaks up for people who take the bus and train.",
        links: [
          { text: "Website", href: "https://transitmalaysia.com/" },
          { text: "X", href: "https://x.com/transitmy" },
        ],
      },
      {
        name: "Urbanist Kuala Lumpur",
        what: "An anonymous account on how KL is planned, with a case for car-free streets in the centre.",
        ig: "urbanist.kuala.lumpur",
        links: [
          { text: "Profile in Grazia", href: "https://www.grazia.my/culture/can-kl-be-a-walkable-city/" },
        ],
      },
    ],
  },
  {
    id: "public",
    title: "Research and public office",
    note: "Listed for public work on walking and road safety. It isn’t an endorsement.",
    people: [
      {
        name: "MIROS",
        what: "The government’s road safety research institute. A lot of what we know about who gets hurt on our roads comes from here.",
        links: [{ text: "Website", href: "https://www.miros.gov.my/" }],
      },
      {
        name: "Ng Sze Han",
        what: "Selangor’s state councillor for transport. Has told local councils to audit the walkways around stations and schools, and walks them too.",
        links: [{ text: "In the news", href: "https://www.thestar.com.my/metro/metro-news/2026/10/26/sgor-eyes-safer-walkways-new-app-to-boost-mobility" }],
      },
    ],
  },
];

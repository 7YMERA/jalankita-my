// Every page on the site, in one place. The menu, the footer and the stops at the bottom of each page all come from here.
export type Page = { href: string; text: string; note: string; /** A static 3D page outside the Next router, so it needs a full page load. */ plain?: boolean };

export const menu: { title: string; pages: Page[] }[] = [
  {
    title: "The ideas",
    pages: [
      { href: "/jalan-kita", text: "Jalan Kita", note: "The plan for 2036" },
      { href: "/oku-safety", text: "OKU safety", note: "Front door to train seat, no steps" },
      { href: "/courtyard-flats", text: "Courtyard flats", note: "Homes around a shared garden" },
      { href: "/ideas", text: "Map of ideas", note: "Every idea as one network" },
    ],
  },
  {
    title: "The arguments",
    pages: [
      { href: "/clean-energy", text: "Clean energy", note: "Why I’d run trains on nuclear" },
      { href: "/nuclear-101", text: "Nuclear crash course", note: "How it works, with a quiz" },
      { href: "/worth-it", text: "Is it worth the money?", note: "What doing nothing costs" },
    ],
  },
  {
    title: "Play in 3D",
    pages: [
      { href: "/explore", text: "Explore in 3D", note: "All of them, with pictures" },
      { href: "/3d/drive", text: "Drive my bus", note: "Pick people up on the way to KL", plain: true },
      { href: "/3d/map", text: "Home to KL", note: "Six stops, two years", plain: true },
      { href: "/3d/play", text: "Street builder", note: "You have 36 metres", plain: true },
      { href: "/3d/buses", text: "Run the bus stop", note: "How often should it come?", plain: true },
      { href: "/3d/klang-valley", text: "Klang Valley", note: "The big, detailed one", plain: true },
    ],
  },
  {
    title: "Who’s behind it",
    pages: [
      { href: "/people", text: "People", note: "They were doing this first" },
      { href: "/early-days", text: "Early days", note: "How both sites looked before" },
      { href: "/about", text: "About", note: "Me, and the name" },
    ],
  },
];

/** The game, which gets its own button on every page. */
export const DRIVE = menu.flatMap((g) => g.pages).find((p) => p.href === "/3d/drive")!;

/** Shown in the bar on wide screens. */
export const navLinks = ["/jalan-kita", "/oku-safety", "/ideas", "/clean-energy", "/people"].map((h) => menu.flatMap((g) => g.pages).find((p) => p.href === h)!);

/** The reading order, for the previous and next stops. */
export const route: Page[] = [
  { href: "/", text: "KakiLima", note: "Back to the start" },
  ...["/jalan-kita", "/oku-safety", "/courtyard-flats", "/ideas", "/clean-energy", "/nuclear-101", "/worth-it", "/explore", "/people", "/early-days", "/about"].map(
    (h) => menu.flatMap((g) => g.pages).find((p) => p.href === h)!,
  ),
];

export const MY_SITES = [
  { name: "Mind the Train", note: "Three rail lines I’d love to ride, with stations you can roll into", href: "https://mindthetrain-my.vercel.app" },
  { name: "Alif Najmi", note: "My portfolio: who I am and what else I’ve made", href: "https://7ymera.github.io" },
];

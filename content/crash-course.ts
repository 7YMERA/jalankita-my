// The nuclear crash course. Every answer was checked against its source on CHECKED in ideas.ts.
import type { Source } from "./ideas";

// at: where the number sits on /img/reactor.webp, in percent (printed by blender/scripts/integration/reactor.py)
export const steps = [
  { title: "Split the atom", body: "Uranium pellets sit in metal rods, under water. When an atom splits, it gets hot. That’s the only nuclear part." },
  { title: "Boil the water", body: "That heat turns clean water in a separate loop into steam. It’s a very big kettle." },
  { title: "Spin the turbine", body: "The steam rushes through a row of fans. A coal plant does this too, with smoke." },
  { title: "Make electricity", body: "The turbine turns a generator, like a giant bicycle dynamo." },
  { title: "Run the train", body: "The wires carry it to the track, all day and all night. The steam cools back into water and goes round again." },
];

export type Question = { text: string; answer: boolean; why: string; sources: Source[] };

export const quiz: Question[] = [
  {
    text: "A nuclear plant can blow up like an atomic bomb.",
    answer: false,
    why: "The fuel is too weak. Power plant uranium is enriched to about 3 to 5%. A bomb needs around 90%. Chernobyl did explode, but from steam and fire, not like a bomb.",
    sources: [{ name: "Smithsonian Magazine", href: "https://www.smithsonianmag.com/science-nature/what-is-enriched-uranium-17091828/" }],
  },
  {
    text: "Coal kills more people than nuclear for the same amount of electricity.",
    answer: true,
    why: "By a huge margin. Coal causes about 25 deaths per terawatt-hour, mostly from dirty air. Nuclear causes about 0.03, and that counts Chernobyl and Fukushima.",
    sources: [{ name: "Our World in Data", href: "https://ourworldindata.org/safest-sources-of-energy" }],
  },
  {
    text: "Nuclear waste is glowing green liquid.",
    answer: false,
    why: "Used fuel is solid when it goes in and solid when it comes out. All of it from US power plants since the 1950s would fit on one American football field, stacked less than 10 yards deep.",
    sources: [{ name: "US Department of Energy", href: "https://www.energy.gov/ne/articles/5-fast-facts-about-spent-nuclear-fuel" }],
  },
  {
    text: "Most countries still have no permanent place to bury that waste.",
    answer: true,
    why: "This worry is fair. Used fuel mostly waits in pools and steel and concrete casks at the plants. Finland’s deep underground site, Onkalo, is set to be the first in the world.",
    sources: [{ name: "Wikipedia, Onkalo", href: "https://en.wikipedia.org/wiki/Onkalo_spent_nuclear_fuel_repository" }],
  },
  {
    text: "Radiation from Fukushima killed thousands of people.",
    answer: false,
    why: "One death has been officially linked to the radiation. But the rushed evacuation was deadly: Japan counts 2,313 deaths from its stress and disruption. Good emergency planning matters as much as the reactor.",
    sources: [{ name: "Our World in Data", href: "https://ourworldindata.org/what-was-the-death-toll-from-chernobyl-and-fukushima" }],
  },
  {
    text: "Malaysia has had a nuclear reactor for more than 40 years.",
    answer: true,
    why: "It’s in Bangi, Selangor, and it first ran in 1982. It’s a small one for research, about 1 megawatt, and doesn’t power any homes.",
    sources: [
      { name: "Bernama", href: "https://bernama.com/en/general/news.php?id=2610815" },
      { name: "Wikipedia, Malaysian Nuclear Agency", href: "https://en.wikipedia.org/wiki/Malaysian_Nuclear_Agency" },
    ],
  },
  {
    text: "Building nuclear is the cheapest way to get new electricity.",
    answer: false,
    why: "Solar is cheaper to build. What nuclear gives you is steady power at 3 a.m. in the rain, for decades. That’s what I think is worth paying for.",
    sources: [{ name: "Utility Dive, on Lazard’s 2026 report", href: "https://www.utilitydive.com/news/renewables-remain-cheapest-lcoe-rising-lazard/825443/" }],
  },
];

export const worries = [
  { q: "What if there’s an accident?", a: "It can happen, and it has. Chernobyl killed 30 people within weeks, and estimates of later cancer deaths run from hundreds to thousands. That’s why I’d only trust an independent regulator that can shut a plant down, and an evacuation plan people have practised." },
  { q: "What if someone makes money off it?", a: "Then we get a bad plant. Publish the contracts, the studies and the safety reports in full, before anything is signed." },
  { q: "What if it takes forever?", a: "It might. The UAE’s first reactor took about nine years to build and the project went over budget. So keep building solar now, and don’t wait." },
];

// Ideas that go further than the three goals. Every figure here was checked against its source on CHECKED.

export const CHECKED = "25 December 2026";

export type Source = { name: string; href: string };
export type Check = { claim: string; finding: string; sources: Source[] };

export type Idea = {
  id: string;
  title: string;
  short: string;
  lane: string;
  body: string[];
  asks: string[];
  catch: string;
  links: { goal: string; text: string };
  checks: Check[];
};

export const ideas: Idea[] = [
  {
    id: "buses",
    title: "Enough buses that nobody needs a RM16 ride home",
    short: "My ride-hailing app wanted RM16 outside an LRT station. I took the bus. That should be the easy choice every time, for everyone.",
    lane: "bg-lane-bus",
    body: [
      "I got off the LRT at Stadium Shah Alam and opened a ride-hailing app. RM16, because of the surge. Hell no. I walked to the stop and caught the bus.",
      "That only worked because there was a bus. Surge pricing isn’t the disease. It’s what fills the gap when the next bus is a guess.",
    ],
    asks: [
      "Buy buses to match the need, not just to replace the old ones",
      "A bus every ten minutes, all day, on the routes that feed a station",
      "Live times at the stop, so waiting is a decision and not a gamble",
    ],
    catch: "Buses need drivers, depots and money every year, not just on launch day. And without their own lane, extra buses only join the same jam. That’s why the lane comes first.",
    links: { goal: "goal-1", text: "Goal 1: own lanes for buses and motorbikes" },
    checks: [
      {
        claim: "The country doesn’t have enough buses",
        finding:
          "The transport minister agrees. Anthony Loke says Kuala Lumpur alone needs 3,000 to 5,000 buses. Rapid Bus runs about 1,390, and that covers more than just KL.",
        sources: [
          { name: "Yahoo News Malaysia", href: "https://malaysia.news.yahoo.com/rapid-bus-welcomes-final-310-042016736.html" },
          { name: "Wikipedia, for the fleet size", href: "https://en.wikipedia.org/wiki/Rapid_Bus" },
        ],
      },
      {
        claim: "More are coming",
        finding: "250 electric buses are due by March 2027, 175 of them for Rapid KL, and up to 1,600 by 2031. Many will replace old diesel buses, so the fleet won’t grow by that much.",
        sources: [
          { name: "paultan.org", href: "https://paultan.org/2026/01/15/rapid-bus-to-get-250-ev-buses-in-penang-kl-this-year/" },
          { name: "carz.com.my", href: "https://www.carz.com.my/2026/01/rapid-bus-to-roll-out-1600-electric-buses-from-2026" },
        ],
      },
      {
        claim: "RM16 for one ride is absurd next to a bus",
        finding: "RM16 is one quote on my own phone at a busy time, not an average. But the My50 pass gives Malaysians 30 days of unlimited Rapid KL travel for RM50.",
        sources: [{ name: "paultan.org", href: "https://paultan.org/2025/12/17/prices-of-some-rapid-kl-passes-to-be-adjusted-from-jan-1-2026-my50-emas-mesra-remains-unchanged/" }],
      },
    ],
  },
  {
    id: "rail",
    title: "Trains between states, not just inside the city",
    short: "Nearly 40,000 East Coast Rail Link tickets went in three hours. People want a way home that isn’t a highway jam.",
    lane: "bg-signal",
    body: [
      "People will queue online for hours to not sit in a jam for hours. Give them the option, let them enjoy the scenery for once, and they take it.",
      "We talk about the LRT and MRT as everyday transport, and trains between states as a treat. I think balik kampung deserves the same seriousness as the ride to work.",
    ],
    asks: [
      "Plan trains between states as everyday transport, with seats added when they sell out",
      "A local bus waiting at every intercity station, timed to the train",
      "Homes and shops around the new stations, not a car park in a field",
    ],
    catch: "A launch with a 30% discount isn’t a normal month. The real test is whether the trains are still full in an ordinary week, and whether you can get anywhere once you step off.",
    links: { goal: "goal-2", text: "Goal 2: a city around every station" },
    checks: [
      {
        claim: "About 40,000 ECRL tickets sold in three hours",
        finding: "True. Sales opened at noon on 5 December 2026 and nearly 40,000 were gone by 3 p.m. It was 111,000 after four days, and the line opened on 12 December.",
        sources: [
          { name: "New Straits Times", href: "https://www.nst.com.my/news/nation/2026/12/1593015/nearly-40000-ecrl-tickets-sold-three-hours" },
          { name: "paultan.org", href: "https://paultan.org/2026/12/10/111000-ecrl-tickets-sold-30-promo-still-available/" },
        ],
      },
      {
        claim: "Demand is as high as for the LRT and MRT",
        finding: "Not shown yet. Launch sales prove people want it, but they were spread over weeks of travel. City lines carry their passengers every single day.",
        sources: [],
      },
    ],
  },
  {
    id: "recycling",
    title: "Recycle where you already shop",
    short: "I travelled across town to recycle my old clothes, and the place was busy. The demand is there. The drop-off points aren’t.",
    lane: "bg-lane-bike",
    body: [
      "I went all the way to IPC, in Mutiara Damansara, just to use its recycling centre. It was busy. People were scanning their phones, weighing bags and collecting points.",
      "So don’t tell me Malaysians won’t recycle. Most of us just don’t have anywhere close to do it. Put one at the mall or hypermarket I already go to, give me points or a bit of cash, and I’d do it every week. Serious.",
    ],
    asks: [
      "A drop-off wall at every big mall and hypermarket, in a couple of parking bays by the entrance",
      "The same wall at LRT and MRT stations, so it’s on the way and you don’t need a car",
      "Points you can spend in that shop, or cash. A small amount is enough to build the habit",
      "Clothes too, not only bottles and cans",
    ],
    catch: "Nobody gets rich from this. It’s pocket money, not an income. Someone also has to empty the machines, clean them and have a real buyer for what’s inside, or it’s only a nicer-looking bin.",
    links: { goal: "goal-3", text: "Goal 3: car parks into places for people" },
    checks: [
      {
        claim: "The demand is there",
        finding: "One busy visit is what I saw, not a survey. But the national recycling rate did go up, from 35.38% in 2023 to 37.9% in 2024.",
        sources: [{ name: "Asia News Network, April 2026", href: "https://asianews.network/40-of-malaysias-trash-is-recyclable/" }],
      },
      {
        claim: "There’s nowhere to do it",
        finding:
          "It’s starting to change. In October 2025 Selangor’s waste company planned about 100 machines that pay you for paper, cartons, plastic, aluminium and cooking oil. Masjid Jamek and KLCC LRT stations have machines that give points.",
        sources: [
          { name: "The Star, on Selangor", href: "https://www.thestar.com.my/metro/metro-news/2025/10/06/selangor-rolls-out-ai-powered-recycling-vending-machines" },
          { name: "The Star, on the LRT", href: "https://www.thestar.com.my/metro/metro-news/2026/01/06/green-win-for-commuters-at-two-lrt-stations-in-kl" },
        ],
      },
      {
        claim: "Putting it at supermarkets can work nationwide",
        finding:
          "Singapore is doing it for bottles and cans. You pay a 10-cent deposit and get it back at over 1,000 machines, many at large supermarkets. More than 90% of public housing homes are within a five-minute walk of one.",
        sources: [{ name: "National Environment Agency, Singapore", href: "https://www.nea.gov.sg/our-services/waste-management/beverage-container-return-scheme" }],
      },
    ],
  },
  {
    id: "power",
    title: "Run the trains on nuclear",
    short: "Electric trains are only as clean, and as cheap to run, as the power behind them. Ours still comes mostly from coal and gas.",
    lane: "bg-lane-moto",
    body: [
      "Nuclear scares people. How they think it works: a glowing green disaster. How it really works: the water gets very hot, the steam turns a turbine. The cloud above a cooling tower is water vapour.",
      "Trains run all day, every day, on electricity. Steady power, for decades, is what a railway needs. It’s what factories, ports and data centres need too, and that’s why I think nuclear could change what this country is able to build.",
    ],
    asks: [
      "Finish the four national studies on time and publish them in full",
      "Give public transport its own long-term electricity price",
      "Keep building solar now, because a first reactor could easily be a decade away",
    ],
    catch: "It’s expensive and slow to build. The UAE’s first reactor took about nine years. If the building cost lands on your bill, power gets dearer before it gets cheaper. The growth is my argument, not a proven result.",
    links: { goal: "goal-2", text: "Goal 2: a city around every station" },
    checks: [
      {
        claim: "Electricity decides what a train costs to run",
        finding: "A big part of it. In January 2025 the transport minister put power at 30 to 35% of running costs for our MRT, LRT and Prasarana operators, who pay the same rates as businesses.",
        sources: [{ name: "The Star", href: "https://www.thestar.com.my/news/nation/2025/01/07/mot-proposes-special-electricity-tariff-for-public-transport-operators" }],
      },
      {
        claim: "Coal is far deadlier than nuclear",
        finding:
          "True. For the same electricity, nuclear causes over 99% fewer deaths than coal and about 99% fewer than gas, with Chernobyl and Fukushima counted. Wind and solar are about as safe as nuclear.",
        sources: [{ name: "Our World in Data", href: "https://ourworldindata.org/safest-sources-of-energy" }],
      },
      {
        claim: "We still burn mostly coal",
        finding: "True for the Peninsula: 58.6% coal and 33.1% gas in 2025. Across the whole country coal is lower, at about 46%.",
        sources: [
          { name: "The Star", href: "https://www.thestar.com.my/business/business-news/2026/01/08/malaysia-steps-up-gas-fired-power-use-in-december-as-reliance-on-coal-falls" },
          { name: "Enerdata", href: "https://www.enerdata.net/estore/country-profiles/malaysia.html" },
        ],
      },
      {
        claim: "Nuclear is the cheaper option",
        finding:
          "Not when it’s new. US estimates for 2026 put a new nuclear plant at US$175 to 255 per MWh, against US$72 to 177 for coal, 51 to 129 for gas and 40 to 98 for solar. The case for it is steady, clean power over a long life.",
        sources: [
          { name: "Utility Dive, on Lazard’s 2026 report", href: "https://www.utilitydive.com/news/renewables-remain-cheapest-lcoe-rising-lazard/825443/" },
        ],
      },
      {
        claim: "The world already runs on it",
        finding: "415 reactors are running and 63 are being built. The UAE went from none to about a quarter of its electricity with one four-reactor plant.",
        sources: [
          { name: "IAEA", href: "https://pris.iaea.org/pris/" },
          { name: "World Nuclear Association", href: "https://world-nuclear.org/information-library/country-profiles/countries-t-z/united-arab-emirates" },
        ],
      },
      {
        claim: "Malaysia is going nuclear",
        finding: "Not decided. In October 2026 the government said it would choose after four studies, due within 12 months. Selangor is looking at its coast from Kuala Langat to Sabak Bernam, with no site picked.",
        sources: [
          { name: "Bernama", href: "https://www.bernama.com/en/general/news.php?id=2625919" },
          { name: "Malay Mail", href: "https://www.malaymail.com/news/malaysia/2026/11/20/nuclear-plant-in-selangor-state-scouting-coast-from-kuala-langat-to-sabak-bernam-but-nothing-final-yet/244086" },
        ],
      },
    ],
  },
];

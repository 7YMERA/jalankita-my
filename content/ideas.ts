// Ideas that go further than the three goals. Every figure here was checked against its source on CHECKED.

export const CHECKED = "25 December 2026";

export type Source = { name: string; href: string };
export type Check = { claim: string; finding: string; sources: Source[] };

export type Idea = {
  id: string;
  title: string;
  short: string;
  lane: string;
  image?: { src: string; alt: string; bg: string };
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
    id: "highways",
    title: "No new highway without a bus lane or a railway",
    short: "Want to build a highway? Fine. Carry people on it too, or don’t get approved.",
    lane: "bg-lane-bus",
    image: {
      src: "/img/highway-rule.webp",
      alt: "3D render: a highway with a blue bus lane on each side, a train running down the middle, and a covered bridge with lifts to a station between the carriageways",
      bg: "bg-lane-moto",
    },
    body: [
      "Every time a highway goes up, we get lanes for cars and a toll. Buses get whatever space is left in the jam, and nobody saves room for a train.",
      "So make it a rule. If a developer wants the approval, the drawing has to have a bus lane in it, or a railway down the middle. No public transport, no highway.",
    ],
    asks: [
      "A bus lane on every new or widened highway, protected and open on day one",
      "Room for a railway kept in the design where the demand is high enough",
      "Bus stops with lifts and covered walks, so people can actually reach them",
      "The same test when an existing toll concession is extended",
    ],
    catch: "It makes each highway cost more, and that lands on tolls or taxes unless the deal says otherwise. An elevated road built for cars usually can’t just take a train later, so on the ones we already have I’d start with a bus lane.",
    links: { goal: "goal-1", text: "Goal 1: own lanes for buses and motorbikes" },
    checks: [
      {
        claim: "A train can run down the middle of a highway",
        finding: "True. In Perth, Australia, the Mandurah line runs along the centre of the Kwinana Freeway, with stations in the middle of the road.",
        sources: [{ name: "Wikipedia, Mandurah line", href: "https://en.wikipedia.org/wiki/Mandurah_line" }],
      },
      {
        claim: "This matters right now",
        finding:
          "It does. In November 2026 the works minister was studying private proposals for new tolled highways along the Federal Highway. A Selangor exco member, Ng Sze Han, opposed them and wants bus rapid transit there instead.",
        sources: [
          { name: "Free Malaysia Today", href: "https://www.freemalaysiatoday.com/category/nation/2026/11/24/s-gor-exco-man-opposes-building-new-tolled-highways" },
          { name: "CJ.my", href: "https://cj.my/162486/selangor-exco-opposes-tolled-highways-on-federal-highway-backs-brt" },
        ],
      },
      {
        claim: "The highways we have carry no bus lanes",
        finding: "I haven’t checked every highway. I looked up the DASH, the one that made me write this, and found no mention of a bus lane or space kept for rail.",
        sources: [{ name: "Wikipedia, DASH", href: "https://en.wikipedia.org/wiki/Damansara%E2%80%93Shah_Alam_Elevated_Expressway" }],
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
        finding: "True. Sales opened at noon on 5 December 2026 and nearly 40,000 were gone by 3 p.m. It was 120,000 after a week, and the line opened on 12 December.",
        sources: [
          { name: "New Straits Times", href: "https://www.nst.com.my/news/nation/2026/12/1593015/nearly-40000-ecrl-tickets-sold-three-hours" },
          { name: "Malay Mail", href: "https://www.malaymail.com/news/malaysia/2026/12/12/ecrl-sells-120000-tickets-in-first-seven-days-more-bookings-expected-ahead-of-festive-seasons/246957" },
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
    id: "trains",
    title: "Let Proton and Perodua help build our trains",
    short: "When trains break, we wait for parts. When we need more, we wait years. We build cars here, so why not trains?",
    lane: "bg-signal",
    image: {
      src: "/img/trains-here.webp",
      alt: "3D render: a Malaysian factory with trains being assembled on two tracks, a line of cars between them and shelves of spare parts",
      bg: "bg-lane-bus",
    },
    body: [
      "We always have the same problem: ordering trains, maintaining them and getting the parts. When there aren’t enough, everyone waits for a delivery from overseas.",
      "Malaysia already knows how to run a factory and a chain of suppliers. Proton and Perodua do it every day. Point some of that at trains, starting with the parts that keep running out.",
    ],
    asks: [
      "Start with spare parts, seats, doors and interiors, made here and kept in stock",
      "Then assemble whole trains here, with a rail company leading and the carmakers supplying",
      "One standard train design across lines where possible, so orders are big enough to be worth it",
      "Every new train order comes with local parts and training written into the contract",
    ],
    catch: "A train isn’t a big car. It has to be certified for safety and last 30 years, and we order dozens, not hundreds of thousands. A carmaker can’t do it alone. Neither company has said it plans to, so this is my idea, not theirs.",
    links: { goal: "goal-2", text: "Goal 2: a city around every station" },
    checks: [
      {
        claim: "We wait too long for parts and trains",
        finding:
          "True for Rapid KL’s operator. In October 2026 Prasarana said cost wasn’t the issue, the wait was: some critical parts take 8 to 12 months. Its 26 new trains, ordered from China, start arriving in March 2029.",
        sources: [{ name: "New Straits Times", href: "https://www.nst.com.my/amp/news/nation/2026/10/1554912/prasarana-ramps-efforts-improve-lrt-reliability" }],
      },
      {
        claim: "Malaysia can’t build trains",
        finding:
          "It already does part of it. SMH Rail in Selangor has built a locomotive for Tanzania. In September 2026 Selangor launched a rail hub in Hulu Selangor for assembly, testing and parts, in an area the state says is close to Proton and Perodua’s main plants.",
        sources: [
          { name: "Railway Gazette", href: "https://www.railwaygazette.com/business/2021/08/24/malaysian-built-locomotive-for-the-african-freight-market-unveiled/" },
          { name: "New Straits Times", href: "https://www.nst.com.my/amp/business/economy/2026/09/1544575/selangors-rail-hub-takes-shape" },
          { name: "Bernama", href: "https://www.bernama.com/en/general/news.php?id=2490882" },
        ],
      },
      {
        claim: "A car group can build trains",
        finding: "South Korea did it. Hyundai Rotem makes trains and belongs to Hyundai Motor Group. It began as a merger of three existing train makers, though, not a car factory that switched over.",
        sources: [{ name: "Wikipedia, Hyundai Rotem", href: "https://en.wikipedia.org/wiki/Hyundai_Rotem" }],
      },
      {
        claim: "The government will lease out KTMB",
        finding:
          "Not quite. KTMB would stay government owned. The plan is to lease passenger trains for it, with the supplier responsible for keeping them running. On 21 December 2026 the transport minister said it was still being negotiated, with a Cabinet paper possible in early 2027.",
        sources: [
          { name: "Bernama", href: "https://www.bernama.com/en/general/news.php?id=2650356" },
          { name: "paultan.org", href: "https://paultan.org/2024/08/16/malaysia-to-lease-62-train-sets-from-china-for-rm10-7b-30-year-instalment-plan-maintenance-covered-loke/" },
        ],
      },
    ],
  },
  {
    id: "recycling",
    title: "Recycle where you already shop",
    short: "I travelled across town to recycle my old clothes, and the place was busy. The demand is there. The drop-off points aren’t.",
    lane: "bg-lane-bike",
    image: {
      src: "/img/recycling.webp",
      alt: "3D render: a covered recycling wall beside a mall entrance, with separate openings for paper, plastic, cans, glass and clothes, used by a wheelchair user, a grandmother and a child",
      bg: "bg-lane-bike",
    },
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
      "If we’re serious about making things here, trains included, we need a lot more electricity, and it has to be there at 3 a.m. in the rain. That’s where nuclear is at its best.",
    ],
    asks: [
      "Finish the four national studies on time and publish them in full",
      "Give public transport its own long-term electricity price",
      "Plan the power and the factories together, so new plants know the electricity will be there",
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
        claim: "More manufacturing needs a lot more power",
        finding:
          "Industry already uses about half of Malaysia’s electricity, by a 2024 estimate that cites the Energy Commission. The energy ministry projects Peninsular demand rising from 22.6 GW in 2027 to 49.8 GW in 2050. A good part of that is data centres, not only factories.",
        sources: [
          { name: "BMI commentary, October 2024 (PDF)", href: "https://www.tnb.com.my/assets/newsclip/11102024a.pdf" },
          { name: "Asia Daily, on the ministry’s projection", href: "https://asiadaily.org/news/20782/" },
        ],
      },
      {
        claim: "Nuclear is what will power it",
        finding:
          "Not on current plans. The ministry’s first scenario has about 2 GW of nuclear, phased in by 2040. That’s a small slice, so I’m arguing for more than the plan does. Factories that open before then will run on gas, solar and hydro.",
        sources: [{ name: "Asia Daily", href: "https://asiadaily.org/news/20782/" }],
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

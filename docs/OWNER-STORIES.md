# Owner's stories: the real experiences behind the plan

These are first-hand experiences from the owner. Every design choice on the site should answer at least one of them. Keep them in the owner's words where possible, and add new ones at the top.

## Every idea, and where it lives

| Idea | On the site | Status |
| --- | --- | --- |
| Own lanes for buses and motorbikes | `/jalan-kita#goal-1`, `/3d/drive` | Live |
| A city around every station, grand stations | `/jalan-kita#goal-2` | Live |
| Car parks into places for people, café crescent | `/jalan-kita#goal-3`, `/#carpark` | Live |
| Land under highways as shared space | `/jalan-kita#under` | Live |
| Walkway and bike lane under the LRT | `/jalan-kita#beams` | Live |
| Stacked parking at PPRs and condos, and you have to use it | `/jalan-kita#flats` | Live |
| Shop lots for people, not just their cars | `/jalan-kita#shops` | Built, not live yet |
| Courtyard flats | `/courtyard-flats` | Live |
| More buses, no surge pricing | `/ideas#buses`, `/3d/buses` | Live |
| No new highway without rail or a bus lane | `/ideas#highways` | Live |
| Trains between states | `/ideas#rail`, Mind the Train | Live |
| Proton and Perodua build trains | `/ideas#trains` | Live |
| Recycling points at malls and stations | `/ideas#recycling` | Live |
| Nuclear for trains and factories | `/clean-energy`, `/nuclear-101` | Live |
| Driving courses: let people pass first | `/#teach` | Live |
| Cars climb the sidewalk | `/#sidewalk` | Live |
| Streets that force low speed | `/#slow` | Live |
| OKU access, lessons from Singapore | `/oku-safety` | Live |
| Is it worth the money? | `/worth-it` | Live |
| Credit the people already doing the work | `/people` | Live |
| Early versions of both sites | `/early-days` | Live |
| One strong transport commission | Not on the site | Parked: needs who appoints the board, camera data rules and pilot costs |
| Social posting, logins, community wall | Removed | Dropped by the owner |

---

## His phone test (2026-12-25)
*Drives: the menu, the sound, the people links and the README GIFs.*

- "It's too choppy." The car park and courtyard scenes stuttered and the ride was heavy on his phone. Keep scroll scenes above 50 fps with the CPU slowed four times.
- The contrast and text size buttons are gone. Don't bring them back. Dark mode still follows the device.
- He wants music that fits the theme. Ours is made by `tools/make-audio.py`, off until tapped, and the band grows from 2026 to 2036.
- Links must look like links. People are shown as @handles, closed up like their accounts, and go to the whole Instagram page.
- Every page has to reach every other page. `lib/site.ts` is the one list, and `npm run smoke -- --only links` checks it.
- He has three main sites: this one, his portfolio and Mind the Train. Only link the other two at the bottom.
- His main repo will use the GIFs in `docs/gifs`, so don't rename them.

## Shop lots in Seri Iskandar (2026-12-26)
*Drives: `/jalan-kita#shops`.*

- He sent a satellite view of the shop lots in Seri Iskandar, Perak: "how much i hate carcentric shop lots like this... it may seem practical to see it from below, but from a higher view, its just so ugly".
- Our answer keeps every shop. Only the parking moves. The satellite picture belongs to Google, so the site shows our own model instead.

## Courtyard flats (2026-12-25)
*Drives: `/courtyard-flats`.*

> "This kind of concept is cool and good."

- He sent a [reel by mossfieldnotes](https://www.instagram.com/reel/DhWHt8ERJtc/) based on Alicia Pederson's courtyard urbanism. Ours is our own model and credits both.
- Malaysian changes: shade and gaps for wind, a kaki lima on the street, a lift at every entrance, cars stacked first. For new flats only: nobody's home is knocked down.

## His own line for the site (2026-12-25)
*Drives: the home page and the README. Never reword it, only add under it.*

> "what if i were to have power to change my country in 10 years? what would i do?"

## Lintas dengan selamat dan tak harapkan nasib (2026-12-25)
*Drives: the three points on the main page (`/#teach`, `/#sidewalk`, `/#slow`).*

- Mindset alone isn't enough. Add a course that teaches drivers to respect pedestrians and let them pass before moving.
- Cars should ride up over the sidewalk to enter offices and homes, which shows that people walking have right of way.
- In dense cities, build things that slow cars, so the speed limit is kept.

## Recycling at the mall (2026-12-25)
*Drives: `/ideas#recycling`.*

- He recycled 28.0 kg at a mall's recycling centre and thinks every mall and hypermarket should have one, for clothes too, with points or a bit of cash back.
- Photos with other people in them aren't used.

## Musty car park to café crescent (2026-12-25)
*Drives: the scrolling car park on the main page (`/#carpark`) and Goal 3.*

> "imagine if there are buildings and cafes like the Bukit Tunku at the [hypermarket] carpark. It would attract more ppl to gather."

- He sent two satellite views: the curved shop row round a garden in Bukit Tunku, and the big car park near home. He wants it to feel "more fun as well".
- "not rebuild the whole hypermarket. but transforming the carpark": the shop itself stays exactly as it is, in view.
- The old site had a scroll from the musty car park to a bustling place. He wants that back.
- Don't name the hypermarket or the cafés.

## "Some people will argue on the economics" (2026-12-25)
*Drives: `/worth-it` and `/nuclear-101`.*

- Explain how the ideas improve people's lives and the economy, for people who only ask about money.
- One crash course page on nuclear for people who don't understand it. Keep it friendly: don't mock the reader.

## Driving on the DASH (2026-12-25)
*Drives: `/ideas#highways` and `/jalan-kita#under`.*

- PPRs and condos: stack the parking instead of flat gravel, and use the land for places to explore. Residents HAVE to use it: he was shocked that people skip it over the fee when they already pay rent. So the bay is part of the rent and the ground closes to cars.
- Covered walkways hung under elevated LRT and highway beams. Shaded, Hong Kong feel. Bike lanes there too, like Xiamen and parts of Penang.
- Force highway developers to include a railway or a bus lane if they want approval.

## Build our own trains (2026-12-25)
*Drives: `/ideas#trains`.*

- Malaysia always has trouble ordering and maintaining trains and getting parts, and waits for deliveries when it runs short. He wants Proton or Perodua to build trains.
- "if we want to really boost our manufacturing prowess, we need more energy, and nuclear is where its at" (also drives `/clean-energy`).
- He had heard KTMB itself would be leased out. The fact check on the page corrects it: the trains would be leased, not KTMB.

## One strong commission (journal, 2026-11-04)
*Not on the site yet. His own notes say it needs work first.*

- Bring back an independent land transport commission above every operator, use cameras to protect bus lanes, prove it on one corridor, then go national.

## RM16 for a short ride: just take the bus
*Drives: `/ideas#buses` and `/3d/buses`, "What if the bus just came?".*

> "hell na bro. im catching the bus"

- He saw RM16 on a ride-hailing app for a short ride in Shah Alam and took the bus. His question: why doesn't the country have more buses?
- The bus has to come often enough that nobody checks the timetable. More buses only work with their own lane (Goal 1).

## Dream transit: build it like the Elizabeth line
*Drives: the Dream transit stage and its tour site; bus fills, the Goal 2 camera, real bus turns, no crossroads on the highway, the KL skyline.*

> "I also want to add a 'dream transit design' where future LRT will be built like the Elizabeth line in the UK: not fully underground, with open roofs at certain stations (while underground), fully underground, and also elevated (if needed). Study the UK's Elizabeth line and make a demo in there for me."

- A mix of alignments, each used where it fits: **elevated** only where it must be, **portals** down into the ground, **daylit open-roof box stations** (a glass or timber-lattice canopy lets daylight down to the platforms), **bored tunnels** under the dense core, **deep stations** that feel big (vaulted, bright, platform screen doors).
- Every station step-free, with a ticket hall that opens onto a public square with buses and bikes (the end-to-end principle).
- Same session, smaller asks: buses should look lived in ("not too full, but not empty"); the Goal 2 station must not hide behind another station; buses should turn like buses ("so funny seeing them go 90 degrees"); no crossroads on a highway ("put it somewhere residential"); the LRT viaduct must not end in mid-air; bring back Merdeka 118, TRX and KL Tower "in sight, but not the highlight".

## End to end: not everything needs rail
*Drives: the Door-to-door stage, the network overlay, the Showcase tour, feeder buses.*

> "Put a very, very high emphasis on end-to-end connectivity using buses and walk paths, bicycle lanes as well. Not everything needs to be by rail; there can always be other options."

- Every trip should work door to door with no car: walk, bike and bus, with rail where it fits.
- The bus lane is the spine. Feeder buses, protected bike lanes and covered walkways join every neighbourhood to it, with no gaps or dead ends.

## Waiting for the bus beside Old Klang Road
*Drives: noise walls, protected bus stops, the separate bus lane.*

> "I'm waiting for buses beside a roaring highway full of cars and motorcycles, and a single misstep and I can literally fall onto the highway."

- **No bus stop sits on the edge of live traffic.** Waiting areas are set back behind a kerb and a physical barrier (railing, planter wall or bollards), on an island or in a bay.
- **Noise is a safety and dignity issue.** In order of effect:
  1. Cut it at the source: noise cameras for illegal exhausts, electric buses, lower speeds.
  2. Quiet (porous) asphalt.
  3. A ~1.2 m planted **green noise wall** right beside the car lanes.
  4. Earth berms.
  5. Absorptive panels under elevated decks.
  6. Trees, hedges and water for the feeling of calm. Trees alone cut only ~1–2 dB.

## The gravel under the DASH, by the Klang River (Shah Alam)
*Drives: the "Under the highway" stage.*

> "It's empty, full of cars and just ugly gravel. Under built highways: gravel car parks, no areas of recreation, ugly."

After: courts, seats, bike lanes, walk paths, parks, a riverside, flood mitigation and more. Highways are never destroyed; the land under them is given back.

## The covered walk under LRT Hang Tuah
*Drives: the "Under the line" stage.*

> "Below the station there's a Hong Kong-esque walk path under it. Not only a walk path, but also bike lanes AND easy access to bus stops."

## Motorbikes, bicycles and the Federal Highway
*Drives: Goal 1, the lane layout.*

- On the Federal Highway, motorcycles already have the leftmost lane and their own tunnels. Keep that idea, but give buses their own dedicated lane.
- The tunnels are too small. They should be wide, lit and dry.
- Bicycles and motorbikes must not share on highways ("you know how dangerous motorcycles are"). Bicycles get a track inside a wide sidewalk, like major cities do. In residential areas there's no motorbike lane, just bike lanes.
- To reduce motorcycle deaths, make sure nobody feels *forced* to ride one: the bus has to be quick enough to choose instead. The owner doesn't fancy motorcycles much either.

## The 750: stuck in the same jam as the cars
*Drives: the whole site, the opening, `#frustration`, Goal 1.*

**Site rule (owner, Dec 2026):** on the site, keep buses general ("the bus", "RapidKL bus"). Everyone takes buses and everyone gets stuck, so don't name route 750 in the UI, the copy or the bus signs. The trip is "from my home to my workplace": 18 km, 60 to 90 minutes, every day (his correction, 2026-12-26). Don't name the workplace area.

- Home to work is 18 km and takes **60 to 90 minutes** by bus, every day. An early version of the site said 40 minutes, which was one timed bus ride.
- The bus isn't the problem. It shares a lane with cars, so it crawls with them.
- In the owner's words: *"You can add a bus every second, but if it still shares congestion with cars, what's the point?"*
- With its own lane (a projection, not measured): about 40 minutes door to door, or **≈270 hours a year back** for one daily rider.
- Bus stops today are "a pole and a puddle". Nobody uses the bus to go *jalan-jalan* in the evenings or at weekends.

## Crossing the road: safe, not lucky
*Drives: the crossing stage, the footbridge stage, the driving-school course.*

> "I want to cross the road and feel SAFE, not feel LUCKY."

- Footbridges (jejantas) are fine, but not so tall they're a climb with your shopping, and not disconnected or left unmaintained until they're ugly. Keep them low, with lifts, and joined to the kaki lima.
- Add a driving-school course: **pedestrians have the road. Always stop.** Teach it to new and repeat licence takers, with the law and the punishment.

## The hypermarket car park near home
*Drives: Goal 3, shared spaces.*

- There's a car park the size of a neighbourhood that mostly sits empty, and nobody goes there unless they're shopping.
- Give landowners tax breaks for sharing that land.
- Stack the parking, in a building or underground.
- Put mini shop lots, food and a bus stop (park & ride) at street level.
- Use the rest for parks, courts and a pasar malam.
- Don't name the brand.

## Stations should be grand
*Drives: Goal 2.*

- KTM stations should feel grand, not like sheds behind a highway.
- The style: modern tropical mixed with heritage arches.
- Build a real city around every station: homes, shops and a bus interchange within a 10-minute walk.
- Bike & Ride parking at stops, Dutch style, with bicycles and motorbikes kept separate.

## Drive my bus: how he wants it (2026-12-26)
*Drives: `/3d/drive`.*

- It was too hidden and "not really that interactive". It should be highlighted, because it's a good feature.
- You drive, with an inside view and an outside, third-person view. You stop, pick people up, see them tap on the Touch 'n Go scanner, drive to the next stop, and people get off. "A very usual way of people taking the bus."
- The road needs homes, malls, shop lots and parks, with twists and turns.
- In a before and after picture, never make it look like a building was destroyed for a bike lane.


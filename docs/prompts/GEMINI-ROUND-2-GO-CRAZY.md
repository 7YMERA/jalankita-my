# Round 2: go crazy

*A second brief for Gemini. Read it after `GEMINI-WORLD-CLASS.md`. Where the two disagree, this one wins.*

---

## 0. The honest feedback first

Round 1 was good engineering. You cut draw calls, fixed collisions, removed every blur overlay, added a calculator, a noise readout, rain, share cards and a Commuter Pass. All of it was verified and honest. Thank you.

**But the owner's verdict was: "That sucks. It's holding itself back."**

Here's why. You spent your creativity on the *interface around* the city: panels, pills, buttons, drawers, a slider. The **city itself barely changed.** Same buildings, same streets, same flat grass, same scenes, same finale with a timeline bar on top. Nobody will send this to a friend because of a calculator. They'll send it because of something they *saw* that they've never seen before.

You played it safe on purpose. You listed the bold ideas (Jawi/Rumi signs, streaming, cutting stages) and then deferred every one of them to "week 2". **This is week 2.** Stop deferring.

You also asked permission for things you didn't need permission for. The owner's answer to "should I rework this?" is **yes**. In this round you have far more freedom than in round 1.

---

## 1. Your new mandate

1. **Turn the site into a living, explorable map** (section 2). This is the headline.
2. **Go crazy with the 3D world.** It's the star of the site, and it's where the leap has to happen.
3. **Rework anything** that isn't good enough. Scenes, stages, cameras, layout, copy, the order of the story. If a stage is weak, rebuild it from scratch. If two stages repeat, merge them. If the finale is a city with a slider, throw that away and make an ending people remember.
4. **Suggest a lot.** At least **40 ideas** this time, most of them about the 3D world, and build as many of the best ones as you can.
5. **Bias to building, not to deferring.** If an idea is good and fits the rules in section 5, build it. Don't park it in "what's next". If something is genuinely too big, build a rough, working first version, not a note.

You don't need to ask before:
- replacing or remodelling any 3D model (in code, or in Blender under `blender/`, exporting GLBs to `assets/models/`),
- adding new scenes, districts, landmarks, weather, times of day, vehicles, people, animals, events,
- rebuilding a stage's camera, its order in the story, or its copy,
- merging or cutting stages (keep the old section `id`s working as redirects or anchors so links don't break),
- changing the design of UI panels, as long as they stay readable and fast,
- adding asset compression and streaming (Draco or meshopt, KTX2 or WebP, lazy-loading late stages). The budget section below now *expects* this.

---

## 2. The big pivot: from manifesto to a living map

**This is the headline of round 2.** The owner wants Jalan Kita to grow beyond a manifesto you scroll through once. It should become a **free-roam, explorable map** of the Klang Valley: a place anyone can wander, zoom into their own neighbourhood, and see how each suggestion transforms the landscape for **everyone involved**.

Think of a game world map, the kind you open in a great open-world game, then make it **better**: real places, real problems, real proposals, and real people affected. Not a game you win, but a world you explore and argue about.

### Two modes, one world

- **Story mode** (what exists now, tightened): the guided, authored scroll through the manifesto. It stays, as the best first visit.
- **Map mode** (new): the same 3D world, opened up. The visitor leaves the guided path and roams freely, at their own pace, anywhere on the map.

Moving between the two should feel seamless. Story mode can end by "zooming out" into the map, and every map location can offer "see this in the story".

### What map mode should let people do

- **Roam freely:** drag to pan, scroll or pinch to zoom from a whole-valley overview down to street level, rotate gently. Smooth and calm, with easing and no jolts. Keyboard and touch both work.
- **Find their own place:** search or tap a neighbourhood (Section 13 Shah Alam, Old Klang Road, the Federal Highway corridor, Mid Valley and so on) and fly there smoothly.
- **Toggle each proposal on the map:** bus lanes, motorbike lanes, island stops, station cities, car parks into parks, safe crossings, greened highways, footbridges with lifts, the dream transit line. Each one is a layer you can switch on and off, and watch the landscape change **in place**, at that spot.
- **Compare 2026 and 2036 anywhere,** not just in authored stages: a wipe, a toggle or a time slider that works wherever the camera is.
- **See it through everyone's eyes.** A "who's affected" lens with personas, for example:
  - a daily bus rider, a motorbike rider, a driver, a cyclist,
  - a grandmother crossing the road, a parent with a stroller, a wheelchair user, a schoolchild,
  - a shopkeeper on the kaki lima, a hawker at the pasar malam, a delivery rider, a bus driver,
  - someone living next to the highway.

  Pick a persona and the map shows what changes **for them**: their route, their time, their safety, the noise outside their window, the shade on their walk. Be honest: show trade-offs too (a driver may lose a lane; show what they gain instead).
- **Read the place:** tapping a spot opens a calm card with what's there in 2026, what the proposal changes, the numbers (time, safety, noise, green space) with sources, and the owner's own note where one exists.
- **Leave a mark:** let visitors pin a problem or a suggestion ("broken crossing here", "this stop needs a shelter"), linked to the KakiLima community report wall. No accounts needed to browse; any data collected must be minimal, consented and anonymous by default.
- **Share a place:** every location, layer combination, persona and year is a shareable link with its own preview image, so people can send "look what this would do to my street".

### How the map should look and feel

- **Stylised, beautiful, readable.** A crafted miniature of the Klang Valley, not a satellite clone: the existing low-poly style, pushed further. Clear roads, recognisable landmarks on the horizon, districts with their own character.
- **Real geography, simplified.** Use OpenStreetMap data (already credited on the site) for road layout, rivers and building footprints where it helps, simplified into the site's style. Keep the attribution.
- **Living:** buses, trains, motorbikes, people and weather move across the map at every zoom level, so it never feels like a static diagram.
- **Readable at every zoom:** from far away, colour-coded network lines and district labels (like a beautiful transit map in 3D); up close, full street detail with people and shops.
- **Calm controls:** this is still the owner's calm-camera rule. Free movement is fine; motion sickness, snapping, shaking and mouse-follow drift are not.

### How to build it without melting phones

- Split the world into **tiles or districts** that stream in and out with level of detail: far districts as cheap impostors, near ones in full detail. Keep the per-frame budget from section 5.
- Reuse the existing city, models and instancing systems as the first district. Expand outwards from there.
- Start with a **working first version**: the current corridor as a roamable map with layers, the 2026/2036 toggle and two or three personas. Then grow it district by district. A rough but real map mode beats a perfect plan.
- Phones get a lighter map (fewer props, 2.5D top-down option), still smooth.

### Ideas to push further (pick, combine, beat)

- A **"My commute"** mode: set home and work, watch your trip animate today versus 2036, with time and cost.
- A **heatmap layer** for danger (crashes), noise, heat (shade) and walkability, before and after.
- A **"day in the life" timeline** at any spot, from subuh to midnight.
- **Discovery:** small hidden stories and Easter eggs around the map that reward exploring.
- A **planner's view** with lane widths, costs and phasing per district, for the sceptics.
- A **community layer** showing where visitors pinned problems, clustered and anonymous.

In your report, give map mode its own section: what you built, how it feels, screenshots at overview and street level, perf at both zooms, and what you'd build next to turn it into the best civic map anyone has made.

---

## 3. The 3D world: what "go crazy" means

Here's a long list to get you going. **Steal from it, combine it, beat it.** Your own ideas count for more than these.

### Make the city feel Malaysian and lived-in
- **Real street life:** a mamak with plastic chairs spilling onto the kaki lima at night, a teh tarik pour, a pasar malam setting up under the canopy with tents, strings of bulbs and smoke from a satay grill, a kuih stall, a roti canai flip, delivery riders with their boxes queueing at a stall.
- **Shophouses with character:** five-foot ways, arches, louvred windows, faded paint, signboards in Rumi, Jawi, Chinese and Tamil (generic names, no real brands), roller shutters half-open, potted plants, a sleeping cat.
- **Places of worship and community:** a surau with its dome and a wakaf under a tree, a Chinese temple's red lanterns, a Hindu temple's gopuram in the distance, a school with a padang and a field-day crowd.
- **Nature that belongs here:** rain trees, angsana, banana and papaya in back yards, bougainvillea over fences, monsoon drains that run full when it rains, the Klang River with its banks greened, kingfishers, mynas on the wires, a monitor lizard by the drain (as an Easter egg).
- **Weather as storytelling:** the 4:30 p.m. downpour, done big: puddles that reflect, run-off in the monsoon drains, motorcyclists sheltering under the flyover in 2026, and dry, covered walkways keeping everyone moving in 2036. Haze days in 2026, clear skies in 2036. Heat shimmer over asphalt. Rainbows after rain.
- **Time and light:** a full day from dawn subuh blue to midday glare to golden hour to night, with street lights, lit windows, glowing bus interiors, LED stop boards, lanterns and stars. Night in 2026 is dark and unsafe-feeling; night in 2036 is warm and busy.

### Make the 2026 → 2036 change spectacular
- **The transformation as an event, not a swap.** Lanes paint themselves on the road, kerbs rise out of the asphalt, trees grow from saplings, the car-park asphalt cracks and peels away to grass, the stations unfold, the people arrive. Make the visitor *want* to press "Hold" again and again just to watch it.
- **A time-lapse mode** that runs the whole decade in 60 seconds over one fixed shot: construction cranes, scaffolding, workers in hi-vis, the city filling in year by year.
- **A split-screen or wipe** that drags a line across the live 3D city, 2026 on one side and 2036 on the other, in the same frame.

### Give the visitor new ways to be in the world
- **Ride along:** sit inside the bus as it glides past the jam in its own lane, through the window, people around you, the city sliding by. Then ride the motorbike through the tunnel, then cycle the promenade, then walk the covered walkway. First-person or over-the-shoulder, still calm and steady.
- **A street-level walk** in any stage: drop the camera to eye height and stroll the promenade.
- **Build-your-own street:** let the visitor drag lane widths, add a bus lane, plant trees, and see the city and the numbers change live (the `play.html` simulator is a starting point; you can rebuild it).
- **A miniature model mode:** the whole corridor as a tilt-shift diorama on a table, with clickable districts.

### Landmarks and scale
- **The skyline as a character:** Merdeka 118, Exchange 106, KL Tower and KLCC on the horizon, catching the light at golden hour. Far background, never the highlight, but beautiful.
- **New districts:** the Shah Alam end (Section 13, the Blue Mosque dome far off), a Mid Valley-style destination at the other end, so the journey has a start and an end you can see.
- **The finale:** throw out "city + slider". Ideas: a slow, single, continuous flight down the whole 2036 corridor from Section 13 to the city, ending on someone stepping off a bus at dusk. Or the camera pulls back from one person at a bus stop to the whole Klang Valley lit up at night, with every route glowing. Or something better.

### Craft
- **Better materials:** wet asphalt, worn road paint, concrete with stains, glass with reflections, leaves that move in the wind.
- **Better people:** more variety (baju kurung, tudung, songkok, office wear, school uniforms, hi-vis, delivery riders), groups that walk together, kids who run, an uncle who stops to chat.
- **Sound tied to the world:** azan in the distance at maghrib (respectfully, short, from far away), the clack of a train over a joint, a hawker calling out, rain on zinc roofs.

---

## 4. Rework list: the owner wants these looked at hard

- **The opening.** It's better than before. Now make it *cinematic*: the first five seconds should be a shot nobody forgets.
- **The 2026 views.** They often look empty and broken (bare concrete, stubs of islands). 2026 should feel *real*: full, noisy, hot, hostile, with the jam, the touts, the motorbikes in the gutter, the bus stuck. Also fix the **blue car floating sideways near the pavement in Goal 1's 2026 view.**
- **Repetition.** Goal stages, blog cards and charter cards tell the same things three times. Restructure so each idea is told once, brilliantly. Fewer, stronger stages are better than 19 thin ones.
- **The finale and the ending.** See above. Currently it's the weakest part.
- **Phone.** The site is about 44 phone screens long. A commuter on a bus needs the story in a few minutes. Design a phone experience that's shorter, more vertical and more thumb-friendly, even if it's structurally different from desktop.
- **Load time.** 13.7 MB up front is too much for Malaysian 4G. Compress and stream. You were afraid of breaking things here; do it carefully, test it, and do it.

---

## 5. What still holds (short version)

Everything in section 3 of `GEMINI-WORLD-CLASS.md` still applies. In short:

- **Privacy:** no age, no employer or colleague names, residence only as "Section 13, Shah Alam", no hypermarket brand, no GitHub links in the UI, no bus route numbers (keep buses general).
- **Palette:** cobalt `#0047AB`, signal red `#D92332`, emerald `#0E7C59`, sandstone `#D6CBB8`, golden sky `#FFB259`, transit teal `#0f6e6a` and brass. **No purple, magenta or pink, ever** (skies, lights and night included).
- **Never show highways destroyed.** Green them, calm them, add life under them.
- **No real logos or trademarks.** Generic signs only.
- **The camera stays calm.** Steady, drone-like, eased, no mouse-follow, no snapping, no barrel rolls. A ride-along is fine if it's smooth and steady.
- **Respect `prefers-reduced-motion`**, keyboard use and screen readers.
- **Cultural respect.** Places of worship, the azan and people of every community are shown with care and dignity, never as props or jokes.
- **No AI model names** in commits, code or docs.

### The performance budget, updated

The budget was never meant to stop ambition. It's there to keep the site smooth. So:
- **Per frame:** stay under **300 draw calls and 600k triangles** at 1440 px. Use instancing, merged geometry, LOD, impostors for far buildings, and culling to fit *more* into the same budget, not to shrink the world.
- **Load:** compress GLBs (Draco or meshopt) and textures (KTX2 or WebP), and lazy-load late-stage assets. **Target under 5 MB before the first stage is interactive**, with the rest streaming in while the visitor reads.
- **Phone:** smooth scrolling on a mid-range Android. A lighter "phone city" (fewer props, simpler materials) is allowed and encouraged.

If a great idea doesn't fit the budget, **make it fit** (bake it, instance it, fake it with a texture, show it only in its own stage). Don't drop it.

---

## 6. Run the collective again, louder

Use the same swarm as round 1 (section 5 of `GEMINI-WORLD-CLASS.md`), with these changes:

- **Add four creative seats:** a **Map Experience Director** (map mode: roaming, layers, personas, search, sharing; owns section 2), a **Malaysian Street Life Director** (people, food, culture, signage, community), a **Lighting and Weather Director** (time of day, rain, haze, night), and a **Set Designer** (new districts, landmarks, set pieces and the finale).
- **Add one auditor seat:** a **Fairness Auditor** who checks that map mode shows every persona's trade-offs honestly, drivers and shopkeepers included, and that nobody is left out (elderly, disabled, children, low-income riders).
- **The Wildcard now leads the first round**, before anyone else speaks.
- **Auditors may only veto for a section 5 rule.** "Risky", "big" or "could break" are not vetoes. They're reasons to build carefully and test well.
- **The jury bar is now 9.** Anything under 9 gets another pass.
- **"Would someone screenshot this and send it to a friend?"** Ask this about every slice. If the answer is no, it's not done.

---

## 7. Working method

- Start a new branch from `feat/world-class-leap` (or from `main` if it's been merged), e.g. `feat/round-2`.
- Build in slices, one big idea per commit, with screenshots (1440 px and 390 px) and perf numbers for every stage you touch.
- Run `npm run check` and `npm run build` after every slice. Add a dated entry at the top of `docs/CLAUDE-LOG.md`.
- **Push the branch to GitHub when you finish** (`git push -u origin <branch>`), so it can be reviewed. Don't push to `main` and don't open a PR.
- If you change Blender files, keep the `.blend` sources in `blender/` and export GLBs to `assets/models/`. Update `assets/models/CATALOG.md`.

---

## 8. What I want back

1. **The leap in one paragraph**, and **three screenshots** that show it best.
2. **Map mode**: what you built, how it feels, screenshots at overview and street level, perf at both zooms.
3. **The 40+ ideas**, each marked *built*, *built (rough)* or *not built*, with one line each. Aim for more built than not.
4. **What you reworked or removed**, and why.
5. **Perf and load numbers**: every stage (calls and triangles), plus total download before the first stage is interactive, before and after.
6. **What's still rough**, honestly.
7. **The jury scores** (bar: 9).

---

Round 1 proved you can be careful. Round 2 is about being **brave**. Make a map of the Klang Valley that people recognise as their own, let them wander it freely, and show everyone, street by street, the version they'd fight for.

**Selamat, bukan nasib.** Go big.

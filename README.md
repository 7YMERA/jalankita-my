# Jalan Kita · Alif Najmi’s plan for 2026–2036

> **Jalan Kita** ("Our Street") · slogan **"Selamat, bukan nasib"** (safe, not lucky). Repo `7YMERA/jalankita-my` (renamed from `alif-manifesto`, then `ruangkita-my`, on 2026-12-01), live at `jalankita-my.vercel.app`.

An interactive 3D Malaysian civic & political manifesto for **Muhammad Alif Najmi (`7YMERA`)** charting a personal 10-year roadmap (2026–2036) toward Malaysian public office, told as a five-act story with the voter as hero. Three signature goals lead: a shared lane for buses and motorbikes, a city beside every train station, and shared community spaces built on underused car parks. It also covers high-frequency railways, greened & flower-decorated existing highways, continuous shaded sidewalks (*kaki lima*), elderly-first crossings, and vibrant shared community spaces.

---

## Agent Handoff & Owner Rules (Read First!)

> **Working on Jalan Kita and KakiLima together?** Start with [`docs/HANDOFF.md`](docs/HANDOFF.md): the exact state, owner rules, three signature goals, and the open task lists for both repos.

> **Why the project looks the way it does:** the owner's own stories (the 750 bus, Old Klang Road, the gravel under the DASH, LRT Hang Tuah) are in [`docs/OWNER-STORIES.md`](docs/OWNER-STORIES.md). Read them before changing any scene.

Read [`docs/CLAUDE-LOG.md`](docs/CLAUDE-LOG.md) and `7YMERA/skills/project-skills/alif-manifesto/SKILL.md` first, and update `docs/CLAUDE-LOG.md` + this `README.md` in the same commit. Follow these non-negotiable rules from the owner:

1. **Privacy (Public Repo)**:
   - Personal manifesto only — never publish any employer or company names, client details, or colleagues' info.
   - Keep Shah Alam residence general as **"Section 13, Shah Alam"** — never publish exact apartment names or street numbers.
   - Do **not** link the public GitHub source code in the UI.
2. **Timeline & Copy**:
   - **Never mention age** — anchor all milestones strictly by **year** (`2026`, `2026–2027`, `2028–2029`, `2030–2031`, `2036`).
   - Emphasize pragmatism on highways: **do NOT destroy existing highways** — keep them utilized with traffic on top, stop building *new* urban mega-highways, and decorate existing concrete pillars/decks with **tropical greenery & flowers**.
   - Highlight the real **RapidKL 750** commute audit (**Section 13, Shah Alam → Mid Valley, KL · 18 km · 40 min · 2.22 min/km**): *"You can add a bus every second, but if it still shares congestion with cars, what's the point?"*
3. **Three signature goals must stay prominent** (owner's words: "I need it to be very obvious what my goal is"):
   1. **Own lanes for buses and motorbikes**, out of car traffic: a 3.6 m bus lane and a 3.6 m motorbikes-only lane on the far left (builds on the Federal Highway's motorcycle lane), then a planted buffer and a wide, tree-lined shared promenade (3.0 m two-way bike track, tactile strip, 4.2 m walking zone), island bus stops with a raised zebra, and a wide, lit, dry motorbike tunnel. The aim is that nobody is *forced* to ride a motorbike: the bus is quick enough to choose instead. Includes Dutch-style **Bike & Ride** parking at major stops (bicycles first, a separate motorbike bay) and dedicated, kerbed bike tracks only in neighbourhoods and station districts (cyclists on the highway use the promenade's bike track, never the motorbike lane; one residential street has protected bike lanes and no motorbike lane, 30 km/h).
   1a. **Under the highway.** The gravel car park under the elevated highway, beside the river, becomes a riverside park: futsal and basketball courts in the shade of the deck, a walk and bike track along the bank, terraced planted banks, a wetland pond and rain gardens that hold the flood (`#stage-underdeck`).
   1b. **Under the line.** The land beneath the elevated LRT becomes a shaded, lit street for people (like the covered walk under LRT Hang Tuah): a paved walkway, a bike track joined to the promenade network, a lift and escalator from the station and the bus stop at its foot (`#stage-underline`).
   1d. **Dream transit** (`#stage-transit`, key `transit`): an Elizabeth-line style cutaway diorama east of the station district. Elevated only where it must, a portal, a daylit open-roof box station, twin bored tunnels under the dense core, a deep station with full-height platform screen doors, a lift and an escalator shaft, all step-free, with the ticket hall opening onto a square with buses and bikes. Deep teal and brass (not the real line's purple). "Inspired by London's Elizabeth line."
   1c. **End to end, door to door.** The owner's connectivity principle: not everything needs rail. Buses, protected bike lanes and covered footpaths are joined with no gaps, so every trip works without a car. `#stage-connect` follows one traveller (walk, cycle, bus, covered walk); the network overlay draws bus (cobalt), bike (green), walk (sand) and rail (white) as ribbons joined at interchange nodes, and shows the 2026 trip breaking at a highway, a car park and a pole by fast traffic.
   2. **Station-area revamp: a city beside the station, not a highway.** Grand stations (modern tropical roof + heritage arches), proper bus stops (shade, seats, live times, safe crossing), homes and shops within a 10-minute walk.
   3. **Shared spaces from empty car parks** (the owner's strongest goal): eliminate dead, underused space and use it for community life. Landowners get **tax breaks** for turning underused surface parking into community space (parks, shop lots). Parking is **stacked** (underground, or multi-storey parking buildings) instead of a sea of asphalt. The parking building's ground floor holds **mini shop lots, food stalls and a bus stop**, so it doubles as a **park & ride** as well as mall parking. Example from the owner's own area: a hypermarket with a huge, ugly, mostly empty car park that nobody visits unless they must. Do **not** name the brand on the site.
   They own `#phase-1` and `#phase-2` (`.blog-section--signature` + `.signature-badge`), charter cards 0 and 1 (`.charter-card--signature`), the goal stages, and the gate headline; Goal 3 is being added (2026-12-01).
   Other owner positions to keep: **"Cross the road and feel safe, not lucky"**; footbridges are fine only if low, with lifts, connected and maintained; a **driving-school module** teaching that pedestrians have priority (always stop), plus the law and penalty, for new drivers and test retakers; buses young people can use to *jalan-jalan* without a car.
4. **Visual & UX Rules**:
   - **Theme**: Malaysian **RapidKL Cobalt Blue (`#0047AB`) + Signal Red (`#D92332`)** + tropical emerald green (`#0E7C59`). **Zero purple or magenta.**
   - **No mouse-following camera drift** and **no sharp zig-zag camera angles** — keep the camera gliding smoothly along a calm, straight forward axis.
   - **No early 3D spoiler toggle buttons** in Chapters 01–02 — let the ugliness-to-shared-spaces progression happen naturally as you scroll.
   - **No white footer bar at the bottom** — keep the end-of-scroll Kuala Lumpur city showcase full-bleed 3D with the floating **Before / After** slider (`progress > 88%`), floating **↑ Top** button, and subtle bottom-left copyright badge.
   - **Compact left/right cards** (`max-width: 455px`) with bold scannable headlines (`<mark class="hl">`) and an accent ribbon (gold on signature cards) so text is instantly readable without blocking the center 3D city.
   - **Logos in Top Bar**: GitHub avatar (`github-avatar.png`) for the brand mark, custom sidewalk/leaf SVG (`kakilima-logo.svg`) for **KakiLima**, and the portfolio site's own glass `\7` tile (`7ymera-glass-logo-256.png`, copied from `7ymera.github.io/assets/icons/`) for **Portfolio**.

---

## v3 site (2026-12-13): low-poly city, four tabs

The scroll story and the detailed city are gone. The site is one screen (`100svh`) over a light low-poly
Klang Valley, with four tabs:

| Tab | What it does |
|---|---|
| **Ideas** (default) | Six idea cards (one sentence, one number each) beside the live **2026 \| 2036 slider**, which is on by default. Picking a card flies the camera to it and lights only its layers; idea 04 switches on X-Ray. Buttons start the **6-stop tour** (the old 18-act story, trimmed) and the **10-year build** time-lapse. On a phone it shows one idea at a time, picked from a row of numbers. |
| **Explore** | Free-roam map with Districts, Layers, People, 10-yr build and Race. The dock shows only 2026/2036, Split, X-Ray and **More** (Ride bus, time of day, Hujan rain, reset view, share). |
| **Build your city** | The 36 m street studio (`play.html?embed=1`, which hides its own header). Next step: grow it from one street to a city block. |
| **Act** | The commute calculator ("what is the jam taking from you"), the 2036 Commuter Pass, a local witness stamp, the postcard, a pin drop on the map, and KakiLima. |

| File | Responsibility |
|---|---|
| `index.html` | The whole app shell: top bar, four tabs, Ideas panel, Explore drawer, dock + More menu, tour, studio frame, Act panel. |
| `src/v2/app.js` | Tab router (`ideas`, `map`, `studio`, `action`, plus the hidden `story` tour), Ideas cards, dock, drawer, deep links (`?tab=`, `?district=`, `?year=`, `?split=`, `?xray=1`; old `#stage` hashes go to the nearest tour stop). |
| `src/v2/data.js` | Districts, proposals, `IDEAS` (the six cards), personas, time-lapse phases, race presets, pass priorities. Pure data. |
| `src/v2/storyData.js`, `storyMode.js` | The tour. `TOUR_IDS` picks 6 of the original 18 acts, which stay in the file as source copy. |
| `src/v2/engine.js` + `klangValley.js`, `fleet.js`, `proposals.js`, `weather.js` | The low-poly 3D engine: island, instanced traffic, proposal layers, rain and time of day, dual-pass split wipe, X-Ray. |
| `src/v2/music.js` | Original generative score (Web Audio, opt-in). |
| `src/v2/v2.css` | All app styles. The v3 block is at the end of the file. |
| `play.html`, `src/play.js`, `src/play3d.js`, `src/play.css`, `styles.css` | The street studio. |
| `src/evidence.js`, `src/postcard.js`, `src/cursor.js` | Sources drawer and commute calculator, postcard and pass export, desktop cursor. |
| `tools/smoke.mjs` | `npm run check` (after `npm run build`): every tab and the tour at 1300 px and 390 px; fails on page errors, failed requests, sideways scroll or more than 180 draw calls. `SHOTS=dir` saves screenshots. |
| `archive/` | The old detailed city's GLB models, meshes and textures. Not loaded and not deployed; kept for future projects. |
| `blender/` | Blender sources of the GLBs. |

**Look:** the street studio's style everywhere: blue sky, saturated low-poly colours, 2 px cobalt card borders, colour-swatch idea cards, navy dock with an amber active state.

**Budget (measured 2026-12-13):** about 0.55 MB on first load (fonts not counted), 0 GLB requests; draw calls 28 to 71 depending on the view (71 is the dual-pass slider).

The old scroll site is in git history: everything before the v3 commit on `main` (last scroll commit `54520a7`).

---

## Iteration History (What Was Built & Refined)

1. **Initial Foundation (`77e641b`)**: Built the 6-chapter scroll manifesto, civic-editorial CSS, Three.js morphing street, and Vercel static config.
2. **Real KL Models & Year-Driven Timeline (`dc7f1a7`)**: Removed all age mentions in favor of pure years (`2026`–`2036`), imported the 4 real 3D KL models from `7YMERA/7ymera.github.io`, added kinetic year watermark & Auto-Cruise.
3. **Keep & Green Highways (`51f2c79`)**: Added Chapter `02` (*"Does this mean destroying highways? No."*), kept the 3D concrete overpass standing permanently, and wrapped it in living greenery.
4. **Steady Camera & Railway Advocacy (`abb2dba`)**: Removed mouse-follow camera parallax, added elevated railway viaduct + gliding 4-car electric train, and expanded the 2036 Charter to 6 pillars led by Railways.
5. **Real RapidKL 750 Commute Audit (`20266c4`)**: Added Alif's real **Section 13, Shah Alam → Mid Valley (18 km · 40 min · 2.22 min/km)** commute math while keeping his exact apartment private.
6. **RapidKL Red & Blue Showcase + Portfolio Assets (`65a95b6`, `cca9425`)**: Switched to RapidKL Red & Blue theme, imported portfolio terrain/facade textures, added gradient sky dome + 900 stars, fixed choppy Exchange 106 shading, removed white footer bar & source link, moved KakiLima & Portfolio to top nav, expanded into a sprawling colorful Malaysian metropolis with prominent RapidKL bus stops and map-accurate KL coordinates.
7. **Highway Traffic, Flowers, Parks, Basketball Court & Solid LRT (`d5d2a0b`, `6552cb5`)**: Added 34 visible vehicles on top of the highway deck, decorated highway pillars & planters with vibrant Malaysian flowers, fixed floating LRT station roofs with full columns + KL Sentral concourse, built a community park + 3D basketball court, colored all 4 KL landmarks accurately, and upgraded scroll cards with big highlighted headlines.
8. **Ugliness → Shared Spaces + End-of-Scroll Before/After (`f0aac9c`)**: Made sky haze, sidewalks, shophouses, awnings, and towers progressively transform from drab 2026 grey to vibrant 2036 colors, and added the end-of-scroll Before/After slider.
9. **`Press to Go` Opening, Underground LRT, KLCC Ring Road & Logos (`d7c87f9`, `dcb509d`, `a2c17da`)**: Replaced the opening modal with the interactive `Press to Go` behind-the-bus opening (zoom-in → pull-back with frozen zero-clipping jam), smoothed camera angles to a straight forward glide, routed the LRT underground into a tunnel portal before KLCC, added a curved KLCC perimeter ring road, and added the GitHub avatar, custom KakiLima SVG, and glossy mirror `\7` portfolio logo.

10. **Polish pass (2026-11-27)**: Fixed a `metricCur is not defined` crash in the simulator, removed the duplicate scenario label and emoji icons (now outline SVG), made reduced-motion honoured across scroll, intro, simulator and timelapse, raised tap targets to 44 px, darkened small red text for contrast, fixed the skip link to move focus, removed the unreferenced legacy root `app.js`/`scene.js`/`audio.js`, and added twitter meta and a `<noscript>` summary.
11. **Induced Demand Test in 3D (2026-11-27)**: The simulator is now a full-bleed section whose stage is the 3D city itself. Each bypass grows as a tangle of looping, crossing flyovers (Malaysian interchange spaghetti, built as curved ribbons with instanced piers) and floods with bumper-to-bumper traffic (instanced cars, 3 draw calls per ribbon); "Mass rail" collapses the stack and plays the existing 2036 transformation. Removed the 2D canvas, the invented "2028/2032" years and the unsourced stats, and corrected the old 48-minute journey to the measured 40.
12. **Real-KL network, skyline and camera (2026-11-27)**: Roads are now a checked graph: the boulevard joins the KLCC ring through a curved connector, four arterials (Ampang, Tun Razak, Sultan Ismail, Pantai-bound) leave the ring and run off into the haze, cross-streets run to the horizon, both ends of the elevated highway come down and land on roads, and the rail viaduct dives into a tunnel at each end. Grey boxes became a rule-placed CBD skyline with window facades; Bukit Nanas is a real hill with trees. The camera is one forward glide with landmark highlights (old camera: up to 3,446 deg per unit of scroll and backward motion in 224 of 600 steps; new: 238 and none). Desktop gets HDR bloom, filmic grade and vignette.
13. **Real towers and a dying street (2026-11-27)**: Landmark models are the portfolio's newer exports (Merdeka 118 has twice the triangles of the old copy, which is why it looked patchy). The procedural boxes are gone: the background is real Kuala Lumpur (OpenStreetMap footprints and heights from `7ymera.github.io`, `assets/city/kl_city.json`, credited in the page), about 1,100 buildings kept after clearing roads and the corridor. The bypass flyovers now sweep left and right over the shophouses; with them, the regular roads empty and the shoplots grey out, and the simulator says what that means: noisy, dead, and nobody wants to live, work or do business there.
14. **Brief audit fixes (2026-11-27)**: cards are compact (455 px) and alternate left and right so the street stays visible, with "destroy highways" on the right; key phrases are bigger and bolder; the highway turns green only when its own chapter arrives (47-62% scroll) and starts jammed and still, flowing only once congestion clears; the bus's rear sign shows `750 / KL SENTRAL` in amber LEDs; phases are flowcharts (nodes, arrows, an interchange node) joined by rail-map lines drawn from the cards' real positions, and three lines fan from Phase 3 down both sides of 2036; the park with a basketball court and the KL Sentral hub exist; Before / After labels; portfolio logo from the portfolio; sound copy now says trees absorb, reflect and disperse noise and buses make streets quieter.
15. **Simulator as a HUD, real landmark colours, road widening (2026-11-28)**: the Induced Demand Test now has a drone-HUD frame (step list, live readout with vs-today chips, pins on the city, autoplay) and a new step that demolishes the shophouses and adds lanes that fill up. Landmark finishes follow their real materials.\n15. **7YMERA/skills pass & Lenis smooth scroll (2026-11-27)**: added Lenis smooth wheel scrolling (gated while intro is locked, paused on hidden tabs, disabled under `prefers-reduced-motion`); wired `.animate-on-scroll` onto editorial chapters, charter pillars (staggered), and creed box; upgraded the RAF loop to truly cancel/restart on offscreen, hidden tab, or `webglcontextlost`/`webglcontextrestored`; paused hidden `.scroll-cue-chevron` bounce animation; fixed Web Audio `setTargetAtTime` queue buildup (`cancelScheduledValues`) and paused horn/bird timers when muted or hidden; scaled HiDPI post-processing MSAA (`dpr > 1.25 ? 2 : 4`); enforced mobile DPR cap on resize and trimmed heavy mobile `backdrop-filter`; added portrait FOV pullback, reactive `prefers-reduced-motion`, graceful `.no-webgl` fallback, and sunlit 2036 breeze motes (`cloud-pass` skill).
16. **High-visibility cinematic & 21st.dev upgrade (2026-11-27)**: added GSAP ScrollTrigger masked word-by-word kinetic headline reveals (preserving `<mark class="hl">`), staggered flowchart station cascades, rolling RapidKL 750 stat tickers (`40 min` / `22 min`), scroll-drawn rail-map SVG beams with glowing interchange pulses, floating Kinetic Year & Transit Line HUD (`2026 → 2036`), 21st.dev cursor-tracked border spotlight + subtle 3D tilt + interactive **Grid ↔ 3D Deck** Charter switcher, and dramatic 2026 overcast smog → 2036 golden-hour 3D sky contrast with atmospheric sun scatter, golden sun corona sprite, brighter sunlit motes, and dynamic post-processing saturation/bloom mood grading.
18. **v3 rebuild (2026-12-13)**: main now runs the low-poly "Floating Diamond" app from the Round 4 / hybrid branches, cut to four tabs (Ideas, Explore, Build your city, Act). The 2026 | 2036 slider is on from the first screen, the story is a 6-stop tour, the dock has a More menu, the studio loads without its own header, the old engine (`src/scene.js`, `src/city/*`, map mode, gsap, lenis) is deleted and its assets moved to `archive/`.
17. **Performance, Route HUD, Accessibility & Civic Whimsy pass (2026-11-27)**: added immutable `/assets/*` caching and hardened security headers (`X-Frame-Options: DENY`, `Permissions-Policy`) in `vercel.json`; split `motion` (`gsap`, `lenis`) into its own Vite vendor chunk alongside `three`; generated a `1200×630` RapidKL-palette Klang Valley social preview card (`assets/og-card.png`) wired to `og:image` and `twitter:image`; converted `#year-hud` into an interactive 9-stop **Klang Valley Route Map** drawer (`#route-drawer`) with live scroll-synced `aria-current="location"`, smooth Lenis jump, and keyboard navigation; upgraded Charter accessibility (`Enter`/`Space` grid activation, `ArrowLeft`/`ArrowRight` 3D Deck nav, `44×44px` `.deck-dot` hit targets, `>= 44px` `.view-pill`/`.btn`/`.route-stop`, high-contrast Cobalt/Gold `:focus-visible`); and added `src/whimsy.js` + `src/whimsy.css` + Web Audio micro-SFX (`playChime`, `playHorn`) for the Witness Pledge chime & self-cleaning confetti burst, Share Manifesto button & toast (above `#compare-dock`), tactile CTA sheen sweeps, and the `H` Bus 750 jam-horn easter egg — all verified across `1300×820`, `390×844`, and `prefers-reduced-motion: reduce`.

---

## Run Locally & Deploy to Vercel

```bash
npm ci
npm run dev        # Vite dev server
npm run build      # outputs dist/
npm run preview    # serves dist/ on :4173
```

**Deploy on Vercel**: Import `7YMERA/jalankita-my` → Framework Preset: **Vite** (settings come from `vercel.json`: `npm run build`, output `dist`).

**Before pushing**: `npm run build`, then `npm run check` (smoke test of every tab at 1300 px and 390 px). Note: in headless software rendering a full-window screenshot drops the bottom 54 px of the 3D view to black; a clipped screenshot shows it is drawn. It is a capture quirk, not a site bug.

**Debug**: `window.JalanKitaApp` exposes `getPerf()`, `setMainTab()`, `setYear()`, `selectDistrict()` and more (see the end of `src/v2/app.js`).

**Asset credits (CC0):** 2036 sky `assets/city/sky_2036.jpg` is Poly Haven's kloofendal_48d_partly_cloudy_puresky by Greg Zaal. Surface textures in `assets/textures/` are ambientCG Grass001, Asphalt031, PavingStones128 and Concrete031. These now live in `archive/` (see `archive/city/SKY_CREDITS.md` and `archive/textures/CREDITS.md`).

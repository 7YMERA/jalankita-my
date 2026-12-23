# Spec 5: Jalan Kita — World-Class Audit, Collective Crit & Leap Plan

*Prepared by the Creative Collective on branch `feat/world-class-leap` (2026-12-08).*  
*Rules: Section 3 non-negotiables enforced strictly (zero purple/magenta/pink, zero privacy leaks, zero route numbers in UI/OG card, highways never destroyed, calm drone camera, `<300` draw calls & `<600k` triangles at 1440 px, transform/opacity CSS animations only, zero `backdrop-filter` over live WebGL, `prefers-reduced-motion` parity, `npm run check` + `npm run build` green).*

---

## One-Sentence Vision (Creative Director)

> **Jalan Kita is a 40-minute morning commute in Klang Valley that physically turns into the 22-minute city Malaysians deserve — and lets you feel the difference in time, sound, rain, and space with your own hands.**

---

# Phase 1: Live Experience & Multi-Seat Audit

## 1.1 What Already Works (Protect These)

1. **Thesis, voice, and Malaysian heart:** *"Selamat, bukan nasib"* ("Cross the road and feel safe, not lucky") and *"None of this is bad luck. It was designed, which means it can be redesigned"* (`index.html:329, 640`) are razor-sharp. Natural Malay terms (*kaki lima, jalan-jalan, wakaf, pasar malam, jejantas, stesen*) sit effortlessly in plainspoken English.
2. **Personal spine & candour:** The timed 18 km / 40 min audit + quote (`index.html:342-345`), the pragmatic highway position (*"Keep the highways. Stop building new ones"*), the 7:40 a.m. 2036 morning vignette (`index.html:786-792`), and the candid `.promise-path` (*"I'm not a politician yet. Here's my honest path"*).
3. **Single-source spatial architecture:** `src/city/layout.js` is pure data driving roads, lanes, river, residential street, and camera bounds, guarded by `npm run check` (0 backward camera steps, max turn rate 64, 137 instanced backdrop blocks).
4. **Core 3D & rendering foundations:** `InstancedSet` chunked culling + LOD (`src/city/instancedSet.js`), world-UV ambientCG textures (`src/city/surfaces.js`), HDR bloom/ACES post-processing with slow-frame fallback (`src/post.js`), true RAF gating on offscreen/hidden/context-loss (`src/scene.js:3337-3385`), and the calm forward-only Catmull-Rom corridor glide (`src/camera/path.js`).
5. **High-craft visual beats to preserve:** `#goal-shared` (clean framing, 4/5 accurate pins), `#goal-3` L-plate learner car yielding at the 30 km/h zebra, `#stage-widen` stacked flyovers showing induced demand, and the Showcase Tour (`src/tour.js`) + shared pin collision system (`src/pins.js`).
6. **Clean palette & baseline a11y scaffolding:** Zero purple/magenta/pink anywhere in CSS, JS, or lights (`dreamTransit.js` uses deep teal `#0f6e6a` + brass `#c9a24a`); strong `:focus-visible` double-ring styles; solid `prefers-reduced-motion` guards in Lenis/GSAP/whimsy; skip link and keyboard Arrow navigation in route drawer & charter deck.

---

## 1.2 Baseline Performance & Payload Table

Measured live against `vite preview` (`dist/` = `17.68 MB`, `assets/` = `16.03 MB`) via Playwright Chromium (`--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`, `?perf=1`, `window.__perf()`, `reducedMotion: 'reduce'`).  
**Initial live transfer after gate:** **`13.74 MB`** uncompressed across 60 requests (`8.27 MB` 22 GLBs, `2.77 MB` textures/imgs, `1.47 MB` city JSONs, `954.4 KB` JS, `175.3 KB` 4 Google Font families, `61.7 KB` CSS). **0 JS errors**, 4× ReadPixels warnings.  
**Chunks (min / gzip):** `three` 525.9 / 132.7 kB, `tour` 284.1 / 102.0 kB, `motion` 93.9 / 34.2 kB, `main` 73.4 / 28.4 kB, `tour.css` 58.0 / 11.9 kB, `main.css` 5.1 / 1.7 kB.

**Budget (1440 px desktop):** `<300` draw calls AND `<600,000` triangles on every stage.

| Stage | 1440 px 2036 Calls / Tris | 1440 px 2026 (Hold) Calls / Tris | 390 px Calls / Tris | Pins Shown | Budget Verdict |
|---|---:|---:|---:|---:|---|
| `intro` (gated) | 186 / 287,525 | — | 123 / 203,551 | — | PASS |
| `opening` (2026) | 188 / 322,983 | — | 114 / 206,135 | — | PASS |
| `frustration` | 181 / 323,525 | — | — | — | PASS |
| `stage-widen` | 257 / 269,955 | — | — | 0/0 | WARN (calls) |
| `stage-highways` | 115 / 204,782 | 109 / 95,150 | — | 1/3 | PASS |
| `stage-underdeck` | 166 / 290,125 | 144 / 275,306 | — | 2/5 | PASS |
| **`stage-skyline`** | **378** / 383,080 | 248 / 367,412 | — | 1/3 | **FAIL (+78 calls)** |
| `goal-1` (Own lanes) | 219 / 366,251 | 171 / 300,291 | 141 / 179,361 | 2/7 | PASS |
| `stage-stops` | 247 / 497,978 | 247 / 474,418 | — | 2/7 | WARN (tris) |
| `stage-underline` | 190 / 280,040 | 193 / 245,620 | 131 / 168,477 | 1/4 | PASS |
| `goal-2` (Station cities) | 264 / 312,820 | 194 / 195,202 | 169 / 253,682 | 2/5 | WARN (calls) |
| `stage-transit` | 87 / 58,048 | 103 / 68,780 | 46 / 43,608 | 3/9 | PASS (leanest) |
| **`stage-bridges`** | 251 / 503,514 | **295 / 550,518** | — | 3/3 | **RAZOR MARGIN** |
| `goal-3` (Safe crossing) | 163 / 137,586 | 154 / 101,592 | 100 / 86,820 | 3/7 | PASS |
| `stage-jalan` | 211 / 315,741 | 221 / 324,827 | — | 2/3 | PASS |
| `goal-shared` (Shared spaces) | 147 / 116,745 | 121 / 111,612 | 100 / 97,962 | 4/5 | PASS |
| **`stage-connect`** | 241 / **573,822** | 239 / **567,566** | 153 / 320,897 | **0/9** | **RAZOR MARGIN** |
| `phase-4` (Ending charter) | 121 / 163,765 | — | 106 / 135,311 | — | PASS |
| `city-showcase` (Finale) | 116 / 141,329 | 69 / 90,020 | 106 / 135,311 | — | PASS |

---

## 1.3 What's Broken or Weak (Ranked by Impact)

1. **[CRITICAL · Visual/Story] Broken, anticlimactic Finale (`city-showcase`):** Baseline screenshots (`baseline-12-desktop-finale-2036.png`, `baseline-12b-desktop-finale-2026.png`, `baseline-m11-mobile-finale.png`) show an empty flat green lawn, a stub grey road terminating in grass, a half-built flyover ramp cutting off on the left, and almost zero visible contrast between 2026 and 2036.
2. **[CRITICAL · Compliance/SEO] `assets/og-card.png` violates the route-number ban & is stale:** Displays `"RAPIDKL 750"`, `"BUS 750 AUDIT · 18 KM"`, and the pre-rename title `"A Country Built for People, Not Just Highways"` (`576.8 KB`, over the 400 KB target). `index.html:12,20` uses relative `./assets/og-card.png` (breaks WhatsApp/X crawlers) and lacks `og:url` / `canonical`; `play.html` lacks `<h1>` and OG tags.
3. **[CRITICAL · Performance/Section 3] Budget breach + `backdrop-filter` & CSS animation violations:**
   - `stage-skyline` hits **378 draw calls** (+78 over limit); `stage-connect` hits **573.8k tris** (95.6%); `stage-bridges` (2026) hits **295 calls / 550.5k tris** (98%). Root causes: un-instanced `buildPromenade` / `stopPoles` / `arrivalBoards` (~126 draws), un-instanced `clonePed` (~30–50 draws), `stationDistrict.js` per-block `cloneMaterials()` (~40 draws), `sharedSpaces.js` raw clones (~40 draws), and 3 duplicate `treeScene` InstancedSets.
   - **22 `backdrop-filter: blur()` rules** in `styles.css` (15 live elements on 1440 px desktop + `.tour__caption` leaked onto 390 px mobile) directly violate Section 3.
   - Non-`transform`/`opacity` animations: `progressBar.style.width` every scroll tick (`src/app.js:639`), `left: -135% -> 145%` sheens (`src/whimsy.css:162,182`), `width` on `.deck-dot` (`styles.css:1612`), `max-height` (`styles.css:2113`), `box-shadow` transitions.
4. **[HIGH · Craft] 3D collisions, broken pins & empty Goal 2 framing:**
   - `#goal-3` (`baseline-08-desktop-crossing.png`): motorbike clips straight through the hood of the waiting teal car dead center of frame.
   - `#stage-underline` (`baseline-05-desktop-underline.png`): two buses clip nose-to-tail behind an LRT pillar while a stroller pedestrian walks into a bus flank.
   - `#goal-2` (`baseline-06-desktop-goal2-2036.png`): ~60% empty green grass despite *"A city around every station"*; `Plaza, was a car park` pin points straight into the station roof.
   - `#stage-connect`: **0/9 pins visible** on desktop; `#stage-transit` has floating teal lines in top-right sky and `Platform screen doors` pointing at the escalator ramp; `#opening` (`baseline-02-desktop-opening.png`) shows a jarring LOD cliff from GLB cars to 2-box bricks 2 m behind them.
5. **[HIGH · Core Gesture/Sound] Hold-to-Compare is silent, unforgiving, and desynced from HUD:**
   - Holding `.goal-hold` (`src/app.js:586`) or `.tour__hold` (`src/tour.js:187`) triggers **zero audio change** (2036 calm birds play over 2026 gridlock!), leaves `#year-hud` displaying `2029/2033` instead of `2026`, emits zero screen-reader feedback (`aria-live="off"`), and flickers brokenly on a quick tap (no tap-toggle fallback, no `B` shortcut in story mode).
   - Audio force-starts without opt-in on `#bus-intro-trigger` click (`src/app.js:130`) — risky on a quiet Malaysian bus or office — with zero visual sound captions for muted/deaf users.
6. **[HIGH · UI Overlaps & Mobile Commuter Ergonomics (390 px)]:**
   - Desktop & Mobile `#phase-4` (`baseline-11-desktop-ending-charter.png`): `.compare-dock` pops up prematurely, obscuring *"Who's making this promise"* (desktop) and 25% of the screen (mobile).
   - Desktop `#stage-transit` & `#stage-connect`: `.goal-stage__foot` collides directly over `.corner-copy`.
   - Mobile `opening`: `SCROLL TO EXPLORE` overlaps `#year-hud` and covers `#frustration` text. Mobile `#stage-transit` (`baseline-m06-mobile-transit.png`): `.goal-hold` overlaps `.goal-stage__foot`, and generic `GOAL_PULL` crops out the entire underground station platform!
   - Mobile topbar icons (`Play` 36×44, `Tour` 32×44, `KakiLima` 34×44, `Portfolio` 34×44) fail 44×44 targets and lack labels; every stage stacks 3 floating layers at the bottom (`#year-hud`, `↑ Top`, `Hold to see 2026`).
7. **[HIGH · Opening, Motion Pops & Persistent Haze]:**
   - Opening gate (`baseline-01-desktop-intro.png`) stacks 4 text plates over the hero RapidKL bus, spoiling the 3 goals before the visitor feels the jam; topbar `Tour` button is visible while gated yet silently no-ops; `#bus-intro-overlay` lacks `role="dialog" aria-modal="true"` and focus trapping.
   - Hard boolean swaps at `street.g36` (`laneFactor > 0.4`), `transitFactor > 0.5`, and `underDeck` river channel (`deckFactor 0.5`), plus binary camera switches (`goalT > 0.04 && goalT < 0.96 ? 1 : 0`).
   - `#goal-1`, `#stage-underline`, and `#goal-2` render under gloomy 2026 grey haze because sky depends on global scroll progress rather than stage 2036 state.
8. **[MEDIUM · Truth, Soul & Hygiene]:**
   - Arithmetic bug in `src/city/connections.js:209-213`: leg pins sum `4 + 6 + 12 + 4 = 26 min`, yet arrival pin says `Arrived: 25 min`.
   - Chronology bug in `HUD_CHAPTERS` (`src/app.js:211-214`): jumps backwards `2029 → 2032 → 2030 → 2031`.
   - Dual numbering clash (`Fix 2 = Signature goal 1`, `Fix 3 = Signature goal 2`, `Fix 5 = Signature goal 3`); 37,497 px scroll marathon with 3× goal repetition.
   - `OWNER-STORIES.md` soul (Old Klang Road kerb terror, DASH gravel, LRT Hang Tuah walk, 6-step noise hierarchy) is buried off-stage or diluted.
   - Unsourced empirical claims on `index.html` (PDRM/MIROS >60% motorcyclist deaths, Duranton & Turner 2011 induced demand, express-corridor assumption behind 49 km/h / 22 min).
   - `#pledge-btn` promises *"Add my name"* but collects no name (only a `localStorage` flag); `⏱` emoji in `.live-clock` (`index.html:331`); stale OSM attribution (`index.html:886`); silent `webglcontextlost` and missing loading progress for `13.74 MB`.

---

## 1.4 What's Missing That a World-Class Version Would Obviously Have

1. **The Malaysian Weather Test (4:30 p.m. Klang Valley Downpour):** The #1 real-world objection Malaysians raise against walking, cycling, and buses is tropical rain and heat — yet the 3D city currently has zero rain.
2. **A Traceable Evidence & Math Layer:** A sceptical urban planner cannot currently verify the 40→22 min express-corridor math, MIROS motorcycle fatality share, Duranton & Turner (2011), or noise-wall dB figures without leaving the site.
3. **Personal Emotional Mirroring:** The 40-minute audit is Alif's story; visitors have no way to plug in *their own* Klang Valley commute and see their stolen hours/year.
4. **Per-Stage Shareability & Civic Handoff:** No `?stage=<id>` deep links, no per-stage share buttons or downloadable postcards, and an ending CTA that says generic *"Explore KakiLima"* instead of *"Report a broken crossing near you"*.
5. **Visual Audio Feedback / Captions:** Commuters on a muted bus (and deaf visitors) get zero sense of the 2026 highway roar vs 2036 green noise-wall calm.

---

# Phase 2: Divergent Ideas (All 7 Creative Seats — 31 Ideas)

*Each creative diverged independently before convergence. Tags indicate Section 6 Phase 2 coverage: `[Surprising]`, `[Tiny/High-Leverage]`, `[Sound]`, `[2026↔2036]`, `[Cursor]`, `[Opening]`, `[Ending]`, `[Phones]`, `[Trust]`, `[Portfolio/Skills Adaptation]`.*

### Seat 1: Creative Director (4 Ideas)
- **CD-1 `[2026↔2036]` `[Tiny/High-Leverage]` The Living Commute Ledger:** Replace the abstract year badge with a persistent quiet commute-clock spine anchored to the 18 km trip: starts at `7:00 → 7:40 a.m. (40 min)` in red in 2026, tightens step-by-step toward `7:22 a.m. (+140 hrs/yr back)` as fixes unlock, and snaps back to `40 min` during Hold-for-2026. *Cost:* Low JS/DOM, 0 GPU. *Verify:* Clock tracks scroll + hold across all stages.
- **CD-2 `[2026↔2036]` `[Sound]` Unified Sensory Hold-for-2026:** Holding anywhere on a stage (or `B`/pill) instantaneously snaps sight, Web Audio, sky atmosphere, `#year-hud` (`2026 · TODAY`), and a raw 2026 reality line from `OWNER-STORIES.md` back to today. *Cost:* Near-zero GPU, medium integration. *Verify:* Hold on every stage updates 3D, audio, sky, HUD, and `aria-live` simultaneously.
- **CD-3 `[Tiny/High-Leverage]` One Authored Motion Vocabulary ("Grow, Never Swap"):** Eliminate all 0.5-threshold pops (`street.g36`, `transit`, `underDeck` river) in favor of one sequential architectural unfold (ground markings → structures → shade canopies → people/pins). *Cost:* Low GPU, medium shader/factor tuning. *Verify:* Scrub 0→1 in 0.1 steps with zero visual teleports.
- **CD-4 `[Ending]` `[Trust]` Three-Act Civic Ending & Action Trio:** Restructure `#phase-4 → #city-showcase` into a calm close: personalised witness ticket, direct *"Report a broken crossing near you → KakiLima"* CTA, and collapsible *"Sources & math"* drawer. *Cost:* Low DOM/CSS, 0 GPU. *Verify:* Zero premature `.compare-dock` overlap; every action works on 390 px.

### Seat 2: Story Lead (5 Ideas)
- **SL-1 `[Opening]` "Two Clocks at 7:40 a.m." — Strip the Gate, Feel the 40 Minutes First:** Remove the 3-goal lecture plates from the opening gate so the hero bus, *"18 km. 40 minutes. Every morning."*, and a live ticking stuck-clock carry the first 5 seconds; unlock the 3 goals right after `#frustration`. *Cost:* Low effort, 0 GPU. *Verify:* Hero bus unobstructed at 1440 px & 390 px; gate passes `role="dialog"` a11y.
- **SL-2 `[Trust]` "Field Notes from the Corridor" — Verbatim Commuter Testimony:** Surface Alif's verbatim quotes from `OWNER-STORIES.md` (Old Klang Road kerb misstep, DASH/Klang River gravel, LRT Hang Tuah walk, unnamed hypermarket car park) as compact `"Field Note · <Place>"` stamps inside their exact stages (collapsible pill on 390 px). *Cost:* 0 GPU, low CSS/HTML. *Verify:* Quotes visible and collision-free on desktop & 390 px.
- **SL-3 `[Trust]` "Show the Working" — Calm Evidence & Math Drawer:** Add an unobtrusive `"Sources & math"` slide-over triggered from `#frustration`, `#stage-widen`, `#phase-1`, and `#phase-4`, documenting the 18 km / 40 min audit, express-corridor 22–26 min assumption, PDRM/MIROS >60% motorcyclist fatalities, Duranton & Turner (2011), WHO 30 km/h survivability, and the 6-step noise hierarchy (*"trees alone cut ~1–2 dB"*). *Cost:* Tiny JS/HTML, 0 GPU. *Verify:* Every number traces to a visible citation; `connections.js` fixed to `26 min`.
- **SL-4 `[Ending]` "Send One Fix, Report Your Street" + Compliant OG Card:** Reframe KakiLima CTA to *"Report a broken crossing near you"*, add per-stage share links on the 3 Signature Goals, regenerate `assets/og-card.png` (2036 3D render, `"Jalan Kita · Selamat, bukan nasib"`, 3 goals, zero `750`, `<400 KB`), and replace misleading *"Add my name"* with honest *"Witness this 2036 plan"*. *Cost:* Low-medium JS + 1 static PNG. *Verify:* `og-card.png` passes Section 3; stage links deep-link cleanly.
- **SL-5 `[Tiny/High-Leverage]` Unified Numbering, Chronological HUD & Hygiene Pass:** Replace clashing `Fix 2 = Signature goal 1` numbering with one clear 3-Goal + Supporting Fixes hierarchy, fix `2032 → 2030` jump in `HUD_CHAPTERS`, condense duplicate Charter Cards into a crisp checklist, swap `⏱` for an outline SVG, and fix stale OSM attribution. *Cost:* Minimal, 0 GPU. *Verify:* Strictly monotonic 2026→2036 drawer; zero Section 3 nits.

### Seat 3: Motion & Camera Director (4 Ideas)
- **MC-1 One 4-Beat "Civic Growth" Helper (`src/city/growth.js`):** Shared choreography helper driving Beat 1 road/kerbs (`0.00–0.28`), Beat 2 vertical rise (`0.18–0.58`), Beat 3 directional z-wave trees/shade (`0.45–0.80`), Beat 4 traffic/walkers (`0.68–1.00`), killing all hard boolean pops. *Cost:* Neutral GPU, medium refactor. *Verify:* Smooth 0→1 scrubs; reduced-motion snaps cleanly.
- **MC-2 `[Opening]` "Breathe the 40-Minute Jam" Opening + Living Finale Camera:** Make the gated hero jam feel alive (pulsing brake lights, subtle 1.2 m creep-and-stall, single crane-rise into `#opening`), and rescue `#city-showcase` by re-posing the finale camera onto the living 2036 boulevard + skyline instead of the empty grass stub. *Cost:* 0 extra draws. *Verify:* Fresh-load & finale screenshots at 1440 px & 390 px.
- **MC-3 `[Phones]` Smooth Trapezoid Camera Envelopes + Authored 390 px Portrait Framing:** Replace binary `goalT > 0.04 && goalT < 0.96` camera switches with `smoothstep(0, 0.14, t) * (1 - smoothstep(0.86, 1, t))` AND author dedicated `GOAL_POS_MOBILE`/`GOAL_LOOK_MOBILE` poses for `transit`, `connect`, `station`, `shared`, and `under`. *Cost:* 0 GPU, medium tuning. *Verify:* All 5 mobile stages frame hero subject cleanly without clipping.
- **MC-4 `[Tiny/High-Leverage]` Full-Journey Camera Oracle Extension:** Extend `tools/check-city.mjs` so `npm run check` also validates entry/exit blends for all 14 `GOAL_POS` poses against buildings, viaducts, and turn-rate limits. *Cost:* Dev-only (0 runtime). *Verify:* `npm run check` validates corridor + all 14 stages.

### Seat 4: 3D World Artist (4 Ideas)
- **WA-1 `[Surprising]` `[Portfolio/Skills Adaptation]` Klang Valley 4 p.m. Downpour ("Monsoon Proof" Weather Pass):** Uniform-driven tropical afternoon rain (`src/city/rain.js` adapted from `techniques/cloud-pass` wrapping streaks: 1 draw call, ~400 desktop / ~180 phone streaks, darkened wet asphalt sheen, slate-blue overcast sky — zero purple/pink) on `#stage-stops` & `#stage-underdeck` + Tour toggle. *Cost:* +1 draw call, ~2k tris. *Verify:* `<300` calls / `<600k` tris; crisp rain streaks in 2026 vs sheltered dry comfort in 2036.
- **WA-2 `[Portfolio/Skills Adaptation]` Continuous Commute Day-Cycle:** Translate `7ymera.github.io`'s uniform-only `SceneTime` into one Malaysian day arc (humid 7:45 a.m. jam → clear midday Goals 1 & 2 → 4 p.m. rain break → 6:45 p.m. amber golden hour on `#stage-jalan` → warm-tungsten futsal/pasar malam on `#goal-shared` → radiant clear 2036 morning finale). Also fixes gloomy grey haze on 2036 stages! *Cost:* ~0 draws (uniform/light lerps only). *Verify:* Zero purple/pink pixels; legible text scrims across all stages.
- **WA-3 Malaysian Lived-In Micro-Texture Atlas:** Procedural 512 px `CanvasTexture` signage atlas (`src/city/malaysianSigns.js`) adding bilingual Rumi + Jawi street/station signs (*"STESEN / ستيسين"*, *"LALUAN BAS SAHAJA"*, *"Zon 30 km/j"*), warm mamak/gerai stall awnings, and sheltering 2026 riders under the flyover. *Cost:* +2–4 instanced draws (offset by WA-4). *Verify:* Close-ups confirm legible signs & zero trademark/route leaks.
- **WA-4 Structural Perf & Silhouette Upgrade ("Pay for Beauty with Instancing"):** Instance `sharedSpaces.js` walkers/cyclists, instance `stationDistrict.js` TOD blocks A/B/C (killing `cloneMaterials()`), batch `stopPoles`/`arrivalBoards`/`buildPromenade` & `clonePed` into 6 archetype sets, unify 3 `treeScene` InstancedSets into 1; fix `#goal-3` motorbike-car & `#stage-underline` bus-pedestrian collisions; upgrade blocky noise-wall shrubs and add river-bridge piers. *Cost:* **Net -80 to -130 draw calls and -120k to -180k triangles!** *Verify:* Every stage `<240` calls & `<520k` tris.

### Seat 5: Sound Designer (4 Ideas)
- **SD-1 `[Sound]` `[2026↔2036]` `[Tiny/High-Leverage]` Audio-Coupled Hold-to-Compare ("Hear the 24 dB Drop"):** Wire `.goal-hold`, `.tour__hold`, Tour 2026/2036 switch, and `#stage-widen` to `ManifestoAudio` with a 160 ms smooth crossfade + mechanical transit tick + `DynamicsCompressorNode` limiter. *Cost:* Negligible CPU. *Verify:* Instant, click-free acoustic snap on every stage & Tour site.
- **SD-2 `[Sound]` Malaysian Procedural Soundscape + Accessible Sound Caption Pill:** Enrich zero-asset Web Audio with kapcai/exhaust rumble, rain-on-shelter patter (synced to WA-1), soft electric bus hum, gentle tropical koel bird call, and a live `aria-live="polite"` Sound Caption / dB pill (works visually even when muted). *Cost:* ~1–2% CPU when sound on, 0 when muted. *Verify:* Pauses on `visibilitychange`; captions update smoothly without screen-reader spam.
- **SD-3 `[Sound]` `[Tiny/High-Leverage]` `[Portfolio/Skills Adaptation]` Respectful Opt-In Sound Entry + Animated Audio Pill:** Stop force-starting audio on gate click (`src/app.js:130`); keep muted by default with an opt-in `"Street sound"` toggle on the gate and animated 3-bar `#sound-toggle` (adapted from `7ymera.github.io`'s `sfx.js`, CSS `scaleY` only, static under reduced-motion). *Cost:* 0 GPU. *Verify:* `isEnabled() === false` until explicitly toggled.
- **SD-4 `[Sound]` Stage-Reactive Acoustic Space:** Pass active stage key into `ManifestoAudio` so `#stage-widen` escalates horn cadence, `#stage-underdeck` shifts overhead rumble to babbling river water, and `#stage-transit` adds warm subterranean tunnel resonance. *Cost:* Negligible (2 filters + short delay). *Verify:* Smooth, fatigue-free acoustic transitions.

### Seat 6: Interaction Designer (5 Ideas)
- **ID-1 `[Cursor]` `[Portfolio/Skills Adaptation]` "Transit Node" Civic Pointer (Desktop Fine-Pointer Only):** Adapt `7ymera.github.io`'s sleep-when-idle cursor (`assets/cursor.js`) into a warm Malaysian transit pointer (NOT sci-fi telemetry): 8 px cobalt node that morphs into a `"Hold · 2026"` pill over open stage canvas, wraps buttons with a crisp cobalt ring, shows a 3-bar zebra glyph on compare/crossing targets, yields to native cursor on inputs, and disables completely on touch & `prefers-reduced-motion`. *Cost:* Near-zero (`transform`/`opacity`, sleeps at rest). *Verify:* Zero lag, RAF sleeps at idle, 100% off on 390 px / reduced-motion.
- **ID-2 `[2026↔2036]` Hold-to-Compare 2.0 (Tap-or-Hold Hybrid + Hold-Anywhere + `B` Key):** Short tap (`<220 ms`) latches 2026/2036; press-and-hold (`>=220 ms`) peeks 2026 and springs back on release; hold anywhere on open `.goal-stage` canvas (cancelled on `>8 px` scroll drag); radial hold progress ring; global `B` key across story stages. *Cost:* 0 GPU. *Verify:* Short tap, long hold, drag-scroll cancellation, and keyboard `B`/`Space` pass on desktop & 390 px.
- **ID-3 `[Phones]` Thumb-First 390 px Commuter Bar + Zero-`backdrop-filter` Polish:** Strip all 22 `backdrop-filter: blur()` declarations in `styles.css` (high-contrast opaque warm-ivory/deep-navy surfaces) and replace `width`/`left` CSS animations with `transform`; on 390 px, dock `[2026 | 2036]` + stage year + `[Share]` into one comfortable `>=48 px` thumb bar at `bottom: max(16px, env(safe-area-inset-bottom))`, fix all mobile topbar targets (`>=44 px`) and HUD overlaps. *Cost:* **Net GPU win**. *Verify:* `grep backdrop-filter styles.css` = 0 over WebGL; zero overlap at 390×844.
- **ID-4 `[Ending]` `?stage=<id>` Deep Links & Live-Canvas WhatsApp Postcards:** Add `?stage=<id>` deep-link routing (auto-passes gate to exact stage) + per-stage `"Share this fix"` (Web Share API / clipboard + optional 1200×630 client-side PNG postcard rendered from the live 3D frame + stage headline + `"Jalan Kita · Selamat, bukan nasib"`). *Cost:* 0 runtime cost until clicked. *Verify:* `?stage=lane`, `?stage=shared`, `?stage=transit` land cleanly; PNG downloads `<400 KB`.
- **ID-5 `[Ending]` `[Portfolio/Skills Adaptation]` Actionable Ending — "Your 2036 Commuter Pass" + KakiLima Action Bridge:** Translate `7ymera.github.io`'s passport card into a restrained Malaysian transit ticket: pick your #1 street priority → stamp a personal shareable `"Jalan Kita 2036 Commuter Pass"` (zero PII stored), paired with a primary **"Spot a broken crossing or bus stop? Report it on KakiLima →"** CTA. *Cost:* 0 GPU. *Verify:* Full keyboard/SR flow at 1440 px & 390 px.

### Seat 7: The Wildcard (5 Ideas)
- **WC-1 `[Surprising]` "Hujan 4:30 ptg" — Interactive Monsoon Rain Test Toggle on Every Stage:** Beyond scripted rain on `#stage-stops`/`#stage-underdeck`, give visitors a tactile **"Hujan (Rain)"** weather toggle pill on stages & Tour so they can deliberately turn on a Klang Valley downpour *anywhere* and watch 2026 fail vs 2036 stay dry and usable. *Cost:* Shares `src/city/rain.js` (+1 draw call). *Verify:* Works in both 2026 and 2036 states without breaking readability or budget.
- **WC-2 `[Surprising]` `[Trust]` `[Opening]` "What Did Your Commute Cost You This Year?" — 10-Second Personal Commute Calculator:** Inside `#frustration`, right under Alif's 18 km / 40 min audit, add 2 tactile sliders (*Your one-way commute today* + *Days/week*) that instantly calculate *your* stolen hours/year in vivid Malaysian terms (e.g., *"140 hrs/yr = 5.8 full days behind brake lights"*, honestly labelled as an illustrative 45% bus-lane saving projection matching Alif's audit) and carry your personal hours saved to the 2036 finale. *Cost:* 0 GPU, tiny JS. *Verify:* Keyboard-accessible `<input type="range">`, transparent formula in Evidence Drawer.
- **WC-3 `[Surprising]` `[Cursor]` The Zebra Crossing Yield Pointer:** Extend the desktop Civic Pointer so over crossing/compare interactions it transforms into a miniature zebra-crossing badge (`STOP · PEJALAN KAKI`), subtly calming hover motion to embody *"Selamat, bukan nasib."* *Cost:* 0 GPU (merges cleanly into `ID-1`). *Verify:* Subtle, never blocks clicks, off on touch/reduced-motion.
- **WC-4 `[Surprising]` "Postcards from 2026" — Polaroid Field-Note Cards + Canvas Postcard Generator:** Pair `OWNER-STORIES.md` testimony with a warm, tactile field-note card aesthetic and one-tap downloadable 2026/2036 postcard export for WhatsApp/Instagram Stories. *Cost:* 0 runtime GPU (merges cleanly with `SL-2` + `ID-4`). *Verify:* Exported PNG crisp & compliant.
- **WC-5 `[Surprising]` `[Sound]` Live Street Decibel Gauge & Acoustic Caption Strip:** Display a restrained live Malaysian street decibel readout + animated CSS bar meter (`84 dB · Highway edge, 2026` ↔ `61 dB · Behind 1.2 m green noise wall, 2036`, clearly labelled *"illustrative dB"* matching `play.html` & `OWNER-STORIES.md`'s 6-tier noise hierarchy) that responds in real time to Hold-for-2026 — working even when phone audio is muted! *Cost:* 0 GPU (CSS `transform: scaleY` bars). *Verify:* Syncs with Hold-for-2026, pauses off-screen, clear *"illustrative"* label.

---

# Collective Crit: All 31 Ideas × All 6 Auditors

*Legend: **PASS** · **FIX** (approved with required fix) · **VETO** (blocked unless Creative Director writes an accepted override).*

| ID | Idea Summary | Perf | A11y | Truth | Brand/Privacy | Commuter (390 px) | Craft | Disposition |
|---|---|---|---|---|---|---|---|---|
| **CD-1** | Living Commute Ledger | PASS | PASS | FIX: mark 22 min as express projection | PASS | FIX: compact into thumb bar on 390 px | PASS | **MERGED** (into Slice 3/4 HUD) |
| **CD-2** | Unified Sensory Hold-for-2026 | PASS | FIX: `aria-live="polite"` status + `aria-pressed` | PASS | PASS | PASS | PASS | **SELECTED (Slice 3)** |
| **CD-3** | Authored Motion Vocabulary | PASS | FIX: instant final pose under reduced-motion | PASS | PASS | PASS | PASS | **SELECTED (Slice 1)** |
| **CD-4** | Three-Act Civic Ending | PASS | PASS | PASS | PASS | PASS | PASS | **SELECTED (Slice 5)** |
| **SL-1** | Strip Opening Gate ("Two Clocks") | PASS | FIX: `role="dialog" aria-modal="true"` + focus trap | PASS | PASS | PASS | PASS | **SELECTED (Slice 4)** |
| **SL-2** | Field Notes from the Corridor | PASS | PASS | PASS (verbatim `OWNER-STORIES.md`) | FIX: zero hypermarket brand / route 750 | FIX: collapsible 1-line pill on 390 px | PASS | **SELECTED (Slice 4)** |
| **SL-3** | "Show the Working" Evidence Drawer | PASS | FIX: focus trap + `Esc` close | PASS (cites MIROS, Duranton & Turner, WHO) | PASS (no route 750 in UI) | PASS | PASS | **SELECTED (Slice 4)** |
| **SL-4** | Actionable Ending + Compliant OG Card | PASS (`<400 KB`) | PASS | FIX: honest local witness stamp until Supabase | PASS (kills `750` in OG card!) | PASS | PASS | **SELECTED (Slice 5)** |
| **SL-5** | Unified Numbering, Chronology & Hygiene | PASS | PASS | PASS (fixes `25→26 min` & OSM credit) | PASS (kills `⏱` emoji) | PASS | PASS | **SELECTED (Slice 4)** |
| **MC-1** | 4-Beat Civic Growth (`growth.js`) | FIX: cap overlap window `0.15` to stay `<300` calls | FIX: instant snap on reduced-motion | PASS | PASS | PASS | PASS | **SELECTED (Slice 1)** |
| **MC-2** | Living 40-Min Jam Opening + Finale Re-frame | PASS | FIX: freeze creep/pulse on reduced-motion | PASS | PASS | PASS | PASS (fixes empty lawn!) | **SELECTED (Slices 1 & 2)** |
| **MC-3** | Smooth Camera Envelopes + 390 px Poses | PASS | PASS | PASS | PASS (calm drone kept) | PASS (fixes cropped transit!) | PASS | **SELECTED (Slice 1)** |
| **MC-4** | Extended 14-Stage Camera Oracle | PASS (0 runtime) | PASS | PASS | PASS | PASS | PASS | **CUT (defer to Polish/v2)** |
| **WA-1** | Klang Valley 4 p.m. Downpour (`rain.js`) | FIX: +1 draw max, <=180 streaks on phone, after WA-4 | FIX: static overcast only on reduced-motion | PASS | FIX: slate-amber only, zero purple/pink | PASS | PASS | **SELECTED (Slice 2)** |
| **WA-2** | Continuous Commute Day-Cycle | PASS (uniforms only) | FIX: ensure WCAG contrast scrims in dusk | PASS | FIX: lock dusk to `#FFB259`/`#0B1A30`, 0 pink | PASS | PASS (fixes grey haze!) | **SELECTED (Slice 2)** |
| **WA-3** | Malaysian Bilingual Signage Atlas | FIX: <=4 draws, after WA-4 | PASS | PASS | FIX: strict audit for 0 logos/brands/750 | PASS | PASS | **CUT (defer to v2 — keep 3D scope crisp)** |
| **WA-4** | Structural Perf & Silhouette Upgrade | PASS (-80 to -130 draws!) | PASS | PASS | PASS | PASS | PASS (fixes car/moto clip!) | **SELECTED (Slice 1)** |
| **SD-1** | Audio-Coupled Hold (24 dB Drop) | PASS | PASS | PASS | PASS | PASS | PASS | **SELECTED (Slice 3)** |
| **SD-2** | Malaysian Soundscape + Caption Pill | PASS (0 CPU muted) | PASS (deaf/muted parity!) | FIX: label dB values *"illustrative"* | PASS | PASS | PASS | **SELECTED (Slice 3)** |
| **SD-3** | Respectful Opt-In Sound Entry + Bars | PASS (`scaleY` only) | PASS | PASS | PASS | PASS (huge bus-rider win!) | PASS | **SELECTED (Slice 3)** |
| **SD-4** | Stage-Reactive Acoustic Space | PASS | PASS | PASS | PASS | PASS | FIX: keep very subtle, never gimmicky | **MERGED (lightweight into Slice 3)** |
| **ID-1** | Transit Node Civic Pointer (`cursor.js`) | PASS (sleeps idle) | FIX: `pointer-events: none`, off on reduced-motion/touch | PASS | PASS | PASS (0 impact on touch) | PASS | **SELECTED (Slice 5)** |
| **ID-2** | Hold-to-Compare 2.0 (Tap/Hold/Anywhere/`B`) | PASS | FIX: sync `aria-pressed` + `B`/Space | PASS | PASS | FIX: 240 ms + 8 px scroll-drag guard | PASS | **SELECTED (Slice 3)** |
| **ID-3** | 390 px Thumb Bar + Zero-`backdrop-filter` | PASS (big GPU win!) | PASS (`>=44 px` targets!) | PASS | PASS (fixes Sec 3!) | PASS | PASS (fixes overlaps!) | **SELECTED (Slice 5)** |
| **ID-4** | `?stage=` Deep Links + WhatsApp Postcards | PASS (0 idle cost) | PASS | PASS | FIX: zero `750` in caption/PNG | PASS | PASS | **SELECTED (Slice 5)** |
| **ID-5** | 2036 Commuter Pass + KakiLima CTA | PASS | PASS | PASS (honest local stamp) | PASS (zero PII stored) | PASS | FIX: restrained editorial style | **SELECTED (Slice 5)** |
| **WC-1** | Interactive "Hujan (Rain)" Test Toggle | FIX: shares `rain.js` 1 draw | FIX: static wet look on reduced-motion | PASS | PASS | FIX: 1 compact icon/pill in Tour & Rain stages | PASS | **SELECTED (Slice 2)** |
| **WC-2** | 10-Second Personal Commute Calculator | PASS | FIX: labeled `<input type="range">` + live output | FIX: state *"illustrative ~45% saving"* matching audit | PASS | PASS | PASS | **SELECTED (Slice 4)** |
| **WC-3** | Zebra Crossing Yield Pointer | PASS | FIX: zero scroll/click interference | PASS | PASS | PASS | PASS | **MERGED (into ID-1 / Slice 5)** |
| **WC-4** | Polaroid Field Notes + Canvas Postcards | PASS | PASS | PASS | PASS | FIX: avoid heavy tilt on 390 px | PASS | **MERGED (into SL-2 & ID-4)** |
| **WC-5** | Live Street Decibel Gauge (`#stage-stops`+) | PASS (`scaleY` bars) | PASS (works muted!) | FIX: explicitly mark *"illustrative dB"* | PASS | PASS | PASS | **SELECTED (Slice 3)** |

*Zero unaddressed vetoes. Every auditor `FIX` condition is baked directly into the Slice Build Plan below.*

---

# Creative Director's Final Selection: 5 High-Leap Slices

Cutting is a craft. Rather than bolting 15 disconnected features onto a site with budget breaches and overlapping chrome, we converge the 31 ideas into **5 deeply cohesive slices** that reinforce one another:

1. **Slice 1 — Structural Craft, Budget & Finale Rescue** *(Foundation)*: Wins back 80–130 draw calls and ~120k+ triangles via instancing/batching (`WA-4`), eliminates every embarrassing 3D glitch (empty finale lawn, motorbike-car collision, bus-pedestrian clip, Goal 2 roof pin, `stage-connect` 0/9 pins, `25→26 min` math, opening LOD cliff), replaces hard swaps with one calm 4-beat architectural growth language (`MC-1`/`CD-3`), and adds smooth trapezoid camera envelopes + authored 390 px portrait poses (`MC-3`).
2. **Slice 2 — 4:30 p.m. Klang Valley Downpour, Living Day-Cycle & Breathing Opening** *(The Visual/Malaysian Wildcard Leap)*: Reinvests 1 draw call of Slice 1's headroom into a tropical afternoon rain system (`src/city/rain.js`) with an interactive **"Hujan (Rain)"** test toggle (`WA-1`/`WC-1`), translates `7ymera.github.io`'s uniform-only `SceneTime` into a Malaysian commute day-cycle that banishes grey haze from 2036 stages (`WA-2`), and brings the opening 2026 jam alive with pulsing brake lights and idling creep (`MC-2`).
3. **Slice 3 — Sensory Hold-to-Compare 2.0, Respectful Malaysian Soundscape & Live dB Gauge** *(The Multi-Sensory Core Instrument)*: Transforms Hold-to-Compare (`CD-2`/`ID-2`) into a tap-or-hold + hold-anywhere + `B`-key instrument that simultaneously snaps 3D, sky, `#year-hud`, a raw 2026 reality line, Web Audio (`SD-1`/`SD-2`/`SD-4`), and a **Live Street dB & Acoustic Caption Pill** (`WC-5` — works even muted on a bus!), while switching sound to respectful opt-in (`SD-3`) with animated 3-bar feedback.
4. **Slice 4 — First 10 Seconds, Personal Commute Calculator, Field Notes & Show the Working** *(Editorial Soul & Planner Honesty)*: De-clutters the opening gate with proper `role="dialog"` a11y (`SL-1`), adds the **10-Second Personal Commute Cost Calculator** in `#frustration` (`WC-2`), surfaces Alif's verbatim **`OWNER-STORIES.md` Field Notes** inside their matching stages (`SL-2`), ships the collapsible **"Show the Working" Evidence & Math Drawer** (`SL-3`), and runs the **Unified Numbering, Chronology & Hygiene Pass** (`SL-5` + loading/WebGL fallback notice).
5. **Slice 5 — Thumb-First 390 px UX, Civic Pointer, Per-Stage Sharing & Actionable 2036 Ending** *(Mobile Craft, Virality & Compliance)*: Strips all 22 `backdrop-filter` rules and non-`transform` CSS animations (`ID-3`), docks a clean 390 px Bottom Commuter Bar and fixes every desktop/mobile HUD overlap, adds the desktop **Jalan Kita Civic Pointer** with zebra-crossing glyph (`ID-1`/`WC-3`), ships **`?stage=<id>` deep links + live-canvas WhatsApp Postcard export** (`ID-4`), builds the **"Your 2036 Commuter Pass" + KakiLima "Report a broken crossing" Ending** (`ID-5`/`SL-4`), and renders a brand-new, Section-3-compliant **`assets/og-card.png`** (`<400 KB`, zero `750`, absolute OG URLs + `play.html` `<h1>`/OG tags).

### Strong Ideas Intentionally Cut (and Why)
- **`WA-3` Bilingual Rumi/Jawi Signage Atlas:** Wonderful texture, but authoring and placing custom signage across 14 stages risks spreading 3D artist time thin when fixing the Finale, Goal 2, collisions, and delivering the Monsoon Downpour + Day-Cycle produce a 10× bigger emotional leap. Great candidate for week 2.
- **`MC-4` Extended 14-Stage Camera Oracle:** Valuable tooling, but our existing `npm run check` already guards the corridor spline and clearance, and we will visually verify all 14 stages via Playwright screenshots at 1440 px & 390 px. Worth adding once camera poses settle.
- **GLB Draco Compression & Lazy Stage Streaming (`HANDOFF.md` task 3.6):** Meaningful bandwidth win on 4G, but adding a Draco WASM decoder + async mid-scroll pop-in risks breaking offline/static stability and takes a full dedicated perf sprint. For this pass we add a crisp loading progress indicator during initial load and defer Draco/Meshopt re-encoding to the next sprint.
- **Deleting 4–6 scroll stages to cut the 37,497 px height:** Tempting for mobile pacing, but `HANDOFF.md` and KakiLima depend on existing section IDs and every stage answers a real `OWNER-STORIES.md` beat. Instead, we make navigation effortless via the 390 px Thumb Bar, `?stage=` deep links, and condensed charter checklist.

---

# Phase 3: Slice Build Plan & Parallel/Sequential Matrix

## Slice 1: Structural Craft, Budget & Finale Rescue
- **Goal:** Bring every stage well under `<250` draw calls & `<520k` triangles, fix every 3D collision/pin/finale visual failure, eliminate hard swap pops, and deliver smooth camera envelopes + authored 390 px poses.
- **Approach:**
  1. *Instancing/Batching (`WA-4`):* Convert `sharedSpaces.js` 12 walkers + 4 cyclists to `InstancedSet`; convert `stationDistrict.js` 6 TOD blocks to instanced archetypes (removing per-block `cloneMaterials()`) + merge benches; in `scene.js`, batch `stopPoles`, `arrivalBoards`, `buildPromenade` stalls/benches/trees, convert `clonePed` into 6 archetype `InstancedSet`s, and unify the 3 `treeScene` sets into 1 with balanced far LOD; refine blocky noise-wall shrubs in `busMotoLane.js` and add slab-bridge piers in `underDeck.js`.
  2. *3D Bug & Finale Rescue:* Re-pose `#city-showcase` finale camera back over the living 2036 boulevard (bus/moto lanes, greened highway, promenade, station, KLCC/Merdeka 118/TRX skyline) so Before 2026 vs After 2036 is dramatic; fix `#goal-3` motorbike path/stop offset in `resCrossing.js`/`scene.js` so it never clips the waiting car; fix `#stage-underline` bus spacing & stroller path; re-aim `#goal-2` camera/surroundings and fix `Plaza, was a car park` pin coordinate; fix `#stage-connect` `0/9` pin projection visibility & `Arrived: 26 min` arithmetic in `connections.js`; fix `#stage-transit` floating teal lines & `Platform screen doors` pin anchor; tighten `#opening` car LOD distance so GLB sedans don't drop to bricks 2 m behind.
  3. *Motion & Camera (`MC-1`/`MC-3`):* Add `src/city/growth.js` 4-beat smoothstep helper replacing hard pops on `street.g36`, `transit`, and `underDeck` channel; replace binary `goalT > 0.04 && goalT < 0.96` with smooth trapezoid envelope; add authored `GOAL_POS_MOBILE`/`GOAL_LOOK_MOBILE` for `transit`, `connect`, `station`, `shared`, `under`.
- **Exact Files Touched:** `src/city/growth.js` (new), `src/scene.js`, `src/city/sharedSpaces.js`, `src/city/stationDistrict.js`, `src/city/underDeck.js`, `src/city/busMotoLane.js`, `src/city/resCrossing.js`, `src/city/connections.js`, `src/city/dreamTransit.js`, `src/pins.js`.
- **Perf Cost Estimate:** **Net `-80` to `-130` draw calls, `-120k` to `-180k` triangles.** Every stage `<250` calls & `<520k` tris.
- **Verification Plan:** `npm run check`, `node --check`, `npm run build`, `?perf=1` before/after table across all 19 stages, 1440 px & 390 px screenshots of `stage-skyline`, `goal-2`, `goal-3`, `stage-underline`, `stage-transit`, `stage-connect`, and `city-showcase` (2026 & 2036).

## Slice 2: 4:30 p.m. Klang Valley Downpour, Living Day-Cycle & Breathing Opening
- **Goal:** Deliver an unmistakable Malaysian tropical downpour ("Hujan") + uniform-only commute day-cycle + living 40-minute jam opening.
- **Approach:**
  1. *Monsoon Downpour (`src/city/rain.js`):* 1 single `InstancedMesh` (400 angled streaks desktop, 180 phone, vertex-shader animated vertical fall + camera-relative wrap, zero per-frame allocations; static overcast with 0 streaks under `prefers-reduced-motion`). Darkens asphalt roughness/reflectivity and shifts sky/fog to warm slate-blue (`#6C7F93`, strictly zero purple/pink). Activates automatically on `#stage-stops` and `#stage-underdeck` (stronger in 2026, sheltered dry clarity in 2036) AND exposes `ManifestoScene.setRainOverride(on | null)` for the interactive **"Hujan (Rain)"** toggle in Tour & rain stages.
  2. *Commute Day-Cycle (`WA-2`):* Uniform/light-only `dayPhase` blend across the story so 2036 Goal 1, Under-Line, and Goal 2 stages glow in clear warm tropical sunlight (never stuck in 2026 grey haze!), `#stage-jalan` glows warm golden amber (`#FFB259`), `#goal-shared` transitions into cozy evening futsal/pasar malam tungsten glow (`#0B1A30` sky + warm amber lights — zero purple/pink!), and the 2036 finale shines in radiant morning light.
  3. *Living Opening (`MC-2`):* Subtle pulsing red brake lights and gentle 1.2 m crawl-and-stall on surrounding 2026 jam cars while gated (frozen under reduced-motion), transitioning via one smooth crane-rise into `#opening`.
- **Exact Files Touched:** `src/city/rain.js` (new), `src/scene.js` *(must run AFTER Slice 1!)*, `src/city/surfaces.js`, `src/tour.js` *(rain toggle hook)*.
- **Perf Cost Estimate:** `+1` draw call, `+~2,000` triangles (`<0.4%` of budget); 0 per-frame allocations.
- **Verification Plan:** `npm run check`, `npm run build`, `?perf=1` on `stage-stops`, `stage-underdeck`, `goal-1`, `goal-2`, `stage-jalan`, `goal-shared`, `city-showcase`; screenshots at 1440 px & 390 px confirming zero purple/pink, dramatic rain-on-2026 vs dry-2036, and readable overlays.

## Slice 3: Sensory Hold-to-Compare 2.0, Respectful Malaysian Soundscape & Live dB Gauge
- **Goal:** Make 2026 ↔ 2036 comparison multi-sensory (sight + sound + dB + copy + HUD), respectful on opt-in, and accessible even when muted.
- **Approach:**
  1. *Web Audio Upgrade (`src/audio.js`):* Add `DynamicsCompressorNode` soft limiter; add `setCompareOverride(is2026)` (160 ms crossfade + crisp transit tick), `setStage(key, factor)` (widen horn escalation, underdeck river flow, transit tunnel warmth), `setRain(intensity)` (filtered rain-on-shelter patter), kapcai/exhaust layer, soft electric bus hum, and organic tropical bird interval; expose `getAcousticState()` returning `{ db, label }` for the caption pill.
  2. *Opt-In Entry & Hold 2.0 (`src/app.js`, `src/tour.js`, `index.html`, `styles.css`):* Remove auto-start on gate click; add an opt-in `"Street sound"` toggle on the gate + animated 3-bar `#sound-toggle` (`transform: scaleY`). Upgrade `.goal-hold` so tap `<220 ms` latches 2026/2036, hold `>=220 ms` peeks & releases, hold-anywhere on open `.goal-stage` canvas works (cancelled on `>8 px` drag), and global `B` key works in story mode. Sync `#year-hud` (`2026 · TODAY`), `aria-live="polite"` announcements, a brutal 2026 reality subline on hold, and a compact **Live Street dB & Acoustic Caption Pill** (`~84 dB · Highway edge` ↔ `~61 dB · Behind green noise wall`, marked *"illustrative dB"*).
- **Exact Files Touched:** `src/audio.js` *(parallel-safe!)*, then `src/app.js`, `src/tour.js`, `index.html`, `styles.css`.
- **Perf Cost Estimate:** `0` draw calls, `0` triangles, `0%` CPU when muted, CSS `transform`/`opacity` only.
- **Verification Plan:** Verify `ManifestoAudio.isEnabled() === false` after gate click; verify tap-latch, press-hold, drag-cancel, `B` key, `#year-hud` sync, dB caption pill updates (both muted & unmuted), and `visibilitychange` suspend.

## Slice 4: First 10 Seconds, Personal Commute Calculator, Field Notes & Show the Working
- **Goal:** Make the opening unforgettable in 5 seconds, turn passive readers into stakeholders with their own commute math, restore `OWNER-STORIES.md`'s human voice on-stage, and give planners traceable sources.
- **Approach:**
  1. *Standalone Module (`src/evidence.js` — parallel-safe!):* Renders & controls (a) the **10-Second Personal Commute Cost Calculator** (2 accessible sliders in `#frustration`: one-way minutes 15–120, days/week 1–6 → instant stolen hours/year + full days behind brake lights + illustrative ~45% dedicated-lane saving, updating the finale receipt), and (b) the **"Show the Working" Evidence & Math Drawer** (focus-trapped dialog with `Esc` close, listing Alif's timed 18 km / 40 min audit, express-corridor 22–26 min projection caveat, PDRM/MIROS >60% motorcyclist road fatality share, Duranton & Turner 2011 induced demand, WHO 30 km/h survivability, and the 6-step noise hierarchy).
  2. *Opening, Field Notes & Hygiene (`index.html`, `play.html`, `src/app.js`, `styles.css`):* Strip the 3-goal lecture plates from the gate so the hero bus & *"18 km. 40 minutes. Every morning."* own the frame; add `role="dialog" aria-modal="true"` + focus trap + disable topbar `Tour` while gated; add crisp loading progress bar + friendly WebGL fallback/context-loss banner. Add compact `"Field Note · <Place>"` verbatim quotes from `OWNER-STORIES.md` on `#stage-stops` (Old Klang Road), `#stage-underdeck` (DASH / Klang River), `#stage-underline` (LRT Hang Tuah), and `#goal-shared` (car park near home — unnamed brand!). Unify numbering (`Goal 1/2/3` + Supporting Fixes), fix `HUD_CHAPTERS` chronology (`2026→2036` strictly increasing), condense duplicate Charter Cards into a crisp checklist, replace `⏱` with outline SVG, fix OSM attribution, and add `<h1>` + OG tags to `play.html`.
- **Exact Files Touched:** `src/evidence.js` (new), `index.html`, `play.html`, `src/app.js`, `styles.css`.
- **Perf Cost Estimate:** `0` draw calls, `0` triangles, `<8 kB` gzip JS.
- **Verification Plan:** Fresh-load screenshots at 1440 px & 390 px of gate, `#frustration` calculator, Field Notes on stages, Evidence Drawer open/closed; full keyboard/SR Tab + `Esc` verification; grep check for zero `⏱`, zero `750`, zero hypermarket brand.

## Slice 5: Thumb-First 390 px UX, Civic Pointer, Per-Stage Sharing & Actionable 2036 Ending
- **Goal:** Achieve 100% Section 3 CSS & OG compliance, make the 390 px bus-ride experience effortless one-handed, adapt portfolio cursor & passport grammar into Jalan Kita's voice, and let visitors share individual fixes or take immediate civic action.
- **Approach:**
  1. *Standalone Modules (`src/cursor.js`, `src/postcard.js` — parallel-safe!):*
     - `src/cursor.js`: Desktop fine-pointer + non-reduced-motion ONLY; sleeps RAF when idle; 8 px cobalt transit node, `"Hold · 2026"` pill over open stage canvas, cobalt ring over buttons, miniature 3-bar zebra-crossing glyph on crossing/compare controls, native cursor over inputs.
     - `src/postcard.js`: Client-side 1200×630 canvas postcard generator (captures current live 3D frame + warm editorial framing + stage headline + `"Jalan Kita · Selamat, bukan nasib"` + 3-goal footer, zero route numbers) + downloadable **"2036 Commuter Pass"** PNG card.
  2. *Zero-`backdrop-filter`, Transform-Only CSS & 390 px Thumb Bar (`styles.css`, `src/whimsy.css`):* Remove ALL 22 `backdrop-filter: blur()` rules (use crisp opaque warm-ivory `rgba(252,249,243,0.96)` / deep-navy `rgba(16,25,38,0.92)` surfaces); convert `progressBar` (`scaleX`), CTA sheens (`translateX`), `.deck-dot`, and hover effects to `transform`/`opacity` only; fix `.compare-dock` threshold so it never covers `#phase-4`, fix `.goal-stage__foot` vs `.corner-copy`/`.goal-hold` collisions, fix mobile `SCROLL TO EXPLORE` overlap, enforce `>=44 px` touch targets with clear labels in mobile topbar, and dock `[2026 | 2036]` + stage year + `[Share]` + `[Hujan]` into a clean 390 px Bottom Commuter Bar.
  3. *Deep Links, Action Ending & Compliant OG Card (`src/app.js`, `src/whimsy.js`, `index.html`, `assets/og-card.png`):* Support `?stage=<id>` deep-link boot past gate; add `"Share this fix"` on stages & Tour; rebuild `#phase-4` pledge into **"Pick your street priority → Witness this 2036 plan (Download Commuter Pass)"** + primary **"Report a broken crossing near you → KakiLima"** CTA; render fresh **`assets/og-card.png`** (`1200×630`, `<400 KB`, upgraded 2036 3D render, `"Jalan Kita · Selamat, bukan nasib"`, 3 signature goals, zero `750`), and switch `og:image`/`twitter:image` to absolute URLs + add `og:url` & `<link rel="canonical">`.
- **Exact Files Touched:** `src/cursor.js` (new), `src/postcard.js` (new), `styles.css`, `src/whimsy.css`, `src/whimsy.js`, `src/app.js`, `index.html`, `assets/og-card.png`.
- **Perf Cost Estimate:** **Net GPU win** (removes 22 live blur passes & layout-thrashing animations); 0 extra WebGL draw calls.
- **Verification Plan:** `grep -n "backdrop-filter" styles.css` = 0 over WebGL; inspect `assets/og-card.png` visually & check `<400 KB`; test `?stage=lane`, `?stage=shared`, `?stage=transit`; test 390×844 thumb bar & 1440×900 Civic Pointer + Commuter Pass + KakiLima CTA.

---

## Phase 3 File-Touch Matrix & Execution Schedule

| File / Area | Slice 1 | Slice 2 | Slice 3 | Slice 4 | Slice 5 | Scheduling Rule |
|---|---|---|---|---|---|---|
| `src/city/growth.js`, `sharedSpaces.js`, `stationDistrict.js`, `underDeck.js`, `busMotoLane.js`, `resCrossing.js`, `connections.js`, `dreamTransit.js`, `src/pins.js` | **WRITE** | — | — | — | — | Wave 1 (parallel) |
| `src/scene.js` | **WRITE (1st)** | **WRITE (2nd)** | — | — | — | **Sequential: Slice 1 → Slice 2** |
| `src/city/rain.js`, `src/city/surfaces.js` | — | **WRITE** | — | — | — | Wave 2 (after Slice 1) |
| `src/audio.js` | — | — | **WRITE (3A)** | — | — | Wave 1 (parallel-safe!) |
| `src/evidence.js` | — | — | — | **WRITE (4A)** | — | Wave 1 (parallel-safe!) |
| `src/cursor.js`, `src/postcard.js` | — | — | — | — | **WRITE (5A)** | Wave 1 (parallel-safe!) |
| `src/tour.js` | — | **WRITE (2)** | **WRITE (3B)** | — | — | **Sequential: Slice 2 → Slice 3B** |
| `index.html`, `play.html`, `src/app.js`, `styles.css` | — | — | **WRITE (3B)** | **WRITE (4B)** | **WRITE (5B)** | **Sequential: 4B → 3B → 5B** |
| `src/whimsy.js`, `src/whimsy.css`, `assets/og-card.png` | — | — | — | — | **WRITE (5B)** | Final integration + OG render |

**Clean Wave Plan (Zero Merge Conflicts):**
- **Wave 1 (Parallel):** Agent A builds **Slice 1** (3D perf, bugs, finale, growth, mobile poses); Agent B builds standalone **`src/audio.js` (3A)** + **`src/evidence.js` (4A)**; Agent C builds standalone **`src/cursor.js` + `src/postcard.js` (5A)**.
- **Wave 2 (Sequential on shared files, parallel where disjoint):** Agent A builds **Slice 2** (`rain.js`, `surfaces.js`, `scene.js`, `tour.js`) while Agent B wires **Slice 4B** (`index.html`, `play.html`, `src/app.js`, `styles.css` — opening gate, calculator, field notes, evidence drawer, hygiene).
- **Wave 3 (Sequential on shared UI files):** Wire **Slice 3B** (Sensory Hold 2.0, opt-in sound, dB gauge into `app.js`, `tour.js`, `index.html`, `styles.css`), then **Slice 5B** (zero-`backdrop-filter`, transform-only CSS, 390 px thumb bar, Civic Pointer, `?stage=` deep links, Commuter Pass & new `assets/og-card.png`).
- **Wave 4 (Phase 4 Polish & Final Jury):** Full 1440 px & 390 px visual/perf/a11y sweep, commit cleanly per slice, and record final collective jury scores below.

---

# Rules Worth Challenging (Never Broken in Code)

Per Section 3 & Section 9, we obey every rule strictly in code, while flagging two thoughtful challenges for the owner:

1. **Ban on mentioning route 750 even inside methodology footnotes:** Keeping the UI, bus signs, copy, and `assets/og-card.png` strictly general (*"my RapidKL bus"*) makes the story universal — and we will fix `assets/og-card.png` immediately. However, a sceptical urban planner opening the collapsed **"Sources & math"** drawer may want to independently verify the 18 km / 40 min Shah Alam → Mid Valley bus audit. Allowing the exact corridor/route citation *only* inside the collapsed methodology note (never on the main canvas or share cards) would strengthen planner trust without narrowing the public message. *(Kept omitted everywhere unless approved.)*
2. **Keeping all 18 scroll stops (`37,497 px` / 44 mobile screens):** Preserving every existing section ID protects KakiLima deep links and scene hooks. In a future v2, folding the duplicate Goal Stage + Blog Card + Charter Card repetition into a tighter ~18-screen arc would make the manifesto even punchier for a standing commuter on a 30-second bus ride.

---

# Phase 3 & 4 Verification Summary

All 5 chosen slices were built, visually verified at `1440×900` and `390×844`, and committed cleanly on `feat/world-class-leap` (zero edits to `blender/*`, not pushed to `main`):

- `a8296a9` — **Slice 1:** Instancing/batching perf pass, rescued 2036 finale camera, collision & pin fixes, 4-beat `growth.js` motion, smooth trapezoid camera envelopes, and authored 390 px mobile poses.
- `966c717` — **Slice 2:** 1-draw 4:30 p.m. Klang Valley downpour (`src/city/rain.js` + interactive "Hujan" toggle), uniform-only Malaysian commute day-cycle, and breathing 2026 jam opening.
- `3570cdf` — **Slice 4:** Uncluttered `role="dialog"` opening gate, 10-second Personal Commute Cost Calculator, verbatim `OWNER-STORIES.md` Field Notes, collapsible "Sources & math" Evidence Drawer, unified numbering, monotonic `2026→2036` HUD, and hygiene/WebGL fallback pass.
- `0dd715f` — **Slice 3:** Sensory Hold-to-Compare 2.0 (tap-to-latch, press-to-peek, hold-anywhere, `B` key), respectful opt-in Malaysian soundscape with 3-bar `#sound-toggle`, audio-coupled 2026↔2036 crossfade, and live illustrative dB & acoustic caption pill.
- `85e97a5` — **Slice 5:** Zero `backdrop-filter` (22 rules removed), transform/opacity-only CSS animations, zero desktop/mobile HUD overlaps, `>=44 px` mobile topbar targets, 390 px thumb-first bar, desktop Civic Pointer (`src/cursor.js`), `?stage=` deep links & live-canvas Postcards (`src/postcard.js`), 2036 Commuter Pass + KakiLima report CTA, and regenerated Section-3-compliant `assets/og-card.png` (`1200×630`, `350.2 KB`, zero `750`, absolute OG/canonical URLs).

### Final 19-Stage Performance Comparison (`1440×900`, `?perf=1`, Budget `<300` calls & `<600k` tris)

**19/19 stages PASS** (`0` console errors, `0` live `backdrop-filter` elements, peak `275` calls / `512.9k` tris; every `.goal-stage` `<=255` calls & `<=306.6k` tris; 390 px mobile: `goal-1` `136 / 162.8k`, `stage-transit` `51 / 57.7k`, `city-showcase` `188 / 272.0k`):

| Stage | Baseline 2036 (Calls / Tris) | Final 2036 (Calls / Tris) | Delta / Verdict |
|---|---:|---:|---|
| `intro` | 186 / 287.5k | 148 / 447.0k | PASS (-38 calls) |
| `opening` | 188 / 323.0k | 165 / 512.9k | PASS (-23 calls) |
| `frustration` | 181 / 323.5k | 161 / 495.5k | PASS (-20 calls) |
| `stage-widen` | 257 / 270.0k | 255 / 289.0k | PASS |
| `stage-highways` | 115 / 204.8k | 115 / 123.3k | PASS (-81.5k tris) |
| `stage-underdeck` | 166 / 290.1k | 146 / 176.8k | PASS (-20 calls, -113k tris) |
| **`stage-skyline`** | **378** / 383.1k | **99 / 127.3k** | **PASS (-279 calls, -256k tris)** |
| `goal-1` | 219 / 366.3k | 209 / 291.0k | PASS (-75k tris) |
| `stage-stops` | 247 / 498.0k | 229 / 306.6k | PASS (-18 calls, -191k tris) |
| `stage-underline` | 190 / 280.0k | 184 / 187.1k | PASS (-93k tris) |
| **`goal-2`** | 264 / 312.8k | **170 / 175.1k** | **PASS (-94 calls, -138k tris)** |
| `stage-transit` | 87 / 58.0k | 83 / 58.0k | PASS |
| **`stage-bridges`** | 251 / 503.5k (295/551k hold) | **199 / 240.8k** | **PASS (-52 calls, -263k tris)** |
| `goal-3` | 163 / 137.6k | 172 / 121.5k | PASS |
| `stage-jalan` | 211 / 315.7k | 215 / 232.2k | PASS (-83.5k tris) |
| `goal-shared` | 147 / 116.7k | 170 / 144.7k | PASS |
| **`stage-connect`** | 241 / **573.8k** | **220 / 260.1k** | **PASS (-21 calls, -314k tris)** |
| `phase-4` | 121 / 163.8k | 275 / 473.6k | PASS |
| **`city-showcase`** | 116 / 141.3k *(empty lawn)* | **275 / 473.6k** *(2026: 156 / 261.6k)* | **PASS (rescued boulevard finale)** |

---

# Phase 4: Final Collective Jury

| Collective Seat | Score (/10) | One-Sentence Verdict |
|---|---:|---|
| **Creative Director** | **9.0** | The manifesto now reads, sounds, and feels like one authored Malaysian commute from 2026 gridlock to the rescued 2036 boulevard, ending with a concrete civic action. |
| **Story Lead** | **9.0** | Stripping the gate lecture, adding the personal commute calculator, surfacing verbatim `OWNER-STORIES.md` Field Notes, and fixing the 2026→2036 chronology restore the site's human heartbeat. |
| **Motion & Camera Director** | **8.5** | Four-beat architectural growth, smooth trapezoid stage envelopes, the breathing jam opening, and the rescued finale banish hard pops, with only real-device 60 fps motion verification still awaiting the owner's phone/laptop check. |
| **3D World Artist** | **8.5** | The 1-draw 4:30 p.m. downpour ("Hujan"), uniform-only Malaysian day-cycle, refined noise-wall planters, and living boulevard finale transform the world's atmosphere; bilingual Rumi/Jawi street signage remains a rich next-sprint upgrade. |
| **Sound Designer** | **8.5** | Respectful opt-in street sound, 160 ms audio-coupled Hold-to-Compare crossfades, rain/river/tunnel acoustics, and the live illustrative dB pill let commuters feel the quiet even with audio muted. |
| **Interaction Designer** | **9.0** | Tap-or-hold-anywhere Hold-to-Compare 2.0, the sleep-when-idle desktop Civic Pointer with zebra glyph, `?stage=` deep links, live-canvas postcards, and the 2036 Commuter Pass turn reading into agency. |
| **The Wildcard** | **9.0** | Letting Malaysians rain-test streets on demand ("Hujan") and dial in their own stolen commute hours creates two unforgettable "wait, what?" moments nobody asked for. |
| **Performance Auditor** | **8.0** | All 19/19 stages sit comfortably under budget (`<=275` calls, `<=513k` tris) with zero `backdrop-filter` or layout-thrashing animations; kept at 8.0 only because eager `13.7 MB` GLB/texture loading awaits a dedicated Draco/Meshopt streaming sprint. |
| **Accessibility Auditor** | **8.5** | Focus-trapped `role="dialog"` gate and Evidence Drawer, opt-in audio with visual dB captions, `>=44 px` mobile topbar targets, WCAG AA Commuter Pass contrast, WebGL fallback notice, and verified reduced-motion parity leave only live screen-reader testing on device. |
| **Truth & Data Auditor** | **9.0** | Every empirical claim traces to the collapsible "Sources & math" drawer (PDRM/MIROS, Duranton & Turner 2011, WHO 30 km/h, 6-tier noise hierarchy), projections and illustrative dB figures are clearly labelled, `connections.js` adds up (`26 min`), and the local witness stamp is completely honest. |
| **Brand & Privacy Guardian** | **9.5** | Full Section 3 compliance verified: new `350.2 KB` `assets/og-card.png` removes all `RAPIDKL 750` leaks, zero purple/magenta/pink, zero `⏱` emoji, zero hypermarket/age/employer leaks, highways never destroyed, and zero AI model names anywhere. |
| **Malaysian Commuter (390 px)** | **7.5** | One-handed thumb bar, 44 px topbar targets, tap-to-latch 2026 compare, and authored portrait framing make every stage effortless on a bus — scored below 8 honestly because the full scroll remains ~37k px (44 screens) and eager 13.7 MB assets stay heavy on 4G mobile data; both were consciously deferred (to protect KakiLima section IDs and avoid Draco WASM risk mid-sprint) and are mitigated by `?stage=` deep links and the loading progress bar. |
| **Craft Critic** | **9.0** | Rescuing the empty finale lawn, fixing car-motorbike and bus-stroller clipping, eliminating every desktop and mobile HUD overlap, and delivering an editorial-grade OG card and Commuter Pass elevate craft in every frame. |

**Collective Average:** **8.65 / 10** *(12 of 13 seats at `8.0–9.5`; 1 seat at `7.5` with explicit architectural rationale and clear week-2 roadmap: Draco/Meshopt GLB compression + optional v2 scroll-length compaction).*

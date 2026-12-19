# Round 3: Build, Race & Watch the Decade

*A self-directed third brief written after Round 1 (`GEMINI-WORLD-CLASS.md`) and Round 2 (`GEMINI-ROUND-2-GO-CRAZY.md`).*

---

## 0. Where Jalan Kita stands after Rounds 1 & 2

- **Round 1** delivered engineering discipline, honesty, and accessibility: zero `backdrop-filter`, `<300` draw calls on Story stages, verified citations ("Sources & math"), verbatim `OWNER-STORIES.md` Field Notes, opt-in sound + live illustrative dB pill, 390 px ergonomics, and a Section-3-compliant `assets/og-card.png` (`8.65 / 10` across 13 seats).
- **Round 2** rebuilt the 3D Malaysian world itself and launched **Living Klang Valley Map Mode**: bespoke Blender 5.3 shophouses (*kaki lima* arches), *mamak*, *pasar malam*, timber *wakaf*, neighbourhood *surau*, Shah Alam Blue Mosque horizon dome, spreading *Pokok Hujan-Hujan* rain trees, Klang River monitor lizard, multilingual signage, live 3D Split-Screen Wipe (`setScissor`), calm Ride-Along (`bus`/`moto`/`cycle`/`walk`), Subuh-to-Midnight lighting, Dusk-to-Night Finale, 10 Fairness Personas with honest trade-offs, and a **78% reduction** in initial download (`13.74 MB → 3.03 MB`, `9.11 / 10` across 18 seats).

**What still holds Jalan Kita back from being the best civic web experience ever built:**
1. **`play.html` is still a disconnected legacy page.** Visitors can *read* Story Mode and *explore* Map Mode, but they still cannot physically redesign a 36-metre Malaysian street in live 3D and feel real right-of-way trade-offs with their own hands.
2. **Sceptics still ask two unanswered questions:**
   - *"How do you actually build this over 10 years without shutting KL down?"* (`W11`, deferred in Round 2)
   - *"Show me my own trip — 2026 vs 2036, head to head."* (`M5`, deferred in Round 2)
3. **Four honest Round 2 rough edges remain:**
   - One densest diagonal Map Street angle sat at `311` draw calls (`+11` over 300), and dual-pass Split-Wipe sat at `383–393` calls.
   - Rain puddles and rising monsoon drain water were kept minimal (`W4`, `LW-3`).
   - Procedural audio still lacked rail-joint clack, zinc-roof rain resonance, evening *pasar malam* warmth, and Split-Wipe / Time-Lapse coupling (`SD2-1`, `SD2-2`).
   - Malaysia's plural streetscape still missed everyday icons: delivery kapcais, a neighbourhood school padang gate, a dignified Chinese temple lantern archway, warm red/gold bougainvillea pergolas, and a second riverbank wildlife Easter egg.

---

## 1. The Round 3 Mandate: Three Interlocking Pillars

Turn Jalan Kita into a seamless **See → Explore → Build** civic universe where every pillar feeds the others and **100% of views pass strictly `< 300` draw calls and `< 600k` triangles**:

1. **Pillar 3 Reborn — Live 3D "Build Your Own Malaysian Street" Studio (`play.html` + `src/play3d.js`):**
   - Rebuild `play.html` into a live, animated Three.js 36.0-metre Malaysian corridor cross-section (`< 120` draw calls, `< 150k` tris).
   - Enforce a real `36.0 m` right-of-way budget across general car lanes (`1–4`), dedicated RapidKL cobalt bus lane (`3.5 m`), dedicated amber motorbike lane (`3.3 m`), protected emerald bike track (`3.0 m`), shaded *kaki lima* + rain trees (`1.5–6.0 m`), and `1.2 m` green noise wall, plus a live 4:30 p.m. *Hujan* rain test.
   - Drive an honest, cited live dashboard (Duranton & Turner 2011 induced demand, NACTO/ITDP throughput, PDRM/MIROS, WHO 30 km/h, 6-step noise hierarchy) showing people moved/hr, 18 km morning bus time, street-edge dB, shade %, and safety grade.
   - Include 3 instant Malaysian presets (`2026 Federal Highway`, `Add One More Car Lane — Induced Demand Trap`, `2036 Jalan Kita Charter`), shareable `?cars=...` URLs, and 1200×630 Blueprint PNG/JPEG export (`< 400 KB`).

2. **Decade Construction Time-Lapse (`2026 → 2036`), Live 3D Commute Race & `0/4` Discovery Hunt (Map Mode):**
   - **Build 26→36 Time-Lapse:** Scrubbable 30-second 4-phase construction rollout (`2026–27` shoulder cones & paint with zero highway closures → `2028–29` shelters, noise walls & lifts → `2030–32` gently rotating yellow Blender tower cranes & saplings → `2033–36` mature canopies, *pasar malam* & Dream Transit).
   - **Live 3D "My Commute" Race:** Pick any Origin & Destination (or 3 quick presets) and race Signal Red (`2026`) vs RapidKL Cobalt (`2036`) 3D beacons & glowing trails simultaneously along the corridor with live split timers and honest illustrative My50 vs car-cost framing.
   - **Discovery Tracker (`0/4`):** Reward explorers for finding 4 Klang Valley details (*Klang River Biawak*, *Riverbank Kingfisher*, *Flyover Riders in Hujan*, *Shah Alam Blue Mosque Horizon*) with zero PII.

3. **Zero Rough Edges & Bespoke Round 3 Malaysian Pack (`malaysian_living_details.glb`):**
   - **100% `< 300`-Call Cure:** Share the shadow map and cull inactive half-scene groups across the dual-pass Split-Wipe (`< 295` calls) and tighten diagonal Map Street culling (`< 275` calls) so **zero views anywhere exceed 300 draw calls**.
   - **True Reflective Rain Puddles & Rising Monsoon Drain Runoff:** Glistening animated rain ripples at exposed 2026 stops and a rising flowing water surface inside the Klang River concrete drain when *Hujan* intensifies.
   - **Blender 5.3 Round 3 Pack (`assets/models/malaysian_living_details.glb`, `<= 240 KB`, Tier-2 streamed):** `Construction_Crane`, `Delivery_Rider_Moto` (unbranded box), `School_Padang_Gate`, dignified `Temple_Lantern_Arch`, `Bougainvillea_Pergola` (warm scarlet-red & golden-amber only — zero pink/magenta), and `River_Kingfisher`.
   - **Upgraded Malaysian Soundscape (`src/audio.js`):** Train rail-joint clack, zinc-roof rain resonance, evening *pasar malam* warmth, and Split-Wipe / Decade Build coupling (100% opt-in, zero MP3 bloat, no synthetic azan).
   - **3-Pillar Bridges:** Link Story, Living Map (Build & Race tabs), and 3D Street Studio seamlessly across topbar, `#frustration`, `#phase-4`, and `#city-showcase`.

---

## 2. Non-negotiables & Collective Bar

All Section 5 rules from Round 2 remain absolute:
- Zero purple, magenta, or pink (including bougainvillea, dusk, night, heatmaps, and `play.html`).
- Zero route numbers (`750`), zero real brands/logos, zero author age/employer/colleague/hypermarket names, zero GitHub links in UI, zero emoji in product UI (outline SVGs only), zero `backdrop-filter`, transform/opacity CSS animations only, zero AI model names in commits/code/docs.
- Highways never destroyed; calm drone cameras; full `prefers-reduced-motion`, keyboard, and screen-reader parity; cultural landmarks treated with care and dignity.
- **Performance & Load Gates:** **100% of views `< 300` draw calls & `< 600k` triangles** at 1440 px (`play.html` `< 120` calls / `< 150k` tris); Tier-1 pre-interactive load strictly **`< 5.0 MB`**; zero horizontal overflow and `>= 44 px` touch targets on 390 px mobile.
- **Collective Bar:** Expanded 18-seat collective (Wildcard leads), **jury bar raised to `9.2 / 10`**.

---

## 3. Working Method

- Branch `feat/round-3` cleanly from `main` (leave local `blender/alif_mirage_assets.*` untouched).
- Record the full spec, 30+ ideas, and 18-seat jury in `docs/specs/7-round-3-build-race-decade.md`.
- Build in 5 clean, revertable slices (`R3-1` through `R3-5`), verifying every slice with `npm run check`, `npm run build`, `?perf=1` tables, and 1440 px + 390 px Playwright screenshots.
- Add dated entries to `docs/CLAUDE-LOG.md` and push `feat/round-3` (`git push -u origin feat/round-3`; never push `main` or open a PR unless asked).

**Selamat, bukan nasib.** Build the city you'd fight for.
